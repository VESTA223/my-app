import { useRef, useState } from 'react';
import type { Note, WorkshopName } from '../types';
import { WORKSHOPS } from '../types';
import { useApp } from '../context/AppContext';
import Card from '../components/Card';

const TAGS: Note['tag'][] = ['Идея', 'Проблема', 'Вопрос_к_Совету', 'Итог_встречи'];

const tagLabels: Record<Note['tag'], string> = {
  Идея: '💡 Идея',
  Проблема: '⚠️ Проблема',
  Вопрос_к_Совету: '❓ Вопрос к Совету',
  Итог_встречи: '📋 Итог встречи',
};

export default function Notes() {
  const { notes, addNote, convertNoteToTask } = useApp();
  const [text, setText] = useState('');
  const [tag, setTag] = useState<Note['tag']>('Идея');
  const [listening, setListening] = useState(false);
  const recognitionRef = useRef<SpeechRecognition | null>(null);

  const startVoice = () => {
    const SpeechRecognitionCtor =
      window.SpeechRecognition ?? window.webkitSpeechRecognition;
    if (!SpeechRecognitionCtor) {
      alert('Голосовой ввод не поддерживается в этом браузере');
      return;
    }
    const recognition = new SpeechRecognitionCtor();
    recognition.lang = 'ru-RU';
    recognition.interimResults = false;
    recognition.onresult = (e: SpeechRecognitionEvent) => {
      const transcript = e.results[0]?.[0]?.transcript;
      if (transcript) setText((prev) => (prev ? `${prev} ${transcript}` : transcript));
    };
    recognition.onend = () => setListening(false);
    recognition.onerror = () => setListening(false);
    recognitionRef.current = recognition;
    recognition.start();
    setListening(true);
  };

  const stopVoice = () => {
    recognitionRef.current?.stop();
    setListening(false);
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Заметки</h1>

      <Card title="Новая заметка">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Текст заметки..."
          rows={4}
          className="mb-3 w-full rounded-lg border px-3 py-2 dark:border-slate-600 dark:bg-slate-800"
        />
        <div className="mb-3 flex flex-wrap gap-2">
          {TAGS.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTag(t)}
              className={`rounded-lg px-3 py-1 text-sm ${
                tag === t ? 'bg-indigo-600 text-white' : 'bg-slate-200 dark:bg-slate-700'
              }`}
            >
              {tagLabels[t]}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              if (!text.trim()) return;
              addNote(text.trim(), tag);
              setText('');
            }}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm text-white"
          >
            Сохранить
          </button>
          <button
            type="button"
            onClick={listening ? stopVoice : startVoice}
            className={`rounded-lg px-4 py-2 text-sm ${
              listening ? 'bg-red-600 text-white' : 'bg-slate-200 dark:bg-slate-700'
            }`}
          >
            {listening ? '⏹ Остановить' : '🎤 Голосовой ввод'}
          </button>
        </div>
      </Card>

      <div className="space-y-3">
        {notes.map((note) => (
          <Card key={note.id}>
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs text-indigo-600 dark:text-indigo-400">
                {tagLabels[note.tag]}
              </span>
              <span className="text-xs text-slate-400">
                {new Date(note.createdAt).toLocaleString('ru-RU')}
              </span>
            </div>
            <p className={note.convertedToTask ? 'opacity-60 line-through' : ''}>{note.text}</p>
            {!note.convertedToTask && (
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <span className="text-xs text-slate-500">→ Задача в цех:</span>
                {WORKSHOPS.map((w) => (
                  <button
                    key={w}
                    type="button"
                    onClick={() => convertNoteToTask(note.id, w as WorkshopName)}
                    className="rounded bg-slate-200 px-2 py-1 text-xs hover:bg-indigo-100 dark:bg-slate-700 dark:hover:bg-indigo-900/40"
                  >
                    {w}
                  </button>
                ))}
              </div>
            )}
            {note.convertedToTask && (
              <p className="mt-2 text-xs text-green-600">✓ Превращено в задачу</p>
            )}
          </Card>
        ))}
      </div>
    </div>
  );
}
