"use client";

import { useState } from "react";
import {
  ArrowDownLeft,
  ArrowUpRight,
  ArrowRight,
  CalendarClock,
  CalendarPlus,
  Coins,
  FileJson,
  Gavel,
  Hourglass,
  ShoppingBag,
  Sparkles,
  Star,
  Users,
  Wallet,
} from "lucide-react";
import type { PaladiumData } from "@/lib/types";
import type { SectionId } from "../Dashboard";
import { Card, Pill, Stat } from "../ui";
import { fmtDate, fmtDuration, fmtNum, parseDate } from "@/lib/format";

export interface SectionProps {
  data: PaladiumData;
  goTo: (id: SectionId) => void;
}

export function Overview({ data, goTo }: SectionProps) {
  const mod = data.moderation;
  const username = mod?.username ?? data.seller?.sellerName ?? "Joueur";
  const uuid = mod?.uuid ?? data.user?.uuid ?? data.seller?.sellerUUID;
  const first = parseDate(mod?.firstSeen);
  const last = parseDate(mod?.lastSeen);
  const [bodyFailed, setBodyFailed] = useState(false);

  const friendsAccepted = data.friends?.filter((f) => f.status === "ACCEPTED").length ?? 0;
  const sanctions = data.punishments ?? [];
  const bans = sanctions.filter((p) => p.punishmentType === "BAN").length;
  const pbSpent = (data.pbHistory ?? []).filter((e) => e.amount < 0).reduce((s, e) => s - e.amount, 0);
  const pbEarned = (data.pbHistory ?? []).filter((e) => e.amount > 0).reduce((s, e) => s + e.amount, 0);
  const cosmetics = new Set([...(data.shopUser?.cosmetics ?? []), ...(data.shopUser?.boughtItems ?? [])]).size;

  const shortcuts: { id: SectionId; title: string; text: string; icon: typeof Users }[] = [
    { id: "shop", title: "Points boutique", text: `${data.pbHistory?.length ?? 0} transactions enregistrées`, icon: ShoppingBag },
    {
      id: "moderation",
      title: "Modération",
      text: `${sanctions.length} sanctions, ${data.chatReports?.length ?? 0} messages signalés`,
      icon: Gavel,
    },
    { id: "friends", title: "Amis", text: `${friendsAccepted} amis`, icon: Users },
  ];

  const facts = [
    first && { icon: CalendarPlus, label: "Première connexion", value: fmtDate(mod?.firstSeen) },
    last && { icon: CalendarClock, label: "Dernière connexion", value: fmtDate(mod?.lastSeen) },
    first && last && { icon: Hourglass, label: "Ancienneté", value: fmtDuration(last.getTime() - first.getTime()) },
  ].filter(Boolean) as { icon: typeof Users; label: string; value: string }[];

  return (
    <>
      {/* Hero */}
      <div className="relative mb-10 overflow-hidden rounded-3xl border border-line bg-gradient-to-br from-accent/[0.18] via-surface-1 to-surface-1 p-6 sm:p-8">
        <div className="dot-grid pointer-events-none absolute inset-0 opacity-60" />
        <div className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-accent/20 blur-3xl" />
        <div className="relative flex items-end justify-between gap-6">
          <div className="min-w-0">
            <p className="inline-flex items-center gap-1.5 rounded-full border border-accent/25 bg-accent/10 px-2.5 py-1 text-[11px] font-semibold tracking-wide text-accent uppercase">
              <Sparkles className="h-3 w-3" />
              Ton export Paladium
            </p>
            <h1 className="mt-4 truncate text-4xl font-bold tracking-tight text-ink sm:text-5xl">{username}</h1>
            {uuid && <p className="mt-2 truncate font-mono text-xs text-ink-3">{uuid}</p>}
            {facts.length > 0 && (
              <div className="mt-6 flex flex-wrap gap-2">
                {facts.map(({ icon: Icon, label, value }) => (
                  <div
                    key={label}
                    className="flex items-center gap-2.5 rounded-xl border border-line bg-bg/40 px-3 py-2 backdrop-blur"
                  >
                    <Icon className="h-4 w-4 text-ink-3" />
                    <div>
                      <div className="text-[10px] font-medium tracking-wide text-ink-3 uppercase">{label}</div>
                      <div className="text-sm font-semibold text-ink">{value}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
          {uuid && !bodyFailed && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={`https://mc-heads.net/body/${uuid}/150`}
              alt={`Skin de ${username}`}
              onError={() => setBodyFailed(true)}
              className="-mb-8 hidden h-56 w-auto shrink-0 drop-shadow-[0_20px_30px_rgba(0,0,0,0.6)] [image-rendering:pixelated] sm:block"
            />
          )}
        </div>
      </div>

      <h2 className="mb-4 text-sm font-semibold tracking-wide text-ink-2 uppercase">En chiffres</h2>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat icon={Wallet} label="Solde de PB" value={fmtNum(data.pb?.balance)} hint="points boutique" />
        <Stat icon={ArrowDownLeft} label="PB gagnés" value={fmtNum(pbEarned)} hint="depuis l'historique" />
        <Stat icon={ArrowUpRight} label="PB dépensés" value={fmtNum(pbSpent)} hint="depuis l'historique" />
        <Stat icon={Coins} label="Argent" value={fmtNum(data.cresusMoney?.balance)} hint="solde en jeu" />
        <Stat icon={Users} label="Amis" value={fmtNum(friendsAccepted)} />
        <Stat icon={Sparkles} label="Cosmétiques" value={fmtNum(cosmetics)} />
        <Stat
          icon={Gavel}
          label="Sanctions"
          value={fmtNum(sanctions.length)}
          hint={bans ? `dont ${bans} ban${bans > 1 ? "s" : ""}` : undefined}
        />
        <Stat icon={Star} deprecated label="XP du profil" value={fmtNum(data.user?.xp)} />
      </div>

      <h2 className="mt-10 mb-4 text-sm font-semibold tracking-wide text-ink-2 uppercase">Explorer</h2>
      <div className="grid gap-3 md:grid-cols-3">
        {shortcuts.map(({ id, title, text, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => goTo(id)}
            className="group flex items-center gap-4 rounded-2xl border border-line bg-surface-1/60 p-4 text-left transition-all hover:-translate-y-0.5 hover:border-accent/30 hover:bg-surface-2/60"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-surface-3/70 text-ink-2 transition-colors group-hover:bg-accent/15 group-hover:text-accent">
              <Icon className="h-5 w-5" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block font-semibold text-ink">{title}</span>
              <span className="block truncate text-sm text-ink-3">{text}</span>
            </span>
            <ArrowRight className="h-4 w-4 text-ink-3 transition-transform group-hover:translate-x-0.5 group-hover:text-accent" />
          </button>
        ))}
      </div>

      <Card className="mt-10" icon={FileJson} title="Fichiers trouvés dans l'export">
        <div className="flex flex-wrap gap-2">
          {Object.keys(data.raw)
            .sort()
            .map((p) => (
              <Pill key={p}>
                <span className="font-mono text-[11px]">{p}</span>
              </Pill>
            ))}
          {data.errors.map((e) => (
            <Pill key={e.path} tone="bad">
              {e.path} (illisible)
            </Pill>
          ))}
        </div>
      </Card>
    </>
  );
}
