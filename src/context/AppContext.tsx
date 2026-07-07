import {

  createContext,

  useCallback,

  useContext,

  useEffect,

  useMemo,

  useState,

  type ReactNode,

} from 'react';

import type {

  CouncilMember,

  Event,

  FileData,

  InventoryItem,

  MediaFeedback,

  Note,

  PersonalTask,

  Protocol,

  Script,

  SearchResult,

  Statistics,

  Task,

  TaskStatus,

  Violation,

  WorkshopName,

} from '../types';

import { WORKSHOPS } from '../types';

import { isSupabaseConfigured } from '../lib/supabase';

import { useAuth } from './AuthContext';

import * as api from '../services/api';

import { KEYS, load, save } from '../utils/storage';

import {

  defaultCouncil,

  defaultEvents,

  defaultNotes,

  defaultViolations,

  defaultWorkshops,

} from '../utils/seed';



interface ArchiveData {

  protocols: Protocol[];

  scripts: Script[];

  files: FileData[];

}



interface AppContextValue {

  loading: boolean;

  useBackend: boolean;

  darkMode: boolean;

  toggleDarkMode: () => void;

  searchQuery: string;

  setSearchQuery: (q: string) => void;

  searchResults: SearchResult[];

  council: CouncilMember[];

  addCouncilMember: (m: Omit<CouncilMember, 'id'>) => void;

  updateCouncilMember: (id: string, data: Partial<CouncilMember>) => void;

  deleteCouncilMember: (id: string) => void;

  workshops: Record<WorkshopName, Task[]>;

  addTask: (workshop: WorkshopName, task: Omit<Task, 'id' | 'createdAt' | 'workshop'>) => void;

  updateTask: (workshop: WorkshopName, id: string, data: Partial<Task>) => void;

  deleteTask: (workshop: WorkshopName, id: string) => void;

  moveTask: (workshop: WorkshopName, id: string, status: TaskStatus) => void;

  events: Event[];

  addEvent: (e: Omit<Event, 'id'>) => void;

  updateEvent: (id: string, data: Partial<Event>) => void;

  toggleChecklistItem: (eventId: string, itemId: string) => void;

  violations: Violation[];

  addViolation: (v: Omit<Violation, 'id' | 'consequence'>) => void;

  updateViolation: (id: string, data: Partial<Violation>) => void;

  notes: Note[];

  addNote: (text: string, tag: Note['tag']) => void;

  convertNoteToTask: (noteId: string, workshop: WorkshopName) => void;

  archive: ArchiveData;

  addProtocol: (p: Omit<Protocol, 'id'>) => void;

  addScript: (s: Omit<Script, 'id'>) => void;

  addFile: (f: Omit<FileData, 'id' | 'uploadedAt'>) => void;

  uploadArchiveFile: (file: File) => Promise<void>;

  personalTask: PersonalTask;

  setPersonalTask: (data: Partial<PersonalTask>) => void;

  stats: Statistics;

  updateTimeTracker: (tag: string, hours: number) => void;

  toggleSilenceDay: (date: string) => void;

  inventory: InventoryItem[];

  addInventoryItem: (item: Omit<InventoryItem, 'id'>) => void;

  updateInventoryItem: (id: string, data: Partial<InventoryItem>) => void;

  feedback: MediaFeedback[];

  addFeedback: (text: string, author: string) => void;

  emergencyDecision: (text: string) => void;

}



const AppContext = createContext<AppContextValue | null>(null);



