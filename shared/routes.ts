import { z } from 'zod';
import { insertSessionSchema, sessions, tests } from './schema';

// ============================================
// SHARED ERROR SCHEMAS
// ============================================
export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
  unauthorized: z.object({
    message: z.string(),
  }),
};

// ============================================
// API CONTRACT
// ============================================
export const api = {
  tests: {
    list: {
      method: 'GET' as const,
      path: '/api/tests' as const,
      responses: {
        200: z.array(z.custom<typeof tests.$inferSelect>()),
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/tests/:id' as const,
      responses: {
        200: z.custom<typeof tests.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    }
  },
  sessions: {
    list: {
      method: 'GET' as const,
      path: '/api/sessions' as const,
      responses: {
        200: z.array(z.custom<typeof sessions.$inferSelect>()),
        401: errorSchemas.unauthorized,
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/sessions/:id' as const,
      responses: {
        200: z.custom<typeof sessions.$inferSelect>(),
        401: errorSchemas.unauthorized,
        404: errorSchemas.notFound,
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/sessions' as const,
      input: insertSessionSchema.omit({ userId: true }), // userId comes from auth
      responses: {
        201: z.custom<typeof sessions.$inferSelect>(),
        400: errorSchemas.validation,
        401: errorSchemas.unauthorized,
      },
    },
    sync: {
      method: 'POST' as const,
      path: '/api/sessions/sync' as const,
      input: z.object({
        sessions: z.array(insertSessionSchema.omit({ userId: true }))
      }),
      responses: {
        200: z.object({ count: z.number() }),
        400: errorSchemas.validation,
        401: errorSchemas.unauthorized,
      },
    }
  },
  benchmarks: {
    getScore: {
      method: 'GET' as const,
      path: '/api/benchmarks/score' as const,
      input: z.object({
        testId: z.coerce.number(),
        score: z.coerce.number(),
        ageGroup: z.string(),
        gender: z.string()
      }).optional(), // Query params
      responses: {
        200: z.object({ percentile: z.number() }),
        400: errorSchemas.validation,
      }
    }
  }
};

// ============================================
// REQUIRED: buildUrl helper
// ============================================
export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}

// ============================================
// TYPE HELPERS
// ============================================
export type CreateSessionInput = z.infer<typeof api.sessions.create.input>;
export type SessionResponse = z.infer<typeof api.sessions.create.responses[201]>;
export type SyncInput = z.infer<typeof api.sessions.sync.input>;
export type TestsListResponse = z.infer<typeof api.tests.list.responses[200]>;
