import { useMemo, useState } from 'react';
import { Check, Copy, FileCode2, FileImage, FileText } from 'lucide-react';
import { getUnityFiles, type UnityFileEntry } from '../utils/unityFiles';

export function UnityProjectBrowser() {
  const files = useMemo(() => getUnityFiles(), []);
  const [selectedPath, setSelectedPath] = useState<string>(
    () =>
      files.find((f) => f.path.endsWith('GameManager.cs'))?.path ||
      files[0]?.path ||
      ''
  );
  const [copied, setCopied] = useState(false);

  const selectedFile: UnityFileEntry | undefined =
    files.find((f) => f.path === selectedPath) || files[0];

  const grouped = useMemo(() => {
    const map = new Map<string, UnityFileEntry[]>();
    for (const file of files) {
      const list = map.get(file.folder) || [];
      list.push(file);
      map.set(file.folder, list);
    }
    return Array.from(map.entries());
  }, [files]);

  const handleCopy = async () => {
    if (!selectedFile?.textContent) return;
    try {
      await navigator.clipboard.writeText(selectedFile.textContent);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // ignore clipboard errors
    }
  };

  const renderIcon = (file: UnityFileEntry) => {
    if (file.isBinary) return <FileImage className="h-3.5 w-3.5 shrink-0 text-gold" />;
    if (file.name.endsWith('.cs')) return <FileCode2 className="h-3.5 w-3.5 shrink-0 text-tangerine" />;
    return <FileText className="h-3.5 w-3.5 shrink-0 text-muted" />;
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[270px_1fr] lg:items-start">
      {/* File Tree */}
      <aside className="rounded-lg border border-espresso-700 bg-espresso-900 p-3">
        <div className="mb-3 flex items-center justify-between border-b border-espresso-700 pb-2 text-xs font-medium text-sand">
          <span>UnityProject/</span>
          <span className="font-mono text-muted tabular-nums">{files.length} files</span>
        </div>
        <div className="flex max-h-[520px] flex-col gap-3 overflow-y-auto pr-1">
          {grouped.map(([folder, items]) => (
            <div key={folder} className="flex flex-col gap-0.5">
              <div className="px-2 pb-1 text-xs font-medium text-muted">{folder}</div>
              {items.map((file) => {
                const active = selectedFile?.path === file.path;
                return (
                  <button
                    key={file.path}
                    onClick={() => setSelectedPath(file.path)}
                    className={`flex items-center gap-2 rounded-md px-2 py-1.5 text-left text-xs transition-colors ${
                      active
                        ? 'bg-espresso-800 font-medium text-cream'
                        : 'text-sand hover:bg-espresso-850 hover:text-cream'
                    }`}
                  >
                    {renderIcon(file)}
                    <span className="truncate font-mono">{file.name}</span>
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </aside>

      {/* File Viewer */}
      <section className="overflow-hidden rounded-lg border border-espresso-700 bg-espresso-900">
        {selectedFile ? (
          <>
            <div className="flex items-center justify-between gap-4 border-b border-espresso-700 px-4 py-3">
              <div className="min-w-0">
                <p className="truncate font-mono text-xs font-medium text-cream">
                  UnityProject/{selectedFile.path}
                </p>
              </div>
              {!selectedFile.isBinary && (
                <button
                  onClick={handleCopy}
                  className="flex items-center gap-1.5 rounded-md border border-espresso-700 bg-espresso-850 px-3 py-1.5 text-xs font-medium text-cream transition-colors hover:border-ochre/60 whitespace-nowrap shrink-0"
                >
                  {copied ? <Check className="h-3.5 w-3.5 text-gold" /> : <Copy className="h-3.5 w-3.5" />}
                  {copied ? 'Copied' : 'Copy'}
                </button>
              )}
            </div>

            {selectedFile.isBinary && selectedFile.assetUrl ? (
              <div className="flex flex-col items-center justify-center gap-4 bg-espresso-950/60 p-10">
                <img
                  src={selectedFile.assetUrl}
                  alt={selectedFile.name}
                  className="pixelated h-32 w-auto object-contain"
                />
                <p className="text-xs text-muted">
                  Auto-imported with Point filtering, uncompressed RGBA, and 16 Pixels Per Unit.
                </p>
              </div>
            ) : (
              <pre className="max-h-[500px] overflow-auto bg-espresso-950/50 p-4 font-mono text-xs leading-relaxed text-sand">
                <code>{selectedFile.textContent}</code>
              </pre>
            )}
          </>
        ) : null}
      </section>
    </div>
  );
}
