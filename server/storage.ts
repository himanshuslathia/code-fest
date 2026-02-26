import { db } from "./db";
import { 
  users, languages, lessons, userProgress, avatars, 
  type User, type InsertLanguage, 
  type Lesson, type InsertLesson, type UserProgress, type InsertUserProgress, type Avatar, type Language 
} from "@shared/schema";
import { eq, and } from "drizzle-orm";

export interface IStorage {
  getLanguages(): Promise<Language[]>;
  getLanguageBySlug(slug: string): Promise<Language | undefined>;
  getLessonsByLanguage(languageId: number): Promise<Lesson[]>;
  getLesson(id: number): Promise<Lesson | undefined>;
  getUserProgress(userId: string): Promise<UserProgress[]>;
  updateUserProgress(userId: string, lessonId: number, data: Partial<InsertUserProgress>): Promise<UserProgress>;
  getAvatars(): Promise<Avatar[]>;
  getUser(id: string): Promise<User | undefined>;
  updateUserXp(userId: string, xpEarned: number): Promise<User>;
}

export class DatabaseStorage implements IStorage {
  async getLanguages(): Promise<Language[]> {
    return await db.select().from(languages);
  }
  
  async getLanguageBySlug(slug: string): Promise<Language | undefined> {
    const [language] = await db.select().from(languages).where(eq(languages.slug, slug));
    return language;
  }
  
  async getLessonsByLanguage(languageId: number): Promise<Lesson[]> {
    return await db.select().from(lessons).where(eq(lessons.languageId, languageId));
  }
  
  async getLesson(id: number): Promise<Lesson | undefined> {
    const [lesson] = await db.select().from(lessons).where(eq(lessons.id, id));
    return lesson;
  }
  
  async getUserProgress(userId: string): Promise<UserProgress[]> {
    return await db.select().from(userProgress).where(eq(userProgress.userId, userId));
  }
  
  async updateUserProgress(userId: string, lessonId: number, data: Partial<InsertUserProgress>): Promise<UserProgress> {
    const [existing] = await db.select().from(userProgress).where(
      and(eq(userProgress.userId, userId), eq(userProgress.lessonId, lessonId))
    );
    
    if (existing) {
      const [updated] = await db.update(userProgress)
        .set({
          ...data,
          completedAt: data.completed && !existing.completed ? new Date() : existing.completedAt
        })
        .where(eq(userProgress.id, existing.id))
        .returning();
      return updated;
    } else {
      const [inserted] = await db.insert(userProgress)
        .values({
          userId,
          lessonId,
          completed: data.completed ?? false,
          code: data.code,
          stars: data.stars ?? 0,
          completedAt: data.completed ? new Date() : null
        })
        .returning();
      return inserted;
    }
  }

  async getAvatars(): Promise<Avatar[]> {
    return await db.select().from(avatars);
  }

  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async updateUserXp(userId: string, xpEarned: number): Promise<User> {
    const user = await this.getUser(userId);
    if (!user) throw new Error("User not found");
    const newXp = user.xp + xpEarned;
    const newLevel = Math.floor(newXp / 100) + 1;
    
    const [updated] = await db.update(users)
      .set({ xp: newXp, level: newLevel })
      .where(eq(users.id, userId))
      .returning();
    return updated;
  }
}

export const storage = new DatabaseStorage();
