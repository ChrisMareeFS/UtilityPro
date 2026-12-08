import { config } from '../config.js';

function isAllowed(origin) {
  if (config.corsOriginList.includes(origin)) {
    return true;
  }
  if (config.nodeEnv === 'development' || config.nodeEnv === 'test') {
    return /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin);
  }
  return false;
}

export function corsMiddleware(req, res, next) {
  const origin = req.get('origin');
  if (origin && isAllowed(origin)) {
    res.set('Access-Control-Allow-Origin', origin);
    res.set('Vary', 'Origin');
    res.set('Access-Control-Allow-Headers', 'Authorization, Content-Type');
    res.set('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
  }
  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return;
  }
  next();
}
