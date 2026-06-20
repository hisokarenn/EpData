import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import WelcomeScreen from '../screens/Welcome/Welcome.screen.jsx';
import AppTabs from './app.tabs.jsx';
import AulasScreen from '../screens/Aprendizado/Aulas.screen.jsx';
import ApostilasScreen from '../screens/Aprendizado/Apostilas.screen.jsx';
import IngestaoCSVScreen from '../screens/Ingestao/IngestaoCSV.screen.jsx';
import IngestaoManualScreen from '../screens/Ingestao/IngestaoManual.screen.jsx';
import ClasseAmplitudeScreen from '../screens/Calculos/ClasseAmplitude.screen.jsx';
import ResultadoPopulacionalScreen from '../screens/Calculos/ResultadoPopulacional.screen.jsx';
import ResultadoAmostralScreen from '../screens/Calculos/ResultadoAmostral.screen.jsx';
import TabelaDistribuicaoScreen from '../screens/Tabelas/TabelaDistribuicao.screen.jsx';
import TabelaDispersaoScreen from '../screens/Tabelas/TabelaDispersao.screen.jsx';
import GraficoHistogramaScreen from '../screens/Graficos/GraficoHistograma.screen.jsx';
import RamosEFolhasScreen from '../screens/Tabelas/RamosEFolhas.screen.jsx';
import DatasetDetailsScreen from '../screens/DatasetDetails/DatasetDetails.screen.jsx';
import ChatbotScreen from '../screens/Chatbot/Chatbot.screen.jsx';
import { View, Text } from 'react-native';

const DummyScreen = ({ route }) => (
  <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}><Text>Tela em desenvolvimento</Text></View>
);

const Stack = createNativeStackNavigator();

const AppRoutes = () => {
  return (
    <Stack.Navigator initialRouteName="Welcome" screenOptions={{ headerShown: false }}>

      <Stack.Screen name="Welcome" component={WelcomeScreen} />
      <Stack.Screen name="MainApp" component={AppTabs} />
      <Stack.Screen name="AprendizadoAulas" component={AulasScreen} />
      <Stack.Screen name="AprendizadoApostilas" component={ApostilasScreen} />
      <Stack.Screen name="ResultadoPopulacional" component={ResultadoPopulacionalScreen} />
      <Stack.Screen name="ResultadoAmostral" component={ResultadoAmostralScreen} />
      <Stack.Screen name="IngestaoCSV" component={IngestaoCSVScreen} />
      <Stack.Screen name="IngestaoManual" component={IngestaoManualScreen} />
      <Stack.Screen name="DatasetDetails" component={DatasetDetailsScreen} />
      <Stack.Screen name="ClasseAmplitude" component={ClasseAmplitudeScreen} />
      <Stack.Screen name="TabelaDistribuicao" component={TabelaDistribuicaoScreen} />
      <Stack.Screen name="TabelaDispersao" component={TabelaDispersaoScreen} />
      <Stack.Screen name="GraficoHistograma" component={GraficoHistogramaScreen} />
      <Stack.Screen name="RamosEFolhas" component={RamosEFolhasScreen} />
      <Stack.Screen name="AssistenteVirtual" component={ChatbotScreen} /> 
    </Stack.Navigator>
  );
};

export default AppRoutes;