import React from 'react';
import { View, Text, TouchableOpacity, Alert, ActivityIndicator, ScrollView } from 'react-native';
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import * as DocumentPicker from 'expo-document-picker';
import { useDatasetController } from '../../hooks/useDatasetController.js';
import styles from './IngestaoCSV.styles.js';

const LIMITE_TAMANHO_MB = 50;

const IngestaoCSVScreen = ({ navigation }) => {
  const { datasetAtivo, loading, handleUploadArquivo, handleRemoverDataset } = useDatasetController();

  // Bug 3: tela CSV só reage a datasets do tipo CSV/XLSX – ignora MANUAL completamente
  const isManualDataset = datasetAtivo?.sourceType === 'MANUAL';
  const isImportedDataset =
    datasetAtivo?.sourceType === 'CSV' ||
    datasetAtivo?.sourceType === 'XLSX';

  const handlePickDocument = async () => {
    if (isManualDataset) {
      Alert.alert(
        'Modo de Ingestão Bloqueado',
        'O sistema detectou um dataset ativo via Inserção Manual. Remova os dados manuais antes de importar um arquivo CSV/XLSX.'
      );
      return;
    }

    if (isImportedDataset) {
      Alert.alert(
        'Operação Bloqueada',
        'Só é possível adicionar um novo arquivo se o antigo for removido totalmente.'
      );
      return;
    }

    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: [
          'text/csv',
          'text/comma-separated-values',
          'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
          'application/vnd.ms-excel',
          '*/*'
        ],
        copyToCacheDirectory: true,
        multiple: false,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const pickedFile = result.assets[0];
        const fileName = pickedFile.name.toLowerCase();
        const isExcelOrCsv = fileName.endsWith('.csv') || fileName.endsWith('.xlsx') || fileName.endsWith('.xls');

        if (!isExcelOrCsv) {
          Alert.alert(
            'Arquivo Inválido',
            'Por favor, selecione apenas arquivos com extensão .csv ou .xlsx'
          );
          return;
        }

        const fileSizeInBytes = pickedFile.size || 0;
        const fileSizeInMB = fileSizeInBytes / (1024 * 1024);

        if (fileSizeInMB > LIMITE_TAMANHO_MB) {
          Alert.alert(
            'Arquivo Muito Grande',
            `O arquivo tem ${fileSizeInMB.toFixed(1)}MB, mas o limite máximo é de ${LIMITE_TAMANHO_MB}MB.`
          );
          return;
        }

        await handleUploadArquivo(
          pickedFile.uri,
          pickedFile.name,
          pickedFile.mimeType || (fileName.endsWith('.xlsx') ? 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' : 'text/csv'),
          () => {
            Alert.alert('Sucesso', 'Arquivo importado com sucesso! O dataset está ativo no sistema.');
          }
        );
      }
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível processar ou enviar o arquivo selecionado.');
    }
  };

  const handleDeleteFile = () => {
    Alert.alert(
      'Excluir Dataset',
      `Tem certeza que deseja remover o arquivo "${datasetAtivo?.nome}"?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: () => handleRemoverDataset(datasetAtivo.id)
        }
      ]
    );
  };

  const getFileSizeText = () => {
    if (!datasetAtivo) return '';
    return `${datasetAtivo.linhas} linhas encontradas`;
  };

  // Bug 3: uploadBox desabilitado somente se há dataset CSV/XLSX ativo OU manual ativo
  const uploadBloqueado = isImportedDataset || isManualDataset;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.navigate('MainApp', { screen: 'HomeTab' })}>
          <Feather name="arrow-left" size={24} color="#4A9F43" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Importar Dataset</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={{ padding: 24, paddingBottom: 60 }} showsVerticalScrollIndicator={false}>

        {/* Bug 3: box de upload só desabilitado por dataset CSV ativo, não manual */}
        <TouchableOpacity
          style={[styles.uploadBox, uploadBloqueado && styles.uploadBoxDisabled]}
          onPress={handlePickDocument}
          activeOpacity={0.7}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator size="large" color="#4A9F43" />
          ) : (
            <MaterialCommunityIcons
              name={isManualDataset ? 'file-lock-outline' : 'file-excel-outline'}
              size={40}
              color={uploadBloqueado ? '#cccccc' : '#4A9F43'}
            />
          )}
          <Text style={[styles.uploadBoxText, uploadBloqueado && styles.uploadBoxTextDisabled]}>
            {loading
              ? 'Enviando e processando arquivo...'
              : isManualDataset
                ? 'Bloqueado: Existe Inserção Manual Ativa'
                : isImportedDataset
                  ? 'Dataset carregado com sucesso'
                  : `Selecionar arquivo CSV ou XLSX\n(Até ${LIMITE_TAMANHO_MB}MB)`}
          </Text>
        </TouchableOpacity>

        {/* Bug 3: card de dataset ativo só aparece quando sourceType é CSV ou XLSX */}
        {isImportedDataset && (
          <View style={styles.activeDatasetCard}>
            <View style={styles.fileIconWrapper}>
              <MaterialCommunityIcons name="file-table" size={32} color="#1B4332" />
            </View>

            <View style={styles.fileMetaContainer}>
              <Text style={styles.datasetLabel}>Dataset ativo</Text>
              <Text style={styles.datasetName} numberOfLines={1}>
                {datasetAtivo.nome}
              </Text>
              <Text style={styles.datasetMeta}>{getFileSizeText()}</Text>
            </View>

            <TouchableOpacity style={styles.deleteButton} onPress={handleDeleteFile} disabled={loading}>
              <Feather name="trash-2" size={20} color="#8B0000" />
            </TouchableOpacity>
          </View>
        )}

        {/* Aviso se manual ativo */}
        {isManualDataset && (
          <View style={{ backgroundColor: '#FFF8E1', borderRadius: 12, padding: 16, borderWidth: 1, borderColor: '#FFD54F', marginTop: 8 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 4 }}>
              <Feather name="alert-circle" size={16} color="#F57F17" />
              <Text style={{ fontFamily: 'Poppins-Bold', fontSize: 13, color: '#F57F17', marginLeft: 8 }}>
                Inserção Manual Ativa
              </Text>
            </View>
            <Text style={{ fontFamily: 'Poppins-Regular', fontSize: 12, color: '#555', lineHeight: 18 }}>
              Existe um dataset manual ativo ({datasetAtivo.nome}). Para importar um arquivo CSV/XLSX, remova primeiro o dataset manual na tela de Inserção Manual.
            </Text>
          </View>
        )}

        <View style={{ marginTop: 24 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}>
            <Text style={{ fontFamily: 'Poppins-Bold', fontSize: 14, color: '#333333', marginRight: 12 }}>
              Formatos Aceitos
            </Text>
            <View style={{ flex: 1, height: 1, backgroundColor: '#cccccc' }} />
          </View>

          <View style={{ backgroundColor: '#F4FAF3', borderRadius: 12, padding: 16, borderWidth: 1, borderColor: '#76B672', marginBottom: 16 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
              <Feather name="check-circle" size={16} color="#4A9F43" />
              <Text style={{ fontFamily: 'Poppins-Bold', fontSize: 13, color: '#1B4332', marginLeft: 8 }}>
                CSV (.csv)
              </Text>
            </View>
            <Text style={{ fontFamily: 'Poppins-Regular', fontSize: 12, color: '#555555', lineHeight: 18 }}>
              Arquivo de texto com valores separados por vírgula ou ponto e vírgula. Cada linha contém um ou mais valores numéricos.
            </Text>
            <View style={{ backgroundColor: '#e8f5e9', borderRadius: 6, padding: 8, marginTop: 8 }}>
              <Text style={{ fontFamily: 'Poppins-SemiBold', fontSize: 11, color: '#2d6a4f' }}>Exemplo:</Text>
              <Text style={{ fontFamily: 'Poppins-Regular', fontSize: 11, color: '#555', lineHeight: 16 }}>
                12{'\n'}15.4{'\n'}18{'\n'}22.7{'\n'}9.3
              </Text>
            </View>
          </View>

          <View style={{ backgroundColor: '#F4FAF3', borderRadius: 12, padding: 16, borderWidth: 1, borderColor: '#76B672', marginBottom: 16 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
              <Feather name="check-circle" size={16} color="#4A9F43" />
              <Text style={{ fontFamily: 'Poppins-Bold', fontSize: 13, color: '#1B4332', marginLeft: 8 }}>
                Excel (.xlsx)
              </Text>
            </View>
            <Text style={{ fontFamily: 'Poppins-Regular', fontSize: 12, color: '#555555', lineHeight: 18 }}>
              Planilha Excel. Os valores numéricos devem estar organizados em células, um por linha ou em colunas.
            </Text>
            <View style={{ backgroundColor: '#e8f5e9', borderRadius: 6, padding: 8, marginTop: 8 }}>
              <Text style={{ fontFamily: 'Poppins-SemiBold', fontSize: 11, color: '#2d6a4f' }}>Exemplo de célula:</Text>
              <Text style={{ fontFamily: 'Poppins-Regular', fontSize: 11, color: '#555', lineHeight: 16 }}>
                A1: 12 | A2: 15.4 | A3: 18 | A4: 22.7
              </Text>
            </View>
          </View>

          <View style={{ backgroundColor: '#FFF3F3', borderRadius: 12, padding: 16, borderWidth: 1, borderColor: '#ffaaaa' }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
              <Feather name="alert-triangle" size={16} color="#cc0000" />
              <Text style={{ fontFamily: 'Poppins-Bold', fontSize: 13, color: '#cc0000', marginLeft: 8 }}>
                Regras Obrigatórias
              </Text>
            </View>
            <Text style={{ fontFamily: 'Poppins-Regular', fontSize: 12, color: '#555555', lineHeight: 20 }}>
              {`• Use PONTO (.) para decimais: ex. 1.3, 22.7\n• Apenas números inteiros ou decimais são aceitos\n• Sem letras, símbolos ou texto misturado\n• Sem células em branco intercaladas\n• Tamanho máximo: ${LIMITE_TAMANHO_MB}MB\n• Arquivos com dados inválidos não serão importados`}
            </Text>
          </View>
        </View>

      </ScrollView>
    </View>
  );
};

export default IngestaoCSVScreen;
