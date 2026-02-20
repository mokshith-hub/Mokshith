import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { setupAuth, registerAuthRoutes, isAuthenticated } from "./replit_integrations/auth";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // 1. Setup Auth FIRST
  await setupAuth(app);
  registerAuthRoutes(app);

  // 2. Register application routes

  // TESTS
  app.get(api.tests.list.path, async (_req, res) => {
    const tests = await storage.getTests();
    res.json(tests);
  });

  app.get(api.tests.get.path, async (req, res) => {
    const test = await storage.getTest(Number(req.params.id));
    if (!test) {
      return res.status(404).json({ message: "Test not found" });
    }
    res.json(test);
  });

  // SESSIONS (Protected routes)
  app.get(api.sessions.list.path, isAuthenticated, async (req: any, res) => {
    const userId = req.user.claims.sub;
    const sessions = await storage.getSessions(userId);
    res.json(sessions);
  });

  app.get(api.sessions.get.path, isAuthenticated, async (req: any, res) => {
    const userId = req.user.claims.sub;
    const session = await storage.getSession(Number(req.params.id));
    
    if (!session) {
      return res.status(404).json({ message: "Session not found" });
    }
    
    // Ensure user owns this session
    if (session.userId !== userId) {
      return res.status(401).json({ message: "Unauthorized access to session" });
    }
    
    res.json(session);
  });

  app.post(api.sessions.create.path, isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const input = api.sessions.create.input.parse(req.body);
      
      const session = await storage.createSession({
        ...input,
        userId
      });
      res.status(201).json(session);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  app.post(api.sessions.sync.path, isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const input = api.sessions.sync.input.parse(req.body);
      
      // Inject userId into all synced sessions
      const sessionsToInsert = input.sessions.map(s => ({
        ...s,
        userId
      }));

      const count = await storage.syncSessions(sessionsToInsert);
      res.json({ count });
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  // BENCHMARKS
  app.get(api.benchmarks.getScore.path, async (req, res) => {
    try {
      const query = api.benchmarks.getScore.input?.parse(req.query);
      if (!query) {
         return res.status(400).json({ message: "Missing query parameters" });
      }
      
      const benchmark = await storage.getBenchmark(
        query.testId,
        query.ageGroup,
        query.gender
      );

      if (!benchmark) {
        // Return 50th percentile as fallback if no exact benchmark matches
        return res.json({ percentile: 50 });
      }

      // Simple interpolation logic for the prototype
      let percentile = 50;
      if (query.score >= benchmark.percentile90) {
        percentile = 90 + Math.min(9, ((query.score - benchmark.percentile90) / benchmark.percentile90) * 10);
      } else if (query.score >= benchmark.percentile50) {
        const range = benchmark.percentile90 - benchmark.percentile50;
        const progress = (query.score - benchmark.percentile50) / range;
        percentile = 50 + (progress * 40); // Between 50 and 90
      } else {
        const progress = query.score / benchmark.percentile50;
        percentile = progress * 50;
      }

      res.json({ percentile: Math.max(1, Math.min(99, Math.round(percentile))) });
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  // Seed database if empty
  seedDatabase().catch(console.error);

  return httpServer;
}

async function seedDatabase() {
  const tests = await storage.getTests();
  if (tests.length === 0) {
    console.log("Seeding database with initial tests and benchmarks...");
    
    // 1. Create Tests
    const squatTest = await storage.createTest({
      name: "Bodyweight Squats",
      description: "Perform as many proper-form bodyweight squats as possible in 60 seconds.",
      type: "squat"
    });

    const pushupTest = await storage.createTest({
      name: "Push-ups",
      description: "Perform maximum push-ups until failure.",
      type: "pushup"
    });

    const jumpTest = await storage.createTest({
      name: "Vertical Jump",
      description: "Maximum height reached during a standing vertical jump.",
      type: "vertical_jump"
    });

    // 2. Create Benchmarks (Simplified for prototype)
    // Age Group 18-25, Male
    await storage.createBenchmark({
      testId: squatTest.id,
      ageGroup: "18-25",
      gender: "M",
      percentile50: 35, // 35 reps average
      percentile90: 55  // 55 reps excellent
    });
    
    await storage.createBenchmark({
      testId: pushupTest.id,
      ageGroup: "18-25",
      gender: "M",
      percentile50: 25,
      percentile90: 45
    });

    await storage.createBenchmark({
      testId: jumpTest.id,
      ageGroup: "18-25",
      gender: "M",
      percentile50: 20, // inches
      percentile90: 28
    });
  }
}
