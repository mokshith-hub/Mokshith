import { sql } from "drizzle-orm";
import { pgTable, text, serial, integer, boolean, timestamp, jsonb, doublePrecision } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
// Export auth models so they are included in migrations
export * from "./models/auth";

// === TABLE DEFINITIONS ===

export const tests = pgTable("tests", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description").notNull(),
  type: text("type").notNull(), // e.g., 'squat', 'pushup', 'vertical_jump'
  createdAt: timestamp("created_at").defaultNow(),
});

export const sessions = pgTable("fitness_sessions", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull(), // References auth users.id
  testId: integer("test_id").notNull(), // References tests.id
  score: doublePrecision("score"), // e.g., reps or height
  percentile: doublePrecision("percentile"), // Benchmark percentile
  isCheatFlagged: boolean("is_cheat_flagged").default(false),
  cheatReason: text("cheat_reason"),
  videoUrl: text("video_url"),
  thumbnailUrl: text("thumbnail_url"),
  rawMetrics: jsonb("raw_metrics"), // Store detailed AI metrics like joint angles
  isSynced: boolean("is_synced").default(true), // For offline support
  createdAt: timestamp("created_at").defaultNow(),
});

export const benchmarks = pgTable("benchmarks", {
  id: serial("id").primaryKey(),
  testId: integer("test_id").notNull(),
  ageGroup: text("age_group").notNull(), // e.g., '15-18'
  gender: text("gender").notNull(), // 'M' or 'F'
  percentile90: doublePrecision("percentile_90").notNull(), // "Excellent" mark
  percentile50: doublePrecision("percentile_50").notNull(), // "Average" mark
  createdAt: timestamp("created_at").defaultNow(),
});

// === BASE SCHEMAS ===
export const insertTestSchema = createInsertSchema(tests).omit({ id: true, createdAt: true });
export const insertSessionSchema = createInsertSchema(sessions).omit({ id: true, createdAt: true });
export const insertBenchmarkSchema = createInsertSchema(benchmarks).omit({ id: true, createdAt: true });

// === EXPLICIT API CONTRACT TYPES ===

// Base types
export type Test = typeof tests.$inferSelect;
export type InsertTest = z.infer<typeof insertTestSchema>;

export type FitnessSession = typeof sessions.$inferSelect;
export type InsertSession = z.infer<typeof insertSessionSchema>;

export type Benchmark = typeof benchmarks.$inferSelect;
export type InsertBenchmark = z.infer<typeof insertBenchmarkSchema>;

// Request types
export type CreateSessionRequest = InsertSession;
export type UpdateSessionRequest = Partial<InsertSession>;

// Response types
export type SessionResponse = FitnessSession & { test?: Test };
export type SessionsListResponse = SessionResponse[];

// Sync types
export type SyncOfflineDataRequest = {
  sessions: InsertSession[];
};
