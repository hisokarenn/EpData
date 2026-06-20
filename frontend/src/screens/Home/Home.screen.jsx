import React from 'react';
import { Text, View, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import { useDatasetController } from '../../hooks/useDatasetController.js';
import styles from './Home.styles.js';

const HomeScreen = ({ navigation }) => {
  const { datasetAtivo } = useDatasetController();

  const handleOpenMenu = () => {
    Alert.alert(
      "Menu EpData",
      "Escolha uma das opções abaixo:",
      [
        { text: "Sobre Nós", onPress: () => {} },
        {
          text: "Sair",
          onPress: () => navigation.reset({ index: 0, routes: [{ name: 'Welcome' }] }),
          style: "destructive"
        },
        { text: "Cancelar", style: "cancel" }
      ],
      { cancelable: true }
    );
  };

  return (
    <View style={styles.container}>
      {/* FIX #9: ícone de menu à esquerda antes do nome */}
      <View style={styles.header}>
        <TouchableOpacity
          activeOpacity={0.6}
          onPress={handleOpenMenu}
          style={{ padding: 10, marginLeft: -10, justifyContent: 'center', alignItems: 'center' }}
        >
          <Feather name="menu" size={28} color="#4A9F43" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>EpData</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

        {/* FIX #6: Card branco sem dataset, verde com dataset */}
        <View style={[
          styles.alertCard,
          datasetAtivo && { backgroundColor: '#D8F3DC', borderColor: '#76B672' }
        ]}>
          {datasetAtivo ? (
            <>
              <Text style={[styles.alertTitle, { color: '#1B4332' }]}>Dataset ativo</Text>
              <Text style={[styles.alertText, { fontFamily: 'Poppins-SemiBold', color: '#1B4332' }]}>
                {datasetAtivo.nome}
              </Text>
              <Text style={[styles.alertText, { color: '#40916C' }]}>{datasetAtivo.linhas} elementos carregados</Text>
            </>
          ) : (
            <>
              <Text style={styles.alertTitle}>Olá!</Text>
              <Text style={styles.alertText}>Nenhum dataset carregado</Text>
              <Text style={styles.alertText}>Importe o arquivo ou adicione os dados manualmente</Text>
            </>
          )}
        </View>

        <View style={styles.sectionContainer}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Importar</Text>
            <View style={styles.sectionLine} />
          </View>

          <TouchableOpacity
            style={styles.buttonCsv}
            activeOpacity={0.8}
            onPress={() => navigation.navigate('IngestaoCSV')}
          >
            <Text style={styles.buttonTextLight}>Adicionar arquivo .csv ou .xlsx</Text>
            <Feather name="download" size={24} color="#ffffff" />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.buttonManual}
            activeOpacity={0.8}
            onPress={() => navigation.navigate('IngestaoManual')}
          >
            <Text style={styles.buttonTextLight}>Adicionar Dados Manualmente</Text>
            <Feather name="edit-3" size={24} color="#ffffff" />
          </TouchableOpacity>
        </View>

        <View style={styles.sectionContainer}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Cálculos</Text>
            <View style={styles.sectionLine} />
          </View>

          <TouchableOpacity
            style={styles.buttonCalculo}
            activeOpacity={0.8}
            onPress={() => navigation.navigate('Calculadora')}
          >
            <Text style={styles.buttonTextDark}>Estatística Descritiva</Text>
            <Text style={styles.calculoIconText}>123</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.sectionContainer}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Aprender</Text>
            <View style={styles.sectionLine} />
          </View>

          <TouchableOpacity
            style={styles.buttonAprenderOutline}
            activeOpacity={0.8}
            onPress={() => navigation.navigate('AprendizadoAulas')}
          >
            <Text style={styles.buttonTextAprender}>Assistir Aulas</Text>
            <MaterialCommunityIcons name="presentation" size={24} color="#A06A28" />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.buttonAprenderGreenOutline}
            activeOpacity={0.8}
            onPress={() => navigation.navigate('AprendizadoApostilas')}
          >
            <Text style={styles.buttonTextAprender}>Apostilas de Estudos</Text>
            <Feather name="book-open" size={24} color="#4A9F43" />
          </TouchableOpacity>
        </View>

        <View style={styles.sectionContainer}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Assistência</Text>
            <View style={styles.sectionLine} />
          </View>

          <TouchableOpacity
            style={styles.buttonIAGreenOutline}
            activeOpacity={0.8}
            onPress={() => navigation.navigate('AssistenteVirtual')}
          >
            <Text style={styles.buttonTextAprender}>Assistente Virtual</Text>
            <MaterialCommunityIcons name="robot-outline" size={24} color="#4A9F43" />
          </TouchableOpacity>

        </View>

      </ScrollView>
    </View>
  );
};

export default HomeScreen;
