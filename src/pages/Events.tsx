import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import Card from '../components/Card';

export default function Events() {
  const { events } = useApp();

  const sorted = [...events].sort(
    (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime(),
  );

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Мероприятия</h1>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {sorted.map((event) => {
          const done = event.checklist.filter((c) => c.done).length;
          const total = event.checklist.length;
          const daysLeft = Math.ceil(
            (new Date(event.date).getTime() - Date.now()) / (1000 * 60 * 60 * 24),
          );

          return (
            <Link key={event.id} to={`/events/${event.id}`}>
              <Card className="h-full hover:border-indigo-300 dark:hover:border-indigo-600">
                <h3 className="text-lg font-semibold">{event.title}</h3>
                <p className="text-sm text-indigo-600 dark:text-indigo-400">{event.date}</p>
                <p className="mt-2 line-clamp-2 text-sm text-slate-500">{event.description}</p>
                <div className="mt-3 flex gap-4 text-xs text-slate-500">
                  <span>
                    Чек-лист: {done}/{total}
                  </span>
                  <span>
                    {daysLeft > 0 ? `Через ${daysLeft} дн.` : daysLeft === 0 ? 'Сегодня!' : 'Прошло'}
                  </span>
                </div>
              </Card>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
