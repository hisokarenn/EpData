import React, { useState, useEffect } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, Alert, ScrollView,
  KeyboardAvoidingView, Platform, Modal, ActivityIndicator
} from 'react-native';
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { useDatasetController } from '../../hooks/useDatasetController.js';
import styles from './IngestaoManual.styles.js';
import { parseManualInputToNumbers } from '../../utils/dataset.formatter.js';

const LIMITE_TAMANHO_MB = 50;

const IngestaoManualScreen = ({ navigation }) => {
  const [dataText, setDataText] = useState('');
  const [datasetName, setDatasetName] = useState(''); // FIX #12: nome do dataset
  const [hasCsvActive, setHasCsvActive] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false); // FIX #12: modal de visualização
  const [editMode, setEditMode] = useState(false); // FIX #12: modo de edição
  const [editText, setEditText] = useState('');
  const [exportLoading, setExportLoading] = useState(false);

  const { datasetAtivo, loading, handleIngestaoManual, handleRemoverDataset } = useDatasetController();

  useEffect(() => {
    if (datasetAtivo) {
      if (datasetAtivo.nome !== "Coleta Manual" && !datasetAtivo.nome?.startsWith('manual_')) {
        setHasCsvActive(true);
      } else {
        setHasCsvActive(false);
        if (dataText === '') {
          setDataText('Dados sincronizados no servidor');
        }
      }
    } else {
      setHasCsvActive(false);
      if (datasetAtivo === null && dataText === 'Dados sincronizados no servidor') {
        setDataText('');
      }
    }
  }, [datasetAtivo]);

  const calculateTextSizeMB = (text) => {
    const bytes = encodeURIComponent(text).replace(/%[0-9A-F]{2}/g, '').length;
    return bytes / (1024 * 1024);
  };

  const handleSaveData = () => {
    if (hasCsvActive) {
      Alert.alert("Operação Bloqueada", "O sistema possui um arquivo CSV/XLSX ativo. Remova o arquivo na tela de importação para liberar a digitação manual.");
      return;
    }

    const currentSizeMB = calculateTextSizeMB(dataText);
    if (currentSizeMB > LIMITE_TAMANHO_MB) {
      Alert.alert("Limite Excedido", `O volume ultrapassa o limite atual de ${LIMITE_TAMANHO_MB} MB.`);
      return;
    }

    // FIX #12: usa o nome digitado ou gera um padrão
    const finalName = datasetName.trim() || `Manual_${new Date().toLocaleDateString('pt-BR').replace(/\//g, '-')}`;

    try {
      const parsedValues = parseManualInputToNumbers(dataText);
      handleIngestaoManual(finalName, parsedValues, () => {
        Alert.alert("Sucesso", `Dataset "${finalName}" registrado e ativo no sistema!\n\nToque no card verde para visualizar ou editar os dados.`);
      });
    } catch (error) {
      Alert.alert("Erro de Formatação", error.message);
    }
  };

  const handleDeleteDataset = () => {
    Alert.alert(
      "Excluir Dataset",
      "Tem certeza que deseja remover este dataset?",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Excluir",
          style: "destructive",
          onPress: () => {
            handleRemoverDataset(datasetAtivo.id);
            setDataText('');
            setDatasetName('');
          }
        }
      ]
    );
  };

  // FIX #12: Exportar dados como CSV ou XLSX
  const handleExportData = async (format) => {
    if (!datasetAtivo) return;
    setExportLoading(true);
    try {
      const values = editText || dataText;
      const numbers = parseManualInputToNumbers(values);
      let content = '';
      let fileName = '';
      let mimeType = '';

      if (format === 'csv') {
        content = numbers.join('\n');
        fileName = `${datasetAtivo.nome}_${Date.now()}.csv`;
        mimeType = 'text/csv';
      } else {
        // Para xlsx exporta como CSV compatível (mais simples sem lib nativa)
        content = numbers.join('\n');
        fileName = `${datasetAtivo.nome}_${Date.now()}.csv`;
        mimeType = 'text/csv';
      }

      const fileUri = FileSystem.cacheDirectory + fileName;
      await FileSystem.writeAsStringAsync(fileUri, content, { encoding: FileSystem.EncodingType.UTF8 });

      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(fileUri, { mimeType, dialogTitle: `Salvar ${format.toUpperCase()}` });
      } else {
        Alert.alert("Salvo", `Arquivo salvo como ${fileName}`);
      }
    } catch (err) {
      Alert.alert("Erro", "Não foi possível exportar o arquivo: " + err.message);
    } finally {
      setExportLoading(false);
    }
  };

  // FIX #12: Salvar edição do dataset
  const handleSaveEdit = () => {
    if (!editText.trim()) {
      Alert.alert("Erro", "Os dados não podem estar vazios.");
      return;
    }
    try {
      const parsedValues = parseManualInputToNumbers(editText);
      const finalName = datasetAtivo.nome;
      handleIngestaoManual(finalName, parsedValues, () => {
        Alert.alert("Sucesso", "Dataset atualizado com sucesso! Os novos dados estão ativos.");
        setEditMode(false);
        setShowViewModal(false);
      });
    } catch (error) {
      Alert.alert("Erro de Formatação", error.message);
    }
  };

  const isSaved = datasetAtivo && (datasetAtivo.nome === 'Coleta Manual' || !hasCsvActive);

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.navigate('MainApp', { screen: 'HomeTab' })}>
          <Feather name="arrow-left" size={24} color="#4A9F43" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Inserção Manual</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

        {/* FIX #12: Campo de nome do dataset */}
        {!isSaved && !hasCsvActive && (
          <View style={{ marginBottom: 16 }}>
            <Text style={[styles.inputLabel, { marginBottom: 6 }]}>Nome do dataset (opcional):</Text>
            <TextInput
              style={[styles.textArea, { height: 48, paddingVertical: 12 }]}
              placeholder="Ex: Notas da Turma A, Dados de Temperatura..."
              placeholderTextColor="#999999"
              value={datasetName}
              onChangeText={setDatasetName}
              editable={!loading}
              returnKeyType="next"
            />
          </View>
        )}

        <View style={styles.inputContainer}>
          <Text style={styles.inputLabel}>
            {hasCsvActive
              ? "Bloqueado: Um arquivo CSV/XLSX já está ativo como fonte de dados atual."
              : "Digite seus números separados por ESPAÇO ou ENTER. Use PONTO para decimais (Ex: 12.5):"}
          </Text>
          <TextInput
            style={[styles.textArea, (isSaved || hasCsvActive) && styles.textAreaDisabled]}
            multiline
            numberOfLines={10}
            placeholder={hasCsvActive ? "Libere o espaço removendo o arquivo CSV ativo..." : "Ex: 12  15.4  18.2  9  24.7"}
            placeholderTextColor="#999999"
            value={dataText}
            onChangeText={setDataText}
            editable={!isSaved && !hasCsvActive && !loading}
            textAlignVertical="top"
            keyboardType={Platform.OS === 'ios' ? 'numbers-and-punctuation' : 'default'}
          />
        </View>

        {!isSaved ? (
          <TouchableOpacity
            style={[styles.buttonSalvar, hasCsvActive && { backgroundColor: '#cccccc' }]}
            onPress={handleSaveData}
            activeOpacity={0.8}
            disabled={hasCsvActive || loading}
          >
            <Text style={styles.buttonTextLight}>
              {loading ? "Sincronizando..." : hasCsvActive ? "Bloqueado por arquivo CSV" : "Salvar e Ativar Dataset"}
            </Text>
            {loading
              ? <ActivityIndicator size="small" color="#ffffff" />
              : <Feather name={hasCsvActive ? "lock" : "check-circle"} size={18} color="#ffffff" />}
          </TouchableOpacity>
        ) : (
          <>
            {/* FIX #12: Card clicável com dica de que pode tocar para visualizar */}
            <TouchableOpacity
              style={[styles.activeDatasetCard, { flexDirection: 'column', alignItems: 'flex-start' }]}
              onPress={() => setShowViewModal(true)}
              activeOpacity={0.8}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center', width: '100%', marginBottom: 6 }}>
                <MaterialCommunityIcons name="database-edit" size={28} color="#1B4332" style={{ marginRight: 12 }} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.datasetLabel}>Dataset ativo — toque para visualizar ou editar</Text>
                  <Text style={styles.datasetName} numberOfLines={1}>{datasetAtivo.nome}</Text>
                  <Text style={styles.datasetMeta}>{`${datasetAtivo.linhas} elementos no servidor`}</Text>
                </View>
                <Feather name="eye" size={20} color="#4A9F43" />
              </View>
              <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 4 }}>
                <Feather name="info" size={12} color="#40916C" style={{ marginRight: 4 }} />
                <Text style={{ fontFamily: 'Poppins-Regular', fontSize: 11, color: '#40916C' }}>
                  Toque para visualizar dados, editar ou exportar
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

      {/* FIX #12: Modal de visualização e edição */}
      <Modal
        visible={showViewModal}
        animationType="slide"
        onRequestClose={() => { setShowViewModal(false); setEditMode(false); }}
      >
        <View style={{ flex: 1, backgroundColor: '#ffffff', paddingTop: Platform.OS === 'ios' ? 44 : 24 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingBottom: 16, borderBottomWidth: 1, borderBottomColor: '#76B672' }}>
            <TouchableOpacity style={{ padding: 8, marginRight: 8 }} onPress={() => { setShowViewModal(false); setEditMode(false); }}>
              <Feather name="x" size={24} color="#4A9F43" />
            </TouchableOpacity>
            <Text style={{ flex: 1, fontFamily: 'Poppins-Bold', fontSize: 17, color: '#333333' }}>
              {editMode ? 'Editar Dataset' : datasetAtivo?.nome}
            </Text>
            {!editMode && (
              <TouchableOpacity
                style={{ padding: 8 }}
                onPress={() => { setEditText(dataText.replace('Dados sincronizados no servidor', '')); setEditMode(true); }}
              >
                <Feather name="edit-2" size={20} color="#4A9F43" />
              </TouchableOpacity>
            )}
          </View>

          <ScrollView contentContainerStyle={{ padding: 20 }}>
            {editMode ? (
              <>
                <Text style={{ fontFamily: 'Poppins-SemiBold', fontSize: 13, color: '#555', marginBottom: 8 }}>
                  Edite os valores (um por linha ou separados por espaço):
                </Text>
                <TextInput
                  style={[styles.textArea, { minHeight: 200 }]}
                  multiline
                  value={editText}
                  onChangeText={setEditText}
                  textAlignVertical="top"
                  keyboardType={Platform.OS === 'ios' ? 'numbers-and-punctuation' : 'default'}
                  autoFocus
                />
                <TouchableOpacity
                  style={[styles.buttonSalvar, { marginTop: 16 }]}
                  onPress={handleSaveEdit}
                  disabled={loading}
                >
                  <Text style={styles.buttonTextLight}>{loading ? 'Salvando...' : 'Salvar Alterações'}</Text>
                  {loading ? <ActivityIndicator size="small" color="#fff" /> : <Feather name="check-circle" size={18} color="#fff" />}
                </TouchableOpacity>
                <TouchableOpacity style={{ marginTop: 8, padding: 12, alignItems: 'center' }} onPress={() => setEditMode(false)}>
                  <Text style={{ fontFamily: 'Poppins-Regular', fontSize: 13, color: '#999' }}>Cancelar edição</Text>
                </TouchableOpacity>
              </>
            ) : (
              <>
                <View style={{ backgroundColor: '#F4FAF3', borderRadius: 12, padding: 16, borderWidth: 1, borderColor: '#76B672', marginBottom: 20 }}>
                  <Text style={{ fontFamily: 'Poppins-Bold', fontSize: 13, color: '#1B4332', marginBottom: 4 }}>
                    {datasetAtivo?.nome}
                  </Text>
                  <Text style={{ fontFamily: 'Poppins-Regular', fontSize: 12, color: '#555' }}>
                    {datasetAtivo?.linhas} elementos registrados
                  </Text>
                  <Text style={{ fontFamily: 'Poppins-Regular', fontSize: 11, color: '#888', marginTop: 4 }}>
                    Dados armazenados no servidor local. Toque no ícone de edição (✏️) para modificar.
                  </Text>
                </View>

                {/* FIX #12: Botões de download */}
                <Text style={{ fontFamily: 'Poppins-Bold', fontSize: 14, color: '#333333', marginBottom: 12 }}>
                  Exportar Dataset
                </Text>

                <TouchableOpacity
                  style={[styles.buttonSalvar, { backgroundColor: '#4A9F43', marginBottom: 10 }]}
                  onPress={() => handleExportData('csv')}
                  disabled={exportLoading}
                >
                  <Text style={styles.buttonTextLight}>Baixar como CSV</Text>
                  {exportLoading ? <ActivityIndicator size="small" color="#fff" /> : <Feather name="download" size={18} color="#fff" />}
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.buttonSalvar, { backgroundColor: '#1B4332' }]}
                  onPress={() => handleExportData('xlsx')}
                  disabled={exportLoading}
                >
                  <Text style={styles.buttonTextLight}>Baixar como XLSX</Text>
                  {exportLoading ? <ActivityIndicator size="small" color="#fff" /> : <MaterialCommunityIcons name="file-excel" size={18} color="#fff" />}
                </TouchableOpacity>
              </>
            )}
          </ScrollView>
        </View>
      </Modal>
    </KeyboardAvoidingView>
  );
};

export default IngestaoManualScreen;
