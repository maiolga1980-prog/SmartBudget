import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors } from '../constants/colors';
import { Player } from '../types';

interface Props {
  players: Player[];
  taunt: string;
  symbol: string;
}

const RANK_COLORS = ['#FFD700', '#C0C0C0', '#CD7F32', Colors.CYAN];
const RANK_EMOJIS = ['🥇', '🥈', '🥉', '4️⃣'];

export default function LeaderboardPreview({ players, taunt, symbol }: Props) {
  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>🏆 Leaderboard</Text>
        <View style={styles.liveBadge}>
          <View style={styles.liveDot} />
          <Text style={styles.liveText}>LIVE</Text>
        </View>
      </View>

      {/* Taunt */}
      <View style={styles.tauntWrap}>
        <Text style={styles.taunt}>{taunt}</Text>
      </View>

      {/* Players */}
      <LinearGradient colors={['#15152A', '#12122A']} style={styles.list}>
        {players.map((player, index) => {
          const rankColor = RANK_COLORS[index] ?? Colors.TEXT_DIM;
          const isUser = player.isUser;

          return (
            <View
              key={player.id}
              style={[
                styles.row,
                isUser && styles.rowUser,
                index < players.length - 1 && styles.rowBorder,
              ]}
            >
              {/* Rank */}
              <Text style={styles.rankEmoji}>{RANK_EMOJIS[index] ?? `${index + 1}`}</Text>

              {/* Avatar */}
              <View
                style={[
                  styles.avatar,
                  {
                    borderColor: rankColor + '60',
                    shadowColor: isUser ? Colors.CYAN : 'transparent',
                    shadowOpacity: 0.5,
                    shadowRadius: 8,
                  },
                ]}
              >
                <Text style={styles.avatarEmoji}>{player.avatarEmoji}</Text>
              </View>

              {/* Name */}
              <Text style={[styles.name, isUser && styles.nameUser]}>
                {player.name}
              </Text>

              {/* Balance */}
              <Text style={[styles.balance, { color: rankColor }]}>
                {symbol}
                {player.balance.toLocaleString()}
              </Text>
            </View>
          );
        })}
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginHorizontal: 20,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  title: {
    fontSize: 16,
    fontWeight: '800',
    color: Colors.TEXT,
  },
  liveBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: Colors.LOSE + '20',
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderWidth: 1,
    borderColor: Colors.LOSE + '40',
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.LOSE,
  },
  liveText: {
    fontSize: 10,
    fontWeight: '800',
    color: Colors.LOSE,
    letterSpacing: 1,
  },
  tauntWrap: {
    backgroundColor: Colors.CARD_ELEVATED,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 8,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: Colors.BORDER_BRIGHT,
  },
  taunt: {
    fontSize: 13,
    color: Colors.TEXT_DIM,
    fontWeight: '600',
    textAlign: 'center',
  },
  list: {
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.BORDER,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 12,
  },
  rowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: Colors.BORDER,
  },
  rowUser: {
    backgroundColor: Colors.CYAN + '10',
  },
  rankEmoji: {
    fontSize: 18,
    width: 28,
    textAlign: 'center',
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.CARD_ELEVATED,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
  },
  avatarEmoji: {
    fontSize: 18,
  },
  name: {
    flex: 1,
    fontSize: 15,
    fontWeight: '700',
    color: Colors.TEXT,
  },
  nameUser: {
    color: Colors.CYAN,
  },
  balance: {
    fontSize: 15,
    fontWeight: '800',
  },
});
