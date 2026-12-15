export type GameModeName = 'NO_WALL_BREAK' | 'WALL_BREAK';

export interface ApiUser {
  id: string;
  displayName: string;
  email: string;
}

export interface LeaderboardEntry {
  id: string;
  player_name: string;
  mode: GameModeName;
  level_name: string;
  steps_taken: number;
  optimal_steps: number;
  efficiency: number;
  time_seconds: number;
  walls_broken: number;
  created_at: string;
}

export interface ScoreSubmission {
  mode: GameModeName;
  level_name: string;
  steps_taken: number;
  optimal_steps: number;
  efficiency: number;
  time_seconds: number;
  walls_broken: number;
}

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

const apiBaseUrl = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');

async function request<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const response = await fetch(`${apiBaseUrl}/api${path}`, {
    ...options,
    credentials: 'include',
    headers: {
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...options.headers,
    },
  });

  const responseText =
    response.status === 204 ? '' : await response.text();
  let payload: unknown = undefined;
  if (responseText) {
    try {
      payload = JSON.parse(responseText);
    } catch {
      if (response.ok) {
        throw new ApiError('The API returned an invalid response.', response.status);
      }
    }
  }

  if (!response.ok) {
    const message =
      typeof payload === 'object' &&
      payload !== null &&
      'message' in payload &&
      typeof payload.message === 'string'
        ? payload.message
        : `API request failed (${response.status}). Check that the API server is running and configured.`;
    throw new ApiError(message, response.status);
  }

  return payload as T;
}

export async function registerUser(input: {
  displayName: string;
  email: string;
  password: string;
}): Promise<ApiUser> {
  const result = await request<{ user: ApiUser }>('/auth/register', {
    method: 'POST',
    body: JSON.stringify(input),
  });
  return result.user;
}

export async function loginUser(input: {
  email: string;
  password: string;
}): Promise<ApiUser> {
  const result = await request<{ user: ApiUser }>('/auth/login', {
    method: 'POST',
    body: JSON.stringify(input),
  });
  return result.user;
}

export async function logoutUser(): Promise<void> {
  await request<void>('/auth/logout', { method: 'POST' });
}

export async function getCurrentUser(): Promise<ApiUser | null> {
  try {
    const result = await request<{ user: ApiUser }>('/auth/me');
    return result.user;
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      return null;
    }
    throw error;
  }
}

export async function submitScore(
  score: ScoreSubmission
): Promise<LeaderboardEntry> {
  const result = await request<{ entry: LeaderboardEntry }>('/leaderboard', {
    method: 'POST',
    body: JSON.stringify(score),
  });
  return result.entry;
}

export async function getLeaderboard(
  mode: GameModeName,
  limit = 50
): Promise<LeaderboardEntry[]> {
  const query = new URLSearchParams({ mode, limit: String(limit) });
  const result = await request<{ entries: LeaderboardEntry[] }>(
    `/leaderboard?${query.toString()}`
  );
  return result.entries;
}
