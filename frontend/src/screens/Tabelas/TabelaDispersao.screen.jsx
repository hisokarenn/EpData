import React from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useStatistics } from '../../hooks/useStatistics.js';
import { formatDecimal } from '../../utils/formatters.js';
import styles from './TabelaDispersao.styles.js';

const TabelaDispersaoScreen = ({ navigation }) => {
  const { tabelaFrequencias, totalElementos } = useStatistics();

  // Calcula os somatórios dinamicamente baseado nos dados que vieram do backend
  // xi = ponto médio da classe -> (LI + LS) / 2
  const totalXiFi = tabelaFrequencias.reduce((acc, curr) => acc + ((curr.xi || 0) * (curr.fi || 0)), 0);
  const totalXi2Fi = tabelaFrequencias.reduce((acc, curr) => acc + ((curr.xi2 || 0) * (curr.fi || 0)), 0);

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
              {tabelaFrequencias.map((item, index) => {
                const xi = item.xi || 0;
                const fi = item.fi || 0;
                return (
                  <View 
                    key={index} 
                    style={[
                      styles.tableBodyRow, 
                      index % 2 === 1 && { backgroundColor: '#F4FAF3' }
                    ]}
                  >
                    <Text style={[styles.bodyCell, { width: 40, color: '#888' }]}>{index + 1}</Text>
                    <Text style={[styles.bodyCell, { width: 100, fontFamily: 'Poppins-Bold', color: '#1B4332' }]}>
                      {item.intervalo}
                    </Text>
                    <Text style={[styles.bodyCell, { width: 50 }]}>{fi}</Text>
                    <Text style={[styles.bodyCell, { width: 90 }]}>{formatDecimal(xi)}</Text>
                    <Text style={[styles.bodyCell, { width: 100, color: '#4A9F43' }]}>
                      {formatDecimal(xi * fi)}
                    </Text>
                    <Text style={[styles.bodyCell, { width: 110, color: '#A06A28' }]}>
                      {formatDecimal(xi * xi * fi)}
                    </Text>
                  </View>
                );
              })}

              {/* Linha de Totais (∑) */}
              <View style={styles.tableTotalRow}>
                <Text style={[styles.totalCell, { width: 140 }]}>Totais (∑)</Text>
                <Text style={[styles.totalCell, { width: 50 }]}>{totalElementos}</Text>
                <Text style={[styles.totalCell, { width: 90 }]}>-</Text>
                <Text style={[styles.totalCell, { width: 100 }]}>{formatDecimal(totalXiFi)}</Text>
                <Text style={[styles.totalCell, { width: 110 }]}>{formatDecimal(totalXi2Fi)}</Text>
              </View>

            </View>
          </ScrollView>
        </View>

        {/* Bloco de Legenda */}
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