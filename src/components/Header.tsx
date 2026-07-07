import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { isSupabaseConfigured } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import { useApp } from '../context/AppContext';

export default function Header() {
  const { darkMode, toggleDarkMode, searchQuery, setSearchQuery, searchResults } = useApp();
  const { signOut, user } = useAuth();
  const [showResults, setShowResults] = useState(false);
  const navigate = useNavigate();

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur dark:border-slate-700 dark:bg-slate-900/95">
      <div className="flex items-center gap-4 px-4 py-3">
        <Link to="/" className="text-xl font-bold text-indigo-600 dark:text-indigo-400 md:hidden">
          МЫ
        </Link>

        <div className="relative flex-1 max-w-xl">
          <input
            type="search"
            placeholder="Поиск по всем разделам..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setShowResults(true);
            }}
            onFocus={() => setShowResults(true)}
            onBlur={() => setTimeout(() => setShowResults(false), 200)}
            className="w-full rounded-lg border border-slate-300 bg-slate-50 px-4 py-2 text-sm dark:border-slate-600 dark:bg-slate-800 dark:text-white"
          />
          {showResults && searchQuery && searchResults.length > 0 && (
            <ul className="absolute left-0 right-0 top-full mt-1 max-h-64 overflow-y-auto rounded-lg border border-slate-200 bg-white shadow-lg dark:border-slate-600 dark:bg-slate-800">
              {searchResults.map((r) => (
                <li key={`${r.type}-${r.id}`}>
                  <button
                    type="button"
                    className="w-full px-4 py-2 text-left text-sm hover:bg-slate-100 dark:hover:bg-slate-700"
                    onMouseDown={() => {
                      navigate(r.path);
                      setSearchQuery('');
                      setShowResults(false);
                    }}
                  >
                    <span className="text-xs text-slate-500">{r.type}</span>
                    <div>{r.title}</div>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <button
          type="button"
          onClick={toggleDarkMode}
          className="rounded-lg p-2 text-lg hover:bg-slate-100 dark:hover:bg-slate-800"
          aria-label="Переключить тему"
        >
          {darkMode ? '☀️' : '🌙'}
        </button>

        <Link
          to="/settings"
          className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-100 text-indigo-700 dark:bg-indigo-900 dark:text-indigo-300"
          aria-label="Профиль"
          title={user?.email ?? 'Профиль'}
        >
          👤
        </Link>

        {isSupabaseConfigured && (
          <button
            type="button"
            onClick={() => signOut()}
            className="rounded-lg px-2 py-1 text-xs text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            Выйти
          </button>
        )}
      </div>
    </header>
  );
}
