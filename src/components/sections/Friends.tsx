"use client";

import { Users } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import type { SectionProps } from "./Overview";
import { Card, Empty, Pill, Segmented, SectionTitle, Stat } from "../ui";

const NAME_API = (uuid: string) => `https://playerdb.co/api/player/minecraft/${uuid}`;
const AVATAR = (uuid: string) => `https://mc-heads.net/avatar/${uuid}/32`;

const nameCache = new Map<string, string | null>();

export function Friends({ data }: SectionProps) {
  const me = data.moderation?.uuid ?? data.user?.uuid;
  const friends = useMemo(() => data.friends ?? [], [data.friends]);
  const [names, setNames] = useState<Record<string, string | null>>(() => Object.fromEntries(nameCache));
  const [filter, setFilter] = useState<"all" | "ACCEPTED" | "PENDING">("all");

  const rows = useMemo(
    () =>
      friends.map((f) => {
        const sent = f.initiator === me;
        return { other: sent ? f.receiver : f.initiator, sent, status: f.status };
      }),
    [friends, me],
  );

  useEffect(() => {
    let cancelled = false;
    const todo = rows.map((r) => r.other).filter((u) => !nameCache.has(u));
    (async () => {
      for (let i = 0; i < todo.length && !cancelled; i += 5) {
        await Promise.all(
          todo.slice(i, i + 5).map(async (uuid) => {
            try {
              const res = await fetch(NAME_API(uuid));
              const json = await res.json();
              nameCache.set(uuid, json?.data?.player?.username ?? null);
            } catch {
              nameCache.set(uuid, null);
            }
          }),
        );
        if (!cancelled) setNames(Object.fromEntries(nameCache));
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [rows]);

  if (!friends.length) return <Empty>Aucune donnée d&apos;amis dans cet export.</Empty>;

  const accepted = rows.filter((r) => r.status === "ACCEPTED");
  const pending = rows.filter((r) => r.status !== "ACCEPTED");
  const sentCount = accepted.filter((r) => r.sent).length;
  const shown = rows.filter((r) => filter === "all" || r.status === filter);

  return (
    <>
      <SectionTitle
        icon={Users}
        title="Amis"
        description={
          <>
            L&apos;export ne contient que les UUID de tes amis : leurs pseudos et skins sont récupérés auprès de{" "}
            <code className="text-ink">playerdb.co</code> et <code className="text-ink">mc-heads.net</code>. Seuls ces
            UUID leur sont envoyés.
          </>
        }
      />
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label="Amis" value={accepted.length} />
        <Stat label="Demandes envoyées par toi" value={sentCount} hint="parmi tes amis" />
        <Stat label="Demandes reçues" value={accepted.length - sentCount} hint="parmi tes amis" />
        <Stat label="En attente" value={pending.length} />
      </div>

      <Card
        className="mt-6"
        title="Liste"
        action={
          <Segmented
            value={filter}
            onChange={setFilter}
            options={[
              { value: "all", label: "Tous" },
              { value: "ACCEPTED", label: "Acceptés" },
              { value: "PENDING", label: "En attente" },
            ]}
          />
        }
      >
        <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((r) => {
            const name = names[r.other];
            return (
              <li key={r.other} className="flex items-center gap-3 rounded-lg border border-line bg-surface-2 p-2.5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={AVATAR(r.other)}
                  alt=""
                  width={32}
                  height={32}
                  loading="lazy"
                  className="h-8 w-8 rounded bg-line"
                />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-medium text-ink">
                    {name === undefined ? (
                      <span className="text-ink-3">Chargement…</span>
                    ) : (
                      (name ?? <span className="text-ink-3">Pseudo introuvable</span>)
                    )}
                  </div>
                  <div className="truncate font-mono text-[10px] text-ink-3">{r.other}</div>
                </div>
                <div className="flex flex-col items-end gap-1">
                  {r.status !== "ACCEPTED" && <Pill tone="warn">En attente</Pill>}
                  <span className="text-[10px] text-ink-3">{r.sent ? "envoyée" : "reçue"}</span>
                </div>
              </li>
            );
          })}
        </ul>
      </Card>
    </>
  );
}
