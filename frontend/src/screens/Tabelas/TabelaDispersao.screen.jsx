import React from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { Feather } from '@expo/vector-icons';
import styles from './TabelaDispersao.styles.js';

const TabelaDispersaoScreen = ({ navigation }) => {
  // Dados baseados na sua imagem de referência e no comportamento do seu backend
  const dadosDispersaoMock = [
    { k: "1", intervalo: "2.6 ├ 3.6", fi: 3, xi: "3.1000", xi_fi: "9.3000", xi2_fi: "28.8300" },
    { k: "2", intervalo: "3.6 ├ 4.6", fi: 1, xi: "4.1000", xi_fi: "4.1000", xi2_fi: "16.8100" },
    { k: "3", intervalo: "4.6 ├ 5.6", fi: 4, xi: "5.1000", xi_fi: "20.4000", xi2_fi: "104.0400" },
    { k: "4", intervalo: "5.6 ├ 6.6", fi: 12, xi: "6.1000", xi_fi: "73.2000", xi2_fi: "446.5200" },
    { k: "5", intervalo: "6.6 ├ 7.6", fi: 5, xi: "7.1000", xi_fi: "35.5000", xi2_fi: "252.0500" },
  ];

  // Somatórios (∑) que seu backend já envia prontos
  const totalFi = 25;
  const totalXiFi = "142.5000";
  const totalXi2Fi = "848.2500";

  return (
    <View style={styles.container}>
      {/* Header Padronizado EpData */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Feather name="arrow-left" size={24} color="#4A9F43" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Dispersão e Variabilidade</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        {/* Bloco Central: Foco na Tabela de Cálculos Auxiliares */}
        <View style={styles.sectionContainer}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Tabela de Medidas de Dispersão</Text>
            <View style={styles.sectionLine} />
          </View>

          <ScrollView horizontal showsHorizontalScrollIndicator={true} style={styles.tableWrapper}>
            <View style={styles.tableContainer}>
              
              {/* Cabeçalho da Tabela */}
              <View style={styles.tableHeaderRow}>
                <Text style={[styles.headerCell, { width: 40 }]}>K</Text>
                <Text style={[styles.headerCell, { width: 100 }]}>Intervalos</Text>
                <Text style={[styles.headerCell, { width: 50 }]}>fᵢ</Text>
                <Text style={[styles.headerCell, { width: 90 }]}>xᵢ</Text>
                <Text style={[styles.headerCell, { width: 100 }]}>xᵢ · fᵢ</Text>
                <Text style={[styles.headerCell, { width: 110 }]}>xᵢ² · fᵢ</Text>
              </View>

              {/* Corpo da Tabela */}
              {dadosDispersaoMock.map((item, index) => (
                <View 
                  key={index} 
                  style={[
                    styles.tableBodyRow, 
                    index % 2 === 1 && { backgroundColor: '#F4FAF3' }
                  ]}
                >
                  <Text style={[styles.bodyCell, { width: 40, color: '#888' }]}>{item.k}</Text>
                  <Text style={[styles.bodyCell, { width: 100, fontFamily: 'Poppins-Bold', color: '#1B4332' }]}>
                    {item.intervalo}
                  </Text>
                  <Text style={[styles.bodyCell, { width: 50 }]}>{item.fi}</Text>
                  <Text style={[styles.bodyCell, { width: 90 }]}>{item.xi}</Text>
                  <Text style={[styles.bodyCell, { width: 100, color: '#4A9F43' }]}>{item.xi_fi}</Text>
                  <Text style={[styles.bodyCell, { width: 110, color: '#A06A28' }]}>{item.xi2_fi}</Text>
                </View>
              ))}

              {/* Linha de Totais (∑) - Essencial para as fórmulas */}
              <View style={styles.tableTotalRow}>
                <Text style={[styles.totalCell, { width: 140 }]}>Totais (∑)</Text>
                <Text style={[styles.totalCell, { width: 50 }]}>{totalFi}</Text>
                <Text style={[styles.totalCell, { width: 90 }]}>-</Text>
                <Text style={[styles.totalCell, { width: 100 }]}>{totalXiFi}</Text>
                <Text style={[styles.totalCell, { width: 110 }]}>{totalXi2Fi}</Text>
              </View>

            </View>
          </ScrollView>
        </View>

        {/* Bloco de Significado das Colunas */}
        <View style={styles.sectionContainer}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Legenda de Cálculo</Text>
            <View style={styles.sectionLine} />
          </View>

          <View style={styles.legendContainer}>
            <View style={styles.legendItem}>
              <View style={[styles.bullet, { backgroundColor: '#1B4332' }]} />
              <Text style={styles.legendText}>
                <Text style={styles.legendBold}>xᵢ (Ponto Médio):</Text> Representante numérico da classe. Calculado como (Limite Inferior + Limite Superior) / 2.
              </Text>
            </View>

            <View style={styles.legendItem}>
              <View style={[styles.bullet, { backgroundColor: '#4A9F43' }]} />
              <Text style={styles.legendText}>
                <Text style={styles.legendBold}>xᵢ · fᵢ:</Text> Produto do ponto médio pela frequência absoluta. O somatório desta coluna (∑xᵢfᵢ) é usado para encontrar a <Text style={styles.legendBold}>Média</Text>.
              </Text>
            </View>

            <View style={styles.legendItem}>
              <View style={[styles.bullet, { backgroundColor: '#A06A28' }]} />
              <Text style={styles.legendText}>
                <Text style={styles.legendBold}>xᵢ² · fᵢ:</Text> Ponto médio ao quadrado multiplicado pela frequência. Essencial para o cálculo da <Text style={styles.legendBold}>Variância</Text> sem a necessidade de calcular desvios individuais.
              </Text>
            </View>
          </View>
        </View>

      </ScrollView>
    </View>
  );
};

export default TabelaDispersaoScreen;