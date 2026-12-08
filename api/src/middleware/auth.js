import { verifyIdToken } from '../firebase.js';

export async function requireAuth(req, res, next) {
  const header = req.get('authorization') || '';
  const match = header.match(/^Bearer\s+(\S+)$/i);
  if (!match) {
    res.status(401).json({ error: 'missing_token' });
    return;
  }

  try {
    const decoded = await verifyIdToken(match[1]);
    req.user = {
      uid: decoded.uid,
      email: decoded.email || null,
      admin: decoded.admin === true,
    };
    next();
  } catch (error) {
    if (error.code === 'auth_not_configured') {
      res.status(503).json({ error: 'auth_not_configured' });
      return;
    }
    res.status(401).json({ error: 'invalid_token' });
  }
}

export function requireAdmin(req, res, next) {
  if (req.user?.admin !== true) {
    res.status(403).json({ error: 'forbidden' });
    return;
  }
  next();
}
