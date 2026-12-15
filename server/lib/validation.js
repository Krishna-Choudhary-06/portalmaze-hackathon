export function validateCredentials(input = {}, includeDisplayName = false) {
  const { displayName, email, password } = input;
  const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
  const normalizedName =
    typeof displayName === 'string' ? displayName.trim() : '';

  if (
    !normalizedEmail ||
    normalizedEmail.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)
  ) {
    return { error: 'Enter a valid email address.' };
  }

  if (typeof password !== 'string' || password.length < 8) {
    return { error: 'Password must be at least 8 characters.' };
  }

  if (Buffer.byteLength(password, 'utf8') > 72) {
    return { error: 'Password must be 72 bytes or fewer.' };
  }

  if (
    includeDisplayName &&
    (normalizedName.length < 2 || normalizedName.length > 20)
  ) {
    return { error: 'Display name must be between 2 and 20 characters.' };
  }

  return { normalizedEmail, normalizedName };
}

function isNonNegativeNumber(value) {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0;
}

export function validateScoreInput(input = {}) {
  const {
    mode,
    level_name: levelName,
    steps_taken: stepsTaken,
    optimal_steps: optimalSteps,
    efficiency,
    time_seconds: timeSeconds,
    walls_broken: wallsBroken,
  } = input;

  if (
    !['NO_WALL_BREAK', 'WALL_BREAK'].includes(mode) ||
    typeof levelName !== 'string' ||
    levelName.trim().length === 0 ||
    levelName.trim().length > 80 ||
    !Number.isInteger(stepsTaken) ||
    !isNonNegativeNumber(stepsTaken) ||
    !Number.isInteger(optimalSteps) ||
    !isNonNegativeNumber(optimalSteps) ||
    !isNonNegativeNumber(efficiency) ||
    efficiency > 100 ||
    !isNonNegativeNumber(timeSeconds) ||
    !Number.isInteger(wallsBroken) ||
    !isNonNegativeNumber(wallsBroken)
  ) {
    return { error: 'Invalid score data.' };
  }

  return {
    score: {
      mode,
      level_name: levelName.trim(),
      steps_taken: stepsTaken,
      optimal_steps: optimalSteps,
      efficiency,
      time_seconds: timeSeconds,
      walls_broken: wallsBroken,
    },
  };
}
