import { NextFunction, Request, Response } from 'express';
import { eq } from 'drizzle-orm';
import { db } from '../db/index.ts';
import { roles, users } from '../db/schema.ts';
import { adminAuth } from '../lib/firebase-admin.ts';
import { verifySessionToken } from '../lib/security.ts';

const OWNER_ADMIN_EMAIL = 'reethikabasava@gmail.com';

export interface AuthenticatedUser {
  id: number;
  uid: string | null;
  email: string;
  name: string;
  phone: string | null;
  roleName: string;
}

export interface AuthRequest extends Request {
  authUser?: AuthenticatedUser;
}

export async function upsertFirebaseUser(
  uid: string,
  email: string,
  name?: string
): Promise<AuthenticatedUser> {
  const cleanEmail = email.toLowerCase().trim();
  const isOwnerAdmin = cleanEmail === OWNER_ADMIN_EMAIL;
  const roleName = isOwnerAdmin ? 'admin' : 'customer';

  try {
    const existing = await db
      .select()
      .from(users)
      .where(eq(users.email, cleanEmail))
      .limit(1);

    if (existing.length > 0) {
      const current = existing[0];
      const nextRole = isOwnerAdmin ? 'admin' : current.roleName;
      const [updated] = await db
        .update(users)
        .set({
          uid,
          name: current.name || name || cleanEmail.split('@')[0],
          roleName: nextRole,
        })
        .where(eq(users.id, current.id))
        .returning();
      return {
        id: updated.id,
        uid: updated.uid,
        email: updated.email,
        name: updated.name,
        phone: updated.phone,
        roleName: updated.roleName,
      };
    }

    const roleRows = await db
      .select()
      .from(roles)
      .where(eq(roles.name, roleName))
      .limit(1);

    const [inserted] = await db
      .insert(users)
      .values({
        uid,
        email: cleanEmail,
        name: name || cleanEmail.split('@')[0],
        roleId: roleRows[0]?.id ?? null,
        roleName,
      })
      .onConflictDoUpdate({
        target: users.email,
        set: { uid },
      })
      .returning();

    return {
      id: inserted.id,
      uid: inserted.uid,
      email: inserted.email,
      name: inserted.name,
      phone: inserted.phone,
      roleName: inserted.roleName,
    };
  } catch (err) {
    console.error('Failed to upsert Firebase user:', err);
    throw new Error('Authentication synchronization failed.', { cause: err });
  }
}

export async function resolveAuthFromHeader(
  authHeader?: string
): Promise<AuthenticatedUser | null> {
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) return null;

  // 1. Try custom HMAC session token first
  const session = verifySessionToken(token);
  if (session) {
    try {
      const rows = await db
        .select()
        .from(users)
        .where(eq(users.id, session.userId))
        .limit(1);
      if (rows.length > 0) {
        const u = rows[0];
        return {
          id: u.id,
          uid: u.uid,
          email: u.email,
          name: u.name,
          phone: u.phone,
          roleName: session.roleName === 'admin' ? 'admin' : u.roleName,
        };
      }
      if (session.userId === 0 && session.roleName === 'admin') {
        return {
          id: 0,
          uid: 'admin-console',
          email: session.email,
          name: 'Restaurant Admin',
          phone: null,
          roleName: 'admin',
        };
      }
    } catch (err) {
      console.error('Session user lookup error:', err);
    }
    return null;
  }

  // 2. Try Firebase ID token verification
  try {
    const decoded = await adminAuth.verifyIdToken(token);
    if (!decoded.email) return null;
    return await upsertFirebaseUser(decoded.uid, decoded.email, decoded.name);
  } catch {
    return null;
  }
}

export const optionalAuth = async (
  req: AuthRequest,
  _res: Response,
  next: NextFunction
) => {
  try {
    const user = await resolveAuthFromHeader(req.headers.authorization);
    if (user) req.authUser = user;
  } catch {
    // ignore optional auth failure
  }
  next();
};

export const requireAuth = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  const user = await resolveAuthFromHeader(req.headers.authorization);
  if (!user) {
    return res.status(401).json({ error: 'Unauthorized: Sign in required.' });
  }
  req.authUser = user;
  next();
};

export const requireAdmin = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  const user = await resolveAuthFromHeader(req.headers.authorization);
  if (!user) {
    return res.status(401).json({ error: 'Unauthorized: Admin sign in required.' });
  }
  if (user.roleName !== 'admin') {
    return res.status(403).json({ error: 'Forbidden: Administrator permissions required.' });
  }
  req.authUser = user;
  next();
};
