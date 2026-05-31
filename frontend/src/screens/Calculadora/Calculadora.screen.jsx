import React, { useState, useEffect } from 'react';
import { Text, View, ScrollView, TouchableOpacity, Switch, ActivityIndicator, Modal, Alert } from 'react-native';
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useDatasetController } from '../../hooks/useDatasetController.js';
import styles from './Calculadora.styles.js';

const AMOSTRA_SWITCH_KEY = '@epdata:is_amostra';

const CalculadoraScreen = ({ navigation }) => {
  const [isAmostra, setIsAmostra] = useState(false);
  const [activeCategory, setActiveCategory] = useState(null);
  const [showNoDatasetModal, setShowNoDatasetModal] = useState(false);

  const { datasetAtivo, handleExecutarCalculos, resultadosCalculados, loading } = useDatasetController();

  const linhasAtuais = datasetAtivo?.linhas || 0;
  const tamanhoAmostraCalculado = Math.round(linhasAtuais * 0.25);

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

  const handleToggleAmostra = async (value) => {
    setIsAmostra(value);
    try {
      await AsyncStorage.setItem(AMOSTRA_SWITCH_KEY, JSON.stringify(value));
    } catch (error) {
      console.log(error);
    }
  };

  // Verifica se tem dataset antes de qualquer ação
  const checkDatasetOrAlert = (callback) => {
    if (!datasetAtivo) {
      setShowNoDatasetModal(true);
      return;
    }
    callback();
  };

  const handleCalcular = (strategyType) => {
    if (!datasetAtivo) {
      setShowNoDatasetModal(true);
      return;
    }
    handleExecutarCalculos(strategyType, () => {
      const rotaDestino = isAmostra ? 'ResultadoAmostral' : 'ResultadoPopulacional';
      navigation.navigate(rotaDestino, { strategyType, isAmostra });
    }, isAmostra);
  };

  // FIX #1: ClasseAmplitude agora calcula antes de navegar se necessário
  const handleClasseAmplitude = () => {
    if (!datasetAtivo) {
      setShowNoDatasetModal(true);
      return;
    }
    // Se não há resultados, executa cálculo NAO_AGRUPADOS primeiro para popular os dados
    if (!resultadosCalculados) {
      handleExecutarCalculos('NAO_AGRUPADOS', () => {
        navigation.navigate('ClasseAmplitude');
      }, false);
    } else {
      navigation.navigate('ClasseAmplitude');
    }
  };

  const renderSubMenuCalculos = (categoria) => (
    <View style={{ marginTop: 8, paddingLeft: 12, borderLeftWidth: 2, borderLeftColor: '#D4A373' }}>
      <TouchableOpacity
        style={[styles.buttonOption, { paddingVertical: 14, marginBottom: 8 }]}
        onPress={() => handleCalcular(categoria)}
        disabled={loading || !datasetAtivo}
      >
        <Text style={styles.buttonText}>
          {loading
            ? "Processando..."
            : isAmostra
              ? "1. Dados Amostrais"
              : "1. Dados Populacionais"}
        </Text>
        {loading
          ? <ActivityIndicator size="small" color="#D4A373" />
          : <Feather name={isAmostra ? "pie-chart" : "users"} size={16} color="#D4A373" />}
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* FIX #11: Removido ícones de lupa e perfil do header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.navigate('MainApp', { screen: 'HomeTab' })}>
          <Feather name="arrow-left" size={24} color="#4A9F43" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Estatística Descritiva</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

        {/* FIX #6: Card branco sem dataset, verde com dataset */}
        <View style={[
          styles.activeDatasetCard,
          !datasetAtivo && { backgroundColor: '#ffffff', borderColor: '#cccccc' }
        ]}>
          {datasetAtivo ? (
            <>
              <Text style={styles.datasetLabel}>Dataset ativo</Text>
              <Text style={styles.datasetName}>{datasetAtivo.nome}</Text>
              <Text style={styles.datasetMeta}>{`${datasetAtivo.linhas} elementos encontrados`}</Text>
            </>
          ) : (
            <>
              <Text style={[styles.datasetLabel, { color: '#999999' }]}>Nenhum dataset carregado</Text>
              <Text style={[styles.datasetName, { color: '#cccccc' }]}>—</Text>
              <Text style={[styles.datasetMeta, { color: '#cccccc' }]}>Importe ou insira dados na Home</Text>
            </>
          )}
        </View>

        <View style={styles.rowToggle}>
          <Text style={styles.toggleText}>Deseja retirar amostra?</Text>
          <Switch
            trackColor={{ false: '#dcdcdc', true: '#A8DADC' }}
            thumbColor={isAmostra ? '#4A9F43' : '#f4f3f4'}
            onValueChange={handleToggleAmostra}
            value={isAmostra}
            disabled={loading}
          />
        </View>

        {isAmostra && (
          <View style={{ marginBottom: 16, padding: 12, backgroundColor: '#FAF7F0', borderRadius: 8, borderWidth: 1, borderColor: '#E8C581' }}>
            <Text style={{ fontFamily: 'Poppins-Bold', fontSize: 12, color: '#A06A28', marginBottom: 4 }}>
              Amostragem Aleatória Simples:
            </Text>
            <Text style={{ fontFamily: 'Poppins-Regular', fontSize: 11, color: '#555555', lineHeight: 16 }}>
              Todos os elementos da população têm exatamente a mesma chance de serem escolhidos.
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

          {/* FIX #1: ClasseAmplitude agora carrega dados automaticamente */}
          <TouchableOpacity
            style={[styles.buttonOption, { borderColor: '#4A9F43', backgroundColor: '#F4FAF3', marginBottom: 16 }]}
            onPress={handleClasseAmplitude}
            disabled={loading}
          >
            <Text style={[styles.buttonText, { fontFamily: 'Poppins-Bold', color: '#1B4332' }]}>
              Classe e Amplitude (Sturges)
            </Text>
            {loading ? <ActivityIndicator size="small" color="#4A9F43" /> : <Feather name="layers" size={18} color="#4A9F43" />}
          </TouchableOpacity>

          {/* FIX #8: Botão principal não fica amarelo, apenas o submenu fica destacado */}
          <TouchableOpacity
            style={[styles.buttonOption]}
            onPress={() => {
              if (!datasetAtivo) { setShowNoDatasetModal(true); return; }
              setActiveCategory(activeCategory === 'NAO_AGRUPADOS' ? null : 'NAO_AGRUPADOS');
            }}
            disabled={loading}
          >
            <Text style={styles.buttonText}>Dados Não Agrupados</Text>
            <Feather
              name={activeCategory === 'NAO_AGRUPADOS' ? "chevron-up" : "chevron-down"}
              size={20}
              color="#D4A373"
            />
          </TouchableOpacity>

          {activeCategory === 'NAO_AGRUPADOS' && (
            <View style={{ marginTop: 8, paddingLeft: 12, borderLeftWidth: 2, borderLeftColor: '#D4A373', backgroundColor: '#FDFCF0', borderRadius: 8, marginBottom: 8 }}>
              {renderSubMenuCalculos('NAO_AGRUPADOS')}
            </View>
          )}

          <TouchableOpacity
            style={[styles.buttonOption]}
            onPress={() => {
              if (!datasetAtivo) { setShowNoDatasetModal(true); return; }
              setActiveCategory(activeCategory === 'AGRUPADOS' ? null : 'AGRUPADOS');
            }}
            disabled={loading}
          >
            <Text style={styles.buttonText}>Dados Agrupados</Text>
            <Feather
              name={activeCategory === 'AGRUPADOS' ? "chevron-up" : "chevron-down"}
              size={20}
              color="#D4A373"
            />
          </TouchableOpacity>

          {activeCategory === 'AGRUPADOS' && (
            <View style={{ marginTop: 8, paddingLeft: 12, borderLeftWidth: 2, borderLeftColor: '#D4A373', backgroundColor: '#FDFCF0', borderRadius: 8, marginBottom: 8 }}>
              {renderSubMenuCalculos('AGRUPADOS')}
            </View>
          )}
        </View>

        {/* FIX #2: Tabelas só disponíveis após cálculos */}
        <View style={styles.sectionContainer}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Tabelas</Text>
            <View style={styles.sectionLine} />
          </View>
          <TouchableOpacity
            style={[styles.buttonOptionGreen, (!resultadosCalculados) && { opacity: 0.4 }]}
            onPress={() => {
              if (!datasetAtivo) { setShowNoDatasetModal(true); return; }
              if (!resultadosCalculados) {
                Alert.alert("Cálculo necessário", "Execute um cálculo (Dados Agrupados ou Não Agrupados) antes de visualizar as tabelas.");
                return;
              }
              navigation.navigate('TabelaDistribuicao');
            }}
          >
            <Text style={styles.buttonText}>Tabela de distribuição de dados</Text>
            <Feather name="grid" size={16} color="#76B672" />
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.buttonOptionGreen, (!resultadosCalculados) && { opacity: 0.4 }]}
            onPress={() => {
              if (!datasetAtivo) { setShowNoDatasetModal(true); return; }
              if (!resultadosCalculados) {
                Alert.alert("Cálculo necessário", "Execute um cálculo (Dados Agrupados ou Não Agrupados) antes de visualizar as tabelas.");
                return;
              }
              navigation.navigate('TabelaDispersao');
            }}
          >
            <Text style={styles.buttonText}>Tabela de Dispersão e Variabilidade</Text>
            <Feather name="bar-chart-2" size={16} color="#76B672" />
          </TouchableOpacity>
        </View>

        <View style={styles.sectionContainer}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Gráficos</Text>
            <View style={styles.sectionLine} />
          </View>
          <TouchableOpacity
            style={[styles.buttonOptionBlue, (!resultadosCalculados) && { opacity: 0.4 }]}
            onPress={() => {
              if (!datasetAtivo) { setShowNoDatasetModal(true); return; }
              if (!resultadosCalculados) {
                Alert.alert("Cálculo necessário", "Execute um cálculo antes de visualizar os gráficos.");
                return;
              }
              navigation.navigate('GraficoHistograma');
            }}
          >
            <Text style={styles.buttonText}>Histograma e Ogiva</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.buttonOptionBlue, (!resultadosCalculados) && { opacity: 0.4 }]}
            onPress={() => {
              if (!datasetAtivo) { setShowNoDatasetModal(true); return; }
              if (!resultadosCalculados) {
                Alert.alert("Cálculo necessário", "Execute um cálculo antes de visualizar o diagrama.");
                return;
              }
              navigation.navigate('RamosEFolhas');
            }}
          >
            <Text style={styles.buttonText}>Diagrama de Ramos e Folhas</Text>
          </TouchableOpacity>
        </View>

      </ScrollView>

      {/* FIX #4: Modal quando não há dataset */}
      <Modal
        visible={showNoDatasetModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowNoDatasetModal(false)}
      >
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'center', alignItems: 'center', padding: 24 }}>
          <View style={{ backgroundColor: '#ffffff', borderRadius: 20, padding: 28, width: '100%', alignItems: 'center' }}>
            <MaterialCommunityIcons name="database-off-outline" size={48} color="#D4A373" />
            <Text style={{ fontFamily: 'Poppins-Bold', fontSize: 17, color: '#333333', marginTop: 16, marginBottom: 8, textAlign: 'center' }}>
              Nenhum dataset ativo
            </Text>
            <Text style={{ fontFamily: 'Poppins-Regular', fontSize: 13, color: '#666666', textAlign: 'center', lineHeight: 20, marginBottom: 24 }}>
              Para usar a calculadora, é necessário primeiro adicionar um dataset. Acesse a Home e importe um arquivo CSV/XLSX ou adicione dados manualmente.
            </Text>
            <TouchableOpacity
              style={{ backgroundColor: '#4A9F43', borderRadius: 12, paddingHorizontal: 32, paddingVertical: 14, width: '100%', alignItems: 'center' }}
              onPress={() => {
                setShowNoDatasetModal(false);
                navigation.navigate('MainApp', { screen: 'HomeTab' });
              }}
            >
              <Text style={{ fontFamily: 'Poppins-Bold', color: '#ffffff', fontSize: 14 }}>Ir para a Home</Text>
            </TouchableOpacity>
            <TouchableOpacity style={{ marginTop: 12, padding: 8 }} onPress={() => setShowNoDatasetModal(false)}>
              <Text style={{ fontFamily: 'Poppins-Regular', fontSize: 13, color: '#999999' }}>Fechar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
};

export default CalculadoraScreen;
