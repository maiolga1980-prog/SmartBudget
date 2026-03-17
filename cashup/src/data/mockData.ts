import { Colors } from '../constants/colors';
import { Action, BonusDrop, Currency, Player } from '../types';

// ─── Currency ────────────────────────────────────────────────────────────────

export const CURRENCY_SYMBOL: Record<Currency, string> = {
  ILS: '₪',
  USD: '$',
};

export const STARTING_BALANCE: Record<Currency, number> = {
  ILS: 500,
  USD: 100,
};

export const POCKET_MONEY: Record<Currency, number> = {
  ILS: 200,
  USD: 50,
};

// Base bet per action (fixed amount for clarity)
export const BASE_BET: Record<Currency, number> = {
  ILS: 50,
  USD: 10,
};

// ─── Actions ─────────────────────────────────────────────────────────────────

export const ACTIONS: Record<string, Action> = {
  YOLO: {
    key: 'YOLO',
    label: 'YOLO',
    emoji: '🤙',
    color: Colors.ORANGE,
    glowColor: Colors.GLOW_ORANGE,
    description: 'הכל או כלום',
    winChance: 0.35,
    winRange: [2.5, 4.0],   // multiplier on base bet
    loseRange: [0.8, 1.0],  // lose this fraction of base bet
    winMessages: [
      { message: 'sheeesh', emoji: '🔥' },
      { message: 'YOLO FTW', emoji: '🤙' },
      { message: 'לא יאומן', emoji: '😤' },
      { message: 'ביג W', emoji: '🏆' },
    ],
    loseMessages: [
      { message: 'אוטש', emoji: '😬' },
      { message: 'אחי מה זה', emoji: '💀' },
      { message: 'נפלת חזק', emoji: '😭' },
      { message: 'GG 💀', emoji: '💀' },
    ],
  },
  GROW: {
    key: 'GROW',
    label: 'Grow it',
    emoji: '🌱',
    color: Colors.GREEN,
    glowColor: Colors.GLOW_GREEN,
    description: 'השקעה חכמה',
    winChance: 0.80,
    winRange: [0.1, 0.2],
    loseRange: [0.03, 0.07],
    winMessages: [
      { message: 'כסף עושה כסף', emoji: '📈' },
      { message: 'מהלך חכם', emoji: '🧠' },
      { message: 'growing up', emoji: '🌱' },
      { message: 'חכמה = כסף', emoji: '💡' },
    ],
    loseMessages: [
      { message: 'שוק קשה', emoji: '📉' },
      { message: 'קרה לכולם', emoji: '🤷' },
      { message: 'זמני זה', emoji: '😮‍💨' },
    ],
  },
  STACK: {
    key: 'STACK',
    label: 'Stack it',
    emoji: '💰',
    color: Colors.GOLD,
    glowColor: Colors.GLOW_GOLD,
    description: 'לאט לאט',
    winChance: 0.95,
    winRange: [0.05, 0.10],
    loseRange: [0.01, 0.02],
    winMessages: [
      { message: 'stacking', emoji: '💎' },
      { message: 'ה-grind אמיתי', emoji: '💎' },
      { message: 'סייב גדול', emoji: '🏦' },
      { message: 'ממשיכים', emoji: '💰' },
    ],
    loseMessages: [
      { message: 'גם זה קורה', emoji: '😅' },
      { message: 'ניסיון הבא', emoji: '🔄' },
    ],
  },
  RISK: {
    key: 'RISK',
    label: 'Risk it',
    emoji: '🎲',
    color: Colors.CYAN,
    glowColor: Colors.GLOW_CYAN,
    description: '50/50',
    winChance: 0.50,
    winRange: [1.5, 2.5],
    loseRange: [0.5, 0.8],
    winMessages: [
      { message: 'ביג ווין', emoji: '🎯' },
      { message: 'risk it for the biscuit', emoji: '🎲' },
      { message: 'שיחקת אותה', emoji: '😎' },
      { message: 'בא לך', emoji: '🔥' },
    ],
    loseMessages: [
      { message: 'נפלת חזק', emoji: '😬' },
      { message: 'הימור רע', emoji: '💸' },
      { message: 'הפסד זמני', emoji: '😤' },
      { message: 'טוב ניסית', emoji: '🤷' },
    ],
  },
};

