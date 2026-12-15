import assert from 'node:assert/strict';
import test from 'node:test';
import {
  validateCredentials,
  validateScoreInput,
} from '../lib/validation.js';
import { getAuthCookieOptions } from '../lib/authCookie.js';
import { normalizeOrigin } from '../lib/normalizeOrigin.js';

test('normalizes the configured frontend origin before CORS checks', () => {
  assert.equal(
    normalizeOrigin('https://portalmaze-hackathon.vercel.app/'),
    'https://portalmaze-hackathon.vercel.app'
  );
});

test('uses cross-site secure cookies in production and lax cookies locally', () => {
  const productionOptions = getAuthCookieOptions('production');
  assert.equal(productionOptions.sameSite, 'none');
  assert.equal(productionOptions.secure, true);
  assert.equal(productionOptions.httpOnly, true);

  const developmentOptions = getAuthCookieOptions('development');
  assert.equal(developmentOptions.sameSite, 'lax');
  assert.equal(developmentOptions.secure, false);
  assert.equal(developmentOptions.httpOnly, true);
});

test('normalizes registration email and display name', () => {
  assert.deepEqual(
    validateCredentials(
      {
        displayName: '  Maze Player  ',
        email: '  PLAYER@example.com ',
        password: 'strong-pass-123',
      },
      true
    ),
    {
      normalizedEmail: 'player@example.com',
      normalizedName: 'Maze Player',
    }
  );
});

test('rejects passwords that bcrypt would truncate', () => {
  assert.deepEqual(
    validateCredentials(
      {
        email: 'player@example.com',
        password: '😀'.repeat(19),
      },
      false
    ),
    { error: 'Password must be 72 bytes or fewer.' }
  );
});

test('rejects missing registration display names', () => {
  assert.deepEqual(
    validateCredentials(
      {
        email: 'player@example.com',
        password: 'strong-pass-123',
      },
      true
    ),
    { error: 'Display name must be between 2 and 20 characters.' }
  );
});

test('accepts a valid score and trims its level name', () => {
  assert.deepEqual(
    validateScoreInput({
      mode: 'NO_WALL_BREAK',
      level_name: ' Tutorial ',
      steps_taken: 12,
      optimal_steps: 10,
      efficiency: 83.3,
      time_seconds: 24.5,
      walls_broken: 0,
    }),
    {
      score: {
        mode: 'NO_WALL_BREAK',
        level_name: 'Tutorial',
        steps_taken: 12,
        optimal_steps: 10,
        efficiency: 83.3,
        time_seconds: 24.5,
        walls_broken: 0,
      },
    }
  );
});

test('rejects invalid score mode and out-of-range efficiency', () => {
  assert.deepEqual(
    validateScoreInput({
      mode: 'ADMIN',
      level_name: 'Tutorial',
      steps_taken: 12,
      optimal_steps: 10,
      efficiency: 101,
      time_seconds: 24.5,
      walls_broken: 0,
    }),
    { error: 'Invalid score data.' }
  );
});
