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
  Statistics,
  Task,
  TaskStatus,
  Violation,
  WorkshopName,
} from '../types';
import { WORKSHOPS } from '../types';
import { VIOLATION_CONSEQUENCES } from '../utils/seed';
import { supabase } from '../lib/supabase';

function requireClient() {
  if (!supabase) throw new Error('Supabase не настроен');
  return supabase;
}

// --- Маппинг строк БД → типы приложения ---

function mapCouncil(row: Record<string, unknown>): CouncilMember {
  return {
    id: row.id as string,
    name: row.name as string,
    role: row.role as string,
    termEnd: (row.term_end as string) ?? '',
    status: row.status as CouncilMember['status'],
  };
}

function mapTask(row: Record<string, unknown>): Task {
  return {
    id: row.id as string,
    workshop: row.workshop as WorkshopName,
    title: row.title as string,
    description: (row.description as string) ?? '',
    assignee: (row.assignee as string) ?? '',
    deadline: (row.deadline as string) ?? '',
    priority: row.priority as Task['priority'],
    status: row.status as TaskStatus,
    createdAt: row.created_at as string,
    closedAt: (row.closed_at as string) ?? undefined,
  };
}

function mapViolation(row: Record<string, unknown>): Violation {
  return {
    id: row.id as string,
    date: row.violation_date as string,
    offender: row.offender as string,
    type: row.type as Violation['type'],
    consequence: row.consequence as string,
    status: row.status as Violation['status'],
  };
}

function mapNote(row: Record<string, unknown>): Note {
  return {
    id: row.id as string,
    text: row.text as string,
    tag: row.tag as Note['tag'],
    createdAt: row.created_at as string,
    convertedToTask: row.converted_to_task as boolean,
  };
}

function mapProtocol(row: Record<string, unknown>): Protocol {
  return {
    id: row.id as string,
    title: row.title as string,
    date: row.protocol_date as string,
    content: (row.content as string) ?? '',
  };
}

function mapScript(row: Record<string, unknown>): Script {
  return {
    id: row.id as string,
    title: row.title as string,
    content: (row.content as string) ?? '',
  };
}

export function emptyWorkshops(): Record<WorkshopName, Task[]> {
  return Object.fromEntries(WORKSHOPS.map((w) => [w, [] as Task[]])) as unknown as Record<
    WorkshopName,
    Task[]
  >;
}

export interface AppData {
  council: CouncilMember[];
  workshops: Record<WorkshopName, Task[]>;
  events: Event[];
  violations: Violation[];
  notes: Note[];
  archive: { protocols: Protocol[]; scripts: Script[]; files: FileData[] };
  personalTask: PersonalTask;
  darkMode: boolean;
  stats: Statistics;
  inventory: InventoryItem[];
  feedback: MediaFeedback[];
}

export async function fetchAllData(userId: string): Promise<AppData> {
  const db = requireClient();

  const [
    councilRes,
    tasksRes,
    eventsRes,
    checklistRes,
    violationsRes,
    notesRes,
    protocolsRes,
    scriptsRes,
    filesRes,
    settingsRes,
    trackersRes,
    silenceRes,
    inventoryRes,
    feedbackRes,
  ] = await Promise.all([
    db.from('council_members').select('*').order('created_at'),
    db.from('tasks').select('*').order('created_at'),
    db.from('events').select('*').order('event_date'),
    db.from('event_checklist_items').select('*').order('sort_order'),
    db.from('violations').select('*').order('created_at', { ascending: false }),
    db.from('notes').select('*').order('created_at', { ascending: false }),
    db.from('protocols').select('*').order('protocol_date', { ascending: false }),
    db.from('scripts').select('*').order('created_at', { ascending: false }),
    db.from('archive_files').select('*').order('uploaded_at', { ascending: false }),
    db.from('user_settings').select('*').eq('user_id', userId).maybeSingle(),
    db.from('time_trackers').select('*').order('tag'),
    db.from('silence_days').select('day'),
    db.from('inventory_items').select('*').order('name'),
    db.from('media_feedback').select('*').order('created_at', { ascending: false }),
  ]);

  const firstError = [
    councilRes, tasksRes, eventsRes, checklistRes, violationsRes, notesRes,
    protocolsRes, scriptsRes, filesRes, trackersRes, silenceRes, inventoryRes, feedbackRes,
  ].find((r) => r.error);
  if (firstError?.error) throw firstError.error;

  const workshops = emptyWorkshops();
  (tasksRes.data ?? []).forEach((row) => {
    const task = mapTask(row);
    workshops[task.workshop].push(task);
  });

  const checklistByEvent = new Map<string, Event['checklist']>();
  (checklistRes.data ?? []).forEach((row) => {
    const eventId = row.event_id as string;
    const items = checklistByEvent.get(eventId) ?? [];
    items.push({
      id: row.id as string,
      text: row.text as string,
      done: row.done as boolean,
      workshop: (row.workshop as WorkshopName) ?? undefined,
    });
    checklistByEvent.set(eventId, items);
  });

  const events: Event[] = (eventsRes.data ?? []).map((row) => ({
    id: row.id as string,
    title: row.title as string,
    date: row.event_date as string,
    description: (row.description as string) ?? '',
    checklist: checklistByEvent.get(row.id as string) ?? [],
  }));

  const files: FileData[] = await Promise.all(
    (filesRes.data ?? []).map(async (row) => {
      const { data: signed } = await db.storage
        .from('archive-media')
        .createSignedUrl(row.storage_path as string, 3600);
      return {
        id: row.id as string,
        name: row.name as string,
        type: row.mime_type as string,
        data: signed?.signedUrl ?? '',
        uploadedAt: row.uploaded_at as string,
      };
    }),
  );

  const settings = settingsRes.data;

  return {
    council: (councilRes.data ?? []).map(mapCouncil),
    workshops,
    events,
    violations: (violationsRes.data ?? []).map(mapViolation),
    notes: (notesRes.data ?? []).map(mapNote),
    archive: {
      protocols: (protocolsRes.data ?? []).map(mapProtocol),
      scripts: (scriptsRes.data ?? []).map(mapScript),
      files,
    },
    personalTask: {
      text: (settings?.personal_task_text as string) ?? '',
      done: (settings?.personal_task_done as boolean) ?? false,
    },
    darkMode: (settings?.dark_mode as boolean) ?? false,
    stats: {
      timeTrackers: (trackersRes.data ?? []).map((r) => ({
        tag: r.tag as string,
        hours: Number(r.hours),
      })),
      silenceDays: (silenceRes.data ?? []).map((r) => r.day as string),
    },
    inventory: (inventoryRes.data ?? []).map((r) => ({
      id: r.id as string,
      name: r.name as string,
      quantity: r.quantity as number,
    })),
    feedback: (feedbackRes.data ?? []).map((r) => ({
      id: r.id as string,
      author: r.author as string,
      text: r.text as string,
      date: r.created_at as string,
    })),
  };
}

