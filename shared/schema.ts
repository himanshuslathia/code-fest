import { sql } from "drizzle-orm";
import { pgTable, text, serial, integer, boolean, timestamp, jsonb, varchar, index } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// --- Auth Tables ---
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)]
);

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  xp: integer("xp").default(0).notNull(),
  level: integer("level").default(1).notNull(),
  streak: integer("streak").default(0).notNull(),
  lastLoginAt: timestamp("last_login_at"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// --- App Tables ---
export const languages = pgTable("languages", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  description: text("description").notNull(),
  color: text("color").notNull(), // e.g., 'bg-yellow-400'
  icon: text("icon").notNull(),   // lucide icon name
});

export const lessons = pgTable("lessons", {
  id: serial("id").primaryKey(),
  languageId: integer("language_id").references(() => languages.id).notNull(),
  level: integer("level").notNull(), // 1: Beginner, 2: Intermediate, 3: Applied
  title: text("title").notNull(),
  description: text("description").notNull(),
  content: text("content").notNull(),
  initialCode: text("initial_code").default(""),
  solutionCode: text("solution_code").notNull(),
  type: text("type").notNull(), // 'story', 'simulation', 'battle', 'daily'
  xpReward: integer("xp_reward").notNull().default(10),
  order: integer("order").notNull(),
});

export const userProgress = pgTable("user_progress", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").references(() => users.id).notNull(),
  lessonId: integer("lesson_id").references(() => lessons.id).notNull(),
  completed: boolean("completed").default(false).notNull(),
  code: text("code"),
  stars: integer("stars").default(0),
  completedAt: timestamp("completed_at"),
});

export const avatars = pgTable("avatars", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  minLevel: integer("min_level").notNull(),
  imageUrl: text("image_url").notNull(), // Unsplash or default avatar URL
});

// --- Relations ---
export const usersRelations = relations(users, ({ many }) => ({
  progress: many(userProgress),
}));

export const languagesRelations = relations(languages, ({ many }) => ({
  lessons: many(lessons),
}));

export const lessonsRelations = relations(lessons, ({ one, many }) => ({
  language: one(languages, {
    fields: [lessons.languageId],
    references: [languages.id],
  }),
  progress: many(userProgress),
}));

export const userProgressRelations = relations(userProgress, ({ one }) => ({
  user: one(users, {
    fields: [userProgress.userId],
    references: [users.id],
  }),
  lesson: one(lessons, {
    fields: [userProgress.lessonId],
    references: [lessons.id],
  }),
}));

// --- Types & Zod Schemas ---
export type User = typeof users.$inferSelect;
export type UpsertUser = typeof users.$inferInsert;
export type Language = typeof languages.$inferSelect;
export type InsertLanguage = z.infer<typeof insertLanguageSchema>;
export type Lesson = typeof lessons.$inferSelect;
export type InsertLesson = z.infer<typeof insertLessonSchema>;
export type UserProgress = typeof userProgress.$inferSelect;
export type InsertUserProgress = z.infer<typeof insertUserProgressSchema>;
export type Avatar = typeof avatars.$inferSelect;

export const insertLanguageSchema = createInsertSchema(languages).omit({ id: true });
export const insertLessonSchema = createInsertSchema(lessons).omit({ id: true });
export const insertUserProgressSchema = createInsertSchema(userProgress).omit({ id: true, completedAt: true });

export const checkCodeRequestSchema = z.object({
  code: z.string(),
});

export const aiHintRequestSchema = z.object({
  code: z.string(),
  error: z.string().optional(),
});
