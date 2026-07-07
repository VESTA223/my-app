import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { WORKSHOPS, type WorkshopName } from '../types';
import { useApp } from '../context/AppContext';
import KanbanBoard from '../components/KanbanBoard';
import Card from '../components/Card';

export default function Workshops() {
  const [searchParams, setSearchParams] = useSearchParams();
  const tabParam = searchParams.get('tab');
  const initialTab =
    tabParam && WORKSHOPS.includes(tabParam as WorkshopName)
      ? (tabParam as WorkshopName)
      : 'Событийный';
  const [tab, setTab] = useState<WorkshopName>(initialTab);
  const {
    inventory,
    addInventoryItem,
    updateInventoryItem,
    feedback,
    addFeedback,
  } = useApp();
  const [invName, setInvName] = useState('');
  const [invQty, setInvQty] = useState(1);
  const [fbText, setFbText] = useState('');
  const [fbAuthor, setFbAuthor] = useState('');

  useEffect(() => {
    if (tabParam && WORKSHOPS.includes(tabParam as WorkshopName)) {
      setTab(tabParam as WorkshopName);
    }
  }, [tabParam]);

  const selectTab = (w: WorkshopName) => {
    setTab(w);
    setSearchParams({ tab: w }, { replace: true });
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Цеха</h1>

      <div className="flex flex-wrap gap-2">
        {WORKSHOPS.map((w) => (
          <button
            key={w}
            type="button"
            onClick={() => selectTab(w)}
            className={`rounded-lg px-4 py-2 text-sm transition ${
              tab === w
                ? 'bg-indigo-600 text-white'
                : 'bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
            }`}
          >
            {w}
          </button>
        ))}
      </div>

      <KanbanBoard workshop={tab} />

      {tab === 'Мастерская' && (
        <Card title="Инвентарь мастерской">
          <form
            className="mb-4 flex flex-wrap gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              if (!invName.trim()) return;
              addInventoryItem({ name: invName.trim(), quantity: invQty });
              setInvName('');
              setInvQty(1);
            }}
          >
            <input
              value={invName}
              onChange={(e) => setInvName(e.target.value)}
              placeholder="Название"
              className="flex-1 rounded-lg border px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-800"
            />
            <input
              type="number"
              min={0}
              value={invQty}
              onChange={(e) => setInvQty(Number(e.target.value))}
              className="w-20 rounded-lg border px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-800"
            />
            <button type="submit" className="rounded-lg bg-indigo-600 px-4 py-2 text-sm text-white">
              Добавить
            </button>
          </form>
          <ul className="space-y-2">
            {inventory.map((item) => (
              <li
                key={item.id}
                className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 dark:bg-slate-900/50"
              >
                <span>{item.name}</span>
                <input
                  type="number"
                  min={0}
                  value={item.quantity}
                  onChange={(e) =>
                    updateInventoryItem(item.id, { quantity: Number(e.target.value) })
                  }
                  className="w-16 rounded border px-2 py-1 text-sm dark:border-slate-600 dark:bg-slate-800"
                />
              </li>
            ))}
          </ul>
        </Card>
      )}

      {tab === 'Медиа' && (
        <Card title="Обратная связь">
          <form
            className="mb-4 space-y-2"
            onSubmit={(e) => {
              e.preventDefault();
              if (!fbText.trim()) return;
              addFeedback(fbText.trim(), fbAuthor.trim() || 'Аноним');
              setFbText('');
              setFbAuthor('');
            }}
          >
            <input
              value={fbAuthor}
              onChange={(e) => setFbAuthor(e.target.value)}
              placeholder="Автор"
              className="w-full rounded-lg border px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-800"
            />
            <textarea
              value={fbText}
              onChange={(e) => setFbText(e.target.value)}
              placeholder="Отзыв или предложение..."
              rows={3}
              className="w-full rounded-lg border px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-800"
            />
            <button type="submit" className="rounded-lg bg-indigo-600 px-4 py-2 text-sm text-white">
              Отправить
            </button>
          </form>
          <ul className="space-y-3">
            {feedback.map((f) => (
              <li key={f.id} className="rounded-lg border border-slate-200 p-3 dark:border-slate-700">
                <p className="text-sm font-medium">{f.author}</p>
                <p className="text-sm text-slate-600 dark:text-slate-400">{f.text}</p>
                <p className="mt-1 text-xs text-slate-400">
                  {new Date(f.date).toLocaleDateString('ru-RU')}
                </p>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}