// --- CRUD ---

export async function createCouncilMember(m: Omit<CouncilMember, 'id'>): Promise<CouncilMember> {
  const db = requireClient();
  const { data, error } = await db
    .from('council_members')
    .insert({
      name: m.name,
      role: m.role,
      term_end: m.termEnd || null,
      status: m.status,
    })
    .select()
    .single();
  if (error) throw error;
  return mapCouncil(data);
}

export async function updateCouncilMemberDb(id: string, m: Partial<CouncilMember>): Promise<void> {
  const db = requireClient();
  const patch: Record<string, unknown> = {};
  if (m.name !== undefined) patch.name = m.name;
  if (m.role !== undefined) patch.role = m.role;
  if (m.termEnd !== undefined) patch.term_end = m.termEnd || null;
  if (m.status !== undefined) patch.status = m.status;
  const { error } = await db.from('council_members').update(patch).eq('id', id);
  if (error) throw error;
}

export async function deleteCouncilMemberDb(id: string): Promise<void> {
  const { error } = await requireClient().from('council_members').delete().eq('id', id);
  if (error) throw error;
}

export async function createTask(
  workshop: WorkshopName,
  task: Omit<Task, 'id' | 'createdAt' | 'workshop'>,
): Promise<Task> {
  const db = requireClient();
  const { data, error } = await db
    .from('tasks')
    .insert({
      workshop,
      title: task.title,
      description: task.description,
      assignee: task.assignee,
      deadline: task.deadline || null,
      priority: task.priority,
      status: task.status,
    })
    .select()
    .single();
  if (error) throw error;
  return mapTask(data);
}

export async function updateTaskDb(id: string, task: Partial<Task>): Promise<void> {
  const db = requireClient();
  const patch: Record<string, unknown> = {};
  if (task.title !== undefined) patch.title = task.title;
  if (task.description !== undefined) patch.description = task.description;
  if (task.assignee !== undefined) patch.assignee = task.assignee;
  if (task.deadline !== undefined) patch.deadline = task.deadline || null;
  if (task.priority !== undefined) patch.priority = task.priority;
  if (task.status !== undefined) patch.status = task.status;
  if (task.closedAt !== undefined) patch.closed_at = task.closedAt ?? null;
  const { error } = await db.from('tasks').update(patch).eq('id', id);
  if (error) throw error;
}

export async function deleteTaskDb(id: string): Promise<void> {
  const { error } = await requireClient().from('tasks').delete().eq('id', id);
  if (error) throw error;
}

export async function toggleChecklistItemDb(eventId: string, itemId: string, done: boolean): Promise<void> {
  const { error } = await requireClient()
    .from('event_checklist_items')
    .update({ done })
    .eq('id', itemId)
    .eq('event_id', eventId);
  if (error) throw error;
}

