'use client';
import { useEffect, useRef, useState } from 'react';
import {
  ref as storageRef,
  uploadBytesResumable,
  getDownloadURL,
  deleteObject,
} from 'firebase/storage';
import {
  collection,
  addDoc,
  getDocs,
  deleteDoc,
  doc,
  query,
  orderBy,
  serverTimestamp,
} from 'firebase/firestore';
import dayjs from 'dayjs';
import { Upload, FileText, Paperclip, Trash2, ExternalLink, X } from 'lucide-react';
import { toast } from 'sonner';
import { storage, db, auth } from '@/lib/firebase';

const ALLOWED_TYPES = new Set(['application/pdf', 'image/jpeg', 'image/png', 'image/webp']);
const MAX_BYTES     = 10 * 1024 * 1024;

interface StoredDoc {
  id:          string;
  name:        string;
  size:        string;
  url:         string;
  storagePath: string;
  uploadedAt:  string;
}

interface Uploading {
  name:     string;
  progress: number;
}

function fmtBytes(n: number) {
  return n > 1024 * 1024
    ? `${(n / 1024 / 1024).toFixed(1)} MB`
    : `${Math.round(n / 1024)} KB`;
}

export function DocumentSection({ cnrNumber }: { cnrNumber: string }) {
  const fileRef             = useRef<HTMLInputElement>(null);
  const [docs, setDocs]     = useState<StoredDoc[]>([]);
  const [uploads, setUploads] = useState<Uploading[]>([]);
  const [loading, setLoading] = useState(true);
  const [dragging, setDragging] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);

  const userId = auth.currentUser?.uid ?? '';
  const colPath = `watchlist/${userId}_${cnrNumber}/documents`;

  async function loadDocs() {
    if (!userId) return;
    try {
      const snap = await getDocs(query(collection(db, colPath), orderBy('uploadedAt', 'desc')));
      setDocs(snap.docs.map(d => {
        const data = d.data();
        const ts   = data.uploadedAt;
        return {
          id:          d.id,
          name:        data.name as string,
          size:        data.size as string,
          url:         data.url as string,
          storagePath: data.storagePath as string,
          uploadedAt:  ts?.toDate ? dayjs(ts.toDate()).format('DD MMM YYYY') : 'Just now',
        };
      }));
    } catch {
      /* Firestore may not have the subcollection yet — that's fine */
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadDocs(); }, [cnrNumber]); // eslint-disable-line react-hooks/exhaustive-deps

  function validate(files: File[]): File[] {
    const valid: File[] = [];
    for (const f of files) {
      if (!ALLOWED_TYPES.has(f.type)) {
        toast.error(`${f.name}: only PDF, JPG, PNG, or WebP allowed`);
        continue;
      }
      if (f.size > MAX_BYTES) {
        toast.error(`${f.name}: exceeds 10 MB`);
        continue;
      }
      valid.push(f);
    }
    return valid;
  }

  async function uploadFiles(raw: File[]) {
    if (!userId) { toast.error('Not signed in'); return; }
    const files = validate(raw);
    if (!files.length) return;

    for (const file of files) {
      const path = `documents/${userId}/${cnrNumber}/${Date.now()}_${file.name}`;
      const sRef = storageRef(storage, path);
      const task = uploadBytesResumable(sRef, file);

      setUploads(prev => [...prev, { name: file.name, progress: 0 }]);

      await new Promise<void>((resolve, reject) => {
        task.on(
          'state_changed',
          snap => {
            const pct = Math.round((snap.bytesTransferred / snap.totalBytes) * 100);
            setUploads(prev => prev.map(u => u.name === file.name ? { ...u, progress: pct } : u));
          },
          err => {
            toast.error(`Upload failed: ${err.message}`);
            setUploads(prev => prev.filter(u => u.name !== file.name));
            reject(err);
          },
          async () => {
            try {
              const url = await getDownloadURL(task.snapshot.ref);
              await addDoc(collection(db, colPath), {
                name:        file.name,
                size:        fmtBytes(file.size),
                url,
                storagePath: path,
                uploadedAt:  serverTimestamp(),
              });
              setUploads(prev => prev.filter(u => u.name !== file.name));
              await loadDocs();
              toast.success(`${file.name} uploaded`);
              resolve();
            } catch (e: unknown) {
              const msg = e instanceof Error ? e.message : 'Failed to save document';
              toast.error(msg);
              setUploads(prev => prev.filter(u => u.name !== file.name));
              reject(e);
            }
          }
        );
      });
    }
  }

  async function handleDelete(d: StoredDoc) {
    setDeleting(d.id);
    try {
      await deleteObject(storageRef(storage, d.storagePath));
      await deleteDoc(doc(db, colPath, d.id));
      setDocs(prev => prev.filter(x => x.id !== d.id));
      toast.success('Document deleted');
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : 'Delete failed';
      toast.error(msg);
    } finally {
      setDeleting(null);
    }
  }

  function onDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragging(false);
    uploadFiles(Array.from(e.dataTransfer.files));
  }

  const isEmpty = docs.length === 0 && uploads.length === 0;

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="section-title">Documents</h2>
        {!isEmpty && (
          <button onClick={() => fileRef.current?.click()} className="btn-outline gap-1.5 text-[13px]">
            <Paperclip className="w-3.5 h-3.5" />
            Attach file
          </button>
        )}
      </div>

      <input
        ref={fileRef}
        type="file"
        multiple
        className="hidden"
        accept=".pdf,.jpg,.jpeg,.png,.webp"
        onChange={e => { uploadFiles(Array.from(e.target.files ?? [])); e.target.value = ''; }}
      />

      {loading ? (
        <div className="card px-5 py-8 text-center text-ink-500 text-[13.5px]">Loading…</div>

      ) : isEmpty ? (
        <div
          role="button"
          tabIndex={0}
          onClick={() => fileRef.current?.click()}
          onKeyDown={e => e.key === 'Enter' && fileRef.current?.click()}
          onDragOver={e => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          className="card w-full px-5 py-10 flex flex-col items-center gap-3 text-center cursor-pointer transition-colors"
          style={{
            borderStyle:  'dashed',
            borderColor:  dragging ? 'var(--c-accent-400)' : undefined,
            background:   dragging ? 'var(--c-ink-50)'     : undefined,
          }}
        >
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center"
            style={{ background: 'var(--c-ink-50)' }}
          >
            <Upload className="w-5 h-5 text-ink-400" />
          </div>
          <div>
            <p className="text-[13.5px] font-medium text-ink-700">
              {dragging ? 'Drop files here' : 'Upload documents'}
            </p>
            <p className="text-[12px] text-ink-400 mt-0.5">
              PDF, JPG, PNG, WebP · up to 10 MB each
            </p>
          </div>
        </div>

      ) : (
        <div className="card divide-y divide-ink-100">

          {/* In-progress uploads */}
          {uploads.map(u => (
            <div key={u.name} className="px-4 py-3">
              <div className="flex items-center gap-3 mb-2">
                <div
                  className="shrink-0 w-9 h-9 rounded-lg flex items-center justify-center"
                  style={{ background: 'var(--c-ink-50)' }}
                >
                  <FileText className="w-4 h-4 text-ink-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[13px] font-medium text-ink-700 truncate">{u.name}</p>
                  <p className="text-[11.5px] text-ink-400 mt-0.5">Uploading… {u.progress}%</p>
                </div>
              </div>
              <div
                className="ml-12 h-1 rounded-full overflow-hidden"
                style={{ background: 'var(--c-ink-100)' }}
              >
                <div
                  className="h-full rounded-full transition-all duration-150"
                  style={{ width: `${u.progress}%`, background: 'var(--c-dot-ongoing)' }}
                />
              </div>
            </div>
          ))}

          {/* Saved documents */}
          {docs.map(d => (
            <div key={d.id} className="flex items-center gap-3 px-4 py-3">
              <div
                className="shrink-0 w-9 h-9 rounded-lg flex items-center justify-center"
                style={{ background: 'var(--c-ink-50)' }}
              >
                <FileText className="w-4 h-4 text-ink-500" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-[13px] font-medium text-ink-800 truncate">{d.name}</p>
                <p className="text-[11.5px] text-ink-400 mt-0.5">{d.size} · {d.uploadedAt}</p>
              </div>
              <div className="flex items-center gap-0.5 shrink-0">
                <a
                  href={d.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-ghost p-2"
                  title="Open"
                  onClick={e => e.stopPropagation()}
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
                <button
                  onClick={() => handleDelete(d)}
                  disabled={deleting === d.id}
                  className="btn-ghost p-2 text-ink-400 hover:text-ink-800"
                  title="Delete"
                >
                  {deleting === d.id
                    ? <X className="w-3.5 h-3.5 animate-spin" />
                    : <Trash2 className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>
          ))}

          {/* Attach more */}
          <button
            onClick={() => fileRef.current?.click()}
            className="w-full flex items-center gap-2 px-4 py-3 text-[12.5px] text-ink-500 hover:text-ink-800 hover:bg-ink-50 transition-colors"
          >
            <Paperclip className="w-3.5 h-3.5" />
            Attach another file
          </button>
        </div>
      )}
    </div>
  );
}
