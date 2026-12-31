export interface UnityFileEntry {
  /** Path relative to UnityProject/, e.g. "Assets/Scripts/GameManager.cs" */
  path: string;
  name: string;
  folder: string;
  isBinary: boolean;
  textContent?: string;
  assetUrl?: string;
}

const UNITY_GITIGNORE = `# This .gitignore file should be placed at the root of your Unity project directory

/[Ll]ibrary/
/[Tt]emp/
/[Oo]bj/
/[Bb]uild/
/[Bb]uilds/
/[Ll]ogs/
/[Uu]ser[Ss]ettings/

/[Mm]emoryCaptures/
/[Rr]ecordings/

!/[Aa]ssets/**/*.meta
/[Aa]ssets/Plugins/Editor/JetBrains*

.vs/
.gradle/
ExportedObj/
.consulo/
*.csproj
*.unityproj
*.sln
*.suo
*.tmp
*.user
*.userprefs
*.pidb
*.booproj
*.svd
*.pdb
*.mdb
*.opendb
*.VC.db
*.pidb.meta
*.pdb.meta
*.mdb.meta
sysinfo.crashreport.txt
*.apk
*.aab
*.unitypackage
*.app
.DS_Store
Thumbs.db
`;

// Avoid importing dotfiles via Vite HTTP URLs, since proxies may block dotfile requests.
const rawFiles = import.meta.glob(
  [
    '/UnityProject/README.md',
    '/UnityProject/Packages/**/*.json',
    '/UnityProject/ProjectSettings/**/*.txt',
    '/UnityProject/Assets/**/*.cs',
  ],
  { query: '?raw', import: 'default', eager: true }
) as Record<string, string>;

const spriteFiles = import.meta.glob('/UnityProject/Assets/Sprites/*.png', {
  query: '?inline',
  import: 'default',
  eager: true,
}) as Record<string, string>;

function normalizePath(fullPath: string): string {
  return fullPath.replace(/^\/?UnityProject\//, '');
}

export function getUnityFiles(): UnityFileEntry[] {
  const entries: UnityFileEntry[] = [
    {
      path: '.gitignore',
      name: '.gitignore',
      folder: 'Root',
      isBinary: false,
      textContent: UNITY_GITIGNORE,
    },
  ];

  for (const [fullPath, content] of Object.entries(rawFiles)) {
    const rel = normalizePath(fullPath);
    const parts = rel.split('/');
    entries.push({
      path: rel,
      name: parts[parts.length - 1],
      folder: parts.length > 1 ? parts.slice(0, -1).join('/') : 'Root',
      isBinary: false,
      textContent: typeof content === 'string' ? content : '',
    });
  }

  for (const [fullPath, url] of Object.entries(spriteFiles)) {
    const rel = normalizePath(fullPath);
    const parts = rel.split('/');
    entries.push({
      path: rel,
      name: parts[parts.length - 1],
      folder: parts.slice(0, -1).join('/'),
      isBinary: true,
      assetUrl: url,
    });
  }

  return entries.sort((a, b) => a.path.localeCompare(b.path));
}

export async function downloadUnityProjectZip(): Promise<void> {
  const mod = await import('jszip');
  const JSZipCtor =
    (mod as unknown as { default?: typeof import('jszip') }).default ||
    (mod as unknown as typeof import('jszip'));
  const zip = new JSZipCtor();
  const root = zip.folder('SolarInvaders-Unity');
  if (!root) return;

  const files = getUnityFiles();
  for (const file of files) {
    if (file.isBinary && file.assetUrl) {
      if (file.assetUrl.startsWith('data:')) {
        const base64 = file.assetUrl.split(',')[1];
        root.file(file.path, base64, { base64: true });
      } else {
        const res = await fetch(file.assetUrl);
        const blob = await res.blob();
        root.file(file.path, blob);
      }
    } else if (file.textContent !== undefined) {
      root.file(file.path, file.textContent);
    }
  }

  const output = await zip.generateAsync({ type: 'blob' });
  const url = URL.createObjectURL(output);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'SolarInvaders-Unity.zip';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
