import React, { useRef } from 'react';
import {
  Animated,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors } from '../constants/colors';

interface Challenge {
  text: string;
  emoji: string;
  xpReward: number;
}

interface Props {
  challenge: Challenge;
  complete: boolean;
  onClaim: () => void;
}

export default function DailyChallenge({ challenge, complete, onClaim }: Props) {
  const scale = useRef(new Animated.Value(1)).current;

  const handlePress = () => {
    if (complete) return;
    Animated.sequence([
      Animated.spring(scale, { toValue: 0.95, tension: 100, friction: 8, useNativeDriver: true }),
      Animated.spring(scale, { toValue: 1, tension: 80, friction: 6, useNativeDriver: true }),
    ]).start(onClaim);
  };

  return (
    <Animated.View style={[styles.outerWrap, { transform: [{ scale }] }]}>
      <TouchableOpacity activeOpacity={0.9} onPress={handlePress} disabled={complete}>
        <LinearGradient
          colors={
            complete
              ? ['#1A2A1A', '#0F1F0F']
              : ['#1A1A2E', '#12122A']
          }
          style={[
            styles.card,
            {
              borderColor: complete
                ? Colors.GREEN + '60'
                : Colors.XP + '50',
            },
          ]}
        >
          <View style={styles.left}>
            <Text style={styles.dayLabel}>⚡ Daily Challenge</Text>
            <View style={styles.textRow}>
              <Text style={styles.challengeEmoji}>{challenge.emoji}</Text>
              <Text style={styles.challengeText}>{challenge.text}</Text>
            </View>
          </View>

          <View style={styles.right}>
            <View
              style={[
                styles.xpBadge,
                {
                  backgroundColor: complete
                    ? Colors.GREEN + '25'
                    : Colors.XP + '20',
                  borderColor: complete ? Colors.GREEN + '60' : Colors.XP + '50',
                },
              ]}
            >
              {complete ? (
                <Text style={[styles.xpText, { color: Colors.GREEN }]}>✓ Done!</Text>
              ) : (
                <>
                  <Text style={styles.xpAmount}>+{challenge.xpReward}</Text>
                  <Text style={styles.xpLabel}>XP</Text>
                </>
              )}
            </View>
          </View>
        </LinearGradient>
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  outerWrap: {
    marginHorizontal: 20,
  },
  card: {
    borderRadius: 18,
    paddingHorizontal: 18,
    paddingVertical: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1.5,
    gap: 12,
  },
  left: {
    flex: 1,
    gap: 6,
  },
  dayLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: Colors.TEXT_DIM,
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  textRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  challengeEmoji: {
    fontSize: 18,
  },
  challengeText: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.TEXT,
    flex: 1,
  },
  right: {
    alignItems: 'flex-end',
  },
  xpBadge: {
    borderRadius: 14,
    borderWidth: 1.5,
    paddingHorizontal: 12,
    paddingVertical: 8,
    alignItems: 'center',
    minWidth: 60,
  },
  xpAmount: {
    fontSize: 18,
    fontWeight: '900',
    color: Colors.XP,
    letterSpacing: -0.5,
  },
  xpLabel: {
    fontSize: 9,
    fontWeight: '800',
    color: Colors.XP,
    letterSpacing: 1,
  },
  xpText: {
    fontSize: 13,
    fontWeight: '800',
  },
});
