import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import Card from '../components/Card';

export default function Settings() {
  const { darkMode, toggleDarkMode, useBackend } = useApp();
  const { user, signOut } = useAuth();

  const clearData = () => {
    if (confirm('Удалить все данные приложения? Это действие необратимо.')) {
      Object.keys(localStorage)
        .filter((k) => k.startsWith('мы_'))
        .forEach((k) => localStorage.removeItem(k));
      window.location.reload();
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Настройки</h1>

      <Card title="Профиль">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-indigo-100 text-2xl dark:bg-indigo-900">
            👤
          </div>
          <div>
            <p className="font-semibold">Участник объединения «МЫ»</p>
            <p className="text-sm text-slate-500">
              {useBackend ? `Облако Supabase · ${user?.email}` : 'Локальный режим (без сервера)'}
            </p>
          </div>
        </div>
        {useBackend && (
          <button
            type="button"
            onClick={() => signOut()}
            className="mt-4 rounded-lg border border-slate-300 px-4 py-2 text-sm dark:border-slate-600"
          >
            Выйти из аккаунта
          </button>
        )}
      </Card>

      <Card title="Внешний вид">
        <div className="flex items-center justify-between">
          <span>Тёмная тема</span>
          <button
            type="button"
            onClick={toggleDarkMode}
            className={`relative h-7 w-12 rounded-full transition ${
              darkMode ? 'bg-indigo-600' : 'bg-slate-300'
            }`}
          >
            <span
              className={`absolute top-0.5 h-6 w-6 rounded-full bg-white shadow transition ${
                darkMode ? 'left-5' : 'left-0.5'
              }`}
            />
          </button>
        </div>
      </Card>

      <Card title="Данные">
        <p className="mb-3 text-sm text-slate-500">
          {useBackend
            ? 'Данные хранятся в Supabase и синхронизируются между устройствами.'
            : 'Все данные хранятся в localStorage браузера на этом устройстве.'}
        </p>
        {!useBackend && (
          <button
            type="button"
            onClick={clearData}
            className="rounded-lg bg-red-600 px-4 py-2 text-sm text-white hover:bg-red-700"
          >
            Сбросить все данные
          </button>
        )}
      </Card>
    </div>
  );
}
