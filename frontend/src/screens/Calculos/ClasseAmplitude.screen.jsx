import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, StatusBar } from 'react-native';
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import styles from './ClasseAmplitude.styles.js';

const ClasseAmplitudeScreen = ({ navigation, route }) => {
  // Simulando dados vindos do motor de cálculo (ou do route.params)
  // n = tamanho da amostra, R = Amplitude Total (Max - Min)
  const n = 1888;
  const R = 150.55; 

  // Cálculos com arredondamento de 4 casas decimais
  // Regra de Sturges: k = 1 + 3.322 * log10(n)
  const k = (1 + 3.322 * Math.log10(n)).toFixed(4);
  const amplitudeClasse = (R / parseFloat(k)).toFixed(4);

  return (
    <View style={styles.container}>
      {/* Header Padronizado EpData */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Feather name="arrow-left" size={24} color="#4A9F43" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Classe e Amplitude</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        {/* Bloco 1: A Fórmula Usada */}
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

        {/* Bloco 2: Breve Explicação */}
        <View style={styles.sectionContainer}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Resolução</Text>
            <View style={styles.sectionLine} />
          </View>
          <View style={styles.explanationBox}>
            <Text style={styles.explanationText}>
              Utilizamos a <Text style={{fontFamily:'Poppins-Bold'}}>Regra de Sturges</Text> para determinar o número ideal de classes (k) com base no tamanho do dataset (n = {n}). 
              Em seguida, dividimos a amplitude total (R = {R}) pelo número de classes para encontrar o intervalo de cada classe (h).
            </Text>
          </View>
        </View>

        {/* Bloco 3: Respostas Claras (O Resultado) */}
        <View style={styles.sectionContainer}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Resultados Finais</Text>
            <View style={styles.sectionLine} />
          </View>

          <View style={styles.resultRow}>
            <View style={styles.resultCard}>
              <Text style={styles.resultLabel}>Número de Classes (k)</Text>
              <Text style={styles.resultValue}>{k}</Text>
            </View>
            
            <View style={styles.resultCard}>
              <Text style={styles.resultLabel}>Intervalo / Amplitude (h)</Text>
              <Text style={styles.resultValue}>{amplitudeClasse}</Text>
            </View>
          </View>

          <View style={styles.alertBox}>
            <Feather name="info" size={18} color="#40916C" />
            <Text style={styles.alertText}>
              Valores arredondados para 4 casas decimais conforme padrão de precisão estatística.
            </Text>
          </View>
        </View>

      </ScrollView>
    </View>
  );
};

export default ClasseAmplitudeScreen;