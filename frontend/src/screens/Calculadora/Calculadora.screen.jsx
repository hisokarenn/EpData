import React, { useState, useEffect } from 'react';
import { Text, View, ScrollView, TouchableOpacity, Switch } from 'react-native';
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import styles from './Calculadora.styles.js';

const AMOSTRA_SWITCH_KEY = '@epdata:is_amostra';

const CalculadoraScreen = ({ navigation }) => {
  const [isAmostra, setIsAmostra] = useState(false);
  const [activeCategory, setActiveCategory] = useState(null);

  // Mantido o dataset ativo exatamente como no seu design
  const datasetAtivo = {
    nome: 'exemplo_dataset.csv',
    linhas: 1888,
    colunas: 9
  };

  // Cálculo automático dos 25% para a amostra
  const tamanhoAmostraCalculado = Math.round(datasetAtivo.linhas * 0.25);

  // Carrega as configurações de cálculo salvas ao abrir a tela
  useEffect(() => {
    loadCalculoPreferences();
  }, []);

  const loadCalculoPreferences = async () => {
    try {
      const savedIsAmostra = await AsyncStorage.getItem(AMOSTRA_SWITCH_KEY);

      if (savedIsAmostra !== null) {
        setIsAmostra(JSON.parse(savedIsAmostra));
      }
    } catch (error) {
      console.log("Erro ao carregar preferências de cálculo:", error);
    }
  };

  // Funções para salvar as alterações em tempo real
  const handleToggleAmostra = async (value) => {
    setIsAmostra(value);
    try {
      await AsyncStorage.setItem(AMOSTRA_SWITCH_KEY, JSON.stringify(value));
    } catch (error) {
      console.log(error);
    }
  };

  const handleCalcular = (tipoCalculo, categoria) => {
    // Se for populacional, abre a tela populacional. Se for amostral, abre a amostral.
    const rotaDestino = tipoCalculo === 'POPULACIONAL' ? 'ResultadoPopulacional' : 'ResultadoAmostral';
    
    navigation.navigate(rotaDestino, { 
      strategyType: categoria, // 'NAO_AGRUPADOS' ou 'AGRUPADOS'
      isAmostra
    });
  };

  // LÓGICA CORRIGIDA: Exibe apenas a opção correspondente ao estado do switch
  const renderSubMenuCalculos = (categoria) => (
    <View style={{ marginTop: 8, paddingLeft: 12, borderLeftWidth: 2, borderLeftColor: '#D4A373' }}>
      {!isAmostra ? (
        <TouchableOpacity 
          style={[styles.buttonOption, { paddingVertical: 14, marginBottom: 8 }]} 
          onPress={() => handleCalcular('POPULACIONAL', categoria)}
        >
          <Text style={styles.buttonText}>1. Dados Populacionais</Text>
          <Feather name="users" size={16} color="#D4A373" />
        </TouchableOpacity>
      ) : (
        <TouchableOpacity 
          style={[styles.buttonOption, { paddingVertical: 14, marginBottom: 8 }]} 
          onPress={() => handleCalcular('AMOSTRAL', categoria)}
        >
          <Text style={styles.buttonText}>1. Dados Amostrais</Text>
          <Feather name="pie-chart" size={16} color="#D4A373" />
        </TouchableOpacity>
      )}
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.navigate('MainApp', { screen: 'HomeTab' })}>
          <Feather name="arrow-left" size={24} color="#4A9F43" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Estatística Descritiva</Text>
        <View style={styles.headerIcons}>
          <TouchableOpacity style={styles.iconButton}><Feather name="search" size={22} color="#555555" /></TouchableOpacity>
          <TouchableOpacity style={styles.iconButton}><Feather name="user" size={24} color="#4A9F43" /></TouchableOpacity>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        {/* Mantido o seu Card Original do Dataset Ativo */}
        <View style={styles.activeDatasetCard}>
          <Text style={styles.datasetLabel}>Dataset ativo</Text>
          <Text style={styles.datasetName}>{datasetAtivo.nome}</Text>
          <Text style={styles.datasetMeta}>{datasetAtivo.linhas} lines • {datasetAtivo.colunas} colunas</Text>
        </View>

        {/* Mantido o seu Card Original do Switch */}
        <View style={styles.rowToggle}>
          <Text style={styles.toggleText}>Deseja retirar amostra?</Text>
          <Switch
            trackColor={{ false: '#dcdcdc', true: '#A8DADC' }}
            thumbColor={isAmostra ? '#4A9F43' : '#f4f3f4'}
            onValueChange={handleToggleAmostra}
            value={isAmostra}
          />
        </View>

        {/* LÓGICA CORRIGIDA: Caixa de explicação no lugar do TextInput apenas quando ativo */}
        {isAmostra && (
          <View style={{ marginBottom: 16, padding: 12, backgroundColor: '#FAF7F0', borderRadius: 8, borderWidth: 1, borderColor: '#E8C581' }}>
            <Text style={{ fontFamily: 'Poppins-Bold', fontSize: 12, color: '#A06A28', marginBottom: 4 }}>
              Amostragem Aleatória Simples:
            </Text>
            <Text style={{ fontFamily: 'Poppins-Regular', fontSize: 11, color: '#555555', lineHeight: 16 }}>
              Todos os elementos da população têm exatamente a mesma chance de serem escolhidos. É ideal para bases de dados homogêneas.
            </Text>
            <Text style={{ fontFamily: 'Poppins-SemiBold', fontSize: 11, color: '#1B4332', marginTop: 6 }}>
              Coleta ativa: Calculando sobre uma amostra de {tamanhoAmostraCalculado} elementos (25% do total).
            </Text>
          </View>
        )}

        <View style={styles.sectionContainer}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Cálculos</Text>
            <View style={styles.sectionLine} />
          </View>

          {/* Classe e Amplitude Mantida! */}
          <TouchableOpacity 
            style={[styles.buttonOption, { borderColor: '#4A9F43', backgroundColor: '#F4FAF3', marginBottom: 16 }]} 
            onPress={() => navigation.navigate('ClasseAmplitude')}
          >
            <Text style={[styles.buttonText, { fontFamily: 'Poppins-Bold', color: '#1B4332' }]}>
              Classe e Amplitude (Sturges)
            </Text>
            <Feather name="layers" size={18} color="#4A9F43" />
          </TouchableOpacity>

          {/* Menus Sanfonados Mantidos (A lógica agora está no renderSubMenuCalculos) */}
          <TouchableOpacity 
            style={[
              styles.buttonOption, 
              activeCategory === 'NAO_AGRUPADOS' && { backgroundColor: '#FDFCF0', borderColor: '#4A9F43' }
            ]} 
            onPress={() => setActiveCategory(activeCategory === 'NAO_AGRUPADOS' ? null : 'NAO_AGRUPADOS')}
          >
            <Text style={[styles.buttonText, activeCategory === 'NAO_AGRUPADOS' && { color: '#1B4332' }]}>
              Dados Não Agrupados
            </Text>
            <Feather 
              name={activeCategory === 'NAO_AGRUPADOS' ? "chevron-up" : "chevron-down"} 
              size={20} 
              color="#D4A373" 
            />
          </TouchableOpacity>
          
          {activeCategory === 'NAO_AGRUPADOS' && renderSubMenuCalculos('NAO_AGRUPADOS')}

          <TouchableOpacity 
            style={[
              styles.buttonOption,
              activeCategory === 'AGRUPADOS' && { backgroundColor: '#FDFCF0', borderColor: '#4A9F43' }
            ]} 
            onPress={() => setActiveCategory(activeCategory === 'AGRUPADOS' ? null : 'AGRUPADOS')}
          >
            <Text style={[styles.buttonText, activeCategory === 'AGRUPADOS' && { color: '#1B4332' }]}>
              Dados Agrupados
            </Text>
            <Feather 
              name={activeCategory === 'AGRUPADOS' ? "chevron-up" : "chevron-down"} 
              size={20} 
              color="#D4A373" 
            />
          </TouchableOpacity>

          {activeCategory === 'AGRUPADOS' && renderSubMenuCalculos('AGRUPADOS')}
        </View>

        {/* Tabelas (Mantidas Iguais) */}
        <View style={styles.sectionContainer}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Tabelas</Text>
            <View style={styles.sectionLine} />
          </View>
          <TouchableOpacity style={styles.buttonOptionGreen} onPress={() => navigation.navigate('TabelaDistribuicao')}>
            <Text style={styles.buttonText}>Tabela de distribuição de dados</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.buttonOptionGreen} onPress={() => navigation.navigate('TabelaDispersao')}>
            <Text style={styles.buttonText}>Tabela de Dispersão e Variabilidade</Text>
          </TouchableOpacity>
        </View>

        {/* Gráficos (Mantidos Iguais) */}
        <View style={styles.sectionContainer}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Gráficos</Text>
            <View style={styles.sectionLine} />
          </View>
          <TouchableOpacity style={styles.buttonOptionBlue} onPress={() => navigation.navigate('GraficoHistograma')}>
            <Text style={styles.buttonText}>Histograma e Ogiva</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.buttonOptionBlue} onPress={() => navigation.navigate('RamosEFolhas')}>
            <Text style={styles.buttonText}>Diagrama de Ramos e folhas</Text>
          </TouchableOpacity>
        </View>

      </ScrollView>
    </View>
  );
};

export default CalculadoraScreen;