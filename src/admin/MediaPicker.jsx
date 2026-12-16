import { useEffect, useState } from 'react';
import { api } from '../lib/api';
import { Empty } from './ui';

/** Pick an already uploaded file, or paste any URL, for an image or video field. */
export default function MediaPicker({ open, onClose, onPick, kind = 'image' }) {
  const [files, setFiles] = useState([]);
  const [error, setError] = useState('');
  const [manual, setManual] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open) return;
    setLoading(true);
    api
      .listMedia()
      .then((data) => setFiles(data.files || []))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [open]);

  if (!open) return null;

  const matches = files.filter((f) => (kind === 'video' ? /^video\//.test(f.type || '') : !/^video\//.test(f.type || '')));

  return (
    <div className="fixed inset-0 z-[70] grid place-items-center bg-base/80 p-4" role="dialog" aria-modal="true">
      <div className="max-h-[85vh] w-full max-w-3xl overflow-auto border border-line bg-surface">
        <header className="sticky top-0 flex items-center justify-between gap-3 border-b border-line bg-surface px-4 py-3">
          <h3 className="font-display text-step-1 font-semibold">Choose {kind === 'video' ? 'a video' : 'an image'}</h3>
          <button type="button" className="btn btn-ghost px-3 py-1.5" onClick={onClose}>
            Close
          </button>
        </header>

        <div className="p-4">
          {error && <p className="mb-4 border border-line bg-brass px-3 py-2 text-step--1 text-text">{error}</p>}

          {loading ? (
            <Empty>Loading your files</Empty>
          ) : matches.length === 0 ? (
            <Empty>Nothing uploaded yet. Use the Media tab to add files.</Empty>
          ) : (
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {matches.map((file) => (
                <li key={file.name}>
                  <button
                    type="button"
                    className="group w-full border border-line text-left transition-transform hover:-translate-y-0.5"
                    onClick={() => {
                      onPick(file.url);
                      onClose();
                    }}
                  >
                    <div className="aspect-video overflow-hidden border-b border-line bg-surface-deep">
                      {/^video\//.test(file.type || '') ? (
                        <video src={file.url} muted className="h-full w-full object-cover" preload="metadata" />
                      ) : (
                        <img src={file.url} alt="" loading="lazy" className="h-full w-full object-cover" />
                      )}
                    </div>
                    <p className="truncate px-2 py-1.5 text-step--1 font-semibold">{file.name}</p>
                  </button>
                </li>
              ))}
            </ul>
          )}

          <div className="mt-6 border-t border-line pt-4">
            <label className="label" htmlFor="manual-url">
              Or paste a URL
            </label>
            <div className="flex gap-2">
              <input
                id="manual-url"
                className="field"
                value={manual}
                onChange={(e) => setManual(e.target.value)}
                placeholder="https://…"
              />
              <button
                type="button"
                className="btn btn-primary px-4 py-2"
                disabled={!manual.trim()}
                onClick={() => {
                  onPick(manual.trim());
                  onClose();
                }}
              >
                Use it
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
