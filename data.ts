// lib/data.ts
import bcrypt from 'bcryptjs';

export type Tenant = {
  id: string;
  name: string;
  subscription: 'free' | 'pro';
};

export type User = {
  id: string;
  email: string;
  passwordHash: string;
  role: 'admin' | 'member';
  tenantId: string;
};

export type Note = {
  id: string;
  tenantId: string;
  userId: string;
  title: string;
  content: string;
  createdAt: string;
  updatedAt: string;
};

// Tenants
export const tenants: Record<string, Tenant> = {
  acme: { id: 'acme', name: 'Acme', subscription: 'free' },
  globex: { id: 'globex', name: 'Globex', subscription: 'free' },
};

// Users with hashed passwords
const plainUsers = [
  { id: '1', email: 'admin@acme.test', password: 'password', role: 'admin', tenantId: 'acme' },
  { id: '2', email: 'user@acme.test', password: 'password', role: 'member', tenantId: 'acme' },
  { id: '3', email: 'admin@globex.test', password: 'password', role: 'admin', tenantId: 'globex' },
  { id: '4', email: 'user@globex.test', password: 'password', role: 'member', tenantId: 'globex' },
];

export const users: User[] = plainUsers.map(u => ({
  ...u,
  passwordHash: bcrypt.hashSync(u.password, 10),
  password: undefined as any,
}));

// Notes storage
export let notes: Note[] = [];