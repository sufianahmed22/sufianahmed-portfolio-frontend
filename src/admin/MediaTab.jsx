import { useEffect, useRef, useState } from 'react';
import { api } from '../lib/api';
import { Card, Empty } from './ui';

const size = (bytes) => (bytes == null ? '' : bytes > 1e6 ? `${(bytes / 1e6).toFixed(1)} MB` : `${Math.round(bytes / 1024)} KB`);

export default function MediaTab() {
  const [files, setFiles] = useState([]);
  const [status, setStatus] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState('');
  const inputRef = useRef(null);

  const load = () =>
    api
      .listMedia()
      .then((data) => setFiles(data.files || []))
      .catch((err) => setError(err.message));

  useEffect(() => {
    api.mediaStatus().then(setStatus).catch(() => {});
    load();
  }, []);

  const upload = async (fileList) => {
    if (!fileList?.length) return;
    setBusy(true);
    setError('');
    const form = new FormData();
    [...fileList].forEach((file) => form.append('files', file));
    try {
      await api.uploadMedia(form);
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const remove = async (name) => {
    if (!window.confirm(`Delete ${name}? Anywhere it is used on the site will break.`)) return;
    try {
      await api.deleteMedia(name);
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="space-y-6">
      {status && !status.configured && (
        <p className="border border-line bg-brass/15 px-4 py-3 text-step--1 font-semibold">
          Uploads are off until Supabase is set up. Add SUPABASE_URL and SUPABASE_SERVICE_KEY to the backend .env file and
          restart it — the bucket is created for you on the next start.
        </p>
      )}

      <Card
        title="Upload"
        action={
          <button type="button" className="btn btn-primary px-4 py-2" onClick={() => inputRef.current?.click()} disabled={busy}>
            {busy ? 'Uploading' : 'Choose files'}
          </button>
        }
      >
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            upload(e.dataTransfer.files);
          }}
          className="grid place-items-center border border-dashed border-line p-10 text-center"
        >
          <p className="font-display text-step-1 font-semibold">Drop images or video here</p>
          <p className="mt-1 text-step--1 text-muted">
            png, jpg, webp, avif, gif, svg · mp4, webm, mov · up to 100 MB each
          </p>
        </div>
        <input
          ref={inputRef}
          type="file"
          multiple
          accept="image/*,video/*"
          className="hidden"
          onChange={(e) => upload(e.target.files)}
        />
        {error && <p className="mt-4 border border-line bg-brass px-3 py-2 text-step--1 font-semibold text-text">{error}</p>}
      </Card>

      <Card title={`Your files${files.length ? ` · ${files.length}` : ''}`}>
        {files.length === 0 ? (
          <Empty>Nothing uploaded yet.</Empty>
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {files.map((file) => (
              <li key={file.name} className="border border-line">
                <div className="aspect-video overflow-hidden border-b border-line bg-surface-deep">
                  {/^video\//.test(file.type || '') ? (
                    <video src={file.url} controls muted preload="metadata" className="h-full w-full object-cover" />
                  ) : (
                    <img src={file.url} alt="" loading="lazy" className="h-full w-full object-cover" />
                  )}
                </div>
                <div className="p-3">
                  <p className="truncate font-display text-step--1 font-semibold" title={file.name}>
                    {file.name}
                  </p>
                  <p className="mt-0.5 text-step--1 text-muted">{size(file.size)}</p>
                  <div className="mt-3 flex gap-2">
                    <button
                      type="button"
                      className="btn btn-ghost px-3 py-1"
                      onClick={() => {
                        navigator.clipboard.writeText(file.url);
                        setCopied(file.name);
                        setTimeout(() => setCopied(''), 1800);
                      }}
                    >
                      {copied === file.name ? 'Copied' : 'Copy URL'}
                    </button>
                    <button type="button" className="btn btn-primary px-3 py-1" onClick={() => remove(file.name)}>
                      Delete
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
