import { useState, useCallback, useRef } from 'react';
import {
  ACTIONS,
  BASE_BET,
  BONUS_DROPS,
  CURRENCY_SYMBOL,
  DAILY_CHALLENGES,
  FAKE_PLAYERS,
  LEADERBOARD_STARTING_BALANCES,
  LEADERBOARD_TAUNTS,
  POCKET_MONEY,
  STARTING_BALANCE,
  getLevelFromXp,
} from '../data/mockData';
import { ActionKey, ActionResult, BonusDrop, Currency, Player } from '../types';

const randomBetween = (min: number, max: number) =>
  Math.floor(Math.random() * (max - min + 1)) + min;

const pickRandom = <T>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];

export const useGameState = (currency: Currency) => {
  const symbol = CURRENCY_SYMBOL[currency];
  const baseBet = BASE_BET[currency];

  const [balance, setBalance] = useState(STARTING_BALANCE[currency]);
  const [xp, setXp] = useState(240);
  const [streak, setStreak] = useState(3);
  const [moveCount, setMoveCount] = useState(0);

  const [lastResult, setLastResult] = useState<ActionResult | null>(null);
  const [showResult, setShowResult] = useState(false);

  const [bonusDrop, setBonusDrop] = useState<BonusDrop | null>(null);
  const [showBonus, setShowBonus] = useState(false);

  const [dailyChallenge] = useState(
    DAILY_CHALLENGES[Math.floor(Math.random() * DAILY_CHALLENGES.length)]
  );
  const [challengeComplete, setChallengeComplete] = useState(false);

  const [leaderboard, setLeaderboard] = useState<Player[]>(() => {
    const bases = LEADERBOARD_STARTING_BALANCES[currency];
    const players: Player[] = FAKE_PLAYERS.map((p, i) => ({
      ...p,
      balance: bases[i],
    }));
    players.push({
      id: 'user',
      name: 'אתה',
      avatarEmoji: '⚡',
      balance: STARTING_BALANCE[currency],
      isUser: true,
    });
    return players.sort((a, b) => b.balance - a.balance);
  });

  const [leaderboardTaunt] = useState(pickRandom(LEADERBOARD_TAUNTS));

  const bonusTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  const level = getLevelFromXp(xp);

  const updateLeaderboard = useCallback((newBalance: number) => {
    setLeaderboard((prev) => {
      const updated = prev.map((p) =>
        p.isUser ? { ...p, balance: newBalance } : p
      );
      return updated.sort((a, b) => b.balance - a.balance);
    });
  }, []);

  const performAction = useCallback(
    (actionKey: ActionKey) => {
      const action = ACTIONS[actionKey];
      const isWin = Math.random() < action.winChance;

      const [minMult, maxMult] = isWin ? action.winRange : action.loseRange;
      const mult = minMult + Math.random() * (maxMult - minMult);
      const amount = Math.max(1, Math.round(baseBet * mult));

      const messages = isWin ? action.winMessages : action.loseMessages;
      const { message, emoji } = pickRandom(messages);

      const result: ActionResult = {
        message,
        emoji,
        amount,
        isPositive: isWin,
        actionKey,
      };

      const newBalance = isWin
        ? Math.max(0, balance + amount)
        : Math.max(0, balance - amount);

      setBalance(newBalance);
      setXp((prev) => prev + (isWin ? 30 : 10));
      setStreak((prev) => (isWin ? prev + 1 : Math.max(0, prev - 1)));
      setLastResult(result);
      setShowResult(true);

      const nextMove = moveCount + 1;
      setMoveCount(nextMove);
      updateLeaderboard(newBalance);

      // Random bonus drop: ~33% chance every 3+ moves
      if (nextMove >= 3 && nextMove % 3 === 0 && Math.random() < 0.45) {
        const drops = BONUS_DROPS[currency];
        const drop = pickRandom(drops);
        if (bonusTimeout.current) clearTimeout(bonusTimeout.current);
        bonusTimeout.current = setTimeout(() => {
          setBonusDrop(drop);
          setShowBonus(true);
          setBalance((b) => b + drop.amount);
          updateLeaderboard(newBalance + drop.amount);
        }, 1800);
      }
    },
    [balance, baseBet, currency, moveCount, updateLeaderboard]
  );

  const dismissResult = useCallback(() => setShowResult(false), []);

  const dismissBonus = useCallback(() => {
    setShowBonus(false);
    setBonusDrop(null);
  }, []);

  const claimDailyChallenge = useCallback(() => {
    if (challengeComplete) return;
    setChallengeComplete(true);
    setXp((prev) => prev + dailyChallenge.xpReward);
  }, [challengeComplete, dailyChallenge.xpReward]);

  return {
    // State
    balance,
    xp,
    level,
    streak,
    moveCount,
    symbol,
    pocketMoney: POCKET_MONEY[currency],
    currency,

    // Result
    lastResult,
    showResult,
    dismissResult,

    // Bonus
    bonusDrop,
    showBonus,
    dismissBonus,

    // Daily challenge
    dailyChallenge,
    challengeComplete,
    claimDailyChallenge,

    // Leaderboard
    leaderboard,
    leaderboardTaunt,

    // Actions
    performAction,
  };
};
