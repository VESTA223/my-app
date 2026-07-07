import { useState } from 'react';
import type { CouncilMember } from '../types';
import { useApp } from '../context/AppContext';
import Card from '../components/Card';
import Modal from '../components/Modal';

const emptyMember: Omit<CouncilMember, 'id'> = {
  name: '',
  role: '',
  termEnd: '',
  status: 'Активен',
};

export default function Council() {
  const { council, addCouncilMember, updateCouncilMember, deleteCouncilMember, emergencyDecision } =
    useApp();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<CouncilMember | null>(null);
  const [form, setForm] = useState(emptyMember);
  const [emergencyOpen, setEmergencyOpen] = useState(false);
  const [emergencyText, setEmergencyText] = useState('');

  const leader = council.find((m) => m.role === 'Лидер');

  const openCreate = () => {
    setEditing(null);
    setForm(emptyMember);
    setModalOpen(true);
  };

  const openEdit = (m: CouncilMember) => {
    setEditing(m);
    setForm({ name: m.name, role: m.role, termEnd: m.termEnd, status: m.status });
    setModalOpen(true);
  };

  const handleSave = () => {
    if (!form.name.trim()) return;
    if (editing) {
      updateCouncilMember(editing.id, form);
    } else {
      addCouncilMember(form);
    }
    setModalOpen(false);
  };

  const statusColors = {
    Активен: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300',
    Отпуск: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300',
    Замена: 'bg-slate-100 text-slate-800 dark:bg-slate-700 dark:text-slate-300',
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold">Совет</h1>
        <div className="flex gap-2">
          {leader && (
            <button
              type="button"
              onClick={() => setEmergencyOpen(true)}
              className="rounded-lg bg-red-600 px-4 py-2 text-sm text-white hover:bg-red-700"
            >
              Экстренное решение
            </button>
          )}
          <button
            type="button"
            onClick={openCreate}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm text-white hover:bg-indigo-700"
          >
            + Член совета
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {council.map((m) => (
          <Card key={m.id} onClick={() => openEdit(m)}>
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-indigo-600 dark:text-indigo-400">{m.role}</p>
                <h3 className="text-lg font-semibold">{m.name}</h3>
                <p className="mt-1 text-sm text-slate-500">Срок: {m.termEnd}</p>
              </div>
              <span className={`rounded-full px-2 py-1 text-xs ${statusColors[m.status]}`}>
                {m.status}
              </span>
            </div>
          </Card>
        ))}
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Редактировать' : 'Новый член'}>
        <div className="space-y-3">
          <input
            placeholder="Имя"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="w-full rounded-lg border px-3 py-2 dark:border-slate-600 dark:bg-slate-700"
          />
          <input
            placeholder="Должность"
            value={form.role}
            onChange={(e) => setForm({ ...form, role: e.target.value })}
            className="w-full rounded-lg border px-3 py-2 dark:border-slate-600 dark:bg-slate-700"
          />
          <input
            type="date"
            value={form.termEnd}
            onChange={(e) => setForm({ ...form, termEnd: e.target.value })}
            className="w-full rounded-lg border px-3 py-2 dark:border-slate-600 dark:bg-slate-700"
          />
          <select
            value={form.status}
            onChange={(e) => setForm({ ...form, status: e.target.value as CouncilMember['status'] })}
            className="w-full rounded-lg border px-3 py-2 dark:border-slate-600 dark:bg-slate-700"
          >
            <option value="Активен">Активен</option>
            <option value="Отпуск">Отпуск</option>
            <option value="Замена">Замена</option>
          </select>
          <div className="flex gap-2 pt-2">
            <button
              type="button"
              onClick={handleSave}
              className="flex-1 rounded-lg bg-indigo-600 py-2 text-white hover:bg-indigo-700"
            >
              Сохранить
            </button>
            {editing && (
              <button
                type="button"
                onClick={() => {
                  deleteCouncilMember(editing.id);
                  setModalOpen(false);
                }}
                className="rounded-lg bg-red-600 px-4 py-2 text-white hover:bg-red-700"
              >
                Удалить
              </button>
            )}
          </div>
        </div>
      </Modal>

      <Modal open={emergencyOpen} onClose={() => setEmergencyOpen(false)} title="Экстренное решение">
        <textarea
          value={emergencyText}
          onChange={(e) => setEmergencyText(e.target.value)}
          placeholder="Текст решения..."
          rows={5}
          className="w-full rounded-lg border px-3 py-2 dark:border-slate-600 dark:bg-slate-700"
        />
        <button
          type="button"
          onClick={() => {
            if (emergencyText.trim()) {
              emergencyDecision(emergencyText.trim());
              setEmergencyText('');
              setEmergencyOpen(false);
            }
          }}
          className="mt-3 w-full rounded-lg bg-red-600 py-2 text-white hover:bg-red-700"
        >
          Зафиксировать в архиве
        </button>
      </Modal>
    </div>
  );
}
