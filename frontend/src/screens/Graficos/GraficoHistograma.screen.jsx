import React, { useRef } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { BarChart, LineChart } from 'react-native-gifted-charts';
import ViewShot from 'react-native-view-shot';
import { useStatistics } from '../../hooks/useStatistics.js';
import { useDatasetController } from '../../hooks/useDatasetController.js';
import { useChartExport } from '../../hooks/useChartExport.js';
import styles from './GraficoHistograma.styles.js';

const BAR_WIDTH = 42;
const BAR_SPACING = 0;
const CHART_SIDE_SPACING = 16;
const Y_AXIS_LABEL_WIDTH = 36;
const CHART_CAPTURE_PADDING = {
  paddingTop: 32,
  paddingBottom: 12,
  paddingLeft: 12,
  paddingRight: 12 + Y_AXIS_LABEL_WIDTH,
};

const GraficoHistogramaScreen = ({ navigation }) => {
  const [selectedTab, setSelectedTab] = React.useState('HISTOGRAMA');
  const { tabelaFrequencias, medidas, isDataLoaded } = useStatistics();
  const { datasetAtivo } = useDatasetController();
  const chartViewRef = useRef(null);

  const dataHistograma = tabelaFrequencias.map((item, index) => {
    const maxFi = Math.max(...tabelaFrequencias.map(t => t.fi || 0));
    return {
      label: `K${index + 1}`,
      value: item.fi || 0,
      frontColor: item.fi === maxFi ? '#1B4332' : '#4A9F43',
      topLabelComponent: () => (
        <Text style={{ fontSize: 9, color: '#555', fontFamily: 'Poppins-Regular', marginBottom: 2 }}>
          {item.fi || 0}
        </Text>
      )
    };
  });

  const histogramaChartWidth = dataHistograma.length > 0
    ? dataHistograma.length * BAR_WIDTH
      + (dataHistograma.length - 1) * BAR_SPACING
      + CHART_SIDE_SPACING * 2
    : 0;

  const dataOgiva = [
    { value: 0, label: '0' },
    ...tabelaFrequencias.map((item, index) => ({
      value: item.Fac || 0,
      label: `K${index + 1}`,
      dataPointText: String(item.Fac || 0)
    }))
  ];

  const podeExportar = selectedTab === 'HISTOGRAMA'
    ? dataHistograma.length > 0
    : dataOgiva.length > 1;

  const { exportando, exportar, onChartLayout } = useChartExport(chartViewRef, podeExportar);

  const handleDownloadGrafico = () => {
    if (!podeExportar) {
      Alert.alert('Sem dados', 'Execute um cálculo antes de exportar o gráfico.');
      return;
    }

    const contexto = {
      nomeDataset: datasetAtivo?.nome,
      tipoGrafico: selectedTab === 'HISTOGRAMA' ? 'Histograma' : 'Ogiva de Galton',
      tabelaFrequencias,
      medidas,
    };

    Alert.alert(
      'Exportar Gráfico',
      `Exportar o ${contexto.tipoGrafico} como:`,
      [
        { text: 'Imagem PNG', onPress: () => exportar('PNG', contexto) },
        { text: 'Imagem JPG', onPress: () => exportar('JPG', contexto) },
        { text: 'Relatório PDF', onPress: () => exportar('PDF', contexto) },
        { text: 'Cancelar', style: 'cancel' }
      ],
      { cancelable: true }
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Feather name="arrow-left" size={24} color="#4A9F43" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Análise Gráfica</Text>
        <TouchableOpacity
          style={{ padding: 10, marginRight: -10 }}
          onPress={handleDownloadGrafico}
          disabled={exportando || !podeExportar}
          activeOpacity={0.6}
        >
          {exportando
            ? <ActivityIndicator size="small" color="#4A9F43" />
            : <Feather name="download" size={24} color={!podeExportar ? '#cccccc' : '#4A9F43'} />}
        </TouchableOpacity>
      </View>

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

        {!isDataLoaded && (
          <View style={{ padding: 20, alignItems: 'center' }}>
            <Feather name="alert-circle" size={32} color="#D4A373" />
            <Text style={{ fontFamily: 'Poppins-Regular', color: '#555555', marginTop: 8, textAlign: 'center' }}>
              Execute um cálculo na tela de Estatística Descritiva para visualizar os gráficos.
            </Text>
          </View>
        )}

        <View style={styles.chartWrapper}>
          {selectedTab === 'HISTOGRAMA' ? (
            <View style={{ alignItems: 'center' }}>
              {dataHistograma.length > 0 && (
                <>
                  <View style={{ backgroundColor: '#F4FAF3', borderRadius: 8, padding: 10, marginBottom: 12, borderWidth: 1, borderColor: '#76B672', width: '100%' }}>
                    <Text style={{ fontFamily: 'Poppins-SemiBold', fontSize: 11, color: '#1B4332' }}>
                      ℹ️ K1, K2, K3... representam as classes definidas pela Regra de Sturges. Cada barra mostra a frequência absoluta (fᵢ) dessa classe.
                    </Text>
                  </View>
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={{ flexGrow: 1, justifyContent: 'center' }}
                    style={{ width: '100%' }}
                  >
                    <ViewShot
                      ref={chartViewRef}
                      onLayout={onChartLayout}
                      options={{ format: 'png', quality: 1 }}
                      style={{ backgroundColor: '#fff', ...CHART_CAPTURE_PADDING }}
                    >
                      <BarChart
                        data={dataHistograma}
                        disableScroll
                        width={histogramaChartWidth}
                        yAxisLabelWidth={Y_AXIS_LABEL_WIDTH}
                        barWidth={BAR_WIDTH}
                        spacing={BAR_SPACING}
                        initialSpacing={CHART_SIDE_SPACING}
                        endSpacing={CHART_SIDE_SPACING}
                        hideRules
                        xAxisThickness={2}
                        yAxisThickness={2}
                        yAxisColor={'#76B672'}
                        xAxisColor={'#76B672'}
                        yAxisTextStyle={{ color: '#555555', fontSize: 10 }}
                        xAxisLabelTextStyle={{ color: '#555555', fontSize: 10 }}
                        noOfSections={5}
                        isAnimated
                        showValuesAsTopLabel={false}
                      />
                    </ViewShot>
                  </ScrollView>
                </>
              )}
              <View style={styles.explanationBox}>
                <Text style={styles.explTitle}>O que é o Histograma?</Text>
                <Text style={styles.explText}>
                  Representa a distribuição da{' '}
                  <Text style={styles.bold}>Frequência Absoluta (fᵢ)</Text>{' '}
                  por classe. As colunas adjacentes permitem visualizar a assimetria e o pico (classe modal) da série.
                  Os rótulos <Text style={styles.bold}>K1, K2...</Text> identificam cada classe do agrupamento.
                </Text>
              </View>
            </View>
          ) : (
            <View style={{ alignItems: 'center' }}>
              {dataOgiva.length > 1 && (
                <>
                  <View style={{ backgroundColor: '#FFF8F0', borderRadius: 8, padding: 10, marginBottom: 12, borderWidth: 1, borderColor: '#D4A373', width: '100%' }}>
                    <Text style={{ fontFamily: 'Poppins-SemiBold', fontSize: 11, color: '#A06A28' }}>
                      ℹ️ K1, K2, K3... representam as classes. O eixo Y mostra a Frequência Acumulada (F_ac) crescente até o total de elementos.
                    </Text>
                  </View>
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={{ flexGrow: 1, justifyContent: 'center' }}
                    style={{ width: '100%' }}
                  >
                    <ViewShot
                      ref={chartViewRef}
                      onLayout={onChartLayout}
                      options={{ format: 'png', quality: 1 }}
                      style={{ backgroundColor: '#fff', ...CHART_CAPTURE_PADDING }}
                    >
                      <LineChart
                        data={dataOgiva}
                        disableScroll
                        yAxisLabelWidth={Y_AXIS_LABEL_WIDTH}
                        color={'#D4A373'}
                        thickness={3}
                        dataPointsColor={'#1B4332'}
                        areaChart
                        startFillColor={'#D4A373'}
                        startOpacity={0.25}
                        endOpacity={0.02}
                        initialSpacing={20}
                        endSpacing={20}
                        noOfSections={5}
                        yAxisColor={'#76B672'}
                        xAxisColor={'#76B672'}
                        yAxisTextStyle={{ color: '#555555', fontSize: 10 }}
                        xAxisLabelTextStyle={{ color: '#555555', fontSize: 10 }}
                        isAnimated
                        showValuesAsDataPointsText={false}
                      />
                    </ViewShot>
                  </ScrollView>
                </>
              )}
              <View style={styles.explanationBox}>
                <Text style={styles.explTitle}>O que é a Ogiva de Galton?</Text>
                <Text style={styles.explText}>
                  Gráfico da{' '}
                  <Text style={styles.bold}>Frequência Acumulada (F_ac)</Text>,
                  ideal para estimar graficamente a posição de separatrizes (Mediana, Quartis e Percentis).
                  Os rótulos <Text style={styles.bold}>K1, K2...</Text> identificam cada classe do agrupamento.
                </Text>
              </View>
            </View>
          )}
        </View>

      </ScrollView>
    </View>
  );
};

export default GraficoHistogramaScreen;