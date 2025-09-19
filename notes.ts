// pages/api/notes.ts
import type { NextApiRequest, NextApiResponse } from 'next';
import { authenticate } from '../../lib/auth';
import { notes, tenants } from '../../lib/data';
import { Note } from '../../lib/data';

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  const user = authenticate(req);
  if (!user) return res.status(401).json({ error: 'Unauthorized' });

  const tenant = tenants[user.tenantId];
  if (!tenant) return res.status(400).json({ error: 'Tenant not found' });

  if (req.method === 'GET') {
    // List notes for tenant
    const tenantNotes = notes.filter(n => n.tenantId === tenant.id);
    return res.json(tenantNotes);
  }

  if (req.method === 'POST') {
    // Create note with subscription limit check
    const { title, content } = req.body;
    if (!title || !content) return res.status(400).json({ error: 'Missing title or content' });

    const tenantNotesCount = notes.filter(n => n.tenantId === tenant.id).length;
    if (tenant.subscription === 'free' && tenantNotesCount >= 3) {
      return res.status(403).json({ error: 'Note limit reached. Upgrade to Pro to add more notes.' });
    }

    const newNote: Note = {
      id: (notes.length + 1).toString(),
      tenantId: tenant.id,
      userId: user.id,
      title,
      content,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    notes.push(newNote);
    return res.status(201).json(newNote);
  }

  res.status(405).end();
}