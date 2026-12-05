export function stripColors(s: string): string {
  return s.replace(/§[0-9a-fk-or]/gi, "");
}

export function parseDate(value: string | number | null | undefined): Date | null {
  if (value === null || value === undefined || value === "") return null;
  if (typeof value === "number") return new Date(value);
  const d = new Date(value.replace(/(\.\d{3})\d+/, "$1"));
  return Number.isNaN(d.getTime()) ? null : d;
}

const dateFmt = new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium" });
const dateTimeFmt = new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium", timeStyle: "short" });
const monthFmt = new Intl.DateTimeFormat("fr-FR", { month: "short", year: "2-digit" });
const numFmt = new Intl.NumberFormat("fr-FR");

export const fmtDate = (v: string | number | null | undefined) => {
  const d = parseDate(v);
  return d ? dateFmt.format(d) : "—";
};
export const fmtDateTime = (v: string | number | null | undefined) => {
  const d = parseDate(v);
  return d ? dateTimeFmt.format(d) : "—";
};
export const fmtMonth = (d: Date) => monthFmt.format(d);
export const fmtNum = (n: number | null | undefined) => (n === null || n === undefined ? "—" : numFmt.format(n));

export function fmtDuration(ms: number): string {
  const days = Math.floor(ms / 86_400_000);
  if (days >= 365) {
    const y = Math.floor(days / 365);
    const m = Math.floor((days % 365) / 30);
    return `${y} an${y > 1 ? "s" : ""}${m ? ` et ${m} mois` : ""}`;
  }
  if (days >= 30) return `${Math.floor(days / 30)} mois`;
  if (days >= 1) return `${days} jour${days > 1 ? "s" : ""}`;
  const h = Math.round(ms / 3_600_000);
  return `${h} h`;
}

export function prettifyId(id: string): string {
  return id
    .replace(/^(item|tile)\./, "")
    .replace(/\.name$/, "")
    .replace(/[_.]/g, " ")
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/\b\w/g, (c) => c.toUpperCase())
    .trim();
}

const COSMETIC_PREFIXES: [string, string][] = [
  ["now_suit_", "Tenue (offre limitée)"],
  ["profile_banner_", "Bannière de profil"],
  ["box_key_", "Clé de box"],
  ["hat_", "Chapeau"],
  ["back_", "Dos"],
  ["cloak_", "Cape"],
  ["suit_", "Tenue"],
  ["pet_", "Familier"],
  ["rank_", "Grade"],
];

export function splitCosmetic(id: string): { category: string; name: string } {
  for (const [prefix, label] of COSMETIC_PREFIXES) {
    if (id.startsWith(prefix)) return { category: label, name: prettifyId(id.slice(prefix.length)) };
  }
  return { category: "Autre", name: prettifyId(id) };
}

export function intToIp(n: number): string {
  const u = n >>> 0;
  return [u >>> 24, (u >>> 16) & 255, (u >>> 8) & 255, u & 255].join(".");
}

export interface DecodedItem {
  count: number;
  id: string;
  damage: number;
  nbt: string;
  customName?: string;
  enchants: { id: number; lvl: number }[];
}

export function decodeShowcaseItem(b64: string): DecodedItem | null {
  try {
    const bin = atob(b64);
    const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
    const text = new TextDecoder().decode(bytes);
    const hash = text.indexOf("#");
    const head = hash >= 0 ? text.slice(0, hash) : text;
    const nbt = hash >= 0 ? text.slice(hash + 1) : "";
    const parts = head.split(":");
    const count = Number(parts[0]);
    const damage = Number(parts[parts.length - 1]);
    const id = parts.slice(1, -1).join(":");
    const customName = nbt.match(/Name:"([^"]*)"/)?.[1];
    const enchants = Array.from(nbt.matchAll(/\{lvl:(\d+)s,id:(\d+)s,?\}/g)).map((m) => ({
      lvl: Number(m[1]),
      id: Number(m[2]),
    }));
    return { count, id, damage, nbt, customName: customName && stripColors(customName), enchants };
  } catch {
    return null;
  }
}

export const ENCHANTS: Record<number, string> = {
  0: "Protection",
  1: "Protection contre le feu",
  2: "Chute amortie",
  3: "Protection contre les explosions",
  4: "Protection contre les projectiles",
  5: "Respiration",
  6: "Affinité aquatique",
  7: "Épines",
  16: "Tranchant",
  17: "Châtiment",
  18: "Fléau des arthropodes",
  19: "Recul",
  20: "Aura de feu",
  21: "Butin",
  32: "Efficacité",
  33: "Toucher de soie",
  34: "Solidité",
  35: "Fortune",
  48: "Puissance",
  49: "Frappe",
  50: "Flamme",
  51: "Infinité",
};

const ROMAN = ["", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"];
export const roman = (n: number) => ROMAN[n] ?? String(n);

export interface PbReasonInfo {
  label: string;
  category: string;
  detail?: string;
}

export function describePbReason(type: string, reason: string): PbReasonInfo {
  if (type.startsWith("[SCRIPT]")) return { label: "Migration vers le nouveau système", category: "Système" };
  switch (reason) {
    case "trade":
      return { label: "Échange entre joueurs", category: "Échange" };
    case "MARKET_ITEM":
      return { label: "Vente sur le marché", category: "Marché" };
    case "palapass":
      return { label: "Récompense Palapass", category: "Palapass" };
    case "Buy Palapass Premium":
      return { label: "Achat du Palapass Premium", category: "Palapass" };
    case "Achat site":
      return { label: "Achat sur le site", category: "Site web" };
  }
  if (reason.startsWith("CONSOLE")) return { label: "Ajout par la console", category: "Console" };
  if (reason.startsWith("[OLD] LOOTBOX")) return { label: stripColors(reason.replace(/\s*\(.*\)$/, "")), category: "Boutique" };
  const shop = reason.match(/^#(\S+)/);
  if (shop) {
    const { name, category } = splitCosmetic(shop[1]);
    return { label: category === "Autre" ? `Achat : ${name}` : `${category} : ${name}`, category: "Boutique", detail: shop[1] };
  }
  return { label: reason || type, category: "Autre" };
}
