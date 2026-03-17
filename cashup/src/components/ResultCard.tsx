import React, { useEffect, useRef } from 'react';
import {
  Animated,
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors } from '../constants/colors';
import { ActionResult } from '../types';
import { ACTIONS, CURRENCY_SYMBOL } from '../data/mockData';

interface Props {
  result: ActionResult;
  symbol: string;
  visible: boolean;
  onDismiss: () => void;
}

export default function ResultCard({ result, symbol, visible, onDismiss }: Props) {
  const scale = useRef(new Animated.Value(0.7)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const bgOpacity = useRef(new Animated.Value(0)).current;
  const shake = useRef(new Animated.Value(0)).current;

  const action = ACTIONS[result.actionKey];
  const isWin = result.isPositive;
  const accent = isWin ? Colors.WIN : Colors.LOSE;
  const glowColor = isWin ? Colors.GLOW_WIN : Colors.GLOW_LOSE;

  useEffect(() => {
    if (visible) {
      scale.setValue(0.7);
      opacity.setValue(0);
      bgOpacity.setValue(0);

      Animated.parallel([
        Animated.timing(bgOpacity, { toValue: 1, duration: 200, useNativeDriver: true }),
        Animated.spring(scale, {
          toValue: 1,
          tension: 70,
          friction: 7,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, { toValue: 1, duration: 250, useNativeDriver: true }),
      ]).start(() => {
        if (!isWin) {
          // Shake on loss
          Animated.sequence([
            Animated.timing(shake, { toValue: 8, duration: 60, useNativeDriver: true }),
            Animated.timing(shake, { toValue: -8, duration: 60, useNativeDriver: true }),
            Animated.timing(shake, { toValue: 6, duration: 60, useNativeDriver: true }),
            Animated.timing(shake, { toValue: -6, duration: 60, useNativeDriver: true }),
            Animated.timing(shake, { toValue: 0, duration: 60, useNativeDriver: true }),
          ]).start();
        }
      });
    }
  }, [visible]);

  return (
    <Modal transparent visible={visible} animationType="none" onRequestClose={onDismiss}>
      <Animated.View style={[styles.overlay, { opacity: bgOpacity }]}>
        <Animated.View
          style={[
            styles.cardWrap,
            {
              opacity,
              transform: [{ scale }, { translateX: shake }],
            },
          ]}
        >
          <LinearGradient
            colors={
              isWin
                ? ['#0A2A0A', '#051505', '#0A2A0A']
                : ['#2A0A0A', '#150505', '#2A0A0A']
            }
            style={[
              styles.card,
              {
                borderColor: accent + '70',
                shadowColor: accent,
                shadowOpacity: 0.6,
                shadowRadius: 30,
                shadowOffset: { width: 0, height: 0 },
              },
            ]}
          >
            {/* Glow orb */}
            <View style={[styles.glowOrb, { backgroundColor: glowColor }]} />

            {/* Result emoji */}
            <Text style={styles.resultEmoji}>{result.emoji}</Text>

            {/* Amount */}
            <Text style={[styles.amount, { color: accent }]}>
              {isWin ? '+' : '-'}
              {symbol}
              {result.amount}
            </Text>

            {/* Message */}
            <Text style={styles.message}>{result.message}</Text>

            {/* Action badge */}
            <View style={[styles.actionBadge, { borderColor: action.color + '50' }]}>
              <Text style={[styles.actionBadgeText, { color: action.color }]}>
                {action.emoji} {action.label}
              </Text>
            </View>

            {/* CTA */}
            <TouchableOpacity
              onPress={onDismiss}
              style={[styles.ctaBtn, { backgroundColor: accent + '20', borderColor: accent + '60' }]}
              activeOpacity={0.8}
            >
              <Text style={[styles.ctaText, { color: accent }]}>
                {isWin ? 'שוב 🔥' : 'ממשיכים 💪'}
              </Text>
            </TouchableOpacity>
          </LinearGradient>
        </Animated.View>
      </Animated.View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.85)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  cardWrap: {
    width: '100%',
  },
  card: {
    borderRadius: 28,
    paddingTop: 40,
    paddingBottom: 32,
    paddingHorizontal: 28,
    alignItems: 'center',
    borderWidth: 1.5,
    overflow: 'hidden',
    elevation: 20,
  },
  glowOrb: {
    position: 'absolute',
    top: -40,
    width: 180,
    height: 180,
    borderRadius: 90,
    opacity: 0.15,
  },
  resultEmoji: {
    fontSize: 72,
    marginBottom: 16,
  },
  amount: {
    fontSize: 56,
    fontWeight: '900',
    letterSpacing: -2,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 20,
    marginBottom: 8,
  },
  message: {
    fontSize: 22,
    fontWeight: '800',
    color: Colors.TEXT,
    textAlign: 'center',
    marginBottom: 20,
  },
  actionBadge: {
    borderWidth: 1,
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 6,
    marginBottom: 28,
  },
  actionBadgeText: {
    fontSize: 13,
    fontWeight: '700',
  },
  ctaBtn: {
    borderWidth: 1.5,
    borderRadius: 18,
    paddingHorizontal: 48,
    paddingVertical: 16,
  },
  ctaText: {
    fontSize: 20,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
});
