"use client";

import { Gavel, Info } from "lucide-react";
import type { SectionProps } from "./Overview";
import { Card, Empty, KeyValue, Pill, SectionTitle, Stat } from "../ui";
import { fmtDateTime, fmtDuration, fmtNum, parseDate, stripColors } from "@/lib/format";

const TYPES: Record<string, { label: string; tone: "neutral" | "warn" | "bad" | "accent" }> = {
  WARN: { label: "Avertissement", tone: "warn" },
  KICK: { label: "Expulsion", tone: "neutral" },
  MUTE: { label: "Mute", tone: "accent" },
  BAN: { label: "Bannissement", tone: "bad" },
};

export function Moderation({ data }: SectionProps) {
  const p = data.punishments ?? [];
  const sorted = [...p].sort((a, b) => (a.startTime < b.startTime ? 1 : -1));
  const counts = p.reduce<Record<string, number>>((acc, x) => ((acc[x.punishmentType] = (acc[x.punishmentType] ?? 0) + 1), acc), {});
  const stats = data.moderation?.messageReportStats;
  const messages = [...(data.chatReports ?? [])].sort((a, b) => (a.date < b.date ? 1 : -1));

  return (
    <>
      <SectionTitle
        icon={Gavel}
        title="Modération"
        description="Tes sanctions, tes statistiques de signalement de messages et les messages conservés comme contexte de signalements."
      />

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {["WARN", "KICK", "MUTE", "BAN"].map((t) => (
          <Stat key={t} label={`${TYPES[t].label}s`} value={fmtNum(counts[t] ?? 0)} />
        ))}
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2" title="Historique des sanctions">
          {sorted.length ? (
            <ol className="relative ml-2 border-l border-line">
              {sorted.map((x, i) => {
                const t = TYPES[x.punishmentType] ?? { label: x.punishmentType, tone: "neutral" as const };
                const start = parseDate(x.startTime);
                const end = parseDate(x.endTime);
                return (
                  <li key={i} className="mb-4 ml-4">
                    <span className="absolute -left-[5px] mt-1.5 h-2.5 w-2.5 rounded-full border-2 border-surface-1 bg-ink-3" />
                    <div className="flex flex-wrap items-center gap-2">
                      <Pill tone={t.tone}>{t.label}</Pill>
                      <span className="text-xs text-ink-2">{fmtDateTime(x.startTime)}</span>
                      {start && end && <span className="text-xs text-ink-3">· durée {fmtDuration(end.getTime() - start.getTime())}</span>}
                      {x.punishmentType !== "WARN" && x.punishmentType !== "KICK" && x.permanent && !end && (
                        <span className="text-xs text-ink-3">· définitif</span>
                      )}
                      {(x.punishmentType === "BAN" || x.punishmentType === "MUTE") && (
                        <span className="text-xs text-ink-3">· {x.active ? "en cours" : "levé / terminé"}</span>
                      )}
                    </div>
                    <p className="mt-1 text-sm text-ink">{x.reason || <span className="text-ink-3">Sans motif</span>}</p>
                    {x.forgiveReason && <p className="mt-0.5 text-xs text-good">Pardonné : {x.forgiveReason}</p>}
                  </li>
                );
              })}
            </ol>
          ) : (
            <Empty>Aucune sanction. Bravo !</Empty>
          )}
        </Card>

        <Card title="Signalements de messages" subtitle="Les signalements que tu as faits">
          {stats ? (
            <>
              <div className="mb-4">
                <div className="text-xs text-ink-2">Score de fiabilité</div>
                <div className="tabular text-3xl font-semibold text-ink">{Math.round(stats.trustworthinessScore * 100)}%</div>
                <div className="mt-2 h-2 rounded-full bg-surface-2">
                  <div className="h-2 rounded-full bg-s1" style={{ width: `${stats.trustworthinessScore * 100}%` }} />
                </div>
                <p className="mt-2.5 flex gap-1.5 text-xs leading-relaxed text-ink-3">
                  <Info className="mt-px h-3.5 w-3.5 shrink-0" />
                  <span>
                    Valeur calculée par Paladium et affichée telle quelle. Nous ne connaissons ni sa méthode de
                    calcul, ni si elle est réellement utilisée.
                  </span>
                </p>
              </div>
              <KeyValue
                rows={[
                  ["Signalements envoyés", fmtNum(stats.reports)],
                  ["Acceptés", fmtNum(stats.reportsAccepted)],
                  ["Refusés", fmtNum(stats.reportsDenied)],
                  ["Ignorés", fmtNum(stats.reportsIgnored)],
                ]}
              />
            </>
          ) : (
            <Empty>Pas de statistiques</Empty>
          )}
        </Card>
      </div>

      <Card
        className="mt-4"
        title="Messages conservés"
        subtitle="Tes messages de chat enregistrés comme contexte autour d'un signalement (le tien ou celui d'un autre joueur)."
      >
        {messages.length ? (
          <ul className="divide-y divide-line">
            {messages.map((m, i) => (
              <li key={i} className="flex gap-4 py-2 text-sm">
                <span className="w-40 shrink-0 text-ink-3">{fmtDateTime(m.date)}</span>
                <span className="text-ink">
                  <span className="text-ink-2">{m.username} : </span>
                  {stripColors(m.message)}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <Empty>Aucun message</Empty>
        )}
      </Card>
    </>
  );
}
