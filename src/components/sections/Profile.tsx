"use client";

import { UserRound } from "lucide-react";
import type { SectionProps } from "./Overview";
import { Card, Empty, KeyValue, Pill, SectionTitle, Stat } from "../ui";
import { decodeShowcaseItem, ENCHANTS, fmtNum, prettifyId, roman } from "@/lib/format";

const VISIBILITY: Record<string, { label: string; tone: "good" | "warn" | "neutral" }> = {
  ALL: { label: "Tout le monde", tone: "good" },
  FRIENDS: { label: "Amis", tone: "warn" },
  NONE: { label: "Personne", tone: "neutral" },
};

const MODULES: Record<string, string> = {
  timePlayed: "Temps de jeu",
  boss: "Boss",
  achievements: "Succès",
  legendarystone: "Pierres légendaires",
  pvp: "PvP",
  luckyblocks: "Lucky blocks",
  clicker: "Clicker",
};

export function Profile({ data }: SectionProps) {
  const u = data.user;
  if (!u) return <Empty>Le fichier Player/user.json est absent de cet export.</Empty>;

  const showcase = (u.showcasedItems ?? []).map((s) => ({ raw: s, item: decodeShowcaseItem(s) }));

  return (
    <>
      <SectionTitle
        icon={UserRound} title="Profil" description="Ce qui s'affiche sur ton profil en jeu (/profil) et tes réglages de visibilité." />

      <div className="grid gap-4 lg:grid-cols-3">
        <Card title="Description" className="lg:col-span-2">
          {u.description ? (
            <p className="whitespace-pre-line text-sm text-ink">{u.description}</p>
          ) : (
            <Empty>Aucune description</Empty>
          )}
        </Card>
        <div className="grid gap-3">
          <Stat deprecated label="XP du profil" value={fmtNum(u.xp)} />
          <Stat label="Argent" value={fmtNum(data.cresusMoney?.balance)} hint="solde en jeu" />
        </div>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <Card title="Badges" subtitle={`${u.badges?.length ?? 0} badge(s)`}>
          <div className="flex flex-wrap gap-2">
            {(u.badges ?? []).map((b) => (
              <Pill key={b.name} tone="accent">
                {prettifyId(b.name)}
              </Pill>
            ))}
            {!u.badges?.length && <Empty>Aucun badge</Empty>}
          </div>
        </Card>
        <Card title="Bannières" subtitle={u.currentBanner ? `Actuelle : ${prettifyId(u.currentBanner)}` : undefined}>
          <div className="flex flex-wrap gap-2">
            {(u.banners ?? []).map((b) => (
              <Pill key={b} tone={b === u.currentBanner ? "accent" : "neutral"}>
                {prettifyId(b)}
              </Pill>
            ))}
            {!u.banners?.length && <Empty>Aucune bannière</Empty>}
          </div>
        </Card>
        <Card deprecated title="XP des mini-jeux">
          {u.gameXp && Object.keys(u.gameXp).length ? (
            <KeyValue rows={Object.entries(u.gameXp).map(([k, v]) => [prettifyId(k), fmtNum(v)])} />
          ) : (
            <Empty>Aucune XP de mini-jeu</Empty>
          )}
        </Card>
      </div>

      <Card className="mt-4" title="Objets en vitrine" subtitle="Les objets que tu exposes sur ton profil, décodés depuis l'export.">
        {showcase.length ? (
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {showcase.map(({ raw, item }, i) => (
              <li key={i} className="rounded-lg border border-line bg-surface-2 p-3">
                {item ? (
                  <>
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="font-medium text-ink">{item.customName ?? prettifyId(item.id.split(":").pop() ?? item.id)}</span>
                      <span className="tabular text-sm text-ink-2">×{item.count}</span>
                    </div>
                    <div className="mt-0.5 font-mono text-[11px] text-ink-3">
                      {item.id}
                      {item.damage ? ` · usure ${item.damage}` : ""}
                    </div>
                    {item.enchants.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1">
                        {item.enchants.map((e) => (
                          <Pill key={e.id}>
                            {ENCHANTS[e.id] ?? `Enchant #${e.id}`} {roman(e.lvl)}
                          </Pill>
                        ))}
                      </div>
                    )}
                  </>
                ) : (
                  <span className="font-mono text-xs break-all text-ink-3">{raw}</span>
                )}
              </li>
            ))}
          </ul>
        ) : (
          <Empty>Aucun objet en vitrine</Empty>
        )}
      </Card>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Card className="lg:col-span-2" title="Visibilité des modules du profil">
          <KeyValue
            rows={Object.entries(u.moduleVisibility ?? {}).map(([k, v]) => [
              MODULES[k] ?? prettifyId(k),
              <Pill key={k} tone={VISIBILITY[v]?.tone ?? "neutral"}>
                {VISIBILITY[v]?.label ?? v}
              </Pill>,
            ])}
          />
        </Card>
      </div>
    </>
  );
}
