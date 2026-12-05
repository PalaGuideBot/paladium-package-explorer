"use client";

import { ShoppingBag } from "lucide-react";
import { useMemo, useState } from "react";
import type { SectionProps } from "./Overview";
import { Card, Empty, KeyValue, Pill, Segmented, SectionTitle, Stat } from "../ui";
import { BarChart, monthBuckets, StepLineChart } from "../charts";
import { describePbReason, fmtDate, fmtDateTime, fmtMonth, fmtNum, parseDate, prettifyId, splitCosmetic } from "@/lib/format";

export function Shop({ data }: SectionProps) {
  const history = useMemo(
    () =>
      (data.pbHistory ?? [])
        .map((e) => ({ ...e, d: parseDate(e.date), info: describePbReason(e.type, e.reason) }))
        .filter((e): e is typeof e & { d: Date } => !!e.d)
        .sort((a, b) => a.d.getTime() - b.d.getTime()),
    [data.pbHistory],
  );

  const [dir, setDir] = useState<"all" | "in" | "out">("all");
  const [query, setQuery] = useState("");

  const earned = history.filter((e) => e.amount > 0).reduce((s, e) => s + e.amount, 0);
  const spent = history.filter((e) => e.amount < 0).reduce((s, e) => s - e.amount, 0);

  const byCategory = useMemo(() => {
    const map = new Map<string, { in: number; out: number; n: number }>();
    for (const e of history) {
      const c = map.get(e.info.category) ?? { in: 0, out: 0, n: 0 };
      if (e.amount > 0) c.in += e.amount;
      else c.out -= e.amount;
      c.n++;
      map.set(e.info.category, c);
    }
    return [...map.entries()].sort((a, b) => b[1].in + b[1].out - (a[1].in + a[1].out));
  }, [history]);

  const monthly = useMemo(
    () =>
      monthBuckets(history, (e) => e.d).map((b) => ({
        label: fmtMonth(b.date),
        values: {
          in: b.items.filter((e) => e.amount > 0).reduce((s, e) => s + e.amount, 0),
          out: b.items.filter((e) => e.amount < 0).reduce((s, e) => s + e.amount, 0),
        },
      })),
    [history],
  );

  const shown = history
    .filter((e) => (dir === "all" ? true : dir === "in" ? e.amount > 0 : e.amount < 0))
    .filter((e) => !query || `${e.info.label} ${e.reason}`.toLowerCase().includes(query.toLowerCase()))
    .reverse();

  const shop = data.shopUser;
  const owned = new Set([...(shop?.cosmetics ?? []), ...(shop?.boughtItems ?? [])]);
  const bought = new Set(shop?.boughtItems ?? []);
  const cosmeticsByCat = new Map<string, { id: string; name: string; bought: boolean }[]>();
  for (const id of owned) {
    const { category, name } = splitCosmetic(id);
    if (!cosmeticsByCat.has(category)) cosmeticsByCat.set(category, []);
    cosmeticsByCat.get(category)!.push({ id, name, bought: bought.has(id) });
  }

  const purchases = (data.purchases ?? []).flatMap((p) => Object.entries(p.purchases));

  return (
    <>
      <SectionTitle
        icon={ShoppingBag}
        title="Boutique & points boutique (PB)"
        description="Historique de ton solde de PB, de ce que tu as gagné, échangé et acheté, et de tes cosmétiques."
      />
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label="Solde actuel" value={fmtNum(data.pb?.balance)} hint="PB" />
        <Stat label="Total reçu" value={fmtNum(earned)} hint="PB" />
        <Stat label="Total dépensé / envoyé" value={fmtNum(spent)} hint="PB" />
        <Stat
          label="Transactions"
          value={fmtNum(history.length)}
          hint={history.length ? `${fmtDate(history[0].date)} → ${fmtDate(history[history.length - 1].date)}` : undefined}
        />
      </div>

      {history.length > 0 && (
        <>
          <Card className="mt-6" title="Solde de PB au fil du temps" subtitle="Solde après chaque transaction">
            <StepLineChart
              valueLabel="PB"
              points={history.map((e) => ({
                date: e.d,
                value: e.currentMoney,
                label: (
                  <>
                    <span className={e.amount >= 0 ? "text-good" : "text-bad"}>
                      {e.amount >= 0 ? "+" : ""}
                      {fmtNum(e.amount)}
                    </span>{" "}
                    · {e.info.label}
                  </>
                ),
              }))}
            />
          </Card>

          <div className="mt-4 grid gap-4 lg:grid-cols-5">
            <Card className="lg:col-span-3" title="Entrées et sorties par mois">
              <BarChart
                unit=" PB"
                buckets={monthly}
                series={[
                  { key: "in", label: "Reçus", color: "var(--series-1)" },
                  { key: "out", label: "Dépensés / envoyés", color: "var(--series-2)" },
                ]}
              />
            </Card>
            <Card className="lg:col-span-2" title="Par origine">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-xs text-ink-3">
                    <th className="pb-2 font-normal">Origine</th>
                    <th className="pb-2 text-right font-normal">Reçus</th>
                    <th className="pb-2 text-right font-normal">Dépensés</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {byCategory.map(([cat, v]) => (
                    <tr key={cat}>
                      <td className="py-2 text-ink">
                        {cat} <span className="text-xs text-ink-3">({v.n})</span>
                      </td>
                      <td className="tabular py-2 text-right text-ink">{v.in ? fmtNum(v.in) : "—"}</td>
                      <td className="tabular py-2 text-right text-ink">{v.out ? fmtNum(v.out) : "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Card>
          </div>

          <Card
            className="mt-4"
            title="Toutes les transactions"
            subtitle={`${shown.length} affichée(s)`}
            action={
              <div className="flex flex-wrap items-center gap-2">
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Rechercher…"
                  className="w-40 rounded-lg border border-line bg-surface-1/80 px-2.5 py-1.5 text-xs text-ink outline-none placeholder:text-ink-3 focus:border-accent/50"
                />
                <Segmented
                  value={dir}
                  onChange={setDir}
                  options={[
                    { value: "all", label: "Toutes" },
                    { value: "in", label: "Entrées" },
                    { value: "out", label: "Sorties" },
                  ]}
                />
              </div>
            }
          >
            <div className="max-h-[480px] overflow-auto">
              <table className="w-full text-sm">
                <thead className="sticky top-0 bg-surface-1">
                  <tr className="text-left text-xs text-ink-3">
                    <th className="pb-2 font-normal">Date</th>
                    <th className="pb-2 font-normal">Opération</th>
                    <th className="pb-2 text-right font-normal">Montant</th>
                    <th className="pb-2 text-right font-normal">Solde</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {shown.map((e, i) => (
                    <tr key={i}>
                      <td className="py-2 pr-3 whitespace-nowrap text-ink-2">{fmtDateTime(e.date)}</td>
                      <td className="py-2 pr-3 text-ink" title={e.reason}>
                        {e.info.label}
                      </td>
                      <td className={`tabular py-2 text-right ${e.amount >= 0 ? "text-good" : "text-bad"}`}>
                        {e.amount >= 0 ? "+" : "−"}
                        {fmtNum(Math.abs(e.amount))}
                      </td>
                      <td className="tabular py-2 text-right text-ink-2">{fmtNum(e.currentMoney)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </>
      )}

      {shop && (
        <>
          <Card
            className="mt-6"
            title="Cosmétiques possédés"
            subtitle={
              <>
                {owned.size} cosmétique(s), dont {bought.size} acheté(s) en boutique{" "}
                <span className="inline-flex translate-y-0.5 items-center text-good">
                  <CartIcon />
                </span>
              </>
            }
          >
            <div className="grid gap-4 md:grid-cols-2">
              {[...cosmeticsByCat.entries()]
                .sort((a, b) => b[1].length - a[1].length)
                .map(([cat, items]) => (
                  <div key={cat}>
                    <div className="mb-2 text-xs font-semibold text-ink-2 uppercase">
                      {cat} · {items.length}
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {[...items]
                        .sort((a, b) => Number(b.bought) - Number(a.bought))
                        .map((c) => (
                          <span key={c.id} title={c.bought ? `${c.id} — acheté en boutique` : c.id}>
                            <Pill tone={c.bought ? "good" : "neutral"}>
                              {c.bought && (
                                <span className="mr-1 inline-flex">
                                  <CartIcon />
                                </span>
                              )}
                              {c.name}
                            </Pill>
                          </span>
                        ))}
                    </div>
                  </div>
                ))}
            </div>
          </Card>

          <div className="mt-4 grid gap-4 lg:grid-cols-3">
            <Card deprecated title="Boxes" subtitle="Compteurs par box (champ « boxes »)">
              {shop.boxes && Object.keys(shop.boxes).length ? (
                <KeyValue rows={Object.entries(shop.boxes).map(([k, v]) => [prettifyId(k), fmtNum(v)])} />
              ) : (
                <Empty>Aucune</Empty>
              )}
              <div className="mt-3 text-xs text-ink-3">Clés de box : {fmtNum(shop.boxKey ?? 0)}</div>
            </Card>
            <Card deprecated title="Points de relance" subtitle="Par rareté">
              <KeyValue rows={Object.entries(shop.rerollPoints ?? {}).map(([k, v]) => [prettifyId(k.toLowerCase()), fmtNum(v)])} />
            </Card>
            <Card
              deprecated
              title="Marché noir"
              subtitle={shop.blackMarket ? `Offre expirée/expirant le ${fmtDateTime(shop.blackMarket.expiration * 1000)}` : undefined}
            >
              {shop.blackMarket ? (
                <KeyValue
                  rows={Object.entries(shop.blackMarket.items).map(([k, v]) => [splitCosmetic(k).name, `${fmtNum(v)} PB`])}
                />
              ) : (
                <Empty>Aucune offre</Empty>
              )}
            </Card>
          </div>
        </>
      )}

      {purchases.length > 0 && (
        <Card className="mt-4" title="Offres achetées" subtitle="Nombre d'achats par offre de la boutique">
          <div className="flex flex-wrap gap-2">
            {purchases.map(([k, n]) => (
              <Pill key={k}>
                {(() => {
                  const c = splitCosmetic(k);
                  return c.category === "Autre" ? c.name : `${c.category} : ${c.name}`;
                })()}
                {n > 1 ? ` ×${n}` : ""}
              </Pill>
            ))}
          </div>
        </Card>
      )}
    </>
  );
}

/** Petite icône de panier pour les cosmétiques achetés en boutique. */
function CartIcon() {
  return (
    <svg aria-label="Acheté" viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M1.5 2h2l1.6 8h7.4l1.5-5.5H4.3" />
      <circle cx="6.5" cy="13" r="1" fill="currentColor" stroke="none" />
      <circle cx="11.5" cy="13" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}
