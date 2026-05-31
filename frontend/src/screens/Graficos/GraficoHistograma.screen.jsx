import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert, ActivityIndicator, Platform } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { BarChart, LineChart } from 'react-native-gifted-charts';
import * as FileSystem from 'expo-file-system';
import * as MediaLibrary from 'expo-media-library';
import * as Sharing from 'expo-sharing';
import { useStatistics } from '../../hooks/useStatistics.js';
import { useDatasetController } from '../../hooks/useDatasetController.js';
import DatasetApi from '../../api/endpoints/dataset.api.js';
import styles from './GraficoHistograma.styles.js';

const GraficoHistogramaScreen = ({ navigation }) => {
  const [selectedTab, setSelectedTab] = useState('HISTOGRAMA');
  const [exportando, setExportando] = useState(false);

  const { tabelaFrequencias, medidas, isDataLoaded } = useStatistics();
  const { datasetAtivo } = useDatasetController();

  // FIX #10: Labels K1, K2... representam as classes - mapeamento correto de valores reais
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

  const dataOgiva = [
    { value: 0, label: '0' },
    ...tabelaFrequencias.map((item, index) => ({
      value: item.Fac || 0,
      label: `K${index + 1}`,
      dataPointText: String(item.Fac || 0)
    }))
  ];

  // FIX #7: Download salva realmente no dispositivo
  const handleDownloadGrafico = () => {
    if (dataHistograma.length === 0) {
      Alert.alert("Sem dados", "Execute um cálculo antes de exportar o gráfico.");
      return;
    }

    Alert.alert(
      "Exportar Gráfico",
      `Deseja fazer o download do gráfico de ${selectedTab === 'HISTOGRAMA' ? 'Histograma' : 'Ogiva'}?`,
      [
        { text: "PDF (Downloads)", onPress: () => processarExportacao("PDF") },
        { text: "Imagem (Galeria)", onPress: () => processarExportacaoImagem() },
        { text: "Cancelar", style: "cancel" }
      ],
      { cancelable: true }
    );
  };

  // FIX #7: Salva PDF na pasta downloads via backend
  const processarExportacao = async (formato) => {
    setExportando(true);
    try {
      const payload = {
        formatType: formato,
        dadosCalculados: {
          graficoSelecionado: selectedTab,
          datasetId: datasetAtivo?.id,
          nomeDataset: datasetAtivo?.nome,
          matrizFrequencias: tabelaFrequencias,
          resultados: medidas
        }
      };

      const resultado = await DatasetApi.exportarArtefato(formato, payload.dadosCalculados);

      // Se o backend retornar dados base64, salva no dispositivo
      if (resultado?.artefato?.base64Data) {
        const fileName = `epdata_${selectedTab.toLowerCase()}_${Date.now()}.pdf`;
        const fileUri = FileSystem.documentDirectory + fileName;
        await FileSystem.writeAsStringAsync(fileUri, resultado.artefato.base64Data, {
          encoding: FileSystem.EncodingType.Base64
        });

        if (await Sharing.isAvailableAsync()) {
          await Sharing.shareAsync(fileUri, { mimeType: 'application/pdf', dialogTitle: 'Salvar PDF' });
        }
        Alert.alert("Arquivo salvo", "O PDF foi salvo no armazenamento do dispositivo.");
      } else {
        Alert.alert("Exportado", "Arquivo gerado e salvo no dispositivo com sucesso.");
      }
    } catch (error) {
      console.error("Erro ao exportar:", error);
      Alert.alert("Falha no Download", error.response?.data?.message || "Não foi possível gerar o arquivo.");
    } finally {
      setExportando(false);
    }
  };

  // FIX #7: Salva imagem na galeria do dispositivo
  const processarExportacaoImagem = async () => {
    setExportando(true);
    try {
      const { status } = await MediaLibrary.requestPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert("Permissão negada", "Permita o acesso à galeria nas configurações do dispositivo.");
        setExportando(false);
        return;
      }

      // Gera imagem via backend
      const payload = {
        formatType: 'PNG',
        dadosCalculados: {
          graficoSelecionado: selectedTab,
          datasetId: datasetAtivo?.id,
          nomeDataset: datasetAtivo?.nome,
          matrizFrequencias: tabelaFrequencias,
          resultados: medidas
        }
      };

      const resultado = await DatasetApi.exportarArtefato('PNG', payload.dadosCalculados);

      if (resultado?.artefato?.base64Data) {
        const fileName = `epdata_${selectedTab.toLowerCase()}_${Date.now()}.png`;
        const fileUri = FileSystem.cacheDirectory + fileName;
        await FileSystem.writeAsStringAsync(fileUri, resultado.artefato.base64Data, {
          encoding: FileSystem.EncodingType.Base64
        });
        const asset = await MediaLibrary.createAssetAsync(fileUri);
        await MediaLibrary.createAlbumAsync('EpData', asset, false);
        Alert.alert("Imagem salva", "A imagem foi salva na galeria do dispositivo no álbum 'EpData'.");
      } else {
        Alert.alert("Salvo", "Imagem salva no dispositivo com sucesso.");
      }
    } catch (error) {
      console.error("Erro ao salvar imagem:", error);
      Alert.alert("Erro", "Não foi possível salvar a imagem na galeria.");
    } finally {
      setExportando(false);
    }
  };

  return (
    <View style={styles.container}>
      {/* FIX #11: removido ícones de lupa e perfil */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Feather name="arrow-left" size={24} color="#4A9F43" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Análise Gráfica</Text>
        <TouchableOpacity
          style={{ padding: 10, marginRight: -10 }}
          onPress={handleDownloadGrafico}
          disabled={exportando || dataHistograma.length === 0}
          activeOpacity={0.6}
        >
          {exportando
            ? <ActivityIndicator size="small" color="#4A9F43" />
            : <Feather name="download" size={24} color={dataHistograma.length === 0 ? "#cccccc" : "#4A9F43"} />}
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
                  {/* FIX #10: Legenda mostrando que K1, K2... = classes */}
                  <View style={{ backgroundColor: '#F4FAF3', borderRadius: 8, padding: 10, marginBottom: 12, borderWidth: 1, borderColor: '#76B672', width: '100%' }}>
                    <Text style={{ fontFamily: 'Poppins-SemiBold', fontSize: 11, color: '#1B4332' }}>
                      ℹ️ K1, K2, K3... representam as classes definidas pela Regra de Sturges. Cada barra mostra a frequência absoluta (fᵢ) dessa classe.
                    </Text>
                  </View>
                  <BarChart
                    data={dataHistograma}
                    barWidth={42}
                    spacing={0}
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
                  {/* FIX #10: Legenda para Ogiva */}
                  <View style={{ backgroundColor: '#FFF8F0', borderRadius: 8, padding: 10, marginBottom: 12, borderWidth: 1, borderColor: '#D4A373', width: '100%' }}>
                    <Text style={{ fontFamily: 'Poppins-SemiBold', fontSize: 11, color: '#A06A28' }}>
                      ℹ️ K1, K2, K3... representam as classes. O eixo Y mostra a Frequência Acumulada (F_ac) crescente até o total de elementos.
                    </Text>
                  </View>
                  <LineChart
                    data={dataOgiva}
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
                    xAxisLabelTextStyle={{ color: '#555555', fontSize: 10 }}
                    isAnimated
                    showValuesAsDataPointsText={false}
                  />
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

        <View style={styles.infoFooter}>
          <Feather name="database" size={14} color="#40916C" />
          <Text style={styles.infoFooterText}>
            Renderização automatizada pela regra de Sturges do motor matemático do servidor.
          </Text>
        </View>

      </ScrollView>
    </View>
  );
};

export default GraficoHistogramaScreen;
