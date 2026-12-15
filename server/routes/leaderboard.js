import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { Score } from '../models/Score.js';
import { User } from '../models/User.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { validateScoreInput } from '../lib/validation.js';

const router = Router();
const validModes = new Set(['NO_WALL_BREAK', 'WALL_BREAK']);
const scoreRateLimit = rateLimit({
  windowMs: 60 * 1000,
  limit: 20,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { message: 'Too many score submissions. Try again shortly.' },
});

function toLeaderboardEntry(score) {
  return {
    id: score._id.toString(),
    player_name: score.player_name,
    mode: score.mode,
    level_name: score.level_name,
    steps_taken: score.steps_taken,
    optimal_steps: score.optimal_steps,
    efficiency: score.efficiency,
    time_seconds: score.time_seconds,
    walls_broken: score.walls_broken,
    created_at: score.created_at.toISOString(),
  };
}

router.get('/', async (req, res, next) => {
  const { mode } = req.query;
  const requestedLimit = Number(req.query.limit ?? 50);

  if (!validModes.has(mode) || !Number.isInteger(requestedLimit) || requestedLimit < 1) {
    return res.status(400).json({ message: 'Invalid leaderboard query.' });
  }

  try {
    const scores = await Score.find({ mode })
      .sort({ efficiency: -1, time_seconds: 1 })
      .limit(Math.min(requestedLimit, 50))
      .lean();
    return res.json({ entries: scores.map(toLeaderboardEntry) });
  } catch (error) {
    return next(error);
  }
});

router.post('/', requireAuth, scoreRateLimit, async (req, res, next) => {
  const validation = validateScoreInput(req.body ?? {});
  if (validation.error) {
    return res.status(400).json({ message: validation.error });
  }

  try {
    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(401).json({ message: 'Account no longer exists.' });
    }

    const score = await Score.create({
      userId: user._id,
      player_name: user.displayName,
      ...validation.score,
    });

    return res.status(201).json({ entry: toLeaderboardEntry(score) });
  } catch (error) {
    return next(error);
  }
});

export default router;
