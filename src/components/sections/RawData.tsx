"use client";

import { Braces } from "lucide-react";
import { useState } from "react";
import type { SectionProps } from "./Overview";
import { Card, Pill, SectionTitle } from "../ui";
import { KNOWN_PATHS } from "@/lib/parse";

const MAX_CHARS = 200_000;

export function RawData({ data }: SectionProps) {
  const paths = Object.keys(data.raw).sort();
  const [selected, setSelected] = useState(paths[0]);
  const json = JSON.stringify(data.raw[selected], null, 2) ?? "";
  const truncated = json.length > MAX_CHARS;

  return (
    <>
      <SectionTitle
        icon={Braces}
        title="Données brutes"
        description="Le contenu exact de chaque fichier de ton export, tel qu'il a été lu. Rien n'est modifié ni caché."
      />
      <div className="grid gap-4 lg:grid-cols-[16rem_1fr]">
        <Card title="Fichiers">
          <ul className="space-y-1">
            {paths.map((p) => {
              const v = data.raw[p];
              const size = Array.isArray(v) ? `${v.length} élém.` : "objet";
              return (
                <li key={p}>
                  <button
                    type="button"
                    onClick={() => setSelected(p)}
                    className={`flex w-full items-center justify-between gap-2 rounded-md px-2 py-1.5 text-left text-xs ${
                      selected === p ? "bg-surface-2 text-ink" : "text-ink-2 hover:text-ink"
                    }`}
                  >
                    <span className="truncate font-mono">{p}</span>
                    <span className="shrink-0 text-ink-3">{size}</span>
                  </button>
                </li>
              );
            })}
          </ul>
          {paths.some((p) => !KNOWN_PATHS.includes(p)) && (
            <p className="mt-3 text-xs text-ink-3">
              <Pill tone="warn">nouveau</Pill> Certains fichiers ne sont pas encore interprétés par l&apos;app.
            </p>
          )}
        </Card>
        <Card
          title={<span className="font-mono">{selected}</span>}
          subtitle={`${(json.length / 1024).toFixed(1)} Ko`}
          action={
            <button
              type="button"
              onClick={() => navigator.clipboard.writeText(json)}
              className="rounded-md border border-line px-2.5 py-1 text-xs text-ink-2 hover:text-ink"
            >
              Copier
            </button>
          }
        >
          <pre className="max-h-[70vh] overflow-auto rounded-lg bg-bg p-4 font-mono text-xs leading-relaxed text-ink-2">
            {truncated ? json.slice(0, MAX_CHARS) : json}
          </pre>
          {truncated && <p className="mt-2 text-xs text-ink-3">Aperçu tronqué ({MAX_CHARS.toLocaleString("fr-FR")} premiers caractères). Utilise « Copier » pour le contenu complet.</p>}
        </Card>
      </div>
    </>
  );
}
