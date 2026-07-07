import { Link, useParams } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';
import Card from '../components/Card';

export default function EventDetail() {
  const { id } = useParams<{ id: string }>();
  const { events, toggleChecklistItem } = useApp();
  const event = events.find((e) => e.id === id);
  const [countdown, setCountdown] = useState('');

  useEffect(() => {
    if (!event) return;
    const tick = () => {
      const diff = new Date(event.date).getTime() - Date.now();
      if (diff <= 0) {
        setCountdown('Мероприятие началось или прошло');
        return;
      }
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const secs = Math.floor((diff % (1000 * 60)) / 1000);
      setCountdown(`${days}д ${hours}ч ${mins}м ${secs}с`);
    };
    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [event]);

  if (!event) {
    return (
      <div>
        <p>Мероприятие не найдено</p>
        <Link to="/events" className="text-indigo-600">
          ← Назад
        </Link>
      </div>
    );
  }

  const workshops = [...new Set(event.checklist.map((c) => c.workshop).filter(Boolean))];

  return (
    <div className="space-y-6">
      <Link to="/events" className="text-sm text-indigo-600 dark:text-indigo-400">
        ← Все мероприятия
      </Link>

      <div>
        <h1 className="text-2xl font-bold">{event.title}</h1>
        <p className="text-indigo-600 dark:text-indigo-400">{event.date}</p>
        <p className="mt-2 text-slate-600 dark:text-slate-400">{event.description}</p>
      </div>

      <Card title="Таймер до мероприятия">
        <p className="text-3xl font-mono font-bold text-indigo-600 dark:text-indigo-400">
          {countdown}
        </p>
      </Card>

      <Card title="Чек-лист">
        <ul className="space-y-2">
          {event.checklist.map((item) => (
            <li key={item.id} className="flex items-center gap-3">
              <input
                type="checkbox"
                checked={item.done}
                onChange={() => toggleChecklistItem(event.id, item.id)}
                className="h-5 w-5 rounded"
              />
              <span className={item.done ? 'line-through opacity-60' : ''}>{item.text}</span>
              {item.workshop && (
                <span className="ml-auto rounded bg-slate-200 px-2 py-0.5 text-xs dark:bg-slate-700">
                  {item.workshop}
                </span>
              )}
            </li>
          ))}
        </ul>
      </Card>

      {workshops.length > 0 && (
        <Card title="Связанные цеха">
          <div className="flex flex-wrap gap-2">
            {workshops.map((w) => (
              <Link
                key={w}
                to={`/workshops?tab=${encodeURIComponent(w!)}`}
                className="rounded-lg bg-indigo-100 px-3 py-1 text-sm text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300"
              >
                {w}
              </Link>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
