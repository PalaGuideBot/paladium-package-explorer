export interface Badge {
  name: string;
  version: number;
}

export interface PlayerUser {
  badges?: Badge[];
  banners?: string[];
  coins?: number;
  currentBanner?: string;
  description?: string;
  gameXp?: Record<string, number>;
  ignoredUsers?: string[];
  locker?: Record<string, unknown>;
  moduleVisibility?: Record<string, string>;
  showcasedItems?: string[];
  uuid?: string;
  xp?: number;
}

export interface Friend {
  initiator: string;
  receiver: string;
  status: string;
}

export type MinigamesStats = Record<string, unknown[]>;

export interface ModerationPlayer {
  firstSeen?: string;
  lastIp?: number;
  lastSeen?: string;
  messageReportStats?: {
    reports: number;
    reportsAccepted: number;
    reportsDenied: number;
    reportsIgnored: number;
    trustworthinessScore: number;
  };
  username?: string;
  uuid?: string;
}

export interface Punishment {
  active: boolean;
  permanent: boolean;
  punishmentType: string;
  reason: string;
  startTime: string;
  endTime: string | null;
  forgiveReason: string;
}

export interface ChatMessage {
  date: string;
  message: string;
  username: string;
  uuid: string;
}

export interface Oracle {
  data?: {
    referrer: string | null;
    launcher_start_timestamp?: number;
    launcher_download_timestamp?: number;
  };
  ip?: string;
  lastEventTimestamp?: number;
  playerUUID?: string;
}

export interface PbHistoryEntry {
  amount: number;
  currentMoney: number;
  date: string;
  playerUUID: string;
  reason: string;
  server: string;
  type: string;
}

export interface ShopUser {
  blackMarket?: {
    expiration: number;
    items: Record<string, number>;
    uuid: string;
  };
  boughtItems?: string[];
  boxKey?: number;
  boxes?: Record<string, number>;
  cosmetics?: string[];
  discounts?: unknown[];
  emotes?: string[];
  playerUUID?: string;
  providerMap?: Record<string, { skins?: string[] }>;
  rerollPoints?: Record<string, number>;
}

export interface PurchasedItems {
  purchases: Record<string, number>;
  uniqueId: string;
}

export interface SellerProfile {
  extraLuckyDrawerSlots?: number;
  lastSkin?: number;
  sellerName?: string;
  sellerUUID?: string;
  sells?: unknown[];
  unlockedSkins?: unknown[];
  unlockedSlots?: number[];
}

export interface PaladiumData {
  /** Nom du dossier / de l'archive d'origine */
  sourceName: string;
  /** Tous les fichiers JSON lus, indexés par chemin relatif normalisé (ex: "Player/user.json") */
  raw: Record<string, unknown>;
  /** Fichiers qui n'ont pas pu être lus */
  errors: { path: string; error: string }[];

  cresusMoney?: { balance: number };
  seller?: SellerProfile;
  chatReports?: ChatMessage[];
  moderation?: ModerationPlayer;
  punishments?: Punishment[];
  oracle?: Oracle;
  friends?: Friend[];
  minigames?: MinigamesStats;
  user?: PlayerUser;
  pb?: { balance: number };
  pbHistory?: PbHistoryEntry[];
  purchases?: PurchasedItems[];
  shopUser?: ShopUser;
}
