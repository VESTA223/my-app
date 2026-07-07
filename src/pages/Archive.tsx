import { useState } from 'react';
import { useApp } from '../context/AppContext';
import Card from '../components/Card';
import Modal from '../components/Modal';

type Tab = 'protocols' | 'scripts' | 'files';

export default function Archive() {
  const { archive, addProtocol, addScript, uploadArchiveFile } = useApp();
  const [tab, setTab] = useState<Tab>('protocols');
  const [modalOpen, setModalOpen] = useState(false);
  const [protoTitle, setProtoTitle] = useState('');
  const [protoContent, setProtoContent] = useState('');
  const [scriptTitle, setScriptTitle] = useState('');
  const [scriptContent, setScriptContent] = useState('');

  const downloadProtocol = (title: string, date: string, content: string) => {
    const text = `ПРОТОКОЛ: ${title}\nДата: ${date}\n\n${content}`;
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `protocol_${date}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    await uploadArchiveFile(file);
    e.target.value = '';
  };

  const tabs: { id: Tab; label: string }[] = [
    { id: 'protocols', label: 'Протоколы' },
    { id: 'scripts', label: 'Сценарии' },
    { id: 'files', label: 'Фото/Видео' },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Архив</h1>

      <div className="flex gap-2">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`rounded-lg px-4 py-2 text-sm ${
              tab === t.id ? 'bg-indigo-600 text-white' : 'bg-slate-200 dark:bg-slate-800'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'protocols' && (
        <>
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm text-white"
          >
            + Создать протокол
          </button>
          <div className="space-y-3">
            {archive.protocols.map((p) => (
              <Card key={p.id}>
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-semibold">{p.title}</h3>
                    <p className="text-sm text-slate-500">{p.date}</p>
                    <p className="mt-2 line-clamp-3 text-sm">{p.content}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => downloadProtocol(p.title, p.date, p.content)}
                    className="shrink-0 rounded-lg bg-slate-200 px-3 py-1 text-sm dark:bg-slate-700"
                  >
                    ⬇ .txt
                  </button>
                </div>
              </Card>
            ))}
          </div>
        </>
      )}

      {tab === 'scripts' && (
        <>
          <div className="space-y-2 rounded-xl border border-slate-200 p-4 dark:border-slate-700">
            <input
              value={scriptTitle}
              onChange={(e) => setScriptTitle(e.target.value)}
              placeholder="Название сценария"
              className="w-full rounded-lg border px-3 py-2 dark:border-slate-600 dark:bg-slate-800"
            />
            <textarea
              value={scriptContent}
              onChange={(e) => setScriptContent(e.target.value)}
              placeholder="Текст сценария..."
              rows={5}
              className="w-full rounded-lg border px-3 py-2 dark:border-slate-600 dark:bg-slate-800"
            />
            <button
              type="button"
              onClick={() => {
                if (!scriptTitle.trim()) return;
                addScript({ title: scriptTitle.trim(), content: scriptContent });
                setScriptTitle('');
                setScriptContent('');
              }}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm text-white"
            >
              Сохранить сценарий
            </button>
          </div>
          <div className="space-y-3">
            {archive.scripts.map((s) => (
              <Card key={s.id}>
                <h3 className="font-semibold">{s.title}</h3>
                <pre className="mt-2 whitespace-pre-wrap text-sm text-slate-600 dark:text-slate-400">
                  {s.content}
                </pre>
              </Card>
            ))}
          </div>
        </>
      )}

      {tab === 'files' && (
        <>
          <label className="inline-block cursor-pointer rounded-lg bg-indigo-600 px-4 py-2 text-sm text-white">
            + Загрузить файл
            <input type="file" accept="image/*,video/*" className="hidden" onChange={handleFileUpload} />
          </label>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {archive.files.map((f) => (
              <Card key={f.id}>
                {f.type.startsWith('image/') ? (
                  <img src={f.data} alt={f.name} className="mb-2 max-h-40 rounded object-cover" />
                ) : f.type.startsWith('video/') ? (
                  <video src={f.data} controls className="mb-2 max-h-40 w-full rounded" />
                ) : (
                  <p className="mb-2 text-sm">📎 {f.type}</p>
                )}
                <p className="text-sm font-medium">{f.name}</p>
                <p className="text-xs text-slate-400">
                  {new Date(f.uploadedAt).toLocaleDateString('ru-RU')}
                </p>
              </Card>
            ))}
          </div>
        </>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Новый протокол">
        <div className="space-y-3">
          <input
            value={protoTitle}
            onChange={(e) => setProtoTitle(e.target.value)}
            placeholder="Заголовок"
            className="w-full rounded-lg border px-3 py-2 dark:border-slate-600 dark:bg-slate-700"
          />
          <textarea
            value={protoContent}
            onChange={(e) => setProtoContent(e.target.value)}
            placeholder="Содержание..."
            rows={6}
            className="w-full rounded-lg border px-3 py-2 dark:border-slate-600 dark:bg-slate-700"
          />
          <button
            type="button"
            onClick={() => {
              if (!protoTitle.trim()) return;
              addProtocol({
                title: protoTitle.trim(),
                date: new Date().toISOString().slice(0, 10),
                content: protoContent,
              });
              setProtoTitle('');
              setProtoContent('');
              setModalOpen(false);
            }}
            className="w-full rounded-lg bg-indigo-600 py-2 text-white"
          >
            Сохранить
          </button>
        </div>
      </Modal>
    </div>
  );
}
