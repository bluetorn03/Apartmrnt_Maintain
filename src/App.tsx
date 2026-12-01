import React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { StoreProvider } from './store/store';
import AppRoot from './AppRoot';

export default function App() {
  return (
    <StoreProvider>
      <SafeAreaProvider>
        <AppRoot />
      </SafeAreaProvider>
    </StoreProvider>
  );
}
