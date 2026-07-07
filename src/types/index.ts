export type WorkshopName =
  | 'Событийный'
  | 'Медиа'
  | 'Мастерская'
  | 'Спорт'
  | 'Образовательный'
  | 'Социальный';

export const WORKSHOPS: WorkshopName[] = [
  'Событийный',
  'Медиа',
  'Мастерская',
  'Спорт',
  'Образовательный',
  'Социальный',
];

export interface CouncilMember {
  id: string;
  name: string;
  role: string;
  termEnd: string;
  status: 'Активен' | 'Отпуск' | 'Замена';
}

export interface Task {
  id: string;
  workshop: WorkshopName;
  title: string;
  description: string;
  assignee: string;
  deadline: string;
  priority: 'High' | 'Medium' | 'Low';
  status: 'Надо начать' | 'В работе' | 'Готово';
  createdAt: string;
  closedAt?: string;
}

export interface EventChecklistItem {
  id: string;
  text: string;
  done: boolean;
  workshop?: WorkshopName;
}

export interface Event {
  id: string;
  title: string;
  date: string;
  description: string;
  checklist: EventChecklistItem[];
}

export interface Violation {
  id: string;
  date: string;
  offender: string;
  type: 'Легкое' | 'Среднее' | 'Тяжелое';
  consequence: string;
  status: 'Активно' | 'Закрыто' | 'Апелляция';
}

export interface Note {
  id: string;
  text: string;
  tag: 'Идея' | 'Проблема' | 'Вопрос_к_Совету' | 'Итог_встречи';
  createdAt: string;
  convertedToTask: boolean;
}

export interface Protocol {
  id: string;
  title: string;
  date: string;
  content: string;
}

export interface Script {
  id: string;
  title: string;
  content: string;
}

export interface FileData {
  id: string;
  name: string;
  type: string;
  data: string;
  uploadedAt: string;
}

export interface PersonalTask {
  text: string;
  done: boolean;
}

export interface TimeTracker {
  tag: string;
  hours: number;
}

export interface Statistics {
  timeTrackers: TimeTracker[];
  silenceDays: string[];
}

export interface InventoryItem {
  id: string;
  name: string;
  quantity: number;
}

export interface MediaFeedback {
  id: string;
  author: string;
  text: string;
  date: string;
}

export interface SearchResult {
  type: string;
  id: string;
  title: string;
  path: string;
}

export type TaskStatus = Task['status'];
