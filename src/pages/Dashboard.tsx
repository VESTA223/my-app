import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import Card from '../components/Card';

const sections = [
  { to: '/council', title: 'Совет', desc: 'Члены и решения', icon: '👥' },
  { to: '/workshops', title: 'Цеха', desc: 'Kanban-доски', icon: '🔧' },
  { to: '/events', title: 'Мероприятия', desc: '6 событий сезона', icon: '📅' },
  { to: '/code', title: 'Кодекс', desc: 'Правила и нарушения', icon: '📜' },
  { to: '/notes', title: 'Заметки', desc: 'Идеи и вопросы', icon: '📝' },
  { to: '/stats', title: 'Статистика', desc: 'Графики и тишина', icon: '📊' },
  { to: '/archive', title: 'Архив', desc: 'Протоколы и файлы', icon: '🗄️' },
];

export default function Dashboard() {
  const { council, violations, events, personalTask, setPersonalTask } = useApp();

  const activeCouncil = council.filter((m) => m.status === 'Активен').length;
  const weekAgo = new Date();
  weekAgo.setDate(weekAgo.getDate() - 7);
  const weeklyViolations = violations.filter(
    (v) => new Date(v.date) >= weekAgo && v.status === 'Активно',
  ).length;

  const upcoming = [...events]
    .filter((e) => new Date(e.date) >= new Date())
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())[0];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Главная</h1>

      <Card title="Пульс объединения">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-lg bg-indigo-50 p-4 dark:bg-indigo-900/20">
            <p className="text-sm text-slate-500">Активный совет</p>
            <p className="text-3xl font-bold text-indigo-600 dark:text-indigo-400">
              {activeCouncil}/{council.length}
            </p>
          </div>
          <div className="rounded-lg bg-red-50 p-4 dark:bg-red-900/20">
            <p className="text-sm text-slate-500">Нарушения за неделю</p>
            <p className="text-3xl font-bold text-red-600 dark:text-red-400">{weeklyViolations}</p>
          </div>
          <div className="rounded-lg bg-green-50 p-4 dark:bg-green-900/20">
            <p className="text-sm text-slate-500">Ближайшее мероприятие</p>
            {upcoming ? (
              <Link to={`/events/${upcoming.id}`} className="font-semibold text-green-700 dark:text-green-400">
                {upcoming.title}
                <span className="block text-sm font-normal">{upcoming.date}</span>
              </Link>
            ) : (
              <p className="text-slate-500">Нет предстоящих</p>
            )}
          </div>
        </div>
      </Card>

      <Card title="Личная задача на день">
        <div className="flex items-center gap-3">
          <input
            type="checkbox"
            checked={personalTask.done}
            onChange={(e) => setPersonalTask({ done: e.target.checked })}
            className="h-5 w-5 rounded"
          />
          <input
            type="text"
            value={personalTask.text}
            onChange={(e) => setPersonalTask({ text: e.target.value, done: false })}
            placeholder="Что сделаю сегодня?"
            className={`flex-1 rounded-lg border border-slate-300 px-3 py-2 dark:border-slate-600 dark:bg-slate-800 ${
              personalTask.done ? 'line-through opacity-60' : ''
            }`}
          />
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {sections.map((s) => (
          <Link key={s.to} to={s.to}>
            <Card className="h-full hover:border-indigo-300 dark:hover:border-indigo-600">
              <div className="flex items-start gap-3">
                <span className="text-2xl">{s.icon}</span>
                <div>
                  <h3 className="font-semibold">{s.title}</h3>
                  <p className="text-sm text-slate-500">{s.desc}</p>
                </div>
              </div>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