export function AppProvider({ children }: { children: ReactNode }) {

  const useBackend = isSupabaseConfigured;

  const { user } = useAuth();

  const userId = user?.id;



  const [loading, setLoading] = useState(useBackend);

  const [darkMode, setDarkMode] = useState(() => (useBackend ? false : load(KEYS.theme, false)));

  const [searchQuery, setSearchQuery] = useState('');

  const [council, setCouncil] = useState(() => (useBackend ? [] : load(KEYS.council, defaultCouncil)));

  const [workshops, setWorkshops] = useState<Record<WorkshopName, Task[]>>(() =>
    useBackend ? api.emptyWorkshops() : load(KEYS.workshops, defaultWorkshops()),
  );

  const [events, setEvents] = useState(() => (useBackend ? [] : load(KEYS.events, defaultEvents)));

  const [violations, setViolations] = useState(() =>

    useBackend ? [] : load(KEYS.violations, defaultViolations),

  );

  const [notes, setNotes] = useState(() => (useBackend ? [] : load(KEYS.notes, defaultNotes)));

  const [archive, setArchive] = useState<ArchiveData>(() =>

    useBackend ? { protocols: [], scripts: [], files: [] } : load(KEYS.archive, { protocols: [], scripts: [], files: [] }),

  );

  const [personalTask, setPersonalTaskState] = useState<PersonalTask>(() =>

    useBackend ? { text: '', done: false } : load(KEYS.personal, { text: '', done: false }),

  );

  const [stats, setStats] = useState<Statistics>(() =>

    useBackend

      ? { timeTrackers: [], silenceDays: [] }

      : load(KEYS.stats, {

          timeTrackers: [

            { tag: 'Соцсети', hours: 5 },

            { tag: 'Игры', hours: 8 },

            { tag: 'Прокрастинация', hours: 3 },

          ],

          silenceDays: [],

        }),

  );

  const [inventory, setInventory] = useState<InventoryItem[]>(() =>

    useBackend ? [] : load(KEYS.inventory, [

      { id: '1', name: 'Краска акриловая', quantity: 12 },

      { id: '2', name: 'Кисти', quantity: 8 },

    ]),

  );

  const [feedback, setFeedback] = useState<MediaFeedback[]>(() =>

    useBackend ? [] : load(KEYS.feedback, []),

  );



  // Загрузка данных из Supabase

  useEffect(() => {

    if (!useBackend || !userId) {

      if (useBackend) setLoading(false);

      return;

    }



    setLoading(true);

    api

      .fetchAllData(userId)

      .then((data) => {

        setCouncil(data.council);

        setWorkshops(data.workshops);

        setEvents(data.events);

        setViolations(data.violations);

        setNotes(data.notes);

        setArchive(data.archive);

        setPersonalTaskState(data.personalTask);

        setDarkMode(data.darkMode);

        setStats(data.stats);

        setInventory(data.inventory);

        setFeedback(data.feedback);

      })

      .catch(console.error)

      .finally(() => setLoading(false));

  }, [useBackend, userId]);



  useEffect(() => {

    document.documentElement.classList.toggle('dark', darkMode);

    if (!useBackend) save(KEYS.theme, darkMode);

    else if (userId) api.saveUserSettings(userId, { darkMode }).catch(console.error);

  }, [darkMode, useBackend, userId]);



  useEffect(() => {

    if (!useBackend) save(KEYS.council, council);

  }, [council, useBackend]);

  useEffect(() => {

    if (!useBackend) save(KEYS.workshops, workshops);

  }, [workshops, useBackend]);

  useEffect(() => {

    if (!useBackend) save(KEYS.events, events);

  }, [events, useBackend]);

  useEffect(() => {

    if (!useBackend) save(KEYS.violations, violations);

  }, [violations, useBackend]);

  useEffect(() => {

    if (!useBackend) save(KEYS.notes, notes);

  }, [notes, useBackend]);

  useEffect(() => {

    if (!useBackend) save(KEYS.archive, archive);

  }, [archive, useBackend]);

  useEffect(() => {

    if (!useBackend) save(KEYS.personal, personalTask);

    else if (userId) api.saveUserSettings(userId, { personalTask }).catch(console.error);

  }, [personalTask, useBackend, userId]);

  useEffect(() => {

    if (!useBackend) save(KEYS.stats, stats);

  }, [stats, useBackend]);

  useEffect(() => {

    if (!useBackend) save(KEYS.inventory, inventory);

  }, [inventory, useBackend]);

  useEffect(() => {

    if (!useBackend) save(KEYS.feedback, feedback);

  }, [feedback, useBackend]);



  const toggleDarkMode = useCallback(() => setDarkMode((d) => !d), []);



  const addCouncilMember = useCallback(

    (m: Omit<CouncilMember, 'id'>) => {

      if (useBackend) {

        api.createCouncilMember(m).then((created) => setCouncil((prev) => [...prev, created])).catch(console.error);

        return;

      }

      setCouncil((prev) => [...prev, { ...m, id: crypto.randomUUID() }]);

    },

    [useBackend],

  );



  const updateCouncilMember = useCallback(

    (id: string, data: Partial<CouncilMember>) => {

      setCouncil((prev) => prev.map((m) => (m.id === id ? { ...m, ...data } : m)));

      if (useBackend) api.updateCouncilMemberDb(id, data).catch(console.error);

    },

    [useBackend],

  );



  const deleteCouncilMember = useCallback(

    (id: string) => {

      setCouncil((prev) => prev.filter((m) => m.id !== id));

      if (useBackend) api.deleteCouncilMemberDb(id).catch(console.error);

    },

    [useBackend],

  );



  const addTask = useCallback(

    (workshop: WorkshopName, task: Omit<Task, 'id' | 'createdAt' | 'workshop'>) => {

      if (useBackend) {

        api.createTask(workshop, task).then((created) => {

          setWorkshops((prev) => ({ ...prev, [workshop]: [...prev[workshop], created] }));

        }).catch(console.error);

        return;

      }

      setWorkshops((prev) => ({

        ...prev,

        [workshop]: [

          ...prev[workshop],

          { ...task, id: crypto.randomUUID(), workshop, createdAt: new Date().toISOString() },

        ],

      }));

    },

    [useBackend],

  );



  const updateTask = useCallback(

    (workshop: WorkshopName, id: string, data: Partial<Task>) => {

      setWorkshops((prev) => ({

        ...prev,

        [workshop]: prev[workshop].map((t) => (t.id === id ? { ...t, ...data } : t)),

      }));

      if (useBackend) api.updateTaskDb(id, data).catch(console.error);

    },

    [useBackend],

  );



  const deleteTask = useCallback(

    (workshop: WorkshopName, id: string) => {

      setWorkshops((prev) => ({

        ...prev,

        [workshop]: prev[workshop].filter((t) => t.id !== id),

      }));

      if (useBackend) api.deleteTaskDb(id).catch(console.error);

    },

    [useBackend],

  );



  const moveTask = useCallback(

    (workshop: WorkshopName, id: string, status: TaskStatus) => {

      const closedAt = status === 'Готово' ? new Date().toISOString() : undefined;

      setWorkshops((prev) => ({

        ...prev,

        [workshop]: prev[workshop].map((t) =>

          t.id === id ? { ...t, status, closedAt } : t,

        ),

      }));

      if (useBackend) api.updateTaskDb(id, { status, closedAt }).catch(console.error);

    },

    [useBackend],

  );



  const addEvent = useCallback((e: Omit<Event, 'id'>) => {

    setEvents((prev) => [...prev, { ...e, id: crypto.randomUUID() }]);

  }, []);



  const updateEvent = useCallback((id: string, data: Partial<Event>) => {

    setEvents((prev) => prev.map((ev) => (ev.id === id ? { ...ev, ...data } : ev)));

  }, []);



  const toggleChecklistItem = useCallback(

    (eventId: string, itemId: string) => {

      let newDone = false;

      setEvents((prev) =>

        prev.map((e) => {

          if (e.id !== eventId) return e;

          return {

            ...e,

            checklist: e.checklist.map((c) => {

              if (c.id !== itemId) return c;

              newDone = !c.done;

              return { ...c, done: newDone };

            }),

          };

        }),

      );

      if (useBackend) api.toggleChecklistItemDb(eventId, itemId, newDone).catch(console.error);

    },

    [useBackend],

  );



  const addViolation = useCallback(

    (v: Omit<Violation, 'id' | 'consequence'>) => {

      if (useBackend) {

        api.createViolation(v).then((created) => setViolations((prev) => [...prev, created])).catch(console.error);

        return;

      }

      const consequences = {

        Легкое: 'Предупреждение',

        Среднее: 'Общественные работы 2 часа',

        Тяжелое: 'Исключение из объединения на 1 месяц',

      };

      setViolations((prev) => [

        ...prev,

        { ...v, id: crypto.randomUUID(), consequence: consequences[v.type] },

      ]);

    },

    [useBackend],

  );



  const updateViolation = useCallback(

    (id: string, data: Partial<Violation>) => {

      setViolations((prev) => prev.map((v) => (v.id === id ? { ...v, ...data } : v)));

      if (useBackend) api.updateViolationDb(id, data).catch(console.error);

    },

    [useBackend],

  );



  const addNote = useCallback(

    (text: string, tag: Note['tag']) => {

      if (useBackend) {

        api.createNote(text, tag, userId).then((created) => setNotes((prev) => [created, ...prev])).catch(console.error);

        return;

      }

      setNotes((prev) => [

        { id: crypto.randomUUID(), text, tag, createdAt: new Date().toISOString(), convertedToTask: false },

        ...prev,

      ]);

    },

    [useBackend, userId],

  );



  const convertNoteToTask = useCallback(

    (noteId: string, workshop: WorkshopName) => {

      const note = notes.find((n) => n.id === noteId);

      if (!note) return;

      const taskData = {

        title: note.text.slice(0, 80),

        description: note.text,

        assignee: '',

        deadline: '',

        priority: 'Medium' as const,

        status: 'Надо начать' as const,

      };

      if (useBackend) {

        api.createTask(workshop, taskData).then((created) => {

          setWorkshops((prev) => ({ ...prev, [workshop]: [...prev[workshop], created] }));

          api.markNoteConverted(noteId).catch(console.error);

          setNotes((prev) => prev.map((n) => (n.id === noteId ? { ...n, convertedToTask: true } : n)));

        }).catch(console.error);

        return;

      }

      setWorkshops((prev) => ({

        ...prev,

        [workshop]: [

          ...prev[workshop],

          { ...taskData, id: crypto.randomUUID(), workshop, createdAt: new Date().toISOString() },

        ],

      }));

      setNotes((prev) => prev.map((n) => (n.id === noteId ? { ...n, convertedToTask: true } : n)));

    },

    [notes, useBackend],

  );



  const addProtocol = useCallback(

    (p: Omit<Protocol, 'id'>) => {

      if (useBackend) {

        api.createProtocol(p).then((created) => {

          setArchive((prev) => ({ ...prev, protocols: [...prev.protocols, created] }));

        }).catch(console.error);

        return;

      }

      setArchive((prev) => ({

        ...prev,

        protocols: [...prev.protocols, { ...p, id: crypto.randomUUID() }],

      }));

    },

    [useBackend],

  );



  const addScript = useCallback(

    (s: Omit<Script, 'id'>) => {

      if (useBackend) {

        api.createScript(s).then((created) => {

          setArchive((prev) => ({ ...prev, scripts: [...prev.scripts, created] }));

        }).catch(console.error);

        return;

      }

      setArchive((prev) => ({

        ...prev,

        scripts: [...prev.scripts, { ...s, id: crypto.randomUUID() }],

      }));

    },

    [useBackend],

  );



  const addFile = useCallback(

    (f: Omit<FileData, 'id' | 'uploadedAt'>) => {

      setArchive((prev) => ({

        ...prev,

        files: [...prev.files, { ...f, id: crypto.randomUUID(), uploadedAt: new Date().toISOString() }],

      }));

    },

    [],

  );



  const uploadArchiveFile = useCallback(

    async (file: File) => {

      if (!useBackend || !userId) {

        const reader = new FileReader();

        return new Promise<void>((resolve) => {

          reader.onload = () => {

            addFile({ name: file.name, type: file.type, data: reader.result as string });

            resolve();

          };

          reader.readAsDataURL(file);

        });

      }

      const uploaded = await api.uploadArchiveFile(file, userId);

      setArchive((prev) => ({ ...prev, files: [uploaded, ...prev.files] }));

    },

    [useBackend, userId, addFile],

  );



  const setPersonalTask = useCallback((data: Partial<PersonalTask>) => {

    setPersonalTaskState((prev) => ({ ...prev, ...data }));

  }, []);



  const updateTimeTracker = useCallback(

    (tag: string, hours: number) => {

      setStats((prev) => ({

        ...prev,

        timeTrackers: prev.timeTrackers.map((t) => (t.tag === tag ? { ...t, hours } : t)),

      }));

      if (useBackend) api.updateTimeTrackerDb(tag, hours).catch(console.error);

    },

    [useBackend],

  );



  const toggleSilenceDay = useCallback(

    (date: string) => {

      const exists = stats.silenceDays.includes(date);

      setStats((prev) => ({

        ...prev,

        silenceDays: exists ? prev.silenceDays.filter((d) => d !== date) : [...prev.silenceDays, date],

      }));

      if (useBackend) {

        (exists ? api.removeSilenceDay(date) : api.addSilenceDay(date)).catch(console.error);

      }

    },

    [useBackend, stats.silenceDays],

  );



  const addInventoryItem = useCallback(

    (item: Omit<InventoryItem, 'id'>) => {

      if (useBackend) {

        api.createInventoryItem(item).then((created) => setInventory((prev) => [...prev, created])).catch(console.error);

        return;

      }

      setInventory((prev) => [...prev, { ...item, id: crypto.randomUUID() }]);

    },

    [useBackend],

  );



  const updateInventoryItem = useCallback(

    (id: string, data: Partial<InventoryItem>) => {

      setInventory((prev) => prev.map((i) => (i.id === id ? { ...i, ...data } : i)));

      if (useBackend && data.quantity !== undefined) {

        api.updateInventoryItemDb(id, data.quantity).catch(console.error);

      }

    },

    [useBackend],

  );



  const addFeedback = useCallback(

    (text: string, author: string) => {

      if (useBackend) {

        api.createFeedback(text, author).then((created) => setFeedback((prev) => [created, ...prev])).catch(console.error);

        return;

      }

      setFeedback((prev) => [

        { id: crypto.randomUUID(), text, author, date: new Date().toISOString() },

        ...prev,

      ]);

    },

    [useBackend],

  );



  const emergencyDecision = useCallback(

    (text: string) => {

      addProtocol({

        title: 'Экстренное решение',

        date: new Date().toISOString().slice(0, 10),

        content: text,

      });

    },

    [addProtocol],

  );



  const searchResults = useMemo((): SearchResult[] => {

    const q = searchQuery.trim().toLowerCase();

    if (!q) return [];

    const results: SearchResult[] = [];



    council.forEach((m) => {

      if (m.name.toLowerCase().includes(q) || m.role.toLowerCase().includes(q)) {

        results.push({ type: 'Совет', id: m.id, title: `${m.role}: ${m.name}`, path: '/council' });

      }

    });



    WORKSHOPS.forEach((w) => {

      workshops[w].forEach((t) => {

        if (t.title.toLowerCase().includes(q) || t.description.toLowerCase().includes(q)) {

          results.push({ type: 'Цех', id: t.id, title: `[${w}] ${t.title}`, path: '/workshops' });

        }

      });

    });



    events.forEach((e) => {

      if (e.title.toLowerCase().includes(q)) {

        results.push({ type: 'Мероприятие', id: e.id, title: e.title, path: `/events/${e.id}` });

      }

    });



    violations.forEach((v) => {

      if (v.offender.toLowerCase().includes(q)) {

        results.push({ type: 'Нарушение', id: v.id, title: v.offender, path: '/code' });

      }

    });



    notes.forEach((n) => {

      if (n.text.toLowerCase().includes(q)) {

        results.push({ type: 'Заметка', id: n.id, title: n.text.slice(0, 50), path: '/notes' });

      }

    });



    return results.slice(0, 12);

  }, [searchQuery, council, workshops, events, violations, notes]);



  const value: AppContextValue = {

    loading,

    useBackend,

    darkMode,

    toggleDarkMode,

    searchQuery,

    setSearchQuery,

    searchResults,

    council,

    addCouncilMember,

    updateCouncilMember,

    deleteCouncilMember,

    workshops,

    addTask,

    updateTask,

    deleteTask,

    moveTask,

    events,

    addEvent,

    updateEvent,

    toggleChecklistItem,

    violations,

    addViolation,

    updateViolation,

    notes,

    addNote,

    convertNoteToTask,

    archive,

    addProtocol,

    addScript,

    addFile,

    uploadArchiveFile,

    personalTask,

    setPersonalTask,

    stats,

    updateTimeTracker,

    toggleSilenceDay,

    inventory,

    addInventoryItem,

    updateInventoryItem,

    feedback,

    addFeedback,

    emergencyDecision,

  };



  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;

}



export function useApp() {

  const ctx = useContext(AppContext);

  if (!ctx) throw new Error('useApp must be used within AppProvider');

  return ctx;

}


