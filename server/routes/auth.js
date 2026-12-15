import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { rateLimit } from 'express-rate-limit';
import { User } from '../models/User.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { validateCredentials } from '../lib/validation.js';

const router = Router();
const cookieName = 'portalmaze_token';
const tokenLifetimeMs = 24 * 60 * 60 * 1000;
const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax',
  path: '/',
  maxAge: tokenLifetimeMs,
};

const authRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { message: 'Too many authentication attempts. Try again later.' },
});

function publicUser(user) {
  return {
    id: user._id.toString(),
    displayName: user.displayName,
    email: user.email,
  };
}

function issueToken(res, user) {
  const token = jwt.sign({}, process.env.JWT_SECRET, {
    subject: user._id.toString(),
    expiresIn: '1d',
    algorithm: 'HS256',
  });
  res.cookie(cookieName, token, cookieOptions);
}

router.post('/register', authRateLimit, async (req, res, next) => {
  const credentials = validateCredentials(req.body ?? {}, true);
  if (credentials.error) {
    return res.status(400).json({ message: credentials.error });
  }

  try {
    const passwordHash = await bcrypt.hash(req.body.password, 12);
    const user = await User.create({
      displayName: credentials.normalizedName,
      email: credentials.normalizedEmail,
      passwordHash,
    });

    issueToken(res, user);
    return res.status(201).json({ user: publicUser(user) });
  } catch (error) {
    if (error?.code === 11000) {
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }
    return next(error);
  }
});

router.post('/login', authRateLimit, async (req, res, next) => {
  const credentials = validateCredentials(req.body ?? {}, false);
  if (credentials.error) {
    return res.status(400).json({ message: credentials.error });
  }

  try {
    const user = await User.findOne({ email: credentials.normalizedEmail }).select(
      '+passwordHash'
    );
    if (!user || !(await bcrypt.compare(req.body.password, user.passwordHash))) {
      return res.status(401).json({ message: 'Email or password is incorrect.' });
    }

    issueToken(res, user);
    return res.json({ user: publicUser(user) });
  } catch (error) {
    return next(error);
  }
});

router.post('/logout', (_req, res) => {
  res.clearCookie(cookieName, {
    httpOnly: cookieOptions.httpOnly,
    secure: cookieOptions.secure,
    sameSite: cookieOptions.sameSite,
    path: cookieOptions.path,
  });
  return res.status(204).end();
});

router.get('/me', requireAuth, async (req, res, next) => {
  try {
    const user = await User.findById(req.userId);
    if (!user) {
      res.clearCookie(cookieName, {
        httpOnly: cookieOptions.httpOnly,
        secure: cookieOptions.secure,
        sameSite: cookieOptions.sameSite,
        path: cookieOptions.path,
      });
      return res.status(401).json({ message: 'Account no longer exists.' });
    }

    return res.json({ user: publicUser(user) });
  } catch (error) {
    return next(error);
  }
});

export default router;
