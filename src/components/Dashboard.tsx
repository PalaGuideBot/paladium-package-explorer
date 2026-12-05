"use client";

import { Fragment, useState } from "react";
import {
  Braces,
  Gavel,
  LayoutDashboard,
  ShieldCheck,
  ShoppingBag,
  Upload,
  UserRound,
  Users,
  Wifi,
} from "lucide-react";
import type { PaladiumData } from "@/lib/types";
import { Overview } from "./sections/Overview";
import { Profile } from "./sections/Profile";
import { Friends } from "./sections/Friends";
import { Shop } from "./sections/Shop";
import { Moderation } from "./sections/Moderation";
import { Technical } from "./sections/Technical";
import { RawData } from "./sections/RawData";

const SECTIONS = [
  { id: "overview", label: "Aperçu", icon: LayoutDashboard, Comp: Overview },
  { id: "profile", label: "Profil", icon: UserRound, Comp: Profile },
  { id: "friends", label: "Amis", icon: Users, Comp: Friends },
  { id: "shop", label: "Boutique & PB", icon: ShoppingBag, Comp: Shop },
  { id: "moderation", label: "Modération", icon: Gavel, Comp: Moderation },
  { id: "technical", label: "Connexion & économie", icon: Wifi, Comp: Technical },
  { id: "raw", label: "Données brutes", icon: Braces, Comp: RawData },
] as const;

export type SectionId = (typeof SECTIONS)[number]["id"];

export function Dashboard({ data, onReset }: { data: PaladiumData; onReset: () => void }) {
  const [active, setActive] = useState<SectionId>("overview");
  const [avatarFailed, setAvatarFailed] = useState(false);
  const uuid = data.moderation?.uuid ?? data.user?.uuid ?? data.seller?.sellerUUID;
  const Current = SECTIONS.find((s) => s.id === active)!.Comp;
  const username = data.moderation?.username ?? data.seller?.sellerName ?? data.sourceName.split("-")[0];

  return (
    <div className="flex min-h-screen flex-col lg:flex-row">
      <aside className="sticky top-0 z-30 border-b border-line bg-bg/80 backdrop-blur-xl lg:flex lg:h-screen lg:w-64 lg:shrink-0 lg:flex-col lg:border-r lg:border-b-0 lg:bg-surface-1/40">
        <div className="flex items-center gap-3 px-4 pt-4 pb-3 lg:px-5 lg:pt-6 lg:pb-5">
          <div className="relative">
            {uuid && !avatarFailed ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={`https://mc-heads.net/avatar/${uuid}/40`}
                alt={`Skin de ${username}`}
                width={40}
                height={40}
                onError={() => setAvatarFailed(true)}
                className="h-10 w-10 rounded-xl bg-surface-2 ring-1 ring-line-strong [image-rendering:pixelated]"
              />
            ) : (
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent/15 text-lg font-bold text-accent ring-1 ring-accent/25">
                {username.charAt(0).toUpperCase()}
              </div>
            )}
          </div>
          <div className="min-w-0">
            <div className="truncate font-semibold tracking-tight text-ink">{username}</div>
            <div className="flex items-center gap-1 text-xs text-ink-3">
              <ShieldCheck className="h-3 w-3 text-good" />
              Traité localement
            </div>
          </div>
        </div>

        <nav className="flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-col lg:overflow-visible lg:px-3">
          <div className="hidden px-2 pb-2 text-[10px] font-semibold tracking-widest text-ink-3 uppercase lg:block">
            Ton export
          </div>
          {SECTIONS.map((s) => {
            const Icon = s.icon;
            const isActive = active === s.id;
            return (
              <Fragment key={s.id}>
                {s.id === "raw" && (
                  <div
                    aria-hidden
                    className="mx-1 shrink-0 self-stretch border-l border-line lg:mx-2 lg:my-2 lg:border-t lg:border-l-0"
                  />
                )}
                <button
                  type="button"
                  onClick={() => {
                    setActive(s.id);
                    window.scrollTo({ top: 0 });
                  }}
                  aria-current={isActive ? "page" : undefined}
                  className={`group relative flex shrink-0 items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm transition-colors ${
                    isActive
                      ? "bg-white/[0.06] font-medium text-ink"
                      : "text-ink-2 hover:bg-white/[0.03] hover:text-ink"
                  }`}
                >
                  {isActive && (
                    <span className="absolute top-1/2 -left-3 hidden h-5 w-1 -translate-y-1/2 rounded-r-full bg-accent lg:block" />
                  )}
                  <Icon
                    className={`h-4 w-4 transition-colors ${isActive ? "text-accent" : "text-ink-3 group-hover:text-ink-2"}`}
                    strokeWidth={2}
                  />
                  {s.label}
                </button>
              </Fragment>
            );
          })}
        </nav>

        <div className="hidden p-4 lg:mt-auto lg:block">
          <div className="rounded-xl border border-line bg-surface-2/50 p-3">
            <button
              type="button"
              onClick={onReset}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-white/[0.06] px-3 py-2 text-[13px] font-medium whitespace-nowrap text-ink transition-colors hover:bg-white/[0.1]"
            >
              <Upload className="h-3.5 w-3.5" />
              Charger un autre export
            </button>
            <p className="mt-2.5 text-[11px] leading-relaxed text-ink-3">
              Les données restent dans cet onglet et disparaissent à sa fermeture.
            </p>
          </div>
        </div>
      </aside>

      <main className="min-w-0 flex-1 overflow-x-clip px-4 py-8 sm:px-8 lg:px-12 lg:py-12">
        <div key={active} className="animate-fade-up mx-auto max-w-6xl">
          <Current data={data} goTo={setActive} />
        </div>
      </main>
    </div>
  );
}
