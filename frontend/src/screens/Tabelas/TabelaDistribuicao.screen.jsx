import React from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { Feather } from '@expo/vector-icons';
import styles from './TabelaDistribuicao.styles.js';

const TabelaDistribuicaoScreen = ({ navigation }) => {
    // Mock dos dados estáticos ("enfeite") com a coluna K e os Intervalos de limite inferior e superior
    const tabelaFrequenciasMock = [
        { k: "1", intervalo: "10 ├ 18", fi: 142, fr: "7.5212", Fac: 142, FacPorcentagem: "7.5212" },
        { k: "2", intervalo: "18 ├ 26", fi: 354, fr: "18.7500", Fac: 496, FacPorcentagem: "26.2712" },
        { k: "3", intervalo: "26 ├ 34", fi: 612, fr: "32.4153", Fac: 1108, FacPorcentagem: "58.6864" },
        { k: "4", intervalo: "34 ├ 42", fi: 488, fr: "25.8475", Fac: 1596, FacPorcentagem: "84.5339" },
        { k: "5", intervalo: "42 ├ 50", fi: 210, fr: "11.1229", Fac: 1806, FacPorcentagem: "95.6568" },
        { k: "6", intervalo: "50 ├ 58", fi: 82, fr: "4.3432", Fac: 1888, FacPorcentagem: "100.0000" },
    ];

    const totalFi = 1888;
    const totalFr = "100.0000";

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

                    {/* ScrollView Horizontal para blindar o layout contra quebras de texto */}
                    <ScrollView horizontal showsHorizontalScrollIndicator={true} style={styles.tableWrapper}>
                        <View style={styles.tableContainer}>

                            {/* Cabeçalho da Tabela Ajustado */}
                            <View style={styles.tableHeaderRow}>
                                <Text style={[styles.headerCell, { width: 40 }]}>K</Text>
                                <Text style={[styles.headerCell, { width: 100 }]}>Intervalos</Text>
                                <Text style={[styles.headerCell, { width: 70 }]}>fᵢ</Text>
                                <Text style={[styles.headerCell, { width: 90 }]}>f_r (%)</Text>
                                <Text style={[styles.headerCell, { width: 80 }]}>F_ac</Text>
                                <Text style={[styles.headerCell, { width: 90 }]}>F_ac (%)</Text>
                            </View>

                            {/* Corpo da Tabela com Zebra Striping */}
                            {tabelaFrequenciasMock.map((item, index) => (
                                <View
                                    key={index}
                                    style={[
                                        styles.tableBodyRow,
                                        index % 2 === 1 && { backgroundColor: '#F4FAF3' }
                                    ]}
                                >
                                    <Text style={[styles.bodyCell, { width: 40, fontFamily: 'Poppins-Bold', color: '#555555' }]}>
                                        {item.k}
                                    </Text>
                                    <Text style={[styles.bodyCell, { width: 100, fontFamily: 'Poppins-Bold', color: '#1B4332' }]}>
                                        {item.intervalo}
                                    </Text>
                                    <Text style={[styles.bodyCell, { width: 70 }]}>{item.fi}</Text>
                                    <Text style={[styles.bodyCell, { width: 90 }]}>{item.fr}</Text>
                                    <Text style={[styles.bodyCell, { width: 80 }]}>{item.Fac}</Text>
                                    <Text style={[styles.bodyCell, { width: 90 }]}>{item.FacPorcentagem}</Text>
                                </View>
                            ))}

                            {/* Linha de Totais da Distribuição */}
                            <View style={styles.tableTotalRow}>
                                <Text style={[styles.totalCell, { width: 40 }]}>-</Text>
                                <Text style={[styles.totalCell, { width: 100 }]}>Total (∑)</Text>
                                <Text style={[styles.totalCell, { width: 70 }]}>{totalFi}</Text>
                                <Text style={[styles.totalCell, { width: 90 }]}>{totalFr}%</Text>
                                <Text style={[styles.totalCell, { width: 80 }]}>-</Text>
                                <Text style={[styles.totalCell, { width: 90 }]}>-</Text>
                            </View>

                        </View>
                    </ScrollView>
                </View>

                {/* Bloco Inferior: Legenda e Significado das Colunas */}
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

                        {/* Ajuste no item de Intervalos */}
                        <View style={styles.legendItem}>
                            <View style={[styles.bullet, { backgroundColor: '#1B4332' }]} />
                            <Text style={styles.legendText}>
                                <Text style={styles.legendBold}>Intervalos (Limites):</Text> Faixas numéricas delimitadas por um limite inferior e superior com amplitude constante. O símbolo ├ indica que o valor inicial pertence à classe atual, e o limite final é exclusivo.
                            </Text>
                        </View>

                        {/* Ajuste no item da Frequência Absoluta */}
                        <View style={styles.legendItem}>
                            <View style={[styles.bullet, { backgroundColor: '#76B672' }]} />
                            <Text style={styles.legendText}>
                                <Text style={styles.legendBold}>fᵢ (Frequência Absoluta):</Text> Quantidade total de observações repetidas ou contidas estritamente dentro daquele respectivo intervalo.
                            </Text>
                        </View>

                        <View style={styles.legendItem}>
                            <View style={[styles.bullet, { backgroundColor: '#D4A373' }]} />
                            <Text style={styles.legendText}>
                                <Text style={styles.legendBold}>f_r % (Frequência Relativa):</Text> Proporção percentual de cada intervalo em relação ao tamanho total do dataset, calculada rigidamente com precisão de 4 casas decimais.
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

export default TabelaDistribuicaoScreen; ''