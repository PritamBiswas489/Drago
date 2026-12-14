import React from 'react';
import {NavigationContainer} from '@react-navigation/native';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import {StatusBar} from 'react-native';
import RootNavigator from './src/navigation/RootNavigator';
import {COLORS} from './src/theme/colors';
import {CartProvider} from './src/context/CartContext';
import {WishlistProvider} from './src/context/WishlistContext';

export default function App() {
  return (
    <WishlistProvider>
      <CartProvider>
        <SafeAreaProvider>
          <StatusBar backgroundColor={COLORS.navy} barStyle="light-content" />
          <NavigationContainer>
            <RootNavigator />
          </NavigationContainer>
        </SafeAreaProvider>
      </CartProvider>
    </WishlistProvider>
  );
}
