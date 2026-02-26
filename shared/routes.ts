import { z } from 'zod';
import { 
  insertLanguageSchema, 
  insertLessonSchema, 
  insertUserProgressSchema, 
  languages, 
  lessons, 
  userProgress, 
  users, 
  avatars 
} from './schema';

export const errorSchemas = {
  validation: z.object({ message: z.string(), field: z.string().optional() }),
  notFound: z.object({ message: z.string() }),
  internal: z.object({ message: z.string() }),
  unauthorized: z.object({ message: z.string() }),
};

export const api = {
  user: {
    me: {
      method: 'GET' as const,
      path: '/api/user/me' as const,
      responses: {
        200: z.custom<typeof users.$inferSelect>(),
        401: errorSchemas.unauthorized,
      },
    },
    progress: {
      method: 'GET' as const,
      path: '/api/user/progress' as const,
      responses: {
        200: z.array(z.custom<typeof userProgress.$inferSelect>()),
        401: errorSchemas.unauthorized,
      },
    }
  },
  languages: {
    list: {
      method: 'GET' as const,
      path: '/api/languages' as const,
      responses: {
        200: z.array(z.custom<typeof languages.$inferSelect>()),
      },
    },
  },
  lessons: {
    list: {
      method: 'GET' as const,
      path: '/api/languages/:slug/lessons' as const,
      responses: {
        200: z.array(z.custom<typeof lessons.$inferSelect>()),
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/lessons/:id' as const,
      responses: {
        200: z.custom<typeof lessons.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    checkCode: {
      method: 'POST' as const,
      path: '/api/lessons/:id/check' as const,
      input: z.object({ code: z.string() }),
      responses: {
        200: z.object({ 
          success: z.boolean(), 
          message: z.string(), 
          xpEarned: z.number().optional() 
        }),
        401: errorSchemas.unauthorized,
      }
    },
    getHint: {
      method: 'POST' as const,
      path: '/api/lessons/:id/hint' as const,
      input: z.object({ code: z.string(), error: z.string().optional() }),
      responses: {
        200: z.object({ hint: z.string() }),
        401: errorSchemas.unauthorized,
      }
    }
  },
  avatars: {
    list: {
      method: 'GET' as const,
      path: '/api/avatars' as const,
      responses: {
        200: z.array(z.custom<typeof avatars.$inferSelect>()),
      }
    }
  }
};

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
