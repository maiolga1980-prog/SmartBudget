import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Colors } from '../constants/colors';
import { getXpProgress } from '../data/mockData';

interface Props {
  balance: number;
  symbol: string;
  streak: number;
  level: number;
  xp: number;
}

export default function TopBar({ balance, symbol, streak, level, xp }: Props) {
  const { current, needed, pct } = getXpProgress(xp);

  const formatBalance = (n: number) =>
    n >= 1000 ? `${(n / 1000).toFixed(1)}k` : String(n);

  return (
    <View style={styles.container}>
      {/* Avatar */}
      <View style={styles.avatarWrap}>
        <Text style={styles.avatarEmoji}>⚡</Text>
      </View>

      {/* Balance */}
      <View style={styles.balanceWrap}>
        <Text style={styles.balanceLabel}>יתרה</Text>
        <Text style={styles.balance}>
          {symbol}
          {formatBalance(balance)}
        </Text>
        {/* XP bar */}
        <View style={styles.xpBarBg}>
          <View style={[styles.xpBarFill, { width: `${Math.round(pct * 100)}%` }]} />
        </View>
        <Text style={styles.xpText}>
          {current}/{needed} XP
        </Text>
      </View>

      {/* Right side: streak + level */}
      <View style={styles.right}>
        <View style={styles.badge}>
          <Text style={styles.badgeEmoji}>🔥</Text>
          <Text style={styles.badgeValue}>{streak}</Text>
        </View>
        <View style={[styles.badge, styles.levelBadge]}>
          <Text style={styles.levelLabel}>LVL</Text>
          <Text style={styles.levelValue}>{level}</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 14,
    gap: 14,
  },
  avatarWrap: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Colors.CARD_ELEVATED,
    borderWidth: 2,
    borderColor: Colors.CYAN + '80',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Colors.CYAN,
    shadowOpacity: 0.4,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 0 },
    elevation: 6,
  },
  avatarEmoji: {
    fontSize: 22,
  },
  balanceWrap: {
    flex: 1,
  },
  balanceLabel: {
    fontSize: 10,
    color: Colors.TEXT_DIM,
    fontWeight: '600',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  balance: {
    fontSize: 26,
    fontWeight: '900',
    color: Colors.TEXT,
    letterSpacing: -0.5,
    marginBottom: 4,
  },
  xpBarBg: {
    height: 4,
    backgroundColor: Colors.BORDER,
    borderRadius: 2,
    overflow: 'hidden',
    marginBottom: 2,
  },
  xpBarFill: {
    height: '100%',
    backgroundColor: Colors.XP,
    borderRadius: 2,
  },
  xpText: {
    fontSize: 9,
    color: Colors.XP,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  right: {
    gap: 8,
    alignItems: 'flex-end',
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.CARD_ELEVATED,
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 5,
    gap: 4,
    borderWidth: 1,
    borderColor: Colors.BORDER_BRIGHT,
  },
  badgeEmoji: {
    fontSize: 14,
  },
  badgeValue: {
    fontSize: 15,
    fontWeight: '900',
    color: Colors.STREAK,
  },
  levelBadge: {
    borderColor: Colors.XP + '60',
  },
  levelLabel: {
    fontSize: 9,
    fontWeight: '800',
    color: Colors.XP,
    letterSpacing: 1,
  },
  levelValue: {
    fontSize: 16,
    fontWeight: '900',
    color: Colors.TEXT,
  },
});
