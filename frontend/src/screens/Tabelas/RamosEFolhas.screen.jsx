import React, { useEffect, useContext } from 'react';
import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useStatistics } from '../../hooks/useStatistics.js';
import { useDatasetController } from '../../hooks/useDatasetController.js';
import styles from './RamosEFolhas.styles.js';

// FIX #3: Diagrama de Ramos e Folhas - carrega ao primeiro clique, gerado automaticamente
const RamosEFolhasScreen = ({ navigation }) => {
  const { ramosEFolhas, isDataLoaded } = useStatistics();
  const { datasetAtivo, handleExecutarCalculos, loading } = useDatasetController();

  // Carrega automaticamente ao entrar na tela se não houver dados ainda
  useEffect(() => {
    if (datasetAtivo && !isDataLoaded) {
      handleExecutarCalculos('NAO_AGRUPADOS', () => {}, false);
    }
  }, []);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Feather name="arrow-left" size={24} color="#4A9F43" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Ramos e Folhas</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

        <View style={styles.sectionContainer}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Exploração Bidimensional do Dataset</Text>
            <View style={styles.sectionLine} />
          </View>

          {loading ? (
            <View style={{ padding: 40, alignItems: 'center' }}>
              <ActivityIndicator size="large" color="#4A9F43" />
              <Text style={{ fontFamily: 'Poppins-Regular', color: '#555555', marginTop: 12 }}>
                Gerando diagrama...
              </Text>
            </View>
          ) : ramosEFolhas.length === 0 ? (
            <View style={{ padding: 20, alignItems: 'center' }}>
              <Feather name="alert-circle" size={32} color="#D4A373" />
              <Text style={{ fontFamily: 'Poppins-Regular', color: '#555555', marginTop: 8, textAlign: 'center' }}>
                Nenhum dado disponível. Certifique-se que um dataset está ativo.
              </Text>
            </View>
          ) : (
            <View style={styles.diagramWrapper}>
              <View style={styles.diagramHeader}>
                <Text style={styles.ramoHeaderLabel}>Ramo</Text>
                <Text style={styles.folhaHeaderLabel}>Folhas</Text>
              </View>

              {ramosEFolhas.map((item, index) => (
                <View key={index} style={styles.diagramRow}>
                  <View style={styles.ramoContainer}>
                    <Text style={styles.ramoValue}>{item.ramo}</Text>
                  </View>
                  <View style={styles.verticalDivider} />
                  <View style={styles.folhasContainer}>
                    <Text style={styles.folhasValue}>
                      {Array.isArray(item.folhas) ? item.folhas.join('   ') : item.folhas}
                    </Text>
                  </View>
                </View>
              ))}
            </View>
          )}
        </View>

        <View style={styles.sectionContainer}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Entendimento do Modelo</Text>
            <View style={styles.sectionLine} />
          </View>

          <View style={styles.explanationBox}>
            <Text style={styles.explTitle}>Como ler este diagrama?</Text>
            <Text style={styles.explText}>
              O <Text style={styles.bold}>Ramo</Text> representa a parte inteira ou o dígito principal (ex: dezenas), enquanto as <Text style={styles.bold}>Folhas</Text> listam em ordem crescente os dígitos secundários (ex: unidades) de cada ocorrência do conjunto.
            </Text>
            <View style={styles.exampleCard}>
              <Feather name="eye" size={14} color="#A06A28" style={{ marginRight: 6, marginTop: 2 }} />
              <Text style={styles.exampleText}>
                <Text style={{ fontFamily: 'Poppins-Bold' }}>Exemplo:</Text> O ramo <Text style={styles.bold}>2</Text> com as folhas <Text style={styles.bold}>6   7</Text> indica a presença dos valores brutos <Text style={styles.bold}>26</Text> e <Text style={styles.bold}>27</Text> no banco de dados.
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.infoFooter}>
          <Feather name="shield" size={12} color="#40916C" />
          <Text style={styles.infoFooterText}>
            Dados ordenados e validados pelo módulo NaoAgrupadosStrategy.
          </Text>
        </View>

      </ScrollView>
    </View>
  );
};

export default RamosEFolhasScreen;
