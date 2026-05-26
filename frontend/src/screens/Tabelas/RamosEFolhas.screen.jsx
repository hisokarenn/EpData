import React from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { Feather } from '@expo/vector-icons';
import styles from './RamosEFolhas.styles.js';

const RamosEFolhasScreen = ({ navigation }) => {
  // DADOS MOCKADOS (Enfeite): Alinhado exatamente com o retorno estruturado 
  // da propriedade 'diagramaRamosFolhas' do seu arquivo nao-agrupados.strategy.js
  const diagramaMock = [
    { ramo: 2, folhas: [6, 7, 7, 8, 9] },
    { ramo: 3, folhas: [1, 2, 4, 4, 5, 6, 8, 8, 9] },
    { ramo: 4, folhas: [0, 1, 1, 3, 4, 5, 5, 7, 8, 9, 9] },
    { ramo: 5, folhas: [2, 3, 3, 5, 6, 6, 7, 8] },
    { ramo: 6, folhas: [1, 1, 4, 5, 7] },
    { ramo: 7, folhas: [0, 3, 6] },
  ];

  return (
    <View style={styles.container}>
      {/* Header Padronizado EpData */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Feather name="arrow-left" size={24} color="#4A9F43" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Ramos e Folhas</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        {/* Bloco Central: O Diagrama Estruturado */}
        <View style={styles.sectionContainer}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Exploração Bidimensional do Dataset</Text>
            <View style={styles.sectionLine} />
          </View>

          <View style={styles.diagramWrapper}>
            {/* Cabeçalho Indicativo Interno */}
            <View style={styles.diagramHeader}>
              <Text style={styles.ramoHeaderLabel}>Ramo</Text>
              <Text style={styles.folhaHeaderLabel}>Folhas</Text>
            </View>

            {/* Linhas do Diagrama mapeadas dinamicamente */}
            {diagramaMock.map((item, index) => (
              <View key={index} style={styles.diagramRow}>
                {/* Lado Esquerdo: O Ramo */}
                <View style={styles.ramoContainer}>
                  <Text style={styles.ramoValue}>{item.ramo}</Text>
                </View>

                {/* Divisor Estatístico Vertical Tradicional */}
                <View style={styles.verticalDivider} />

                {/* Lado Direito: As Folhas Espaçadas */}
                <View style={styles.folhasContainer}>
                  <Text style={styles.folhasValue}>
                    {item.folhas.join('   ')}
                  </Text>
                </View>
              </View>
            ))}
          </View>
        </View>

        {/* Bloco Inferior: Legenda e Interpretação Rápida */}
        <View style={styles.sectionContainer}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Entendimento do Modelo</Text>
            <View style={styles.sectionLine} />
          </View>

          <View style={styles.explanationBox}>
            <Text style={styles.explTitle}>Como ler este diagrama?</Text>
            <Text style={styles.explText}>
              O <Text style={styles.bold}>Ramo</Text> representa a parte inteira ou o dígito principal (ex: dezenas), enquanto as <Text style={styles.bold}>Folhas</Text> listam em ordem crescente os dígitos secundários (ex: unidades) de cada ocorrência do conjunto.
            </Text>
            <View style={styles.exampleCard}>
              <Feather name="eye" size={14} color="#A06A28" style={{ marginRight: 6, marginTop: 2 }} />
              <Text style={styles.exampleText}>
                <Text style={{ fontFamily: 'Poppins-Bold' }}>Exemplo:</Text> O ramo <Text style={styles.bold}>2</Text> com as folhas <Text style={styles.bold}>6   7</Text> indica a presença dos valores brutos <Text style={styles.bold}>26</Text> e <Text style={styles.bold}>27</Text> no banco de dados.
              </Text>
            </View>
          </View>
        </View>

        {/* Informação de Estado Local */}
        <View style={styles.infoFooter}>
          <Feather name="shield" size={12} color="#40916C" />
          <Text style={styles.infoFooterText}>
            Dados ordenados e validados pelo módulo NaoAgrupadosStrategy.
          </Text>
        </View>

      </ScrollView>
    </View>
  );
};

export default RamosEFolhasScreen;