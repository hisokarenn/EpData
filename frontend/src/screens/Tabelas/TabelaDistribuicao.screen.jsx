import React from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useStatistics } from '../../hooks/useStatistics.js';
import { formatDecimal } from '../../utils/formatters.js';
import styles from './TabelaDistribuicao.styles.js';

const TabelaDistribuicaoScreen = ({ navigation }) => {
  const { tabelaFrequencias, totalElementos } = useStatistics();

  // Sumarização dinâmica total do fr % (deve aproximar ou fechar em 100%)
  const totalFr = tabelaFrequencias.reduce((acc, curr) => acc + (curr.fr || 0), 0);

  return (
    <View style={styles.container}>
      {/* Header Padronizado EpData */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Feather name="arrow-left" size={24} color="#4A9F43" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Distribuição de Frequências</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

        {/* Bloco Central: Foco Absoluto na Tabela */}
        <View style={styles.sectionContainer}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Tabela de Distribuição (Sturges)</Text>
            <View style={styles.sectionLine} />
          </View>

          <ScrollView horizontal showsHorizontalScrollIndicator={true} style={styles.tableWrapper}>
            <View style={styles.tableContainer}>

              {/* Cabeçalho da Tabela */}
              <View style={styles.tableHeaderRow}>
                <Text style={[styles.headerCell, { width: 40 }]}>K</Text>
                <Text style={[styles.headerCell, { width: 100 }]}>Intervalos</Text>
                <Text style={[styles.headerCell, { width: 70 }]}>fᵢ</Text>
                <Text style={[styles.headerCell, { width: 90 }]}>f_r (%)</Text>
                <Text style={[styles.headerCell, { width: 80 }]}>F_ac</Text>
                <Text style={[styles.headerCell, { width: 90 }]}>F_ac (%)</Text>
              </View>

              {/* Corpo da Tabela com Zebra Striping dinâmico */}
              {tabelaFrequencias.map((item, index) => (
                <View
                  key={index}
                  style={[
                    styles.tableBodyRow,
                    index % 2 === 1 && { backgroundColor: '#F4FAF3' }
                  ]}
                >
                  <Text style={[styles.bodyCell, { width: 40, fontFamily: 'Poppins-Bold', color: '#555555' }]}>
                    {index + 1}
                  </Text>
                  <Text style={[styles.bodyCell, { width: 100, fontFamily: 'Poppins-Bold', color: '#1B4332' }]}>
                    {item.intervalo}
                  </Text>
                  <Text style={[styles.bodyCell, { width: 70 }]}>{item.fi || 0}</Text>
                  <Text style={[styles.bodyCell, { width: 90 }]}>{formatDecimal(item.fr || 0)}%</Text>
                  <Text style={[styles.bodyCell, { width: 80 }]}>{item.Fac || 0}</Text>
                  <Text style={[styles.bodyCell, { width: 90 }]}>{formatDecimal(item.FacPorcentagem || 0)}%</Text>
                </View>
              ))}

              {/* Linha de Totais da Distribuição */}
              <View style={styles.tableTotalRow}>
                <Text style={[styles.totalCell, { width: 40 }]}>-</Text>
                <Text style={[styles.totalCell, { width: 100 }]}>Total (∑)</Text>
                <Text style={[styles.totalCell, { width: 70 }]}>{totalElementos}</Text>
                <Text style={[styles.totalCell, { width: 90 }]}>{formatDecimal(totalFr)}%</Text>
                <Text style={[styles.totalCell, { width: 80 }]}>-</Text>
                <Text style={[styles.totalCell, { width: 90 }]}>-</Text>
              </View>

            </View>
          </ScrollView>
        </View>

        {/* Bloco Inferior: Legenda das Colunas */}
        <View style={styles.sectionContainer}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Significado dos Parâmetros</Text>
            <View style={styles.sectionLine} />
          </View>

          <View style={styles.legendContainer}>
            <View style={styles.legendItem}>
              <View style={[styles.bullet, { backgroundColor: '#555555' }]} />
              <Text style={styles.legendText}>
                <Text style={styles.legendBold}>K (Índice de Classe):</Text> Identificador numérico ordinal que representa a linha/posição da classe atual determinada pela Regra de Sturges.
              </Text>
            </View>

            <View style={styles.legendItem}>
              <View style={[styles.bullet, { backgroundColor: '#1B4332' }]} />
              <Text style={styles.legendText}>
                <Text style={styles.legendBold}>Intervalos (Limites):</Text> Faixas numéricas delimitadas por um limite inferior e superior com amplitude constante. O símbolo ├ indica que o valor inicial pertence à classe atual, e o limite final é exclusivo.
              </Text>
            </View>

            <View style={styles.legendItem}>
              <View style={[styles.bullet, { backgroundColor: '#76B672' }]} />
              <Text style={styles.legendText}>
                <Text style={styles.legendBold}>fᵢ (Frequência Absoluta):</Text> Quantidade total de observações repetidas ou contidas estritamente dentro daquele respectivo intervalo.
              </Text>
            </View>

            <View style={styles.legendItem}>
              <View style={[styles.bullet, { backgroundColor: '#D4A373' }]} />
              <Text style={styles.legendText}>
                <Text style={styles.legendBold}>f_r % (Frequência Relativa):</Text> Proporção percentual de cada intervalo em relação ao tamanho total do dataset, calculada com precisão de 4 casas decimais.
              </Text>
            </View>

            <View style={styles.legendItem}>
              <View style={[styles.bullet, { backgroundColor: '#E8C581' }]} />
              <Text style={styles.legendText}>
                <Text style={styles.legendBold}>F_ac (Frequência Acumulada):</Text> Somatório acumulado progressivo das frequências absolutas do intervalo atual com as classes antecedentes.
              </Text>
            </View>

            <View style={styles.legendItem}>
              <View style={[styles.bullet, { backgroundColor: '#A8DADC' }]} />
              <Text style={styles.legendText}>
                <Text style={styles.legendBold}>F_ac % (Frequência Acumulada %):</Text> Representação percentual acumulada progressiva, cujo limite do último intervalo converge obrigatoriamente em 100.0000%.
              </Text>
            </View>
          </View>
        </View>

      </ScrollView>
    </View>
  );
};

export default TabelaDistribuicaoScreen;