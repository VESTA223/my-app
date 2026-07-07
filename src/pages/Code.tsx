import { useState } from 'react';
import type { Violation } from '../types';
import { useApp } from '../context/AppContext';
import Card from '../components/Card';
import Modal from '../components/Modal';
import { VIOLATION_CONSEQUENCES } from '../utils/seed';

const CODEX_TEXT = `
Кодекс объединения «МЫ»

1. Уважение — основа всех отношений между участниками.
2. Ответственность — выполняй обязательства перед цехом и советом.
3. Честность — не скрывай ошибки, помогай их исправлять.
4. Взаимопомощь — поддерживай новичков и товарищей.
5. Безопасность — соблюдай правила на мероприятиях и в мастерской.
6. Развитие — участвуй в жизни объединения, предлагай идеи.
`.trim();

type Tab = 'codex' | 'violations' | 'appeals';

export default function Code() {
  const { violations, addViolation, updateViolation } = useApp();
  const [tab, setTab] = useState<Tab>('codex');
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    date: new Date().toISOString().slice(0, 10),
    offender: '',
    type: 'Легкое' as Violation['type'],
    status: 'Активно' as Violation['status'],
  });

  const appeals = violations.filter((v) => v.status === 'Апелляция');
  const activeViolations = violations.filter((v) => v.status !== 'Апелляция');

  const tabs: { id: Tab; label: string }[] = [
    { id: 'codex', label: 'Кодекс' },
    { id: 'violations', label: 'Нарушения' },
    { id: 'appeals', label: 'Апелляции' },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Кодекс</h1>

      <div className="flex gap-2">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`rounded-lg px-4 py-2 text-sm ${
              tab === t.id
                ? 'bg-indigo-600 text-white'
                : 'bg-slate-200 dark:bg-slate-800'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'codex' && (
        <Card>
          <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed">{CODEX_TEXT}</pre>
        </Card>
      )}

      {tab === 'violations' && (
        <>
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm text-white hover:bg-indigo-700"
          >
            + Добавить нарушение
          </button>
          <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700">
            <table className="w-full text-sm">
              <thead className="bg-slate-100 dark:bg-slate-800">
                <tr>
                  <th className="px-4 py-2 text-left">Дата</th>
                  <th className="px-4 py-2 text-left">Нарушитель</th>
                  <th className="px-4 py-2 text-left">Тип</th>
                  <th className="px-4 py-2 text-left">Последствие</th>
                  <th className="px-4 py-2 text-left">Статус</th>
                  <th className="px-4 py-2 text-left">Действия</th>
                </tr>
              </thead>
              <tbody>
                {activeViolations.map((v) => (
                  <tr key={v.id} className="border-t border-slate-200 dark:border-slate-700">
                    <td className="px-4 py-2">{v.date}</td>
                    <td className="px-4 py-2">{v.offender}</td>
                    <td className="px-4 py-2">{v.type}</td>
                    <td className="px-4 py-2">{v.consequence}</td>
                    <td className="px-4 py-2">{v.status}</td>
                    <td className="px-4 py-2">
                      <select
                        value={v.status}
                        onChange={(e) =>
                          updateViolation(v.id, { status: e.target.value as Violation['status'] })
                        }
                        className="rounded border px-2 py-1 text-xs dark:border-slate-600 dark:bg-slate-800"
                      >
                        <option value="Активно">Активно</option>
                        <option value="Закрыто">Закрыто</option>
                        <option value="Апелляция">Апелляция</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {tab === 'appeals' && (
        <div className="space-y-3">
          {appeals.length === 0 ? (
            <p className="text-slate-500">Нет апелляций</p>
          ) : (
            appeals.map((v) => (
              <Card key={v.id}>
                <p className="font-medium">{v.offender}</p>
                <p className="text-sm text-slate-500">
                  {v.type} — {v.consequence}
                </p>
                <div className="mt-2 flex gap-2">
                  <button
                    type="button"
                    onClick={() => updateViolation(v.id, { status: 'Закрыто' })}
                    className="rounded bg-green-600 px-3 py-1 text-xs text-white"
                  >
                    Одобрить
                  </button>
                  <button
                    type="button"
                    onClick={() => updateViolation(v.id, { status: 'Активно' })}
                    className="rounded bg-red-600 px-3 py-1 text-xs text-white"
                  >
                    Отклонить
                  </button>
                </div>
              </Card>
            ))
          )}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Новое нарушение">
        <div className="space-y-3">
          <input
            type="date"
            value={form.date}
            onChange={(e) => setForm({ ...form, date: e.target.value })}
            className="w-full rounded-lg border px-3 py-2 dark:border-slate-600 dark:bg-slate-700"
          />
          <input
            placeholder="Нарушитель"
            value={form.offender}
            onChange={(e) => setForm({ ...form, offender: e.target.value })}
            className="w-full rounded-lg border px-3 py-2 dark:border-slate-600 dark:bg-slate-700"
          />
          <select
            value={form.type}
            onChange={(e) => setForm({ ...form, type: e.target.value as Violation['type'] })}
            className="w-full rounded-lg border px-3 py-2 dark:border-slate-600 dark:bg-slate-700"
          >
            <option value="Легкое">Легкое</option>
            <option value="Среднее">Среднее</option>
            <option value="Тяжелое">Тяжелое</option>
          </select>
          <p className="rounded-lg bg-slate-100 p-3 text-sm dark:bg-slate-900">
            Последствие: <strong>{VIOLATION_CONSEQUENCES[form.type]}</strong>
          </p>
          <button
            type="button"
            onClick={() => {
              if (!form.offender.trim()) return;
              addViolation(form);
              setModalOpen(false);
              setForm({
                date: new Date().toISOString().slice(0, 10),
                offender: '',
                type: 'Легкое',
                status: 'Активно',
              });
            }}
            className="w-full rounded-lg bg-indigo-600 py-2 text-white"
          >
            Добавить
          </button>
        </div>
      </Modal>
    </div>
  );
}
