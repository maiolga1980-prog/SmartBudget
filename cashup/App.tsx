import React, { useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { Currency } from './src/types';
import OnboardingScreen from './src/screens/OnboardingScreen';
import MainScreen from './src/screens/MainScreen';

export default function App() {
  const [screen, setScreen] = useState<'onboarding' | 'main'>('onboarding');
  const [currency, setCurrency] = useState<Currency>('ILS');

  const handleCurrencySelect = (selected: Currency) => {
    setCurrency(selected);
    setScreen('main');
  };

  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      {screen === 'onboarding' ? (
        <OnboardingScreen onSelect={handleCurrencySelect} />
      ) : (
        <MainScreen currency={currency} />
      )}
    </SafeAreaProvider>
  );
}
