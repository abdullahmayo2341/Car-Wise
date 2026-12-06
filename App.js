import React from 'react';
import { ActivityIndicator, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import { useFonts, Inter_400Regular, Inter_600SemiBold, Inter_700Bold } from '@expo-google-fonts/inter';
import { StoreProvider } from './src/store';
import { DialogHost, ToastHost } from './src/components/UI';
import { colors } from './src/theme';
import Splash from './src/screens/Splash';
import Onboarding from './src/screens/Onboarding';
import Login from './src/screens/Login';
import Home from './src/screens/Home';
import { Step1, Step2, Step3 } from './src/screens/Steps';
import Results from './src/screens/Results';
import Breakdown from './src/screens/Breakdown';
import Browse from './src/screens/Browse';
import Details from './src/screens/Details';
import Compare from './src/screens/Compare';
import Saved from './src/screens/Saved';
import Contact from './src/screens/Contact';
import Seller from './src/screens/Seller';
import WhatIf from './src/screens/WhatIf';
import Price from './src/screens/Price';
import Checklist from './src/screens/Checklist';
import Listing from './src/screens/Listing';
import Profile from './src/screens/Profile';
import Help from './src/screens/Help';

const Stack = createNativeStackNavigator();

export default function App() {
  const [loaded] = useFonts({ Inter_400Regular, Inter_600SemiBold, Inter_700Bold });
  if (!loaded) return <View style={{ flex: 1, justifyContent: 'center' }}><ActivityIndicator color={colors.primary} /></View>;
  return (
    <SafeAreaProvider><StoreProvider>
      <NavigationContainer>
        <StatusBar style="dark" />
        <Stack.Navigator screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.white } }}>
          <Stack.Screen name="Splash" component={Splash} />
          <Stack.Screen name="Onboarding" component={Onboarding} />
          <Stack.Screen name="Login" component={Login} />
          <Stack.Screen name="Home" component={Home} options={{ gestureEnabled: false }} />
          <Stack.Screen name="Step1" component={Step1} />
          <Stack.Screen name="Step2" component={Step2} />
          <Stack.Screen name="Step3" component={Step3} />
          <Stack.Screen name="Results" component={Results} />
          <Stack.Screen name="Breakdown" component={Breakdown} />
          <Stack.Screen name="Browse" component={Browse} />
          <Stack.Screen name="Details" component={Details} />
          <Stack.Screen name="Compare" component={Compare} />
          <Stack.Screen name="Saved" component={Saved} />
          <Stack.Screen name="Contact" component={Contact} />
          <Stack.Screen name="Seller" component={Seller} />
          <Stack.Screen name="WhatIf" component={WhatIf} />
          <Stack.Screen name="Price" component={Price} />
          <Stack.Screen name="Checklist" component={Checklist} />
          <Stack.Screen name="Listing" component={Listing} />
          <Stack.Screen name="Profile" component={Profile} />
          <Stack.Screen name="Help" component={Help} />
        </Stack.Navigator>
      </NavigationContainer>
      <DialogHost />
      <ToastHost />
    </StoreProvider></SafeAreaProvider>
  );
}
