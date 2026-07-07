import Calendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useMemo } from 'react';
import { WORKSHOPS } from '../types';
import { useApp } from '../context/AppContext';
import Card from '../components/Card';

export default function Stats() {
  const { workshops, stats, updateTimeTracker, toggleSilenceDay } = useApp();

  const weeklyData = useMemo(() => {
    const days = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];
    const now = new Date();
    const dayOfWeek = (now.getDay() + 6) % 7;
    const monday = new Date(now);
    monday.setDate(now.getDate() - dayOfWeek);
    monday.setHours(0, 0, 0, 0);

    return days.map((label, i) => {
      const dayStart = new Date(monday);
      dayStart.setDate(monday.getDate() + i);
      const dayEnd = new Date(dayStart);
      dayEnd.setDate(dayStart.getDate() + 1);

      let count = 0;
      WORKSHOPS.forEach((w) => {
        workshops[w].forEach((t) => {
          if (t.closedAt) {
            const closed = new Date(t.closedAt);
            if (closed >= dayStart && closed < dayEnd) count++;
          }
        });
      });

      return { day: label, tasks: count };
    });
  }, [workshops]);

  const silenceSet = new Set(stats.silenceDays);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Статистика</h1>

      <Card title="Задачи за неделю">
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={weeklyData}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
              <XAxis dataKey="day" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="tasks" fill="#6366f1" name="Закрыто задач" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <Card title="Воры времени">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-700">
              <th className="py-2 text-left">Тег</th>
              <th className="py-2 text-left">Часов в неделю</th>
            </tr>
          </thead>
          <tbody>
            {stats.timeTrackers.map((t) => (
              <tr key={t.tag} className="border-b border-slate-100 dark:border-slate-800">
                <td className="py-2">{t.tag}</td>
                <td className="py-2">
                  <input
                    type="number"
                    min={0}
                    value={t.hours}
                    onChange={(e) => updateTimeTracker(t.tag, Number(e.target.value))}
                    className="w-20 rounded border px-2 py-1 dark:border-slate-600 dark:bg-slate-800"
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>

      <Card title="Календарь дней тишины">
        <p className="mb-3 text-sm text-slate-500">Нажмите на день, чтобы отметить «день тишины»</p>
        <Calendar
          onClickDay={(date) => toggleSilenceDay(date.toISOString().slice(0, 10))}
          tileClassName={({ date }) => {
            const key = date.toISOString().slice(0, 10);
            return silenceSet.has(key) ? 'silence-day' : '';
          }}
          className="rounded-lg border-0 dark:bg-slate-800"
        />
      </Card>
    </div>
  );
}
