import React from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useStatistics } from '../../hooks/useStatistics.js';
import { formatDecimal } from '../../utils/formatters.js';
import styles from './ClasseAmplitude.styles.js';

const ClasseAmplitudeScreen = ({ navigation }) => {
  // FIX #1: Agora os dados são calculados antes de navegar (no Calculadora.screen.jsx)
  // então aqui sempre há dados disponíveis
  const { totalElementos, medidas } = useStatistics();

  const n = totalElementos;
  const R = medidas?.amplitudeTotal || 0;
  const k = medidas?.numeroClasses || 0;
  const amplitudeClasse = medidas?.amplitudeClasse || 0;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Feather name="arrow-left" size={24} color="#4A9F43" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Classe e Amplitude</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

        <View style={styles.sectionContainer}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Fórmulas Aplicadas</Text>
            <View style={styles.sectionLine} />
          </View>

          <View style={styles.formulaCard}>
            <Text style={styles.formulaText}>k = 1 + 3.322 · log₁₀(n)</Text>
            <Text style={styles.formulaSubText}>h = R / k</Text>
          </View>
        </View>

        <View style={styles.sectionContainer}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Resolução</Text>
            <View style={styles.sectionLine} />
          </View>
          <View style={styles.explanationBox}>
            <Text style={styles.explanationText}>
              Utilizamos a <Text style={{ fontFamily: 'Poppins-Bold' }}>Regra de Sturges</Text> para determinar o número ideal de classes (k) com base no tamanho do dataset ativo (n = {n}).
              Em seguida, dividimos a amplitude total dos dados (R = {formatDecimal(R)}) pelo número de classes para encontrar o intervalo uniforme de cada classe (h).
            </Text>
          </View>
        </View>

        <View style={styles.sectionContainer}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Resultados Finais</Text>
            <View style={styles.sectionLine} />
          </View>

          <View style={styles.resultRow}>
            <View style={styles.resultCard}>
              <Text style={styles.resultLabel}>Número de Classes (k)</Text>
              <Text style={styles.resultValue}>{formatDecimal(k)}</Text>
            </View>

            <View style={styles.resultCard}>
              <Text style={styles.resultLabel}>Intervalo / Amplitude (h)</Text>
              <Text style={styles.resultValue}>{formatDecimal(amplitudeClasse)}</Text>
            </View>
          </View>

          <View style={styles.alertBox}>
            <Feather name="info" size={18} color="#40916C" />
            <Text style={styles.alertText}>
              Valores arredondados para 4 casas decimais conforme padrão de precisão estatística do EpData.
            </Text>
          </View>
        </View>

      </ScrollView>
    </View>
  );
};

export default ClasseAmplitudeScreen;
