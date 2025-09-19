// pages/api/tenants/[slug]/upgrade.ts
import type { NextApiRequest, NextApiResponse } from 'next';
import { authenticate } from '../../../../lib/auth';
import { tenants } from '../../../../lib/data';

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') return res.status(405).end();

  const user = authenticate(req);
  if (!user) return res.status(401).json({ error: 'Unauthorized' });

  const tenantSlug = req.query.slug as string;
  if (user.tenantId !== tenantSlug) {
    return res.status(403).json({ error: 'Cannot upgrade other tenants' });
  }
  if (user.role !== 'admin') {
    return res.status(403).json({ error: 'Only admins can upgrade subscription' });
  }

  tenants[tenantSlug].subscription = 'pro';
  return res.json({ message: 'Subscription upgraded to Pro' });
}