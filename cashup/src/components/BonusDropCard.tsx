import React, { useEffect, useRef } from 'react';
import {
  Animated,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors } from '../constants/colors';
import { BonusDrop } from '../types';

interface Props {
  drop: BonusDrop;
  symbol: string;
  visible: boolean;
  onDismiss: () => void;
}

export default function BonusDropCard({ drop, symbol, visible, onDismiss }: Props) {
  const translateY = useRef(new Animated.Value(-140)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(0.9)).current;
  const bounce = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (visible) {
      translateY.setValue(-140);
      opacity.setValue(0);
      scale.setValue(0.9);

      Animated.parallel([
        Animated.spring(translateY, {
          toValue: 0,
          tension: 60,
          friction: 9,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, { toValue: 1, duration: 300, useNativeDriver: true }),
        Animated.spring(scale, {
          toValue: 1,
          tension: 70,
          friction: 7,
          useNativeDriver: true,
        }),
      ]).start(() => {
        // Bounce animation
        Animated.loop(
          Animated.sequence([
            Animated.timing(bounce, { toValue: 1.04, duration: 500, useNativeDriver: true }),
            Animated.timing(bounce, { toValue: 1, duration: 500, useNativeDriver: true }),
          ]),
          { iterations: 4 }
        ).start();

        // Auto dismiss after 3.5s
        setTimeout(onDismiss, 3500);
      });
    } else {
      Animated.parallel([
        Animated.timing(translateY, { toValue: -140, duration: 250, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0, duration: 200, useNativeDriver: true }),
      ]).start();
    }
  }, [visible]);

  if (!visible) return null;

  return (
    <Animated.View
      style={[
        styles.container,
        {
          opacity,
          transform: [{ translateY }, { scale: bounce }],
        },
      ]}
    >
      <TouchableOpacity activeOpacity={0.9} onPress={onDismiss}>
        <LinearGradient
          colors={['#2A2000', '#1A1400', '#0F0D00']}
          style={styles.card}
        >
          {/* Glow */}
          <View style={styles.glowBg} />

          <View style={styles.inner}>
            <Text style={styles.emoji}>{drop.emoji}</Text>
            <View style={styles.textWrap}>
              <Text style={styles.message}>{drop.message}</Text>
              <Text style={styles.amount}>
                +{symbol}
                {drop.amount}
              </Text>
            </View>
            <View style={styles.tapHint}>
              <Text style={styles.tapHintText}>×</Text>
            </View>
          </View>
        </LinearGradient>
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 100,
    left: 20,
    right: 20,
    zIndex: 100,
    shadowColor: Colors.GOLD,
    shadowOpacity: 0.7,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 0 },
    elevation: 20,
  },
  card: {
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: Colors.GOLD + '70',
    overflow: 'hidden',
  },
  glowBg: {
    position: 'absolute',
    top: -20,
    left: '20%',
    width: '60%',
    height: 80,
    backgroundColor: Colors.GOLD + '30',
    borderRadius: 40,
  },
  inner: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    gap: 14,
  },
  emoji: {
    fontSize: 34,
  },
  textWrap: {
    flex: 1,
  },
  message: {
    fontSize: 13,
    color: Colors.TEXT_DIM,
    fontWeight: '600',
    marginBottom: 2,
  },
  amount: {
    fontSize: 26,
    fontWeight: '900',
    color: Colors.GOLD,
    letterSpacing: -0.5,
    textShadowColor: Colors.GOLD,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 10,
  },
  tapHint: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: Colors.CARD_ELEVATED,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.BORDER_BRIGHT,
  },
  tapHintText: {
    color: Colors.TEXT_DIM,
    fontSize: 14,
    fontWeight: '700',
  },
});
