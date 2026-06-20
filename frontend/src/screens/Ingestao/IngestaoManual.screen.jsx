import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, Alert,
  ScrollView, KeyboardAvoidingView, Platform, ActivityIndicator
} from 'react-native';
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import { useDatasetController } from '../../hooks/useDatasetController.js';
import styles from './IngestaoManual.styles.js';
import { parseManualInputToNumbers } from '../../utils/dataset.formatter.js';

const LIMITE_TAMANHO_MB = 50;

const IngestaoManualScreen = ({ navigation }) => {
  const [dataText, setDataText] = useState('');
  const [datasetName, setDatasetName] = useState('');
  const { datasetAtivo, loading, handleIngestaoManual, handleRemoverDataset } = useDatasetController();

  // Dataset manual próprio desta tela já salvo
  const isManualDataset = datasetAtivo?.sourceType === 'MANUAL';

  // Existe arquivo CSV/XLSX ativo — bloqueia esta tela
  const hasArquivoAtivo =
    datasetAtivo?.sourceType === 'CSV' || datasetAtivo?.sourceType === 'XLSX';

  const calculateTextSizeMB = (text) => {
    const bytes = encodeURIComponent(text).replace(/%[0-9A-F]{2}/g, '').length;
    return bytes / (1024 * 1024);
  };

  const handleSaveData = () => {
    if (isManualDataset) {
      Alert.alert('Dataset já ativo', 'Remova o dataset atual antes de criar outro.');
      return;
    }

    const currentSizeMB = calculateTextSizeMB(dataText);
    if (currentSizeMB > LIMITE_TAMANHO_MB) {
      Alert.alert('Limite Excedido', `O volume ultrapassa o limite atual de ${LIMITE_TAMANHO_MB} MB.`);
      return;
    }

    const finalName = datasetName.trim() || `Manual_${new Date().toLocaleDateString('pt-BR').replace(/\//g, '-')}`;

    try {
      const parsedValues = parseManualInputToNumbers(dataText);
      handleIngestaoManual(finalName, parsedValues, () => {
        setDataText('');
        setDatasetName('');
        Alert.alert('Sucesso', `Dataset "${finalName}" registrado e ativo no sistema!\n\nToque no card verde para visualizar ou editar os dados.`);
      });
    } catch (error) {
      Alert.alert('Erro de Formatação', error.message);
    }
  };

  const handleDeleteDataset = () => {
    Alert.alert(
      'Excluir Dataset',
      'Tem certeza que deseja remover este dataset?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: async () => {
            await handleRemoverDataset(datasetAtivo.id);
            setDataText('');
            setDatasetName('');
          }
        }
      ]
    );
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.navigate('MainApp', { screen: 'HomeTab' })}
        >
          <Feather name="arrow-left" size={24} color="#4A9F43" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Inserção Manual</Text>
        <View style={{ width: 40 }} />
      </View>

      {/* FIX: nestedScrollEnabled permite que o scroll do TextInput funcione dentro do ScrollView no Android */}
      <ScrollView 
        contentContainerStyle={styles.scrollContent} 
        showsVerticalScrollIndicator={false}
        nestedScrollEnabled={true} 
      >

        {/* Aviso quando há arquivo CSV/XLSX ativo */}
        {hasArquivoAtivo && (
          <View style={{
            backgroundColor: '#FFF8E1',
            borderRadius: 14,
            padding: 16,
            borderWidth: 1,
            borderColor: '#FFD54F',
            marginBottom: 20,
          }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 6 }}>
              <Feather name="lock" size={16} color="#F57F17" />
              <Text style={{ fontFamily: 'Poppins-Bold', fontSize: 13, color: '#F57F17', marginLeft: 8 }}>
                Inserção Manual Bloqueada
              </Text>
            </View>
            <Text style={{ fontFamily: 'Poppins-Regular', fontSize: 12, color: '#555', lineHeight: 18 }}>
              Existe um arquivo <Text style={{ fontFamily: 'Poppins-Bold' }}>{datasetAtivo.nome}</Text> ativo via importação. Remova-o na tela de Importar Dataset para liberar a inserção manual.
            </Text>
          </View>
        )}

        {/* Campo de nome — Sempre visível, fica cinza/bloqueado se houver dataset */}
        <View style={{ marginBottom: 16 }}>
          <Text style={[styles.inputLabel, { marginBottom: 6 }]}>Nome do dataset (opcional):</Text>
          <TextInput
            style={[
              styles.textArea, 
              { height: 48, paddingVertical: 12 },
              (isManualDataset || hasArquivoAtivo) && styles.textAreaDisabled // Aplica o fundo cinza
            ]}
            placeholder={
              (isManualDataset || hasArquivoAtivo) 
                ? 'Ação Bloqueada.'
                : 'Ex: Notas da Turma A...'
            }
            placeholderTextColor="#999999"
            value={datasetName}
            onChangeText={setDatasetName}
            editable={!isManualDataset && !hasArquivoAtivo && !loading}
            returnKeyType="next"
          />
        </View>

        {/* Área de texto com os valores */}
        <View style={styles.inputContainer}>
          <Text style={styles.inputLabel}>
            {hasArquivoAtivo
              ? 'Bloqueado: Um arquivo CSV/XLSX já está ativo como fonte.'
              : isManualDataset
              ? 'Bloqueado: Um dataset manual já foi salvo e está ativo.'
              : 'Digite seus números separados por ESPAÇO, VÍRGULA ou ENTER. Use PONTO para decimais (Ex: 12.5):'}
          </Text>
          <TextInput
            style={[
              styles.textArea,
              (isManualDataset || hasArquivoAtivo) && styles.textAreaDisabled
            ]}
            multiline
            numberOfLines={10}
            showsVerticalScrollIndicator={true} // FIX: Exibe a barra de rolagem visualmente
            scrollEnabled={true} // FIX: Força a habilidade de rolar no componente
            placeholder={
              hasArquivoAtivo
                ? 'Ação Bloqueada.'
                : isManualDataset
                ? 'Remova o dataset ativo abaixo para liberar nova inserção.'
                : 'Ex: 12  15.4  18.2  9  24.7\n20, 31.5, 42'
            }
            placeholderTextColor="#999999"
            value={dataText}
            onChangeText={setDataText}
            editable={!isManualDataset && !hasArquivoAtivo && !loading}
            textAlignVertical="top"
            keyboardType={Platform.OS === 'ios' ? 'numbers-and-punctuation' : 'default'}
          />
        </View>

        {/* Estado: nenhum dataset ativo — mostra botão salvar */}
        {!isManualDataset && (
          <TouchableOpacity
            style={[styles.buttonSalvar, hasArquivoAtivo && { backgroundColor: '#cccccc' }]}
            onPress={handleSaveData}
            activeOpacity={0.8}
            disabled={hasArquivoAtivo || loading}
          >
            <Text style={styles.buttonTextLight}>
              {loading
                ? 'Sincronizando...'
                : hasArquivoAtivo
                  ? 'Bloqueado por arquivo importado'
                  : 'Salvar e Ativar Dataset'}
            </Text>
            {loading
              ? <ActivityIndicator size="small" color="#ffffff" />
              : <Feather name={hasArquivoAtivo ? 'lock' : 'check-circle'} size={18} color="#ffffff" />}
          </TouchableOpacity>
        )}

        {/* Estado: dataset manual ativo — mostra card + botão remover na parte inferior */}
        {isManualDataset && (
          <>
            <TouchableOpacity
              style={[styles.activeDatasetCard, { flexDirection: 'column', alignItems: 'flex-start' }]}
              activeOpacity={0.8}
              onPress={() => navigation.navigate('DatasetDetails', { datasetId: datasetAtivo.id })}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center', width: '100%', marginBottom: 6 }}>
                <MaterialCommunityIcons
                  name="database-edit"
                  size={28}
                  color="#1B4332"
                  style={{ marginRight: 12 }}
                />
                <View style={{ flex: 1 }}>
                  <Text style={styles.datasetLabel}>Dataset ativo</Text>
                  <Text style={styles.datasetName} numberOfLines={1}>{datasetAtivo.nome}</Text>
                  <Text style={styles.datasetMeta}>{datasetAtivo.linhas} elementos</Text>
                </View>
                <Feather name="chevron-right" size={22} color="#4A9F43" />
              </View>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Feather name="eye" size={12} color="#40916C" style={{ marginRight: 4 }} />
                <Text style={{ fontFamily: 'Poppins-Regular', fontSize: 11, color: '#40916C' }}>
                  Toque para visualizar, editar ou exportar
                </Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.buttonSalvar, { backgroundColor: '#8B0000', marginTop: 12 }]}
              onPress={handleDeleteDataset}
              disabled={loading}
            >
              <Text style={styles.buttonTextLight}>Remover Dataset</Text>
              <Feather name="trash-2" size={18} color="#ffffff" />
            </TouchableOpacity>
          </>
        )}

      </ScrollView>
    </KeyboardAvoidingView>
  );
};

export default IngestaoManualScreen;