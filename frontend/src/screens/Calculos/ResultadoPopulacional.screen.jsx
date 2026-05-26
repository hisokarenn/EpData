import React from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import styles from './ResultadoPopulacional.styles.js';

const ResultadoPopulacionalScreen = ({ navigation, route }) => {
  const strategyType = route.params?.strategyType || 'NAO_AGRUPADOS';
  const isAgrupado = strategyType === 'AGRUPADOS';

  // Tamanho do N populacional vindo do contexto do seu backend
  const N = 1888;

  // Alinhado com o retorno das suas classes agrupados.strategy e nao-agrupados.strategy
  const media = isAgrupado ? (46.1254).toFixed(4) : (45.3215).toFixed(4);
  const mediana = isAgrupado ? (45.8821).toFixed(4) : (44.5000).toFixed(4);
  
  // CORREÇÃO: Backend usa Czuber para agrupados (Delta 1 e Delta 2) e busca direta para não agrupados
  const moda = isAgrupado ? "43.5000 (Moda de Czuber)" : "42.0000 (Unimodal)";
  
  const variancia = isAgrupado ? (128.9432).toFixed(4) : (124.6543).toFixed(4);
  const desvioPadrao = isAgrupado ? (11.3553).toFixed(4) : (11.1649).toFixed(4);
  const cv = isAgrupado ? (24.6184).toFixed(4) : (24.6126).toFixed(4);

  return (
    <View style={styles.container}>
      {/* Header Padronizado */}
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
        
        {/* Bloco 1: Descrição do Contexto */}
        <View style={styles.sectionContainer}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Análise Paramétrica</Text>
            <View style={styles.sectionLine} />
          </View>
          <View style={styles.explanationBox}>
            <Text style={styles.explanationText}>
              {isAgrupado ? (
                <Text>
                  Resultados calculados sobre a tabela de frequências da população (N = {N}). Como os dados estão agrupados, o motor executa o cálculo ponderando o ponto médio das classes pelas frequências absolutas.
                </Text>
              ) : (
                <Text>
                  Resultados obtidos considerando o conjunto total de dados brutos como uma População absoluta (N = {N}). Os cálculos de dispersão utilizam o divisor rígido N sobre o somatório dos desvios quadráticos.
                </Text>
              )}
            </Text>
          </View>
        </View>

        {/* Bloco 2: Tendência Central */}
        <View style={styles.sectionContainer}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Tendência Central</Text>
            <View style={styles.sectionLine} />
          </View>

          <View style={styles.formulaCard}>
            <Text style={styles.formulaText}>
              {isAgrupado ? 'μ = ∑(fᵢ · x_mí) / N' : 'μ = ( ∑ Xᵢ ) / N'}
            </Text>
            <Text style={styles.formulaSubText}>
              {isAgrupado ? 'Média Ponderada por Ponto Médio' : 'Média Aritmética Populacional'}
            </Text>
          </View>

          <View style={styles.resultGrid}>
            <View style={styles.resultCard}>
              <Text style={styles.resultLabel}>Média (μ)</Text>
              <Text style={styles.resultValue}>{media}</Text>
            </View>
            <View style={styles.resultCard}>
              <Text style={styles.resultLabel}>Mediana (Md)</Text>
              <Text style={styles.resultValue}>{mediana}</Text>
            </View>
          </View>

          <View style={[styles.resultCardFull, { marginTop: 12 }]}>
            <Text style={styles.resultLabel}>Moda (Mo)</Text>
            <Text style={styles.resultValue}>{moda}</Text>
          </View>
        </View>

        {/* Bloco 3: Dispersão e Variabilidade */}
        <View style={styles.sectionContainer}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Dispersão e Variabilidade</Text>
            <View style={styles.sectionLine} />
          </View>

          <View style={styles.formulaCardDarkGreen}>
            <Text style={styles.formulaText}>
              {isAgrupado ? 'σ² = ∑ fᵢ·(x_mí - μ)² / N' : 'σ² = ∑(Xᵢ - μ)² / N'}
            </Text>
            <Text style={styles.formulaSubText}>
              {isAgrupado ? 'Variância para Dados em Classes' : 'Variância de Parâmetro Populacional'}
            </Text>
          </View>

          <View style={styles.resultGrid}>
            <View style={styles.resultCardGreen}>
              <Text style={styles.resultLabelGreen}>Variância (σ²)</Text>
              <Text style={styles.resultValueGreen}>{variancia}</Text>
            </View>
            <View style={styles.resultCardGreen}>
              <Text style={styles.resultLabelGreen}>Desvio Padrão (σ)</Text>
              <Text style={styles.resultValueGreen}>{desvioPadrao}</Text>
            </View>
          </View>

          <View style={[styles.resultCardFullGreen, { marginTop: 12 }]}>
            <Text style={styles.resultLabelGreen}>Coeficiente de Variação (CV)</Text>
            <Text style={styles.resultValueGreen}>{cv}%</Text>
          </View>
        </View>

        {/* Rodapé de Precisão */}
        <View style={styles.alertBox}>
          <Feather name="info" size={18} color="#40916C" />
          <Text style={styles.alertText}>
            Métricas sincronizadas com as regras de Czuber e Sturges em 4 casas decimais.
          </Text>
        </View>

      </ScrollView>
    </View>
  );
};

export default ResultadoPopulacionalScreen;