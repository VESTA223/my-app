import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import { useState, type ReactNode } from 'react';
import type { Task, TaskStatus, WorkshopName } from '../types';
import { useApp } from '../context/AppContext';
import Card from './Card';
import Modal from './Modal';

const COLUMNS: TaskStatus[] = ['Надо начать', 'В работе', 'Готово'];

const priorityColors = {
  High: 'border-l-red-500',
  Medium: 'border-l-yellow-500',
  Low: 'border-l-green-500',
};

function DraggableTask({
  task,
  workshop,
  onEdit,
}: {
  task: Task;
  workshop: WorkshopName;
  onEdit: (task: Task) => void;
}) {
  const dragId = `${workshop}::${task.id}`;
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({ id: dragId });
  const style = transform
    ? { transform: `translate(${transform.x}px, ${transform.y}px)`, opacity: isDragging ? 0.5 : 1 }
    : undefined;

  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners}>
      <Card className={`border-l-4 ${priorityColors[task.priority]} cursor-grab active:cursor-grabbing`}>
        <div className="flex items-start justify-between gap-2">
          <p className="font-medium">{task.title}</p>
          <button
            type="button"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation();
              onEdit(task);
            }}
            className="shrink-0 rounded p-1 text-xs text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-700"
            aria-label="Редактировать задачу"
          >
            ✏️
          </button>
        </div>
        {task.assignee && <p className="mt-1 text-xs text-slate-500">👤 {task.assignee}</p>}
        {task.deadline && <p className="mt-1 text-xs text-slate-500">📅 {task.deadline}</p>}
      </Card>
    </div>
  );
}

function DroppableColumn({
  status,
  children,
  count,
}: {
  status: TaskStatus;
  children: ReactNode;
  count: number;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: status });
  return (
    <div
      ref={setNodeRef}
      className={`rounded-xl p-3 transition ${
        isOver ? 'bg-indigo-100 dark:bg-indigo-900/30' : 'bg-slate-100 dark:bg-slate-900/50'
      }`}
    >
      <h3 className="mb-3 font-semibold text-slate-700 dark:text-slate-300">
        {status} ({count})
      </h3>
      <div className="flex min-h-[120px] flex-col gap-2">{children}</div>
    </div>
  );
}

interface KanbanBoardProps {
  workshop: WorkshopName;
}

const emptyForm = {
  title: '',
  description: '',
  assignee: '',
  deadline: '',
  priority: 'Medium' as Task['priority'],
};

export default function KanbanBoard({ workshop }: KanbanBoardProps) {
  const { workshops, moveTask, addTask, updateTask, deleteTask } = useApp();
  const tasks = workshops[workshop];
  const [activeId, setActiveId] = useState<string | null>(null);
  const [newTitle, setNewTitle] = useState('');
  const [editing, setEditing] = useState<Task | null>(null);
  const [form, setForm] = useState(emptyForm);

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 8 } }));

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveId(null);
    if (!over) return;
    const newStatus = over.id as TaskStatus;
    if (!COLUMNS.includes(newStatus)) return;
    const taskId = String(active.id).split('::')[1];
    moveTask(workshop, taskId, newStatus);
  };

  const activeTask = activeId
    ? tasks.find((t) => `${workshop}::${t.id}` === activeId)
    : undefined;

  const openEdit = (task: Task) => {
    setEditing(task);
    setForm({
      title: task.title,
      description: task.description,
      assignee: task.assignee,
      deadline: task.deadline,
      priority: task.priority,
    });
  };

  const handleSave = () => {
    if (!editing || !form.title.trim()) return;
    updateTask(workshop, editing.id, {
      title: form.title.trim(),
      description: form.description.trim(),
      assignee: form.assignee.trim(),
      deadline: form.deadline,
      priority: form.priority,
    });
    setEditing(null);
  };

  return (
    <div>
      <form
        className="mb-4 flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          if (!newTitle.trim()) return;
          addTask(workshop, {
            title: newTitle.trim(),
            description: '',
            assignee: '',
            deadline: '',
            priority: 'Medium',
            status: 'Надо начать',
          });
          setNewTitle('');
        }}
      >
        <input
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          placeholder="Новая задача..."
          className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-800"
        />
        <button
          type="submit"
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm text-white hover:bg-indigo-700"
        >
          Добавить
        </button>
      </form>

      <DndContext
        sensors={sensors}
        onDragStart={(e) => setActiveId(String(e.active.id))}
        onDragEnd={handleDragEnd}
      >
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          {COLUMNS.map((status) => {
            const columnTasks = tasks.filter((t) => t.status === status);
            return (
              <DroppableColumn key={status} status={status} count={columnTasks.length}>
                {columnTasks.map((task) => (
                  <DraggableTask key={task.id} task={task} workshop={workshop} onEdit={openEdit} />
                ))}
              </DroppableColumn>
            );
          })}
        </div>
        <DragOverlay>
          {activeTask ? (
            <Card className={`border-l-4 ${priorityColors[activeTask.priority]}`}>
              <p className="font-medium">{activeTask.title}</p>
            </Card>
          ) : null}
        </DragOverlay>
      </DndContext>

      <Modal open={!!editing} onClose={() => setEditing(null)} title="Редактировать задачу">
        <div className="space-y-3">
          <input
            placeholder="Название"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="w-full rounded-lg border px-3 py-2 dark:border-slate-600 dark:bg-slate-700"
          />
          <textarea
            placeholder="Описание"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            rows={3}
            className="w-full rounded-lg border px-3 py-2 dark:border-slate-600 dark:bg-slate-700"
          />
          <input
            placeholder="Исполнитель"
            value={form.assignee}
            onChange={(e) => setForm({ ...form, assignee: e.target.value })}
            className="w-full rounded-lg border px-3 py-2 dark:border-slate-600 dark:bg-slate-700"
          />
          <input
            type="date"
            value={form.deadline}
            onChange={(e) => setForm({ ...form, deadline: e.target.value })}
            className="w-full rounded-lg border px-3 py-2 dark:border-slate-600 dark:bg-slate-700"
          />
          <select
            value={form.priority}
            onChange={(e) => setForm({ ...form, priority: e.target.value as Task['priority'] })}
            className="w-full rounded-lg border px-3 py-2 dark:border-slate-600 dark:bg-slate-700"
          >
            <option value="High">Высокий</option>
            <option value="Medium">Средний</option>
            <option value="Low">Низкий</option>
          </select>
          <div className="flex gap-2 pt-2">
            <button
              type="button"
              onClick={handleSave}
              className="flex-1 rounded-lg bg-indigo-600 py-2 text-white hover:bg-indigo-700"
            >
              Сохранить
            </button>
            <button
              type="button"
              onClick={() => {
                if (editing) deleteTask(workshop, editing.id);
                setEditing(null);
              }}
              className="rounded-lg bg-red-600 px-4 py-2 text-white hover:bg-red-700"
            >
              Удалить
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
