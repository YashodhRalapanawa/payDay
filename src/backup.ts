import { Platform, Share } from 'react-native';
import { backupText, Data, iso, readBackup } from './money';

/* Returns true only when the file was really handed over. */
export async function saveBackup(d: Data): Promise<boolean> {
  const text = backupText(d);
  const name = `PayDay-backup-${iso(new Date())}.json`;
  if (Platform.OS !== 'web') return (await Share.share({ message: text, title: name })).action === Share.sharedAction;
  const file = new File([text], name, { type: 'application/json' }), n = navigator as any;
  if (/iPhone|iPad|iPod|Android/.test(n.userAgent) && n.canShare?.({ files: [file] })) {
    try { await n.share({ files: [file] }); return true; } catch (e: any) { if (e?.name === 'AbortError') return false; }
  }
  const url = URL.createObjectURL(file), a = document.createElement('a');
  a.href = url; a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 10000);
  return true;
}
export function pickBackup(): Promise<Data | null> {
  if (Platform.OS !== 'web') return Promise.reject(new Error('Restoring works in the web app for now.'));
  return new Promise((ok, no) => {
    const i = document.createElement('input');
    i.type = 'file'; i.accept = '.json,application/json'; i.style.display = 'none';
    i.oncancel = () => { i.remove(); ok(null); };
    i.onchange = async () => { const f = i.files?.[0]; i.remove(); if (!f) return ok(null); try { ok(readBackup(await f.text())); } catch (e) { no(e); } };
    document.body.append(i); i.click();
  });
}
