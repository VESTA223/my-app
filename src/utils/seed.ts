import type {
  CouncilMember,
  Event,
  Note,
  Task,
  Violation,
  WorkshopName,
} from '../types';
import { WORKSHOPS } from '../types';

export const defaultCouncil: CouncilMember[] = [
  { id: '1', name: 'Алексей', role: 'Лидер', termEnd: '2026-12-01', status: 'Активен' },
  { id: '2', name: 'Мария', role: 'Заместитель', termEnd: '2026-12-01', status: 'Активен' },
  { id: '3', name: 'Дмитрий', role: 'Секретарь', termEnd: '2026-06-01', status: 'Активен' },
  { id: '4', name: 'Анна', role: 'Казначей', termEnd: '2026-06-01', status: 'Отпуск' },
];

export const defaultEvents: Event[] = [
  {
    id: '1',
    title: 'Открытие сезона',
    date: '2026-04-15',
    description: 'Торжественное открытие нового сезона объединения.',
    checklist: [
      { id: 'c1', text: 'Подготовить сценарий', done: false, workshop: 'Событийный' },
      { id: 'c2', text: 'Снять ролик-приглашение', done: true, workshop: 'Медиа' },
      { id: 'c3', text: 'Оформить зал', done: false, workshop: 'Мастерская' },
    ],
  },
  {
    id: '2',
    title: 'Спортивный турнир',
    date: '2026-05-20',
    description: 'Внутренний турнир между цехами.',
    checklist: [
      { id: 'c4', text: 'Составить расписание', done: false, workshop: 'Спорт' },
      { id: 'c5', text: 'Закупить призы', done: false, workshop: 'Социальный' },
    ],
  },
  {
    id: '3',
    title: 'Медиа-день',
    date: '2026-06-10',
    description: 'Мастер-классы по съёмке и монтажу.',
    checklist: [{ id: 'c6', text: 'Пригласить спикеров', done: false, workshop: 'Медиа' }],
  },
  {
    id: '4',
    title: 'Образовательный форум',
    date: '2026-09-05',
    description: 'Лекции и воркшопы от участников.',
    checklist: [{ id: 'c7', text: 'Собрать темы', done: false, workshop: 'Образовательный' }],
  },
  {
    id: '5',
    title: 'Благотворительная акция',
    date: '2026-10-12',
    description: 'Сбор помощи для нуждающихся.',
    checklist: [{ id: 'c8', text: 'Найти партнёров', done: false, workshop: 'Социальный' }],
  },
  {
    id: '6',
    title: 'Новогодний бал',
    date: '2026-12-28',
    description: 'Итоговое мероприятие года.',
    checklist: [
      { id: 'c9', text: 'Репетиции', done: false, workshop: 'Событийный' },
      { id: 'c10', text: 'Декорации', done: false, workshop: 'Мастерская' },
    ],
  },
];

export const defaultViolations: Violation[] = [
  {
    id: '1',
    date: '2026-03-01',
    offender: 'Иван',
    type: 'Легкое',
    consequence: 'Предупреждение',
    status: 'Закрыто',
  },
  {
    id: '2',
    date: '2026-03-10',
    offender: 'Пётр',
    type: 'Среднее',
    consequence: 'Общественные работы 2 часа',
    status: 'Активно',
  },
];

export const defaultNotes: Note[] = [
  {
    id: '1',
    text: 'Провести встречу с родителями новичков',
    tag: 'Идея',
    createdAt: '2026-03-15T10:00:00',
    convertedToTask: false,
  },
];

function makeTask(
  workshop: WorkshopName,
  title: string,
  status: Task['status'] = 'Надо начать',
): Task {
  return {
    id: crypto.randomUUID(),
    workshop,
    title,
    description: '',
    assignee: '',
    deadline: '',
    priority: 'Medium',
    status,
    createdAt: new Date().toISOString(),
  };
}

export function defaultWorkshops(): Record<WorkshopName, Task[]> {
  const map = {} as Record<WorkshopName, Task[]>;
  WORKSHOPS.forEach((w) => {
    map[w] = [
      makeTask(w, `Задача ${w} — планирование`),
      makeTask(w, `Задача ${w} — в процессе`, 'В работе'),
    ];
  });
  return map;
}

export const VIOLATION_CONSEQUENCES: Record<Violation['type'], string> = {
  Легкое: 'Предупреждение',
  Среднее: 'Общественные работы 2 часа',
  Тяжелое: 'Исключение из объединения на 1 месяц',
};
