import 'react-native-gesture-handler';
import React from 'react';
import { StyleSheet } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { MD3DarkTheme, PaperProvider } from 'react-native-paper';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import HomeScreen from './src/screens/HomeScreen';
import OfferDetailScreen from './src/screens/OfferDetailScreen';
import CameraScreen from './src/screens/CameraScreen';

export type RootStackParamList = {
  Home: undefined;
  OfferDetail: { id: string; photoUri?: string; photoBase64?: string };
  Camera: { offerId: string };
};

const Stack = createNativeStackNavigator<RootStackParamList>();

const gameTheme = {
  ...MD3DarkTheme,
  colors: {
    ...MD3DarkTheme.colors,
    primary: '#A855F7',
    secondary: '#FACC15',
    background: '#0D0A22',
    surface: '#171236',
  },
};

export default function App() {
  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider>
        <PaperProvider theme={gameTheme}>
          <NavigationContainer>
            <StatusBar style="light" />
            <Stack.Navigator
              initialRouteName="Home"
              screenOptions={{
                headerStyle: { backgroundColor: '#0D0A22' },
                headerTitleStyle: { fontWeight: '800', color: '#FFFFFF' },
                headerTintColor: '#C084FC',
                contentStyle: { backgroundColor: '#0D0A22' },
              }}
            >
              <Stack.Screen
                name="Home"
                component={HomeScreen}
                options={{ headerShown: false }}
              />
              <Stack.Screen
                name="OfferDetail"
                component={OfferDetailScreen}
                options={{ title: 'ઑફર વિગતો' }}
              />
              <Stack.Screen
                name="Camera"
                component={CameraScreen}
                options={{ title: 'સેલ્ફી ચકાસણી' }}
              />
            </Stack.Navigator>
          </NavigationContainer>
        </PaperProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#0D0A22',
  },
});
