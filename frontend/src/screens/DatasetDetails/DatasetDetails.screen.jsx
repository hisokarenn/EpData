import React, { useEffect, useState, useCallback } from 'react';
import { 
  View, Text, TouchableOpacity, ScrollView, TextInput, 
  Alert, ActivityIndicator, Platform, KeyboardAvoidingView 
} from 'react-native';
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import * as Sharing from 'expo-sharing';
import { File, Paths } from 'expo-file-system';
import styles from './DatasetDetails.styles.js';
import { API_URL } from '../../config/api.js';
import { useDatasetController } from '../../hooks/useDatasetController.js';

const DatasetDetailsScreen = ({ navigation, route }) => {
  const { datasetId } = route.params;
  const { loading, handleBuscarDataset, handleAtualizarDataset } = useDatasetController();
  const [dataset, setDataset] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [datasetName, setDatasetName] = useState('');
  const [dataText, setDataText] = useState('');
  const [screenLoading, setScreenLoading] = useState(true);
  const [exportando, setExportando] = useState(false);

  const carregarDataset = useCallback(async () => {
    try {
      const datasetResponse = await handleBuscarDataset(datasetId);
      setDataset(datasetResponse);
      setDatasetName(datasetResponse.label);
      const textoFormatado = datasetResponse.values.map(linha => linha[0]).join('\n');
      setDataText(textoFormatado);
    } catch {
      Alert.alert('Erro', 'Não foi possível carregar o dataset.');
      navigation.goBack();
    } finally {
      setScreenLoading(false);
    }
  }, [datasetId]);

  useEffect(() => {
    carregarDataset();
  }, []);

  const handleSalvar = async () => {
    try {
      const nomeFinal = datasetName.trim();
      if (!nomeFinal) {
        Alert.alert('Atenção', 'O nome do dataset não pode estar vazio.');
        return;
      }

      const valoresTratados = dataText
        .split(/[\s,;]+/)
        .filter(v => v.trim() !== '')
        .map(v => {
          const n = Number(v.replace(',', '.'));
          if (isNaN(n)) throw new Error(`Valor inválido: "${v}"`);
          return n;
        });

      if (valoresTratados.length === 0) {
        Alert.alert('Atenção', 'Insira ao menos um valor numérico.');
        return;
      }

      await handleAtualizarDataset(datasetId, nomeFinal, valoresTratados);

      Alert.alert(
        'Atualizado',
        `Dataset "${nomeFinal}" atualizado com sucesso!\n\nOs cálculos serão reprocessados com os novos valores.`,
        [{ text: 'OK', onPress: () => { setEditMode(false); carregarDataset(); } }]
      );
    } catch (error) {
      Alert.alert('Erro', error.message || 'Não foi possível atualizar o dataset.');
    }
  };

  const handleCancelarEdicao = () => {
    if (dataset) {
      setDatasetName(dataset.label);
      setDataText(dataset.values.map(l => l[0]).join('\n'));
    }
    setEditMode(false);
  };

  const handleExportarDoServidor = async (tipoFormato) => {
    if (!dataset) return;
    setExportando(true);
    let arquivoBaixado = null;

    try {
      if (!API_URL) {
        throw new Error('A URL base da API não foi encontrada no arquivo de configuração.');
      }

      const downloadUrl = `${API_URL}/datasets/${datasetId}/exportar?format=${tipoFormato.toLowerCase()}`;
      const nomeBase = datasetName.trim().replace(/[^a-zA-Z0-9_-]/g, '_') || 'dataset';
      const fileName = `${nomeBase}_${Date.now()}.${tipoFormato.toLowerCase()}`;

      const arquivoDestino = new File(Paths.document, fileName);
      arquivoBaixado = await File.downloadFileAsync(downloadUrl, arquivoDestino);

      if (!arquivoBaixado || !arquivoBaixado.exists) {
        throw new Error('O servidor não retornou um arquivo válido para download.');
      }

      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(arquivoBaixado.uri, {
          mimeType: tipoFormato === 'CSV' ? 'text/csv' : 'application/vnd.ms-excel',
          dialogTitle: `Exportar Dataset como ${tipoFormato}`,
        });
      } else {
        Alert.alert('Sucesso', `${tipoFormato} salvo em: ${arquivoBaixado.uri}`);
      }
    } catch (error) {
      try {
        if (arquivoBaixado?.exists) {
          arquivoBaixado.delete();
        }
      } catch {}
      Alert.alert('Erro ao exportar', error.message || 'Não foi possível baixar o artefato do servidor.');
      console.error(error);
    } finally {
      setExportando(false);
    }
  };

  const totalElementos = dataset?.values?.length || dataset?.rowCount || 0;
  const sourceType = dataset?.sourceType || 'MANUAL';
  const sourceLabel = sourceType === 'MANUAL' ? 'Inserção Manual' : sourceType === 'CSV' ? 'Arquivo CSV' : 'Planilha Excel';
  const sourceIcon = sourceType === 'MANUAL' ? 'database-edit' : sourceType === 'CSV' ? 'file-delimited' : 'file-excel';

  if (screenLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#4A9F43" />
        <Text style={{ marginTop: 12, fontFamily: 'Poppins-Regular', color: '#666', fontSize: 13 }}>
          Carregando dataset...
        </Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView 
      style={styles.container} 
      behavior="padding" 
      keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0} 
    >
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Feather name="arrow-left" size={24} color="#4A9F43" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>
          {editMode ? 'Editar Dataset' : 'Detalhes do Dataset'}
        </Text>
        {!editMode && sourceType === 'MANUAL' && (
          <TouchableOpacity
            style={styles.editIconButton}
            onPress={() => setEditMode(true)}
          >
            <Feather name="edit-2" size={20} color="#4A9F43" />
          </TouchableOpacity>
        )}
        {editMode && (
          <TouchableOpacity style={styles.editIconButton} onPress={handleCancelarEdicao}>
            <Feather name="x" size={22} color="#cc0000" />
          </TouchableOpacity>
        )}
        {!editMode && sourceType !== 'MANUAL' && (
          <View style={{ width: 40 }} />
        )}
      </View>

      <ScrollView 
        contentContainerStyle={styles.scrollContent} 
        showsVerticalScrollIndicator={false}
        nestedScrollEnabled={true} 
      >

        <View style={styles.identityCard}>
          <View style={styles.identityIconArea}>
            <MaterialCommunityIcons name={sourceIcon} size={36} color="#4A9F43" />
          </View>
          <View style={styles.identityInfo}>
            {editMode ? (
              <TextInput
                value={datasetName}
                onChangeText={setDatasetName}
                style={styles.nameInput}
                placeholder="Nome do dataset"
                placeholderTextColor="#aaa"
                autoFocus
              />
            ) : (
              <Text style={styles.datasetNameText} numberOfLines={2}>{datasetName}</Text>
            )}
            <View style={styles.badgeRow}>
              <View style={styles.badgeSource}>
                <Text style={styles.badgeText}>{sourceLabel}</Text>
              </View>
              <View style={styles.badgeCount}>
                <Feather name="list" size={11} color="#40916C" style={{ marginRight: 4 }} />
                <Text style={styles.badgeCountText}>{totalElementos} elementos</Text>
              </View>
            </View>
          </View>
        </View>

        <View style={styles.valuesSection}>
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.sectionTitle}>Valores armazenados</Text>
            {!editMode && (
              <Text style={styles.sectionHint}>{totalElementos} itens</Text>
            )}
            {editMode && (
              <Text style={[styles.sectionHint, { color: '#F57F17' }]}>Modo de edição</Text>
            )}
          </View>

          {/* FIX: Se for edição, mostra TextInput. Se for visualização, mostra ScrollView nativa */}
          {editMode ? (
            <TextInput
              multiline
              value={dataText}
              onChangeText={setDataText}
              textAlignVertical="top"
              keyboardType="default"
              showsVerticalScrollIndicator={true}
              style={[styles.dataInput, styles.dataInputEditable]}
              placeholder="Ex: 12 15.4 18.2 9 24.7"
              placeholderTextColor="#aaa"
            />
          ) : (
            <View style={[styles.dataInput, styles.dataInputReadOnly, { padding: 0 }]}>
              <ScrollView 
                nestedScrollEnabled={true} 
                showsVerticalScrollIndicator={true}
                contentContainerStyle={{ padding: 14 }}
              >
                <Text style={{ fontFamily: 'Poppins-Regular', fontSize: 13, color: '#444', lineHeight: 22 }}>
                  {dataText || 'Nenhum valor armazenado.'}
                </Text>
              </ScrollView>
            </View>
          )}

          {editMode && (
            <Text style={styles.editHint}>
              ℹ️ Separe os valores por espaço, vírgula ou quebra de linha. Use ponto (.) para decimais.
            </Text>
          )}
        </View>

        {editMode && (
          <View style={styles.actionsGroup}>
            <TouchableOpacity
              style={[styles.btnPrimary, loading && styles.btnDisabled]}
              onPress={handleSalvar}
              disabled={loading}
              activeOpacity={0.8}
            >
              {loading ? (
                <ActivityIndicator color="#fff" size="small" />
              ) : (
                <>
                  <Feather name="check-circle" size={18} color="#fff" style={{ marginRight: 8 }} />
                  <Text style={styles.btnPrimaryText}>Salvar Alterações</Text>
                </>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.btnOutline}
              onPress={handleCancelarEdicao}
              disabled={loading}
              activeOpacity={0.8}
            >
              <Feather name="x-circle" size={18} color="#666" style={{ marginRight: 8 }} />
              <Text style={styles.btnOutlineText}>Cancelar</Text>
            </TouchableOpacity>
          </View>
        )}

        {!editMode && (
          <View style={styles.exportSection}>
            <View style={styles.sectionHeaderRow}>
              <Text style={styles.sectionTitle}>Exportar Dados</Text>
              {exportando && <ActivityIndicator size="small" color="#4A9F43" />}
            </View>
            <Text style={styles.exportSubtitle}>
              Baixe os dados deste dataset para análise externa.
            </Text>

            <View style={styles.exportButtonsRow}>
              <TouchableOpacity
                style={[styles.exportBtn, styles.exportBtnCSV, exportando && styles.btnDisabled]}
                onPress={() => handleExportarDoServidor('CSV')}
                disabled={exportando}
                activeOpacity={0.8}
              >
                <MaterialCommunityIcons name="file-delimited-outline" size={22} color="#2E7D32" />
                <Text style={styles.exportBtnCSVText}>CSV</Text>
                <Text style={styles.exportBtnExt}>.csv</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.exportBtn, styles.exportBtnXLSX, exportando && styles.btnDisabled]}
                onPress={() => handleExportarDoServidor('XLSX')}
                disabled={exportando}
                activeOpacity={0.8}
              >
                <MaterialCommunityIcons name="microsoft-excel" size={22} color="#1B4332" />
                <Text style={styles.exportBtnXLSXText}>Excel</Text>
                <Text style={[styles.exportBtnExt, { color: '#40916C' }]}>.xlsx</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

      </ScrollView>
    </KeyboardAvoidingView>
  );
};

export default DatasetDetailsScreen;