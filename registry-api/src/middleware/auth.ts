import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { Creator, CreatorRole } from '../models/Creator';

export interface AuthRequest extends Request {
  creatorId?: string;
  role?: CreatorRole;
}

const JWT_SECRET =
  process.env.JWT_SECRET ||
  (process.env.NODE_ENV === 'production' ? '' : 'dev-boodoo-registry-secret');
if (!JWT_SECRET) {
  throw new Error('JWT_SECRET must be set in production.');
}

export function signToken(creatorId: string, role: CreatorRole = 'creator'): string {
  return jwt.sign({ sub: creatorId, role }, JWT_SECRET, { expiresIn: '7d' });
}

export async function isAdmin(creatorId?: string): Promise<boolean> {
  if (!creatorId) return false;
  const creator = await Creator.findById(creatorId).select('role').lean();
  return creator?.role === 'admin';
}

export function requireAuth(req: AuthRequest, res: Response, next: NextFunction): void {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';
  if (!token) {
    res.status(401).json({ error: 'Authentication required' });
    return;
  }
  try {
    const payload = jwt.verify(token, JWT_SECRET) as { sub: string; role?: CreatorRole };
    req.creatorId = payload.sub;
    req.role = payload.role;
    next();
  } catch {
    res.status(401).json({ error: 'Invalid or expired token' });
  }
}
