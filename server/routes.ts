import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api, errorSchemas } from "@shared/routes";
import { z } from "zod";
import OpenAI from "openai";
import { registerAuthRoutes } from "./replit_integrations/auth";
import { db } from "./db";
import { languages, lessons, avatars } from "@shared/schema";

// Initialize OpenAI client using Replit AI Integrations environment variables
const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

async function seedDatabase() {
  const existingLanguages = await storage.getLanguages();
  if (existingLanguages.length === 0) {
    console.log("Seeding languages...");
    const insertedLangs = await db.insert(languages).values([
      { name: "Python", slug: "python", description: "The easiest language to learn. Great for AI and Data.", color: "bg-blue-500", icon: "terminal" },
      { name: "JavaScript", slug: "javascript", description: "The language of the web. Build interactive sites.", color: "bg-yellow-400", icon: "code" },
      { name: "C++", slug: "cpp", description: "Fast and powerful. Used for game dev.", color: "bg-indigo-600", icon: "cpu" },
      { name: "Go", slug: "go", description: "Simple and fast. Built by Google.", color: "bg-cyan-400", icon: "braces" },
      { name: "Rust", slug: "rust", description: "Safe and blazing fast.", color: "bg-orange-600", icon: "shield" },
      { name: "Java", slug: "java", description: "Write once, run anywhere. Enterprise king.", color: "bg-red-500", icon: "coffee" },
    ]).returning();

    console.log("Seeding avatars...");
    await db.insert(avatars).values([
      { name: "Novice Coder", minLevel: 1, imageUrl: "egg" },
      { name: "Code Ninja", minLevel: 5, imageUrl: "swords" },
      { name: "Tech Wizard", minLevel: 10, imageUrl: "wand" },
    ]);

    console.log("Seeding lessons...");
    // Just add some lessons to Python for MVP
    const python = insertedLangs.find(l => l.slug === "python");
    if (python) {
      await db.insert(lessons).values([
        {
          languageId: python.id,
          level: 1,
          title: "Hello World",
          description: "Your very first Python program.",
          content: "Welcome to Python! In Story Mode, you are a young hacker trying to activate an ancient mainframe. To begin, you must make the machine greet you. Write `print('Hello World')` to unlock the terminal.",
          initialCode: "# Write your code here\n",
          solutionCode: "print('Hello World')",
          type: "story",
          xpReward: 10,
          order: 1
        },
        {
          languageId: python.id,
          level: 1,
          title: "Variables and Memory",
          description: "Store data in the computer's brain.",
          content: "The terminal needs power. Create a variable `power_level` and set it to `100`.",
          initialCode: "# Create power_level variable\n",
          solutionCode: "power_level = 100",
          type: "story",
          xpReward: 15,
          order: 2
        },
        {
          languageId: python.id,
          level: 2,
          title: "The For Loop",
          description: "Repeat actions easily.",
          content: "You need to bypass 3 security gates. Use a for loop to `print('Bypass')` 3 times.",
          initialCode: "for i in range(3):\n    # Write code here",
          solutionCode: "for i in range(3):\n    print('Bypass')",
          type: "simulation",
          xpReward: 20,
          order: 3
        }
      ]);
    }
  }
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  // Register authentication setup (session, passport, etc.)
  const { setupAuth } = await import("./replit_integrations/auth/replitAuth");
  await setupAuth(app);

  // Register authentication routes (this adds /api/login, /api/callback, /api/logout, /api/auth/user)
  registerAuthRoutes(app);

  // Run seed
  seedDatabase().catch(console.error);

  // Helper middleware to check auth
  const requireAuth = (req: any, res: any, next: any) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    next();
  };

  app.get(api.user.progress.path, requireAuth, async (req: any, res) => {
    const progress = await storage.getUserProgress(req.user.claims.sub);
    res.json(progress);
  });

  app.get(api.languages.list.path, async (req, res) => {
    const langs = await storage.getLanguages();
    res.json(langs);
  });

  app.get(api.lessons.list.path, async (req, res) => {
    const language = await storage.getLanguageBySlug(req.params.slug);
    if (!language) return res.status(404).json({ message: "Language not found" });
    
    const languageLessons = await storage.getLessonsByLanguage(language.id);
    res.json(languageLessons);
  });

  app.get(api.lessons.get.path, async (req, res) => {
    const lesson = await storage.getLesson(Number(req.params.id));
    if (!lesson) return res.status(404).json({ message: "Lesson not found" });
    res.json(lesson);
  });

  app.post(api.lessons.checkCode.path, requireAuth, async (req: any, res) => {
    try {
      const { code } = api.lessons.checkCode.input.parse(req.body);
      const lessonId = Number(req.params.id);
      const lesson = await storage.getLesson(lessonId);
      
      if (!lesson) {
        return res.status(404).json({ message: "Lesson not found" });
      }

      // Very simple validation logic for MVP: just check if their code contains the essential part of the solution
      // A real app would use a code execution sandbox or Judge0.
      const isSuccess = code.replace(/\s+/g, '') === lesson.solutionCode.replace(/\s+/g, '');
      
      if (isSuccess) {
        // Update progress
        await storage.updateUserProgress(req.user.claims.sub, lessonId, {
          completed: true,
          code,
          stars: 3
        });
        
        // Update XP
        await storage.updateUserXp(req.user.claims.sub, lesson.xpReward);

        return res.json({
          success: true,
          message: "Great job! Your code works perfectly.",
          xpEarned: lesson.xpReward
        });
      } else {
        return res.json({
          success: false,
          message: "Not quite right. Try again or ask the AI Mentor for a hint!"
        });
      }
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post(api.lessons.getHint.path, requireAuth, async (req: any, res) => {
    try {
      const { code, error } = api.lessons.getHint.input.parse(req.body);
      const lessonId = Number(req.params.id);
      const lesson = await storage.getLesson(lessonId);
      
      if (!lesson) {
        return res.status(404).json({ message: "Lesson not found" });
      }

      const prompt = `You are a friendly, encouraging AI Coding Mentor for beginners.
The student is working on this lesson:
Title: ${lesson.title}
Instructions: ${lesson.content}
Expected solution: ${lesson.solutionCode}

The student's current code:
${code}

${error ? `They encountered this error: ${error}` : "They need a hint."}

Provide a short, gentle hint. DO NOT give them the exact code answer. Explain their mistake visually or conceptually in 2-3 sentences.`;

      const response = await openai.chat.completions.create({
        model: "gpt-5.2",
        messages: [{ role: "user", content: prompt }],
      });

      const hint = response.choices[0]?.message?.content || "I'm having trouble thinking of a hint right now. Try reviewing the instructions!";
      res.json({ hint });
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get(api.avatars.list.path, async (req, res) => {
    const allAvatars = await storage.getAvatars();
    res.json(allAvatars);
  });

  return httpServer;
}
