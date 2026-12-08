import { Router } from 'express';
import { requireAdmin, requireAuth } from '../middleware/auth.js';

export const meRouter = Router();

meRouter.get('/api/me', requireAuth, (req, res) => {
  res.json({
    uid: req.user.uid,
    email: req.user.email,
    admin: req.user.admin,
  });
});

meRouter.get('/api/admin/ping', requireAuth, requireAdmin, (req, res) => {
  res.json({ ok: true });
});
