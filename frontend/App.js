import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import AppRoutes from './src/routes/app.routes.jsx';
import { DatasetProvider } from './src/context/DatasetContext.jsx'; 

// Importações necessárias para a fonte Poppins
import { 
  useFonts, 
  Poppins_400Regular, 
  Poppins_600SemiBold, 
  Poppins_700Bold 
} from '@expo-google-fonts/poppins';
import * as SplashScreen from 'expo-splash-screen';

// Mantém a tela de splash nativa visível enquanto as fontes carregam
SplashScreen.preventAutoHideAsync();

export default function App() {
  const [fontsLoaded] = useFonts({
    'Poppins-Regular': Poppins_400Regular,
    'Poppins-SemiBold': Poppins_600SemiBold,
    'Poppins-Bold': Poppins_700Bold,
  });

  // Aguarda as fontes carregarem completamente
  React.useEffect(() => {
    if (fontsLoaded) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded]);

  if (!fontsLoaded) {
    return null; 
  }

  return (
    <SafeAreaProvider>
      <DatasetProvider>
        <NavigationContainer>
          <AppRoutes />
        </NavigationContainer>
      </DatasetProvider>
    </SafeAreaProvider>
  );
}