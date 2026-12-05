import { unzipSync, strFromU8 } from "fflate";
import type { PaladiumData } from "./types";

const KNOWN_FILES: Record<string, keyof PaladiumData> = {
  "Cresus/money.json": "cresusMoney",
  "Market/seller_profile.json": "seller",
  "Moderation/chat_report_context_messages.json": "chatReports",
  "Moderation/player.json": "moderation",
  "Moderation/punishments.json": "punishments",
  "Oracle/oracle.json": "oracle",
  "Player/friends.json": "friends",
  "Player/minigames_stats.json": "minigames",
  "Player/user.json": "user",
  "Shop/pb.json": "pb",
  "Shop/pb_history.json": "pbHistory",
  "Shop/purchased_items.json": "purchases",
  "Shop/user.json": "shopUser",
};

const IGNORED_FILES = ["Palagive/logs.json"];

export const KNOWN_PATHS = [...Object.keys(KNOWN_FILES), ...IGNORED_FILES];

export interface InputFile {
  path: string;
  text: () => Promise<string>;
}

function normalizePath(path: string): string {
  const parts = path.replace(/\\/g, "/").split("/").filter(Boolean);
  return parts.slice(-2).join("/");
}

function guessSourceName(paths: string[], fallback: string): string {
  for (const p of paths) {
    const parts = p.replace(/\\/g, "/").split("/").filter(Boolean);
    if (parts.length >= 3) return parts[parts.length - 3];
  }
  return fallback;
}

export async function parseFiles(files: InputFile[], fallbackName = "export"): Promise<PaladiumData> {
  const data: PaladiumData = {
    sourceName: guessSourceName(
      files.map((f) => f.path),
      fallbackName,
    ),
    raw: {},
    errors: [],
  };

  for (const file of files) {
    if (!file.path.toLowerCase().endsWith(".json")) continue;
    const key = normalizePath(file.path);
    try {
      const json: unknown = JSON.parse(await file.text());
      data.raw[key] = json;
      const field = KNOWN_FILES[key];
      if (field) (data as unknown as Record<string, unknown>)[field] = json;
    } catch (e) {
      data.errors.push({ path: key, error: e instanceof Error ? e.message : String(e) });
    }
  }

  if (Object.keys(data.raw).length === 0) {
    throw new Error(
      "Aucun fichier JSON trouvé. Dépose l'archive .zip de ton export Paladium ou le dossier extrait.",
    );
  }
  return data;
}

export async function filesFromZip(zip: File): Promise<InputFile[]> {
  const buf = new Uint8Array(await zip.arrayBuffer());
  const entries = unzipSync(buf, { filter: (f) => f.name.toLowerCase().endsWith(".json") });
  return Object.entries(entries).map(([path, bytes]) => ({
    path,
    text: async () => strFromU8(bytes),
  }));
}

export async function filesFromFileList(list: FileList | File[]): Promise<InputFile[]> {
  const out: InputFile[] = [];
  for (const f of Array.from(list)) {
    if (f.name.toLowerCase().endsWith(".zip")) {
      out.push(...(await filesFromZip(f)));
    } else {
      out.push({ path: f.webkitRelativePath || f.name, text: () => f.text() });
    }
  }
  return out;
}

export async function filesFromDataTransfer(dt: DataTransfer): Promise<InputFile[]> {
  const entries = Array.from(dt.items)
    .map((i) => i.webkitGetAsEntry?.())
    .filter((e): e is FileSystemEntry => !!e);

  if (entries.length === 0) return filesFromFileList(dt.files);

  const out: InputFile[] = [];
  const walk = async (entry: FileSystemEntry): Promise<void> => {
    if (entry.isFile) {
      const file = await new Promise<File>((res, rej) =>
        (entry as FileSystemFileEntry).file(res, rej),
      );
      if (file.name.toLowerCase().endsWith(".zip")) {
        out.push(...(await filesFromZip(file)));
      } else {
        out.push({ path: entry.fullPath, text: () => file.text() });
      }
    } else if (entry.isDirectory) {
      const reader = (entry as FileSystemDirectoryEntry).createReader();
      for (;;) {
        const batch = await new Promise<FileSystemEntry[]>((res, rej) =>
          reader.readEntries(res, rej),
        );
        if (batch.length === 0) break;
        for (const child of batch) await walk(child);
      }
    }
  };
  for (const e of entries) await walk(e);
  return out;
}
