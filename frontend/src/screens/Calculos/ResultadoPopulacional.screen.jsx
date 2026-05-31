import React from 'react';
import { Text, View, ScrollView, TouchableOpacity } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useStatistics } from '../../hooks/useStatistics.js';
import { formatDecimal } from '../../utils/formatters.js';
import styles from './ResultadoPopulacional.styles.js';

const ResultadoPopulacionalScreen = ({ navigation, route }) => {
  const strategyType = route.params?.strategyType || 'NAO_AGRUPADOS';
  const isAgrupado = strategyType === 'AGRUPADOS';

  // Consome os dados reais vindos do modelo populacional através do seletor
  const { totalElementos, medidas } = useStatistics();

  const N = totalElementos;
  const media = medidas?.media || 0;
  const mediana = medidas?.mediana || 0;
  
  const moda = Array.isArray(medidas?.moda) 
    ? medidas.moda.map(m => formatDecimal(m)).join(', ') 
    : medidas?.moda || "Amodal";

  const variancia = medidas?.variancia || 0;
  const desvioPadrao = medidas?.desvioPadrao || 0;
  const cv = medidas?.coeficienteVariacao || 0;

  return (
    <View style={styles.container}>
      {/* Header Padronizado EpData */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Feather name="arrow-left" size={24} color="#4A9F43" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>
          {isAgrupado ? 'População (Agrupados)' : 'População (Não Agrupados)'}
        </Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        {/* Bloco 1: Contexto e Justificativa Estatística */}
        <View style={styles.sectionContainer}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Análise Populacional</Text>
            <View style={styles.sectionLine} />
          </View>
          <View style={styles.explanationBox}>
            <Text style={styles.explanationText}>
              {isAgrupado ? (
                <Text>
                  Métricas geradas a partir do <Text style={{fontFamily:'Poppins-Bold'}}>Censo de dados agrupados</Text> em classes (N = {N}). Os cálculos de variabilidade e dispersão utilizam o tamanho total do conjunto de dados como divisor absoluto, mapeando o comportamento completo da população.
                </Text>
              ) : (
                <Text>
                  Métricas descritivas exatas calculadas sobre a <Text style={{fontFamily:'Poppins-Bold'}}>População de dados brutos</Text> (N = {N}). O modelo assume que todos os elementos estão contidos na matriz, dispensando fatores de correção inferencial.
                </Text>
              )}
            </Text>
          </View>
        </View>

        {/* Bloco 2: Medidas de Tendência Central */}
        <View style={styles.sectionContainer}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Tendência Central</Text>
            <View style={styles.sectionLine} />
          </View>

          <View style={styles.formulaCard}>
            <Text style={styles.formulaText}>
              {isAgrupado ? 'μ = ∑(xᵢ · f₁) / ∑f₁' : 'μ = ∑x / N'}
            </Text>
            <Text style={styles.formulaSubText}>
              {isAgrupado ? 'Média Ponderada por Ponto Médio' : 'Média Parâmetro Populacional'}
            </Text>
          </View>

          <View style={styles.resultGrid}>
            <View style={styles.resultCard}>
              <Text style={styles.resultLabel}>Média (μ)</Text>
              <Text style={styles.resultValue}>{formatDecimal(media)}</Text>
            </View>
            <View style={styles.resultCard}>
              <Text style={styles.resultLabel}>Mediana (Md)</Text>
              <Text style={styles.resultValue}>{formatDecimal(mediana)}</Text>
            </View>
          </View>

          <View style={[styles.resultCardFull, { marginTop: 12 }]}>
            <Text style={styles.resultLabel}>Moda (Mo)</Text>
            <Text style={styles.resultValue}>
              {typeof moda === 'number' ? formatDecimal(moda) : moda}
            </Text>
          </View>
        </View>

        {/* Bloco 3: Variabilidade Populacional (Foco no N de graus de liberdade livres) */}
        <View style={styles.sectionContainer}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Dispersão e Parâmetros</Text>
            <View style={styles.sectionLine} />
          </View>

          <View style={styles.formulaCardDarkGreen}>
            <Text style={styles.formulaText}>
              {isAgrupado ? 'σ² = ∑ fᵢ·(x_mí - μ)² / N' : 'σ² = ∑(xᵢ - μ)² / N'}
            </Text>
            <Text style={styles.formulaSubText}>
              Variância Populacional Absoluta
            </Text>
          </View>

          <View style={styles.resultGrid}>
            <View style={styles.resultCardGreen}>
              <Text style={styles.resultLabelGreen}>Variância (σ²)</Text>
              <Text style={styles.resultValueGreen}>{formatDecimal(variancia)}</Text>
            </View>
            <View style={styles.resultCardGreen}>
              <Text style={styles.resultLabelGreen}>Desvio Padrão (σ)</Text>
              <Text style={styles.resultValueGreen}>{formatDecimal(desvioPadrao)}</Text>
            </View>
          </View>

          <View style={[styles.resultCardFullGreen, { marginTop: 12 }]}>
            <Text style={styles.resultLabelGreen}>Coeficiente de Variação Populacional (CV)</Text>
            <Text style={styles.resultValueGreen}>{formatDecimal(cv)}%</Text>
          </View>
        </View>

        {/* Rodapé de Rigor Matemático */}
        <View style={styles.alertBox}>
          <Feather name="info" size={18} color="#40916C" />
          <Text style={styles.alertText}>
            Parâmetros populacionais validados e arredondados para 4 dígitos após a vírgula.
          </Text>
        </View>

      </ScrollView>
    </View>
  );
};

export default ResultadoPopulacionalScreen;