export type Currency = 'ILS' | 'USD';

export type ActionKey = 'YOLO' | 'GROW' | 'STACK' | 'RISK';

export interface ActionResult {
  message: string;
  emoji: string;
  amount: number;
  isPositive: boolean;
  actionKey: ActionKey;
}

export interface BonusDrop {
  amount: number;
  message: string;
  emoji: string;
}

export interface Player {
  id: string;
  name: string;
  avatarEmoji: string;
  balance: number;
  isUser?: boolean;
}

export interface Action {
  key: ActionKey;
  label: string;
  emoji: string;
  color: string;
  glowColor: string;
  description: string;
  winChance: number;
  winRange: [number, number];
  loseRange: [number, number];
  winMessages: Array<{ message: string; emoji: string }>;
  loseMessages: Array<{ message: string; emoji: string }>;
}
