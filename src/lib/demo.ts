import type { PaladiumData, PbHistoryEntry, Punishment } from "./types";

function rng(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
}

const iso = (t: number) => new Date(t).toISOString().replace("Z", "");
const fakeUuid = (r: () => number) =>
  "xxxxxxxx-xxxx-4xxx-8xxx-xxxxxxxxxxxx".replace(/x/g, () => Math.floor(r() * 16).toString(16));
const b64 = (s: string) => btoa(String.fromCharCode(...new TextEncoder().encode(s)));

export function buildDemoData(): PaladiumData {
  const r = rng(42);
  const uuid = "00000000-0000-4000-8000-000000000001";
  const name = "Joueur_Demo";
  const DAY = 86_400_000;
  const start = Date.UTC(2021, 2, 14, 17, 20);
  const end = Date.UTC(2026, 10, 20, 21, 0);

  const pbHistory: PbHistoryEntry[] = [];
  let money = 1500;
  let t = Date.UTC(2023, 6, 11, 9, 30);
  pbHistory.push({ amount: money, currentMoney: money, date: iso(t), playerUUID: uuid, reason: "CONVERSION OLD -> NEW SYSTEM", server: "", type: "[SCRIPT] CONVERSION OLD -> NEW SYSTEM" });
  const shopBuys = ["#hat_wizard (cosmetic.hat_wizard.name) 2500PBs", "#cloak_aurora (cosmetic.cloak_aurora.name) 4000PBs", "#rank_titan (shop.rank.rank_titan.name) 6000PBs", "#box_key_1 (shop.boxes.box_key_1.name) 900PBs"];
  while (t < end - 30 * DAY) {
    t += Math.floor(r() * 9 + 1) * DAY;
    const roll = r();
    let amount: number;
    let reason: string;
    if (roll < 0.35) [amount, reason] = [Math.round(r() * 40 + 5) * 10, "trade"];
    else if (roll < 0.6) [amount, reason] = [-Math.min(money, Math.round(r() * 40 + 5) * 10), "trade"];
    else if (roll < 0.75) [amount, reason] = [13, "MARKET_ITEM"];
    else if (roll < 0.85) [amount, reason] = [Math.round(r() * 3 + 1) * 100, "palapass"];
    else {
      const buy = shopBuys[Math.floor(r() * shopBuys.length)];
      const cost = Number(buy.match(/(\d+)PBs/)![1]);
      if (money < cost) continue;
      [amount, reason] = [-cost, buy];
    }
    if (amount === 0) continue;
    money += amount;
    pbHistory.push({ amount, currentMoney: money, date: iso(t), playerUUID: uuid, reason, server: fakeUuid(r), type: amount > 0 ? "DEPOSIT" : "WITHDRAW" });
  }

  const punishments: Punishment[] = [
    { active: true, permanent: true, punishmentType: "WARN", reason: "Langage", startTime: "2021-09-11T11:13:35.604000", endTime: null, forgiveReason: "" },
    { active: true, permanent: true, punishmentType: "KICK", reason: "Bug de connexion", startTime: "2023-04-17T12:36:13.110000", endTime: null, forgiveReason: "" },
    { active: false, permanent: false, punishmentType: "MUTE", reason: "Spam", startTime: "2024-01-05T20:00:00.000000", endTime: "2024-01-05T22:00:00.000000", forgiveReason: "" },
  ];

  const friends = Array.from({ length: 18 }, (_, i) => {
    const other = fakeUuid(r);
    return i % 3 === 0
      ? { initiator: other, receiver: uuid, status: "ACCEPTED" }
      : { initiator: uuid, receiver: other, status: i === 17 ? "PENDING" : "ACCEPTED" };
  });

  const data: Omit<PaladiumData, "raw" | "errors" | "sourceName"> = {
    cresusMoney: { balance: 12500 },
    seller: { extraLuckyDrawerSlots: 0, lastSkin: 0, sellerName: name, sellerUUID: uuid, sells: ["None", "None"], unlockedSkins: [], unlockedSlots: [11, 12, 13, 14] },
    chatReports: [
      { date: "2025-07-15T01:49:58", message: "gg à tous", username: name, uuid },
      { date: "2025-08-16T13:34:35", message: "Vend §ftitane §fpas cher", username: name, uuid },
    ],
    moderation: {
      firstSeen: iso(start),
      lastIp: -1062731519,
      lastSeen: iso(end),
      messageReportStats: { reports: 10, reportsAccepted: 6, reportsDenied: 1, reportsIgnored: 3, trustworthinessScore: 0.78 },
      username: name,
      uuid,
    },
    punishments,
    oracle: { data: { referrer: null, launcher_start_timestamp: Date.UTC(2024, 5, 15), launcher_download_timestamp: Date.UTC(2024, 2, 22) }, ip: "192.0.2.10", lastEventTimestamp: Date.UTC(2024, 5, 15), playerUUID: uuid },
    friends,
    minigames: { global: [], bedwars: [], paintwars: [] },
    user: {
      badges: [{ name: "caveblock", version: 10 }, { name: "endium", version: 10 }],
      banners: ["shore", "forest"],
      coins: 0,
      currentBanner: "forest",
      description: "Profil de démonstration.\nCes données sont fictives.",
      gameXp: { bedwars: 8200, paintwars: 3100 },
      ignoredUsers: [],
      locker: {},
      moduleVisibility: { timePlayed: "ALL", boss: "FRIENDS", pvp: "NONE", clicker: "ALL" },
      showcasedItems: [
        b64('1:palamod:item.paladium.sword:0#{ench:[0:{lvl:5s,id:16s,},1:{lvl:3s,id:34s,},],display:{Name:"Épée de démo",},}'),
        b64("16:minecraft:ender_pearl:0#"),
      ],
      uuid,
      xp: 23800,
    },
    pb: { balance: money },
    pbHistory,
    purchases: [{ purchases: { hat_wizard: 1, rank_titan: 1, box_key_1: 3 }, uniqueId: uuid }],
    shopUser: {
      boughtItems: ["hat_wizard", "cloak_aurora"],
      boxKey: 1,
      boxes: { default: 12, amethyst: 4 },
      cosmetics: ["hat_wizard", "cloak_aurora", "back_old_backpack", "suit_tree", "pet_fox"],
      playerUUID: uuid,
      rerollPoints: { RARE: 0, COMMON: 2, LEGENDARY: 0 },
    },
  };

  const raw: Record<string, unknown> = {
    "Cresus/money.json": data.cresusMoney,
    "Market/seller_profile.json": data.seller,
    "Moderation/chat_report_context_messages.json": data.chatReports,
    "Moderation/player.json": data.moderation,
    "Moderation/punishments.json": data.punishments,
    "Oracle/oracle.json": data.oracle,
    "Player/friends.json": data.friends,
    "Player/minigames_stats.json": data.minigames,
    "Player/user.json": data.user,
    "Shop/pb.json": data.pb,
    "Shop/pb_history.json": data.pbHistory,
    "Shop/purchased_items.json": data.purchases,
    "Shop/user.json": data.shopUser,
  };

  return { ...data, sourceName: `${name}-demo`, raw, errors: [] };
}
