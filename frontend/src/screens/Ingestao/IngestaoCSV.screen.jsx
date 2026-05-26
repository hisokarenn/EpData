import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, Alert } from 'react-native';
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import * as DocumentPicker from 'expo-document-picker';
import AsyncStorage from '@react-native-async-storage/async-storage';
import styles from './IngestaoCSV.styles.js';

const LIMITE_TAMANHO_MB = 50; 
const CSV_KEY = '@epdata:csv_dataset';
const MANUAL_KEY = '@epdata:manual_dataset'; // Chave da outra tela para verificação

const IngestaoCSVScreen = ({ navigation }) => {
  const [file, setFile] = useState(null);
  const [hasManualActive, setHasManualActive] = useState(false);

  useEffect(() => {
    checkDatasets();
  }, []);

  const checkDatasets = async () => {
    try {
      // 1. Verifica se já existe um CSV persistido
      const persistedCSV = await AsyncStorage.getItem(CSV_KEY);
      if (persistedCSV) {
        setFile(JSON.parse(persistedCSV));
      }

      // 2. Verifica se a OUTRA inserção (Manual) está ativa no sistema
      const persistedManual = await AsyncStorage.getItem(MANUAL_KEY);
      if (persistedManual && persistedManual.trim() !== '') {
        setHasManualActive(true);
      }
    } catch (error) {
      console.log("Erro ao checar armazenamento:", error);
    }
  };

  const handlePickDocument = async () => {
    // REGRA 1: Impede se a inserção MANUAL estiver ativa
    if (hasManualActive) {
      Alert.alert(
        "Modo de Ingestão Bloqueado",
        "O sistema detectou um dataset ativo via Inserção Manual. Remova os dados manuais antes de importar um arquivo CSV/XLSX."
      );
      return;
    }

    // REGRA 2: Impede duplicidade de arquivos do mesmo tipo
    if (file) {
      Alert.alert(
        "Operação Bloqueada",
        "Só é possível adicionar um novo arquivo se o antigo for removido totalmente."
      );
      return;
    }

    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: [
          'text/csv', 
          'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
          'application/vnd.ms-excel'
        ],
        copyToCacheDirectory: true
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const pickedFile = result.assets[0];
        const fileName = pickedFile.name.toLowerCase();
        
        const isExcelOrCsv = fileName.endsWith('.csv') || fileName.endsWith('.xlsx') || fileName.endsWith('.xls');
        
        if (!isExcelOrCsv) {
          Alert.alert(
            "Arquivo Inválido",
            "Por favor, selecione apenas arquivos com extensão .csv ou .xlsx"
          );
          return;
        }

        const fileSizeInBytes = pickedFile.size || 0;
        const fileSizeInMB = fileSizeInBytes / (1024 * 1024);

        if (fileSizeInMB > LIMITE_TAMANHO_MB) {
          Alert.alert(
            "Arquivo Muito Grande",
            `O tamanho excede o limite atual de ${LIMITE_TAMANHO_MB}MB configurado.`
          );
          return;
        }

        const sizeString = fileSizeInMB < 1 
          ? `${(fileSizeInBytes / 1024).toFixed(1)} KB` 
          : `${fileSizeInMB.toFixed(2)} MB`;
        
        const fileData = {
          name: pickedFile.name,
          size: sizeString
        };

        setFile(fileData);
        await AsyncStorage.setItem(CSV_KEY, JSON.stringify(fileData));
      }
    } catch (error) {
      Alert.alert("Erro", "Não foi possível acessar os arquivos do dispositivo.");
    }
  };

  const handleDeleteFile = () => {
    Alert.alert(
      "Excluir Dataset",
      `Tem certeza que deseja remover o arquivo "${file.name}"?`,
      [
        { text: "Cancelar", style: "cancel" },
        { 
          text: "Excluir", 
          style: "destructive", 
          onPress: async () => {
            setFile(null);
            await AsyncStorage.removeItem(CSV_KEY);
          } 
        }
      ]
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.navigate('MainApp', { screen: 'HomeTab' })}>
          <Feather name="arrow-left" size={24} color="#4A9F43" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Importar Dataset</Text>
        <View style={{ width: 40 }} />
      </View>

      <View style={styles.content}>
        {/* Adiciona estilo visual desativado se a outra inserção estiver ativa */}
        <TouchableOpacity 
          style={[styles.uploadBox, (file || hasManualActive) && styles.uploadBoxDisabled]} 
          onPress={handlePickDocument}
          activeOpacity={0.7}
        >
          <MaterialCommunityIcons 
            name={hasManualActive ? "file-lock-outline" : "file-excel-outline"} 
            size={40} 
            color={(file || hasManualActive) ? "#cccccc" : "#4A9F43"} 
          />
          <Text style={[styles.uploadBoxText, (file || hasManualActive) && styles.uploadBoxTextDisabled]}>
            {hasManualActive 
              ? "Bloqueado: Existe Inserção Manual Ativa" 
              : file ? "Dataset carregado com sucesso" : `Selecionar arquivo (Até ${LIMITE_TAMANHO_MB}MB)`}
          </Text>
        </TouchableOpacity>

        {file && (
          <View style={styles.activeDatasetCard}>
            <View style={styles.fileIconWrapper}>
              <MaterialCommunityIcons name="file-table" size={32} color="#1B4332" />
            </View>
            
            <View style={styles.fileMetaContainer}>
              <Text style={styles.datasetLabel}>Dataset ativo</Text>
              <Text style={styles.datasetName} numberOfLines={1}>
                {file.name}
              </Text>
              <Text style={styles.datasetMeta}>{file.size}</Text>
            </View>

            <TouchableOpacity style={styles.deleteButton} onPress={handleDeleteFile}>
              <Feather name="trash-2" size={20} color="#8B0000" />
            </TouchableOpacity>
          </View>
        )}
      </View>
    </View>
  );
};

export default IngestaoCSVScreen;