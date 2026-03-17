import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors } from '../constants/colors';

interface Props {
  amount: number;
  symbol: string;
}

export default function PocketMoneyCard({ amount, symbol }: Props) {
  const pulse = useRef(new Animated.Value(1)).current;
  const glow = useRef(new Animated.Value(0.4)).current;
  const floatY = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Continuous pulse
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1.025, duration: 900, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 1, duration: 900, useNativeDriver: true }),
      ])
    ).start();

    // Glow pulse
    Animated.loop(
      Animated.sequence([
        Animated.timing(glow, { toValue: 0.9, duration: 1100, useNativeDriver: true }),
        Animated.timing(glow, { toValue: 0.4, duration: 1100, useNativeDriver: true }),
      ])
    ).start();

    // Float
    Animated.loop(
      Animated.sequence([
        Animated.timing(floatY, { toValue: -6, duration: 1400, useNativeDriver: true }),
        Animated.timing(floatY, { toValue: 0, duration: 1400, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  return (
    <Animated.View
      style={[
        styles.outerWrap,
        {
          transform: [{ scale: pulse }, { translateY: floatY }],
        },
      ]}
    >
      <Animated.View style={[styles.glowRing, { opacity: glow }]} />
      <LinearGradient
        colors={['#1A2A1A', '#0F1F0F', '#0A150A']}
        style={styles.card}
      >
        {/* Drop label */}
        <View style={styles.dropBadge}>
          <Text style={styles.dropBadgeText}>💸 pocket drop</Text>
        </View>

        {/* Main amount */}
        <Text style={styles.amount}>
          +{symbol}
          {amount}
        </Text>
        <Text style={styles.droppedLabel}>dropped 🔥</Text>

        {/* Subline */}
        <Text style={styles.subline}>תעשה בזה משהו</Text>
      </LinearGradient>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  outerWrap: {
    marginHorizontal: 20,
    alignItems: 'center',
  },
  glowRing: {
    position: 'absolute',
    top: -4,
    left: -4,
    right: -4,
    bottom: -4,
    borderRadius: 28,
    backgroundColor: Colors.GREEN + '20',
    shadowColor: Colors.GREEN,
    shadowOpacity: 1,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 0 },
  },
  card: {
    width: '100%',
    borderRadius: 24,
    paddingVertical: 28,
    paddingHorizontal: 24,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: Colors.GREEN + '50',
    overflow: 'hidden',
  },
  dropBadge: {
    backgroundColor: Colors.GREEN + '20',
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 5,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: Colors.GREEN + '40',
  },
  dropBadgeText: {
    color: Colors.GREEN,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  amount: {
    fontSize: 52,
    fontWeight: '900',
    color: Colors.GREEN,
    letterSpacing: -2,
    textShadowColor: Colors.GREEN,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 16,
  },
  droppedLabel: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.TEXT,
    marginTop: 4,
    marginBottom: 10,
  },
  subline: {
    fontSize: 13,
    color: Colors.TEXT_DIM,
    fontWeight: '600',
  },
});
