import { db } from "./db";
import {
  tests,
  sessions,
  benchmarks,
  type InsertTest,
  type InsertSession,
  type InsertBenchmark,
  type Test,
  type FitnessSession,
  type Benchmark,
} from "@shared/schema";
import { eq, and } from "drizzle-orm";

export interface IStorage {
  // Tests
  getTests(): Promise<Test[]>;
  getTest(id: number): Promise<Test | undefined>;
  createTest(test: InsertTest): Promise<Test>;

  // Sessions
  getSessions(userId: string): Promise<FitnessSession[]>;
  getSession(id: number): Promise<FitnessSession | undefined>;
  createSession(session: InsertSession): Promise<FitnessSession>;
  syncSessions(sessionsData: InsertSession[]): Promise<number>;

  // Benchmarks
  getBenchmark(testId: number, ageGroup: string, gender: string): Promise<Benchmark | undefined>;
  createBenchmark(benchmark: InsertBenchmark): Promise<Benchmark>;
}

export class DatabaseStorage implements IStorage {
  async getTests(): Promise<Test[]> {
    return await db.select().from(tests);
  }

  async getTest(id: number): Promise<Test | undefined> {
    const [test] = await db.select().from(tests).where(eq(tests.id, id));
    return test;
  }

  async createTest(test: InsertTest): Promise<Test> {
    const [newTest] = await db.insert(tests).values(test).returning();
    return newTest;
  }

  async getSessions(userId: string): Promise<FitnessSession[]> {
    return await db.select().from(sessions).where(eq(sessions.userId, userId));
  }

  async getSession(id: number): Promise<FitnessSession | undefined> {
    const [session] = await db.select().from(sessions).where(eq(sessions.id, id));
    return session;
  }

  async createSession(session: InsertSession): Promise<FitnessSession> {
    const [newSession] = await db.insert(sessions).values(session).returning();
    return newSession;
  }

  async syncSessions(sessionsData: InsertSession[]): Promise<number> {
    if (sessionsData.length === 0) return 0;
    const inserted = await db.insert(sessions).values(sessionsData).returning();
    return inserted.length;
  }

  async getBenchmark(testId: number, ageGroup: string, gender: string): Promise<Benchmark | undefined> {
    const [benchmark] = await db
      .select()
      .from(benchmarks)
      .where(
        and(
          eq(benchmarks.testId, testId),
          eq(benchmarks.ageGroup, ageGroup),
          eq(benchmarks.gender, gender)
        )
      );
    return benchmark;
  }

  async createBenchmark(benchmark: InsertBenchmark): Promise<Benchmark> {
    const [newBenchmark] = await db.insert(benchmarks).values(benchmark).returning();
    return newBenchmark;
  }
}

export const storage = new DatabaseStorage();