export async function createViolation(v: Omit<Violation, 'id' | 'consequence'>): Promise<Violation> {
  const db = requireClient();
  const consequence = VIOLATION_CONSEQUENCES[v.type];
  const { data, error } = await db
    .from('violations')
    .insert({
      violation_date: v.date,
      offender: v.offender,
      type: v.type,
      consequence,
      status: v.status,
    })
    .select()
    .single();
  if (error) throw error;
  return mapViolation(data);
}

export async function updateViolationDb(id: string, v: Partial<Violation>): Promise<void> {
  const db = requireClient();
  const patch: Record<string, unknown> = {};
  if (v.date !== undefined) patch.violation_date = v.date;
  if (v.offender !== undefined) patch.offender = v.offender;
  if (v.type !== undefined) patch.type = v.type;
  if (v.consequence !== undefined) patch.consequence = v.consequence;
  if (v.status !== undefined) patch.status = v.status;
  const { error } = await db.from('violations').update(patch).eq('id', id);
  if (error) throw error;
}

export async function createNote(text: string, tag: Note['tag'], authorId?: string): Promise<Note> {
  const { data, error } = await requireClient()
    .from('notes')
    .insert({ text, tag, author_id: authorId ?? null })
    .select()
    .single();
  if (error) throw error;
  return mapNote(data);
}

export async function markNoteConverted(id: string): Promise<void> {
  const { error } = await requireClient().from('notes').update({ converted_to_task: true }).eq('id', id);
  if (error) throw error;
}

export async function createProtocol(p: Omit<Protocol, 'id'>): Promise<Protocol> {
  const { data, error } = await requireClient()
    .from('protocols')
    .insert({ title: p.title, protocol_date: p.date, content: p.content })
    .select()
    .single();
  if (error) throw error;
  return mapProtocol(data);
}

export async function createScript(s: Omit<Script, 'id'>): Promise<Script> {
  const { data, error } = await requireClient()
    .from('scripts')
    .insert({ title: s.title, content: s.content })
    .select()
    .single();
  if (error) throw error;
  return mapScript(data);
}

export async function uploadArchiveFile(file: File, userId: string): Promise<FileData> {
  const db = requireClient();
  const storagePath = `${userId}/${Date.now()}_${file.name}`;
  const { error: uploadError } = await db.storage.from('archive-media').upload(storagePath, file);
  if (uploadError) throw uploadError;

  const { data, error } = await db
    .from('archive_files')
    .insert({
      name: file.name,
      mime_type: file.type,
      storage_path: storagePath,
      uploaded_by: userId,
    })
    .select()
    .single();
  if (error) throw error;

  const { data: signed } = await db.storage.from('archive-media').createSignedUrl(storagePath, 3600);

  return {
    id: data.id as string,
    name: data.name as string,
    type: data.mime_type as string,
    data: signed?.signedUrl ?? '',
    uploadedAt: data.uploaded_at as string,
  };
}

export async function saveUserSettings(
  userId: string,
  settings: Partial<{ darkMode: boolean; personalTask: PersonalTask }>,
): Promise<void> {
  const db = requireClient();
  const patch: Record<string, unknown> = { updated_at: new Date().toISOString() };
  if (settings.darkMode !== undefined) patch.dark_mode = settings.darkMode;
  if (settings.personalTask !== undefined) {
    patch.personal_task_text = settings.personalTask.text;
    patch.personal_task_done = settings.personalTask.done;
  }
  const { error } = await db.from('user_settings').upsert({ user_id: userId, ...patch });
  if (error) throw error;
}

export async function updateTimeTrackerDb(tag: string, hours: number): Promise<void> {
  const { error } = await requireClient().from('time_trackers').update({ hours }).eq('tag', tag);
  if (error) throw error;
}

export async function addSilenceDay(day: string): Promise<void> {
  const { error } = await requireClient().from('silence_days').insert({ day });
  if (error) throw error;
}

export async function removeSilenceDay(day: string): Promise<void> {
  const { error } = await requireClient().from('silence_days').delete().eq('day', day);
  if (error) throw error;
}

export async function createInventoryItem(item: Omit<InventoryItem, 'id'>): Promise<InventoryItem> {
  const { data, error } = await requireClient()
    .from('inventory_items')
    .insert({ name: item.name, quantity: item.quantity })
    .select()
    .single();
  if (error) throw error;
  return { id: data.id as string, name: data.name as string, quantity: data.quantity as number };
}

export async function updateInventoryItemDb(id: string, quantity: number): Promise<void> {
  const { error } = await requireClient().from('inventory_items').update({ quantity }).eq('id', id);
  if (error) throw error;
}

export async function createFeedback(text: string, author: string): Promise<MediaFeedback> {
  const { data, error } = await requireClient()
    .from('media_feedback')
    .insert({ text, author })
    .select()
    .single();
  if (error) throw error;
  return {
    id: data.id as string,
    author: data.author as string,
    text: data.text as string,
    date: data.created_at as string,
  };
}
