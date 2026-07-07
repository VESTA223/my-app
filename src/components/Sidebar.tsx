import { NavLink } from 'react-router-dom';

const links = [
  { to: '/', label: 'Главная', icon: '🏠' },
  { to: '/council', label: 'Совет', icon: '👥' },
  { to: '/workshops', label: 'Цеха', icon: '🔧' },
  { to: '/events', label: 'Мероприятия', icon: '📅' },
  { to: '/code', label: 'Кодекс', icon: '📜' },
  { to: '/notes', label: 'Заметки', icon: '📝' },
  { to: '/stats', label: 'Статистика', icon: '📊' },
  { to: '/archive', label: 'Архив', icon: '🗄️' },
  { to: '/settings', label: 'Настройки', icon: '⚙️' },
];

export default function Sidebar() {
  return (
    <aside className="hidden w-56 shrink-0 border-r border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900 md:block">
      <div className="sticky top-16 p-4">
        <p className="mb-4 text-lg font-bold text-indigo-600 dark:text-indigo-400">МЫ</p>
        <nav className="flex flex-col gap-1">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === '/'}
              className={({ isActive }) =>
                `flex items-center gap-2 rounded-lg px-3 py-2 text-sm transition ${
                  isActive
                    ? 'bg-indigo-100 font-medium text-indigo-700 dark:bg-indigo-900/50 dark:text-indigo-300'
                    : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                }`
              }
            >
              <span>{link.icon}</span>
              {link.label}
            </NavLink>
          ))}
        </nav>
      </div>
    </aside>
  );
}

export { links };
