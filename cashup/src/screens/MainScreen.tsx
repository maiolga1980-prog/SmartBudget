import React from 'react';
import {
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';

import { Colors } from '../constants/colors';
import { Currency } from '../types';
import { useGameState } from '../hooks/useGameState';

import TopBar from '../components/TopBar';
import PocketMoneyCard from '../components/PocketMoneyCard';
import ActionButtons from '../components/ActionButtons';
import ResultCard from '../components/ResultCard';
import LeaderboardPreview from '../components/LeaderboardPreview';
import BonusDropCard from '../components/BonusDropCard';
import DailyChallenge from '../components/DailyChallenge';

interface Props {
  currency: Currency;
}

export default function MainScreen({ currency }: Props) {
  const {
    balance,
    xp,
    level,
    streak,
    symbol,
    pocketMoney,

    lastResult,
    showResult,
    dismissResult,

    bonusDrop,
    showBonus,
    dismissBonus,

    dailyChallenge,
    challengeComplete,
    claimDailyChallenge,

    leaderboard,
    leaderboardTaunt,

    performAction,
  } = useGameState(currency);

  return (
    <LinearGradient colors={['#0B0B14', '#0E0E1C', '#0B0B14']} style={styles.root}>
      <SafeAreaView style={styles.safe} edges={['top']}>
        {/* ── Top Bar (fixed) ── */}
        <TopBar
          balance={balance}
          symbol={symbol}
          streak={streak}
          level={level}
          xp={xp}
        />

        {/* ── Scrollable Content ── */}
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          bounces
        >
          {/* Pocket money drop card */}
          <PocketMoneyCard amount={pocketMoney} symbol={symbol} />

          <View style={styles.gap20} />

          {/* Action buttons */}
          <ActionButtons onAction={performAction} disabled={showResult} />

          <View style={styles.gap24} />

          {/* Daily challenge */}
          <DailyChallenge
            challenge={dailyChallenge}
            complete={challengeComplete}
            onClaim={claimDailyChallenge}
          />

          <View style={styles.gap24} />

          {/* Leaderboard */}
          <LeaderboardPreview
            players={leaderboard}
            taunt={leaderboardTaunt}
            symbol={symbol}
          />

          <View style={styles.gap40} />
        </ScrollView>

        {/* ── Overlays (absolute) ── */}

        {/* Bonus drop — slides from top */}
        {bonusDrop && (
          <BonusDropCard
            drop={bonusDrop}
            symbol={symbol}
            visible={showBonus}
            onDismiss={dismissBonus}
          />
        )}

        {/* Result modal */}
        {lastResult && (
          <ResultCard
            result={lastResult}
            symbol={symbol}
            visible={showResult}
            onDismiss={dismissResult}
          />
        )}
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  safe: {
    flex: 1,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: 8,
    paddingBottom: 20,
  },
  gap20: { height: 20 },
  gap24: { height: 24 },
  gap40: { height: 40 },
});
