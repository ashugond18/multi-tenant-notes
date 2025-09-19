// lib/auth.ts
import jwt from 'jsonwebtoken';
import { NextApiRequest } from 'next';
import { users, User } from './data';

const JWT_SECRET = process.env.JWT_SECRET || 'your_jwt_secret';

export function signToken(user: User) {
  return jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '1h' });
}

export function authenticate(req: NextApiRequest): User | null {
  const authHeader = req.headers.authorization;
  if (!authHeader) return null;
  const token = authHeader.split(' ')[1];
  try {
    const payload = jwt.verify(token, JWT_SECRET) as { userId: string };
    const user = users.find(u => u.id === payload.userId);
    return user || null;
  } catch {
    return null;
  }
}