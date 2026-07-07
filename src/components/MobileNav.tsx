import { NavLink } from 'react-router-dom';
import { links } from './Sidebar';

const mobileLinks = links.filter((l) =>
  ['/', '/workshops', '/events', '/notes', '/stats'].includes(l.to),
);

export default function MobileNav() {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 flex border-t border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900 md:hidden">
      {mobileLinks.map((link) => (
        <NavLink
          key={link.to}
          to={link.to}
          end={link.to === '/'}
          className={({ isActive }) =>
            `flex flex-1 flex-col items-center py-2 text-xs ${
              isActive ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-500'
            }`
          }
        >
          <span className="text-lg">{link.icon}</span>
          {link.label}
        </NavLink>
      ))}
    </nav>
  );
}
