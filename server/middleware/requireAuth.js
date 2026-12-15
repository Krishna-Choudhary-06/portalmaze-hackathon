import jwt from 'jsonwebtoken';

export function requireAuth(req, res, next) {
  const token = req.cookies?.portalmaze_token;
  if (!token) {
    return res.status(401).json({ message: 'Sign in is required.' });
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET, {
      algorithms: ['HS256'],
    });

    if (typeof payload === 'string' || typeof payload.sub !== 'string') {
      return res.status(401).json({ message: 'Your session is invalid.' });
    }

    req.userId = payload.sub;
    return next();
  } catch {
    return res.status(401).json({ message: 'Your session has expired. Sign in again.' });
  }
}
