import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { BarChart, LineChart } from 'react-native-gifted-charts';
import styles from './GraficoHistograma.styles.js';

const GraficoHistogramaScreen = ({ navigation }) => {
  const [selectedTab, setSelectedTab] = useState('HISTOGRAMA');

  // DADOS ALINHADOS COM O SEU BACK: 'nao-agrupados.strategy.js' retorna tabelaFrequencias
  // Onde cada objeto possui: { classe: 1, intervalo: "[10.00 ⊢ 18.00)", fi: 142, fr: 0.0752, Fac: 142 }
  const dataHistogramaMock = [
    { label: 'K1', value: 142, frontColor: '#4A9F43' },
    { label: 'K2', value: 354, frontColor: '#4A9F43' },
    { label: 'K3', value: 612, frontColor: '#1B4332' }, // Destaque visual na classe modal
    { label: 'K4', value: 488, frontColor: '#4A9F43' },
    { label: 'K5', value: 210, frontColor: '#4A9F43' },
    { label: 'K6', value: 82,  frontColor: '#4A9F43' },
  ];

  // Dados mapeados para a Ogiva lendo a propriedade 'Fac' acumulada do seu backend
  const dataOgivaMock = [
    { value: 0, label: '0' },
    { value: 142, label: 'K1' },
    { value: 496, label: 'K2' },
    { value: 1108, label: 'K3' },
    { value: 1596, label: 'K4' },
    { value: 1806, label: 'K5' },
    { value: 1888, label: 'K6' },
  ];

  return (
    <View style={styles.container}>
      {/* Header Corporativo EpData */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Feather name="arrow-left" size={24} color="#4A9F43" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Análise Gráfica</Text>
        <View style={{ width: 40 }} />
      </View>

      {/* Abas Seletoras */}
      <View style={styles.tabContainer}>
        <TouchableOpacity 
          style={[styles.tabButton, selectedTab === 'HISTOGRAMA' && styles.tabActive]}
          onPress={() => setSelectedTab('HISTOGRAMA')}
        >
          <Text style={[styles.tabText, selectedTab === 'HISTOGRAMA' && styles.tabTextActive]}>Histograma</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.tabButton, selectedTab === 'OGIVA' && styles.tabActive]}
          onPress={() => setSelectedTab('OGIVA')}
        >
          <Text style={[styles.tabText, selectedTab === 'OGIVA' && styles.tabTextActive]}>Ogiva de Galton</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        <View style={styles.chartWrapper}>
          {selectedTab === 'HISTOGRAMA' ? (
            <View style={{ alignItems: 'center' }}>
              <BarChart
                data={dataHistogramaMock}
                barWidth={42}
                spacing={0} // Barras adjacentes coladas para manter o rigor estatístico do histograma
                hideRules
                xAxisThickness={2}
                yAxisThickness={2}
                yAxisColor={'#76B672'}
                xAxisColor={'#76B672'}
                yAxisTextStyle={{ color: '#555555', fontSize: 10 }}
                noOfSections={5}
                isAnimated
              />
              <View style={styles.explanationBox}>
                <Text style={styles.explTitle}>O que é o Histograma?</Text>
                <Text style={styles.explText}>
                  Representa a distribuição da <Text style={styles.bold}>Frequência Absoluta (fᵢ)</Text> por classe. Como os dados são contínuos, as colunas são dispostas sem espaço entre si, permitindo visualizar geometricamente a assimetria e o pico (classe modal) da série.
                </Text>
              </View>
            </View>
          ) : (
            <View style={{ alignItems: 'center' }}>
              <LineChart
                data={dataOgivaMock}
                color={'#D4A373'}
                thickness={3}
                dataPointsColor={'#1B4332'}
                areaChart
                startFillColor={'#D4A373'}
                startOpacity={0.25}
                endOpacity={0.02}
                initialSpacing={20}
                noOfSections={5}
                yAxisColor={'#76B672'}
                xAxisColor={'#76B672'}
                yAxisTextStyle={{ color: '#555555', fontSize: 10 }}
                isAnimated
              />
              <View style={styles.explanationBox}>
                <Text style={styles.explTitle}>O que é a Ogiva de Galton?</Text>
                <Text style={styles.explText}>
                  É o gráfico linear cartesiano da <Text style={styles.bold}>Frequência Acumulada (F_ac)</Text>. A curva ascende continuamente ligando os limites superiores de cada intervalo, sendo o instrumento visual ideal para estimar graficamente a posição de separatrizes (Mediana, Quartis e Percentis).
                </Text>
              </View>
            </View>
          )}
        </View>

        {/* Rodapé de Persistência */}
        <View style={styles.infoFooter}>
          <Feather name="database" size={14} color="#40916C" />
          <Text style={styles.infoFooterText}>
            Renderização automatizada baseada na matriz gerada pelas regras de Sturges do motor matemático.
          </Text>
        </View>

      </ScrollView>
    </View>
  );
};

export default GraficoHistogramaScreen;