import { betterAuth } from 'better-auth';
import { mongodbAdapter } from 'better-auth/adapters/mongodb';
import { fromNodeHeaders } from 'better-auth/node';
import type { NextFunction, Request, Response } from 'express';
import { getDB } from '../config/db.js';

export type AuthUserRole = 'passenger' | 'operator' | 'admin';

export interface AuthenticatedUser {
  id: string;
  name: string;
  email: string;
  role: AuthUserRole;
}

export interface AuthenticatedRequest extends Request {
  user?: AuthenticatedUser;
}

function createExpressAuth() {
  const db = getDB();
  return betterAuth({
    secret: process.env.BETTER_AUTH_SECRET,
    database: mongodbAdapter(db),
    user: {
      additionalFields: {
        role: {
          type: 'string',
          required: false,
          defaultValue: 'passenger',
          input: false,
        },
      },
    },
  });
}

type ExpressAuth = ReturnType<typeof createExpressAuth>;
let expressAuth: ExpressAuth | null = null;

function getExpressAuth(): ExpressAuth {
  if (!expressAuth) {
    expressAuth = createExpressAuth();
  }
  return expressAuth;
}

function normalizeRole(role: unknown): AuthUserRole {
  if (role === 'admin' || role === 'operator' || role === 'passenger') {
    return role;
  }
  return 'passenger';
}

export function requireRoles(...allowedRoles: AuthUserRole[]) {
  return async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const auth = getExpressAuth();
      const session = await auth.api.getSession({
        headers: fromNodeHeaders(req.headers),
      });

      if (!session?.user) {
        res.status(401).send({ error: 'Authentication required' });
        return;
      }

      const user: AuthenticatedUser = {
        id: session.user.id,
        name: session.user.name,
        email: session.user.email,
        role: normalizeRole((session.user as Record<string, unknown>).role),
      };

      if (allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
        res.status(403).send({ error: 'Forbidden: insufficient permissions' });
        return;
      }

      req.user = user;
      next();
    } catch (error) {
      res.status(500).send({
        error: error instanceof Error ? error.message : 'Authentication check failed',
      });
    }
  };
}
