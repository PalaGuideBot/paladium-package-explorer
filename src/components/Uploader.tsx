"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { CircleHelp, CodeXml, FileArchive, FolderOpen, Loader2, Lock, Play, Trash2, UploadCloud } from "lucide-react";
import { filesFromDataTransfer, filesFromFileList, parseFiles, type InputFile } from "@/lib/parse";
import type { PaladiumData } from "@/lib/types";
import { buildDemoData } from "@/lib/demo";
import { REPO_URL } from "@/lib/site";

const FEATURES = [
  {
    icon: Lock,
    title: "100 % local",
    text: "Tes fichiers sont lus par ton navigateur. Aucun envoi, aucun serveur, aucun cookie.",
  },
  {
    icon: CodeXml,
    title: "Open source",
    text: "Le code est public sur GitHub : tu peux vérifier exactement ce que fait l'app de tes données.",
  },
  {
    icon: Trash2,
    title: "Rien n'est gardé",
    text: "Ferme ou recharge l'onglet et les données disparaissent.",
  },
];

export function Uploader({ onLoaded }: { onLoaded: (d: PaladiumData) => void }) {
  const [dragging, setDragging] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const zipInput = useRef<HTMLInputElement>(null);
  const dirInput = useRef<HTMLInputElement>(null);

  const load = async (get: () => Promise<InputFile[]>, name?: string) => {
    setBusy(true);
    setError(null);
    try {
      const files = await get();
      onLoaded(await parseFiles(files, name));
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="relative flex flex-1 flex-col">
      <div className="dot-grid pointer-events-none absolute inset-x-0 top-0 h-[36rem]" />

      <div className="relative mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center px-6 py-16">
        <div className="mb-10 text-center">
          <h1 className="text-4xl font-bold tracking-tight sm:text-6xl">
            <span className="text-ink">
              Que sait Paladium
              <br />
              sur toi&nbsp;?
            </span>
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-ink-2">
            Dépose l&apos;export de données de ton compte pour explorer tes points boutique, tes cosmétiques, tes amis,
            tes sanctions et tout le reste.
          </p>
          <Link
            href="/comment-obtenir-mes-donnees"
            className="mt-5 inline-flex items-center gap-1.5 rounded-full border border-line-strong bg-white/[0.04] px-3.5 py-1.5 text-sm font-medium text-ink-2 transition-colors hover:border-accent/40 hover:text-ink"
          >
            <CircleHelp className="h-4 w-4 text-accent" />
            Comment obtenir mes données&nbsp;?
          </Link>
        </div>

        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            const dt = e.dataTransfer;
            const promise = filesFromDataTransfer(dt);
            load(() => promise, dt.files[0]?.name.replace(/\.zip$/i, ""));
          }}
          className={`group relative overflow-hidden rounded-3xl border p-10 text-center transition-all ${
            dragging
              ? "scale-[1.01] border-accent/60 bg-accent/[0.07] shadow-2xl shadow-accent/10"
              : "border-line-strong bg-surface-1/60"
          }`}
        >
          <div className="relative">
            <div
              className={`mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border transition-colors ${
                dragging ? "border-accent/50 bg-accent/20 text-accent" : "border-line-strong bg-surface-3/60 text-ink-2"
              }`}
            >
              {busy ? <Loader2 className="h-6 w-6 animate-spin" /> : <UploadCloud className="h-6 w-6" />}
            </div>
            {busy ? (
              <p className="mt-4 text-ink-2">Lecture des fichiers…</p>
            ) : (
              <>
                <p className="mt-4 text-lg font-semibold text-ink">Glisse ici ton archive .zip ou le dossier extrait</p>
                <p className="mt-1 text-sm text-ink-3">ou choisis-le depuis ton ordinateur</p>
                <div className="mt-6 flex flex-wrap justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => zipInput.current?.click()}
                    className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-b from-accent to-[#d9541a] px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-accent/25 transition-all hover:brightness-110 active:scale-[0.98]"
                  >
                    <FileArchive className="h-4 w-4" />
                    Choisir l&apos;archive .zip
                  </button>
                  <button
                    type="button"
                    onClick={() => dirInput.current?.click()}
                    className="inline-flex items-center gap-2 rounded-xl border border-line-strong bg-white/[0.04] px-4 py-2.5 text-sm font-semibold text-ink transition-all hover:bg-white/[0.08] active:scale-[0.98]"
                  >
                    <FolderOpen className="h-4 w-4" />
                    Choisir le dossier
                  </button>
                </div>
              </>
            )}
          </div>
          <input
            ref={zipInput}
            type="file"
            accept=".zip,.json,application/zip,application/json"
            multiple
            hidden
            onChange={(e) => {
              const list = e.target.files;
              if (list?.length) load(() => filesFromFileList(list), list[0].name.replace(/\.zip$/i, ""));
              e.target.value = "";
            }}
          />
          <input
            ref={dirInput}
            type="file"
            hidden
            webkitdirectory=""
            onChange={(e) => {
              const list = e.target.files;
              if (list?.length) load(() => filesFromFileList(list));
              e.target.value = "";
            }}
          />
        </div>

        <div className="mt-5 text-center">
          <button
            type="button"
            onClick={() => onLoaded(buildDemoData())}
            className="inline-flex items-center gap-1.5 text-sm text-ink-3 transition-colors hover:text-ink"
          >
            <Play className="h-3.5 w-3.5" />
            Pas d&apos;export sous la main ? <span className="underline underline-offset-4">Voir une démo</span>
          </button>
        </div>

        {error && (
          <p className="mt-4 rounded-xl border border-bad/30 bg-bad/10 p-3 text-sm text-bad">{error}</p>
        )}

        <div className="mt-12 grid gap-3 sm:grid-cols-3">
          {FEATURES.map(({ icon: Icon, title, text }) => (
            <div key={title} className="rounded-2xl border border-line bg-surface-1/50 p-4 backdrop-blur">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-good/10 text-good">
                <Icon className="h-4 w-4" />
              </span>
              <div className="mt-3 text-sm font-semibold text-ink">{title}</div>
              <p className="mt-1 text-xs leading-relaxed text-ink-3">{text}</p>
            </div>
          ))}
        </div>

        <div className="mt-10 flex flex-col items-center gap-3 text-center text-sm text-ink-3">
          <span>Le code est open source : vérifie par toi-même ce que fait l&apos;app.</span>
          <a
            href={REPO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-xl border border-line-strong bg-white/[0.04] px-4 py-2 font-medium text-ink transition-colors hover:bg-white/[0.08]"
          >
            <svg aria-hidden viewBox="0 0 16 16" width="16" height="16" fill="currentColor">
              <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z" />
            </svg>
            Voir le code sur GitHub
          </a>
        </div>
      </div>
    </main>
  );
}
