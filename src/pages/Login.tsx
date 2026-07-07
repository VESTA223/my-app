import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { isSupabaseConfigured } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { signIn, signUp, session } = useAuth();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [busy, setBusy] = useState(false);

  if (!isSupabaseConfigured) {
    return (
      <div className="flex min-h-screen items-center justify-center p-4">
        <div className="max-w-md rounded-xl border border-amber-300 bg-amber-50 p-6 dark:border-amber-700 dark:bg-amber-900/20">
          <h1 className="text-xl font-bold">Supabase не настроен</h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            Создайте файл <code>.env.local</code> с ключами из Supabase Dashboard и перезапустите
            сервер.
          </p>
          <Link to="/" className="mt-4 inline-block text-indigo-600">
            ← Продолжить в локальном режиме
          </Link>
        </div>
      </div>
    );
  }

  if (session) return <Navigate to="/" replace />;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setInfo('');
    setBusy(true);

    const err =
      mode === 'login'
        ? await signIn(email, password)
        : await signUp(email, password, name || email.split('@')[0]);

    setBusy(false);
    if (err) {
      setError(err);
      return;
    }
    if (mode === 'register') {
      setInfo('Аккаунт создан. Если включено подтверждение email — проверьте почту, затем войдите.');
      setMode('login');
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 p-4 dark:bg-slate-950">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-lg dark:border-slate-700 dark:bg-slate-900">
        <h1 className="text-2xl font-bold text-indigo-600 dark:text-indigo-400">МЫ</h1>
        <p className="mt-1 text-sm text-slate-500">
          {mode === 'login' ? 'Вход в объединение' : 'Регистрация участника'}
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {mode === 'register' && (
            <input
              type="text"
              placeholder="Имя"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-lg border px-3 py-2 dark:border-slate-600 dark:bg-slate-800"
            />
          )}
          <input
            type="email"
            required
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-lg border px-3 py-2 dark:border-slate-600 dark:bg-slate-800"
          />
          <input
            type="password"
            required
            minLength={6}
            placeholder="Пароль (мин. 6 символов)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-lg border px-3 py-2 dark:border-slate-600 dark:bg-slate-800"
          />

          {error && <p className="text-sm text-red-600">{error}</p>}
          {info && <p className="text-sm text-green-600">{info}</p>}

          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-lg bg-indigo-600 py-2 font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            {busy ? '...' : mode === 'login' ? 'Войти' : 'Зарегистрироваться'}
          </button>
        </form>

        <button
          type="button"
          onClick={() => {
            setMode(mode === 'login' ? 'register' : 'login');
            setError('');
            setInfo('');
          }}
          className="mt-4 w-full text-sm text-indigo-600 dark:text-indigo-400"
        >
          {mode === 'login' ? 'Нет аккаунта? Зарегистрироваться' : 'Уже есть аккаунт? Войти'}
        </button>
      </div>
    </div>
  );
}
