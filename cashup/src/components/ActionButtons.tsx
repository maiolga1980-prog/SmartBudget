import React, { useRef } from 'react';
import { Animated, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors } from '../constants/colors';
import { ACTIONS, ACTION_ORDER } from '../data/mockData';
import { ActionKey } from '../types';

interface Props {
  onAction: (key: ActionKey) => void;
  disabled?: boolean;
}

interface ButtonProps {
  actionKey: string;
  onPress: () => void;
  disabled?: boolean;
}

function ActionButton({ actionKey, onPress, disabled }: ButtonProps) {
  const action = ACTIONS[actionKey];
  const scale = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(scale, {
      toValue: 0.93,
      tension: 100,
      friction: 8,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scale, {
      toValue: 1,
      tension: 80,
      friction: 6,
      useNativeDriver: true,
    }).start();
  };

  const gradientDark = action.color + '22';
  const gradientMid = action.color + '15';

  return (
    <Animated.View style={[styles.btnWrap, { transform: [{ scale }] }]}>
      <TouchableOpacity
        activeOpacity={0.9}
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        disabled={disabled}
      >
        <LinearGradient
          colors={[gradientDark, gradientMid, '#12122A']}
          style={[
            styles.btn,
            {
              borderColor: action.color + '60',
              shadowColor: action.color,
              shadowOpacity: disabled ? 0 : 0.45,
              shadowRadius: 14,
              shadowOffset: { width: 0, height: 0 },
              elevation: disabled ? 0 : 8,
              opacity: disabled ? 0.5 : 1,
            },
          ]}
        >
          <Text style={styles.btnEmoji}>{action.emoji}</Text>
          <Text style={[styles.btnLabel, { color: action.color }]}>
            {action.label}
          </Text>
          <Text style={styles.btnDesc}>{action.description}</Text>
        </LinearGradient>
      </TouchableOpacity>
    </Animated.View>
  );
}

export default function ActionButtons({ onAction, disabled }: Props) {
  return (
    <View style={styles.container}>
      <Text style={styles.sectionTitle}>מה עושים? 👀</Text>
      <View style={styles.grid}>
        {ACTION_ORDER.map((key) => (
          <ActionButton
            key={key}
            actionKey={key}
            onPress={() => onAction(key as ActionKey)}
            disabled={disabled}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: Colors.TEXT_DIM,
    marginBottom: 12,
    letterSpacing: 0.3,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  btnWrap: {
    width: '47%',
  },
  btn: {
    borderRadius: 20,
    paddingVertical: 20,
    paddingHorizontal: 14,
    alignItems: 'center',
    borderWidth: 1.5,
  },
  btnEmoji: {
    fontSize: 30,
    marginBottom: 8,
  },
  btnLabel: {
    fontSize: 17,
    fontWeight: '900',
    marginBottom: 4,
    letterSpacing: 0.2,
  },
  btnDesc: {
    fontSize: 11,
    color: Colors.TEXT_MUTED,
    fontWeight: '600',
  },
});