export const ACTION_ORDER: string[] = ['YOLO', 'GROW', 'STACK', 'RISK'];

// ─── Bonus Drops ─────────────────────────────────────────────────────────────

export const BONUS_DROPS: Record<Currency, BonusDrop[]> = {
  ILS: [
    { amount: 300, message: 'bonus drop', emoji: '🎁' },
    { amount: 150, message: 'jackpot קטן', emoji: '🎰' },
    { amount: 500, message: 'mega bonus', emoji: '🚀' },
    { amount: 200, message: 'lucky drop', emoji: '💎' },
    { amount: 100, message: 'free money', emoji: '💸' },
  ],
  USD: [
    { amount: 75, message: 'bonus drop', emoji: '🎁' },
    { amount: 35, message: 'lucky hit', emoji: '🎰' },
    { amount: 120, message: 'mega bonus', emoji: '🚀' },
    { amount: 50, message: 'lucky drop', emoji: '💎' },
    { amount: 25, message: 'free money', emoji: '💸' },
  ],
};

// ─── Leaderboard ─────────────────────────────────────────────────────────────

export const FAKE_PLAYERS: Omit<Player, 'balance'>[] = [
  { id: '1', name: 'נועה', avatarEmoji: '👑' },
  { id: '2', name: 'מאיה', avatarEmoji: '🌟' },
  { id: '3', name: 'יונתן', avatarEmoji: '🔥' },
];

export const LEADERBOARD_STARTING_BALANCES: Record<Currency, number[]> = {
  ILS: [780, 640, 520],
  USD: [160, 130, 105],
};

export const LEADERBOARD_TAUNTS = [
  'נועה עוקפת אותך 🔥',
  'אפשר לעבור אותה בעוד מהלך 👀',
  'אל תישאר מאחור 💀',
  'מאיה מסתכלת עלייך 😤',
  'יונתן כמעט תפס אותך 🏃',
  'הבדל קטן — מהלך אחד 👀',
];

// ─── Daily Challenge ──────────────────────────────────────────────────────────

export const DAILY_CHALLENGES = [
  { text: 'אל תהיה broke היום', emoji: '💀', xpReward: 50 },
  { text: 'בצע 3 מהלכים חכמים', emoji: '🧠', xpReward: 40 },
  { text: 'תסיים עם יותר ממה שהתחלת', emoji: '📈', xpReward: 60 },
  { text: 'תפס bonus drop', emoji: '🎁', xpReward: 30 },
];

// ─── User Avatars ─────────────────────────────────────────────────────────────

export const USER_AVATAR_EMOJI = '⚡';
export const USER_NAME = 'אתה';

// ─── Level XP thresholds ─────────────────────────────────────────────────────

export const LEVEL_XP = [0, 100, 250, 500, 850, 1300, 2000];

export const getLevelFromXp = (xp: number): number => {
  let level = 1;
  for (let i = LEVEL_XP.length - 1; i >= 0; i--) {
    if (xp >= LEVEL_XP[i]) {
      level = i + 1;
      break;
    }
  }
  return level;
};

export const getXpProgress = (xp: number): { current: number; needed: number; pct: number } => {
  const level = getLevelFromXp(xp);
  const currentLevelXp = LEVEL_XP[level - 1] ?? 0;
  const nextLevelXp = LEVEL_XP[level] ?? LEVEL_XP[LEVEL_XP.length - 1];
  const current = xp - currentLevelXp;
  const needed = nextLevelXp - currentLevelXp;
  return { current, needed, pct: Math.min(current / needed, 1) };
};
