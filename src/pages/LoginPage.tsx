import { useState, useEffect, type FormEvent } from 'react';
import { User, ArrowRight, Loader } from 'lucide-react';
import { getPlayerName, setPlayerName as savePlayerName } from '../lib/localStorage';
import {
  loginUser,
  registerUser,
  type ApiUser,
} from '../lib/api';

interface LoginPageProps {
  onAuthenticated: (user: ApiUser) => void;
  onGuest: (playerName: string) => void;
  onBack: () => void;
}

export function LoginPage({ onAuthenticated, onGuest, onBack }: LoginPageProps) {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const storedName = getPlayerName();
    if (storedName) {
      setDisplayName(storedName);
    }
  }, []);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const user =
        mode === 'register'
          ? await registerUser({ displayName: displayName.trim(), email, password })
          : await loginUser({ email, password });
      onAuthenticated(user);
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : 'Unable to authenticate. Please try again.'
      );
    } finally {
      setBusy(false);
    }
  };

  const handleGuestMode = () => {
    const guestName = `Guest${Math.floor(Math.random() * 9999)}`;
    savePlayerName(guestName);
    onGuest(guestName);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        <div className="text-center mb-8 animate-fade-in">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-blue-500 to-emerald-500 rounded-2xl mb-6 shadow-2xl animate-scale-in">
            <User className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-4xl font-bold text-white mb-2">
            {mode === 'login' ? 'Welcome Back' : 'Create Account'}
          </h1>
          <p className="text-blue-200">
            Sign in to submit scores and keep your player identity
          </p>
        </div>

        <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl shadow-2xl p-8 border border-slate-700 animate-slide-up">
          <form onSubmit={handleSubmit} className="space-y-5">
            {mode === 'register' && (
              <div>
                <label
                  htmlFor="displayName"
                  className="block text-sm font-semibold text-slate-200 mb-2"
                >
                  Player Name
                </label>
                <input
                  type="text"
                  id="displayName"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="Choose a display name"
                  maxLength={20}
                  minLength={2}
                  required
                  className="w-full px-4 py-3 bg-slate-700/50 border-2 border-slate-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-lg text-slate-100 placeholder-slate-400 transition-all"
                />
              </div>
            )}
            <div>
              <label
                htmlFor="email"
                className="block text-sm font-semibold text-slate-200 mb-2"
              >
                Email
              </label>
              <input
                type="email"
                id="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                maxLength={254}
                autoComplete="email"
                required
                className="w-full px-4 py-3 bg-slate-700/50 border-2 border-slate-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-lg text-slate-100 placeholder-slate-400 transition-all"
              />
            </div>
            <div>
              <label
                htmlFor="password"
                className="block text-sm font-semibold text-slate-200 mb-2"
              >
                Password
              </label>
              <input
                type="password"
                id="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                minLength={mode === 'register' ? 8 : undefined}
                maxLength={72}
                autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
                required
                className="w-full px-4 py-3 bg-slate-700/50 border-2 border-slate-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-lg text-slate-100 placeholder-slate-400 transition-all"
              />
            </div>

            <button
              type="submit"
              disabled={
                busy ||
                !email.trim() ||
                !password ||
                (mode === 'register' && !displayName.trim())
              }
              className="w-full px-6 py-4 bg-gradient-to-r from-blue-600 to-emerald-600 hover:from-blue-700 hover:to-emerald-700 disabled:from-slate-600 disabled:to-slate-700 text-white font-bold rounded-xl transition-all shadow-lg disabled:cursor-not-allowed flex items-center justify-center gap-2 text-lg transform hover:scale-105 disabled:hover:scale-100"
            >
              {busy ? (
                <Loader className="w-5 h-5 animate-spin" />
              ) : (
                <>
                  {mode === 'login' ? 'Sign In' : 'Create Account'}
                  <ArrowRight className="w-5 h-5" />
                </>
              )}
            </button>

            {error && (
              <p role="alert" className="text-sm text-red-300 text-center">
                {error}
              </p>
            )}

            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-slate-600"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-4 bg-slate-800 text-slate-400 font-medium">
                  or continue as guest
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleGuestMode}
              className="w-full px-6 py-3 bg-slate-700/50 hover:bg-slate-700 text-slate-100 font-semibold rounded-xl transition-all transform hover:scale-105"
            >
              Play as Guest
            </button>
            <button
              type="button"
              onClick={() => {
                setMode(mode === 'login' ? 'register' : 'login');
                setError(null);
              }}
              className="w-full text-sm text-blue-300 hover:text-blue-200"
            >
              {mode === 'login'
                ? 'Need an account? Register'
                : 'Already registered? Sign in'}
            </button>
          </form>
        </div>

        <button
          onClick={onBack}
          className="w-full mt-6 px-6 py-3 text-white/80 hover:text-white font-medium transition-colors animate-slide-up animate-delay-200"
        >
          Back to Home
        </button>
      </div>
    </div>
  );
}
