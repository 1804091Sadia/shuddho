// Bridges to Android (Capacitor). Every function also works on the plain web.

import { Capacitor, registerPlugin, SystemBars, SystemBarsStyle } from '@capacitor/core';
import type { PluginListenerHandle } from '@capacitor/core';

export const isNative = Capacitor.isNativePlatform();

export interface SharedPayload {
  kind: 'text' | 'image' | 'file';
  text?: string;
  mime?: string;
  name?: string;
  dataUrl?: string;
}

interface ShareInPlugin {
  addListener(event: 'shared', cb: (data: SharedPayload) => void): Promise<PluginListenerHandle>;
}

const ShareIn = registerPlugin<ShareInPlugin>('ShareIn');

/** Content shared into the app from other Android apps. */
export function listenForShares(cb: (data: SharedPayload) => void): () => void {
  if (!isNative) return () => {};
  const handle = ShareIn.addListener('shared', cb);
  return () => {
    void handle.then((h) => h.remove());
  };
}

export async function dataUrlToBlob(dataUrl: string): Promise<Blob> {
  const res = await fetch(dataUrl);
  return res.blob();
}

export async function readClipboard(): Promise<string> {
  if (isNative) {
    const { Clipboard } = await import('@capacitor/clipboard');
    const r = await Clipboard.read();
    return typeof r.value === 'string' && !r.type?.startsWith('image') ? r.value : '';
  }
  return navigator.clipboard.readText();
}

export async function writeClipboard(text: string): Promise<void> {
  if (isNative) {
    const { Clipboard } = await import('@capacitor/clipboard');
    await Clipboard.write({ string: text });
    return;
  }
  await navigator.clipboard.writeText(text);
}

export type ShareOutcome = 'shared' | 'copied' | 'cancelled' | 'failed';

export async function shareText(title: string, text: string, url?: string): Promise<ShareOutcome> {
  try {
    if (isNative) {
      const { Share } = await import('@capacitor/share');
      await Share.share({ title, text, url, dialogTitle: title });
      return 'shared';
    }
    if (navigator.share) {
      await navigator.share({ title, text, url });
      return 'shared';
    }
    await writeClipboard(url ? `${text}\n${url}` : text);
    return 'copied';
  } catch (e) {
    const name = (e as { name?: string })?.name ?? '';
    const msg = String((e as { message?: string })?.message ?? '');
    if (name === 'AbortError' || /cancel/i.test(msg)) return 'cancelled';
    try {
      await writeClipboard(url ? `${text}\n${url}` : text);
      return 'copied';
    } catch {
      return 'failed';
    }
  }
}

/** Save/share a generated file (e.g. .ics, .json). Web: download. Android: share sheet. */
export async function saveFile(name: string, mime: string, content: string): Promise<ShareOutcome> {
  try {
    if (isNative) {
      const { Filesystem, Directory, Encoding } = await import('@capacitor/filesystem');
      const { Share } = await import('@capacitor/share');
      const res = await Filesystem.writeFile({ path: name, data: content, directory: Directory.Cache, encoding: Encoding.UTF8 });
      await Share.share({ title: name, url: res.uri, dialogTitle: name });
      return 'shared';
    }
    const blob = new Blob([content], { type: mime });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    return 'shared';
  } catch (e) {
    const msg = String((e as { message?: string })?.message ?? '');
    return /cancel/i.test(msg) ? 'cancelled' : 'failed';
  }
}

export async function onBackButton(cb: () => void): Promise<() => void> {
  if (!isNative) return () => {};
  const { App } = await import('@capacitor/app');
  const h = await App.addListener('backButton', cb);
  return () => void h.remove();
}

export async function exitApp(): Promise<void> {
  if (!isNative) return;
  const { App } = await import('@capacitor/app');
  await App.exitApp();
}

export function setSystemBars(dark: boolean): void {
  if (!isNative) return;
  SystemBars.setStyle({ style: dark ? SystemBarsStyle.Dark : SystemBarsStyle.Light }).catch(() => {});
}
