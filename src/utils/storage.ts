const KEYS = {
  council: 'мы_совет',
  workshops: 'мы_цеха',
  events: 'мы_мероприятия',
  violations: 'мы_нарушения',
  notes: 'мы_заметки',
  archive: 'мы_архив',
  personal: 'мы_личная_задача',
  stats: 'мы_статистика',
  theme: 'мы_тема',
  inventory: 'мы_инвентарь',
  feedback: 'мы_обратная_связь',
} as const;

export function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function save<T>(key: string, value: T): void {
  localStorage.setItem(key, JSON.stringify(value));
}

export { KEYS };
