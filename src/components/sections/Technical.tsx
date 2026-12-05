"use client";

import { Wifi } from "lucide-react";
import type { SectionProps } from "./Overview";
import { Card, Empty, KeyValue, Pill, SectionTitle } from "../ui";
import { Sensitive } from "../ui";
import { fmtDateTime, fmtNum, intToIp } from "@/lib/format";

export function Technical({ data }: SectionProps) {
  const o = data.oracle;
  const mod = data.moderation;
  const seller = data.seller;
  const sells = (seller?.sells ?? []).filter((s) => s !== "None" && s !== null);

  return (
    <>
      <SectionTitle
        icon={Wifi}
        title="Connexion & économie"
        description="Données techniques liées à ta connexion et au launcher, ainsi que ton profil de vendeur sur le marché. Les adresses IP sont masquées par défaut."
      />

      <div className="grid gap-4 lg:grid-cols-2">
        <Card title="Connexions au serveur" subtitle="Moderation/player.json">
          {mod ? (
            <KeyValue
              rows={[
                ["Première connexion", fmtDateTime(mod.firstSeen)],
                ["Dernière connexion", fmtDateTime(mod.lastSeen)],
                ["Dernière IP", mod.lastIp !== undefined ? <Sensitive>{intToIp(mod.lastIp)}</Sensitive> : "—"],
              ]}
            />
          ) : (
            <Empty>Absent</Empty>
          )}
        </Card>

        <Card deprecated title="Launcher" subtitle="Oracle/oracle.json">
          {o ? (
            <KeyValue
              rows={[
                ["Téléchargement du launcher", fmtDateTime(o.data?.launcher_download_timestamp)],
                ["Démarrage du launcher", fmtDateTime(o.data?.launcher_start_timestamp)],
                ["Dernier évènement", fmtDateTime(o.lastEventTimestamp)],
                ["Parrain / référent", o.data?.referrer ?? "Aucun"],
                ["IP enregistrée", o.ip ? <Sensitive>{o.ip}</Sensitive> : "—"],
              ]}
            />
          ) : (
            <Empty>Absent</Empty>
          )}
        </Card>

        <Card className="lg:col-span-2" title="Profil vendeur (marché)" subtitle="Market/seller_profile.json">
          {seller ? (
            <>
              <KeyValue
                rows={[
                  ["Nom de vendeur", seller.sellerName ?? "—"],
                  ["Ventes en cours", `${sells.length} / ${seller.sells?.length ?? 0} emplacements`],
                  ["Emplacements débloqués", fmtNum(seller.unlockedSlots?.length ?? 0)],
                  ["Emplacements « lucky drawer » bonus", fmtNum(seller.extraLuckyDrawerSlots ?? 0)],
                  ["Skins de stand débloqués", fmtNum(seller.unlockedSkins?.length ?? 0)],
                ]}
              />
              {!!seller.unlockedSlots?.length && (
                <div className="mt-3 flex flex-wrap gap-1">
                  {[...seller.unlockedSlots].sort((a, b) => a - b).map((s) => (
                    <Pill key={s}>#{s}</Pill>
                  ))}
                </div>
              )}
            </>
          ) : (
            <Empty>Absent</Empty>
          )}
        </Card>
      </div>
    </>
  );
}
