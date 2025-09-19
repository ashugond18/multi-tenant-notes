// pages/api/notes/[id].ts
import type { NextApiRequest, NextApiResponse } from 'next';
import { authenticate } from '../../../lib/auth';
import { notes, tenants } from '../../../lib/data';

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  const user = authenticate(req);
  if (!user) return res.status(401).json({ error: 'Unauthorized' });

  const tenant = tenants[user.tenantId];
  if (!tenant) return res.status(400).json({ error: 'Tenant not found' });

  const noteId = req.query.id as string;
  const noteIndex = notes.findIndex(n => n.id === noteId && n.tenantId === tenant.id);
  if (noteIndex === -1) return res.status(404).json({ error: 'Note not found' });

  if (req.method === 'GET') {
    return res.json(notes[noteIndex]);
  }

  if (req.method === 'PUT') {
    const { title, content } = req.body;
    if (!title && !content) return res.status(400).json({ error: 'Missing title or content' });

    if (title) notes[noteIndex].title = title;
    if (content) notes[noteIndex].content = content;
    notes[noteIndex].updatedAt = new Date().toISOString();
    return res.json(notes[noteIndex]);
  }

  if (req.method === 'DELETE') {
    notes.splice(noteIndex, 1);
    return res.status(204).end();
  }

  res.status(405).end();
}