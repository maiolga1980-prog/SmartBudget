import React, { useRef } from 'react';
import {
  Animated,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors } from '../constants/colors';
import { Currency } from '../types';

const { width } = Dimensions.get('window');

interface Props {
  onSelect: (currency: Currency) => void;
}

interface CurrencyOption {
  currency: Currency;
  flag: string;
  symbol: string;
  name: string;
  sub: string;
  gradientColors: [string, string];
  glowColor: string;
}

const OPTIONS: CurrencyOption[] = [
  {
    currency: 'ILS',
    flag: '🇮🇱',
    symbol: '₪',
    name: 'שקל',
    sub: 'Israeli Shekel',
    gradientColors: ['#1E3A5F', '#0D2137'],
    glowColor: '#4A90D9',
  },
  {
    currency: 'USD',
    flag: '🇺🇸',
    symbol: '$',
    name: 'דולר',
    sub: 'US Dollar',
    gradientColors: ['#1E3A1E', '#0D210D'],
    glowColor: '#39FF14',
  },
];

export default function OnboardingScreen({ onSelect }: Props) {
  const scales = useRef(OPTIONS.map(() => new Animated.Value(1))).current;
  const logoScale = useRef(new Animated.Value(0)).current;
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const cardsOpacity = useRef(new Animated.Value(0)).current;
  const cardsTranslate = useRef(new Animated.Value(40)).current;

  React.useEffect(() => {
    Animated.sequence([
      Animated.parallel([
        Animated.spring(logoScale, {
          toValue: 1,
          tension: 60,
          friction: 8,
          useNativeDriver: true,
        }),
        Animated.timing(logoOpacity, {
          toValue: 1,
          duration: 400,
          useNativeDriver: true,
        }),
      ]),
      Animated.delay(200),
      Animated.parallel([
        Animated.timing(cardsOpacity, {
          toValue: 1,
          duration: 400,
          useNativeDriver: true,
        }),
        Animated.spring(cardsTranslate, {
          toValue: 0,
          tension: 50,
          friction: 9,
          useNativeDriver: true,
        }),
      ]),
    ]).start();
  }, []);

  const handleSelect = (option: CurrencyOption, index: number) => {
    Animated.sequence([
      Animated.spring(scales[index], {
        toValue: 1.06,
        tension: 80,
        friction: 6,
        useNativeDriver: true,
      }),
      Animated.spring(scales[index], {
        toValue: 0.96,
        tension: 80,
        friction: 6,
        useNativeDriver: true,
      }),
    ]).start(() => {
      onSelect(option.currency);
    });
  };

  return (
    <LinearGradient colors={['#0B0B14', '#12122A', '#0B0B14']} style={styles.root}>
      <SafeAreaView style={styles.safe}>
        {/* ── Logo ── */}
        <Animated.View
          style={[
            styles.logoWrap,
            { opacity: logoOpacity, transform: [{ scale: logoScale }] },
          ]}
        >
          <Text style={styles.logoEmoji}>💸</Text>
          <Text style={styles.logoText}>CashUp</Text>
          <Text style={styles.tagline}>כסף? תמיד. 💰</Text>
        </Animated.View>

        {/* ── Subtitle ── */}
        <Animated.View
          style={[
            styles.subtitleWrap,
            {
              opacity: cardsOpacity,
              transform: [{ translateY: cardsTranslate }],
            },
          ]}
        >
          <Text style={styles.subtitle}>בחר מטבע</Text>
        </Animated.View>

        {/* ── Currency Cards ── */}
        <Animated.View
          style={[
            styles.cardsRow,
            {
              opacity: cardsOpacity,
              transform: [{ translateY: cardsTranslate }],
            },
          ]}
        >
          {OPTIONS.map((opt, idx) => (
            <Animated.View
              key={opt.currency}
              style={{ transform: [{ scale: scales[idx] }] }}
            >
              <TouchableOpacity
                activeOpacity={0.9}
                onPress={() => handleSelect(opt, idx)}
              >
                <LinearGradient
                  colors={opt.gradientColors}
                  style={[
                    styles.card,
                    {
                      shadowColor: opt.glowColor,
                      shadowOpacity: 0.5,
                      shadowRadius: 20,
                      shadowOffset: { width: 0, height: 0 },
                      elevation: 12,
                      borderColor: opt.glowColor + '44',
                    },
                  ]}
                >
                  <Text style={styles.cardFlag}>{opt.flag}</Text>
                  <Text style={[styles.cardSymbol, { color: opt.glowColor }]}>
                    {opt.symbol}
                  </Text>
                  <Text style={styles.cardName}>{opt.name}</Text>
                  <Text style={styles.cardSub}>{opt.sub}</Text>
                </LinearGradient>
              </TouchableOpacity>
            </Animated.View>
          ))}
        </Animated.View>

        {/* ── Bottom hint ── */}
        <Animated.View style={{ opacity: cardsOpacity }}>
          <Text style={styles.hint}>tap אחד ומתחילים 🔥</Text>
        </Animated.View>
      </SafeAreaView>
    </LinearGradient>
  );
}

const CARD_W = (width - 60) / 2;

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  safe: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  logoWrap: {
    alignItems: 'center',
    marginBottom: 48,
  },
  logoEmoji: {
    fontSize: 56,
    marginBottom: 8,
  },
  logoText: {
    fontSize: 52,
    fontWeight: '900',
    color: Colors.TEXT,
    letterSpacing: -1,
  },
  tagline: {
    fontSize: 16,
    color: Colors.TEXT_DIM,
    marginTop: 6,
    letterSpacing: 0.5,
  },
  subtitleWrap: {
    marginBottom: 20,
  },
  subtitle: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.TEXT,
    textAlign: 'center',
  },
  cardsRow: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 40,
  },
  card: {
    width: CARD_W,
    paddingVertical: 32,
    paddingHorizontal: 16,
    borderRadius: 24,
    alignItems: 'center',
    borderWidth: 1.5,
  },
  cardFlag: {
    fontSize: 40,
    marginBottom: 12,
  },
  cardSymbol: {
    fontSize: 36,
    fontWeight: '900',
    marginBottom: 8,
  },
  cardName: {
    fontSize: 20,
    fontWeight: '800',
    color: Colors.TEXT,
    marginBottom: 4,
  },
  cardSub: {
    fontSize: 11,
    color: Colors.TEXT_DIM,
    textAlign: 'center',
  },
  hint: {
    fontSize: 14,
    color: Colors.TEXT_MUTED,
    textAlign: 'center',
  },
});
