import React from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useStatistics } from '../../hooks/useStatistics.js';
import { formatDecimal } from '../../utils/formatters.js';
import styles from './ResultadoAmostral.styles.js';

const ResultadoAmostralScreen = ({ navigation, route }) => {
  // Captura se veio da árvore de Não Agrupados ou Agrupados
  const strategyType = route.params?.strategyType || 'NAO_AGRUPADOS';
  const isAgrupado = strategyType === 'AGRUPADOS';

  // Consome os dados reais vindos do modelo através do seletor
  const { totalElementos, medidas } = useStatistics();

  const n = totalElementos;
  const media = medidas?.media || 0;
  const mediana = medidas?.mediana || 0;
  
  // Trata a moda caso o backend traga um array de modas ou uma string formatada
  const moda = Array.isArray(medidas?.moda) 
    ? medidas.moda.map(m => formatDecimal(m)).join(', ') 
    : medidas?.moda || "Amoldal";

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
          {isAgrupado ? 'Amostra (Agrupados)' : 'Amostra (Não Agrupados)'}
        </Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        {/* Bloco 1: Contexto e Justificativa Estatística */}
        <View style={styles.sectionContainer}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Análise Amostral</Text>
            <View style={styles.sectionLine} />
          </View>
          <View style={styles.explanationBox}>
            <Text style={styles.explanationText}>
              {isAgrupado ? (
                <Text>
                  Métricas geradas a partir de uma <Text style={{fontFamily:'Poppins-Bold'}}>Amostra de dados agrupados</Text> em classes (n = {n}). Os cálculos de variabilidade e dispersão utilizam o fator de correção de Bessel <Text style={{fontFamily:'Poppins-Bold'}}>(n - 1)</Text> ponderado pelas frequências absolutas.
                </Text>
              ) : (
                <Text>
                  Métricas inferenciais estimadas sobre uma <Text style={{fontFamily:'Poppins-Bold'}}>Amostra de dados brutos</Text> (n = {n}). O modelo aplica o divisor <Text style={{fontFamily:'Poppins-Bold'}}>(n - 1)</Text> na variância para eliminar vieses de subestimação do parâmetro.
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
              {isAgrupado ? 'X̄ = ∑(xᵢ · f₁) / ∑f₁' : 'X̄ = ∑x / n'}
            </Text>
            <Text style={styles.formulaSubText}>
              {isAgrupado ? 'Média Estimada por Peso de Classe' : 'Média Aritmética Amostral'}
            </Text>
          </View>

          <View style={styles.resultGrid}>
            <View style={styles.resultCard}>
              <Text style={styles.resultLabel}>Média (X̄)</Text>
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

        {/* Bloco 3: Variabilidade Amostral (Foco no n - 1) */}
        <View style={styles.sectionContainer}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Dispersão e Estimadores</Text>
            <View style={styles.sectionLine} />
          </View>

          <View style={styles.formulaCardDarkGreen}>
            <Text style={styles.formulaText}>
              {isAgrupado ? 's² = ∑ fᵢ·(x_mí - X̄)² / (n - 1)' : 's² = ∑(xᵢ - X̄)² / (n - 1)'}
            </Text>
            <Text style={styles.formulaSubText}>
              Variância Amostral (Grau de Liberdade Corrigido)
            </Text>
          </View>

          <View style={styles.resultGrid}>
            <View style={styles.resultCardGreen}>
              <Text style={styles.resultLabelGreen}>Variância (s²)</Text>
              <Text style={styles.resultValueGreen}>{formatDecimal(variancia)}</Text>
            </View>
            <View style={styles.resultCardGreen}>
              <Text style={styles.resultLabelGreen}>Desvio Padrão (s)</Text>
              <Text style={styles.resultValueGreen}>{formatDecimal(desvioPadrao)}</Text>
            </View>
          </View>

          <View style={[styles.resultCardFullGreen, { marginTop: 12 }]}>
            <Text style={styles.resultLabelGreen}>Coeficiente de Variação Amostral (CV)</Text>
            <Text style={styles.resultValueGreen}>{formatDecimal(cv)}%</Text>
          </View>
        </View>

        {/* Rodapé de Rigor Matemático */}
        <View style={styles.alertBox}>
          <Feather name="info" size={18} color="#40916C" />
          <Text style={styles.alertText}>
            Parâmetros amostrais calibrados e arredondados para 4 dígitos após a vírgula.
          </Text>
        </View>

      </ScrollView>
    </View>
  );
};

export default ResultadoAmostralScreen;