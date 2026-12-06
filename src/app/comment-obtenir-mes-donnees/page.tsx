import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Clock, FileArchive, LifeBuoy, ShieldAlert, Upload } from "lucide-react";
import { CopyBlock } from "@/components/CopyBlock";

export const metadata: Metadata = {
  title: "Comment obtenir mes données — Paladium Package Explorer",
  description: "Comment demander l'export de tes données personnelles à Paladium, puis les visualiser ici.",
};

const REQUEST_TEMPLATE = `Bonjour,

je souhaite obtenir un export de toutes mes données personnelles conformément à l'article 20 du RGPD.

Je suis sur BEDROCK / JAVA et mon pseudo est : [ton pseudo]

Merci d'avance.`;

const STEPS = [
  {
    icon: LifeBuoy,
    title: "Ouvre une demande auprès du support",
    body: (
      <>
        L&apos;export se demande au <strong className="text-ink">support de Paladium</strong>, sur le site officiel. Précise
        qu&apos;il s&apos;agit d&apos;une <strong className="text-ink">demande d&apos;accès à tes données (RGPD)</strong>.
        Tu peux utiliser le modèle ci-dessous.
      </>
    ),
  },
  {
    icon: Clock,
    title: "Patiente pendant le traitement",
    body: (
      <>
        Le RGPD laisse à l&apos;organisme <strong className="text-ink">un mois</strong> pour répondre, délai qui peut
        être prolongé dans certains cas. Le support peut te demander de prouver que le compte t&apos;appartient.
      </>
    ),
  },
  {
    icon: FileArchive,
    title: "Récupère l'archive",
    body: (
      <>
        Tu reçois une archive <code className="font-mono text-ink">.zip</code> dont le nom ressemble à{" "}
        <code className="font-mono text-ink">Pseudo-uuid-horodatage</code>. Elle contient des dossiers comme{" "}
        <code className="font-mono text-ink">Player</code>, <code className="font-mono text-ink">Shop</code> ou{" "}
        <code className="font-mono text-ink">Moderation</code> remplis de fichiers JSON.
      </>
    ),
  },
  {
    icon: Upload,
    title: "Dépose-la sur Paladium Package Explorer",
    body: (
      <>
        Reviens sur la page d&apos;accueil et glisse l&apos;archive (ou le dossier extrait). Tout est lu dans ton
        navigateur : rien n&apos;est envoyé sur un serveur.
      </>
    ),
  },
];

export default function HowToPage() {
  return (
    <main className="relative flex flex-1 flex-col">
      <div className="dot-grid pointer-events-none absolute inset-x-0 top-0 h-[28rem]" />
      <div className="relative mx-auto w-full max-w-3xl px-6 py-12 sm:py-16">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm text-ink-3 transition-colors hover:text-ink"
        >
          <ArrowLeft className="h-4 w-4" />
          Retour à l&apos;accueil
        </Link>

        <h1 className="mt-8 text-4xl font-bold tracking-tight sm:text-5xl">
          <span className="text-ink">Comment obtenir mes données&nbsp;?</span>
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-ink-2">
          Le RGPD te donne le droit de recevoir une copie de toutes les données qu&apos;un service conserve sur toi.
          Voici comment récupérer celles de ton compte Paladium.
        </p>

        <ol className="mt-12 space-y-4">
          {STEPS.map(({ icon: Icon, title, body }, i) => (
            <li
              key={title}
              className="relative flex gap-4 rounded-2xl border border-line bg-gradient-to-b from-surface-2/70 to-surface-1/70 p-5 backdrop-blur-sm"
            >
              <div className="flex flex-col items-center">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-accent/20 bg-gradient-to-br from-accent/20 to-accent/5 text-accent">
                  <Icon className="h-5 w-5" />
                </span>
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-xs font-semibold tracking-wide text-ink-3 uppercase">Étape {i + 1}</div>
                <h2 className="mt-0.5 text-lg font-semibold tracking-tight text-ink">{title}</h2>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-2">{body}</p>
                {i === 0 && (
                  <div className="mt-4">
                    <CopyBlock text={REQUEST_TEMPLATE} />
                  </div>
                )}
              </div>
            </li>
          ))}
        </ol>

        <div className="mt-8 flex gap-3 rounded-2xl border border-warn/25 bg-warn/5 p-5">
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-warn" />
          <div className="text-sm leading-relaxed text-ink-2">
            <div className="font-semibold text-ink">Garde ton archive en lieu sûr</div>
            Elle contient des informations personnelles (adresses IP, messages, historique d&apos;achats). Ne la
            partage pas et évite de la télécharger sur un ordinateur public.
          </div>
        </div>

        <div className="mt-10 flex justify-center">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-b from-accent to-[#d9541a] px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-accent/25 transition-all hover:brightness-110"
          >
            J&apos;ai mon archive, je la dépose
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </main>
  );
}
