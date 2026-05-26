import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, Alert, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import styles from './IngestaoManual.styles.js';

const LIMITE_TAMANHO_MB = 50; 
const CSV_KEY = '@epdata:csv_dataset'; // Chave da outra tela para verificação
const MANUAL_KEY = '@epdata:manual_dataset';

const IngestaoManualScreen = ({ navigation }) => {
  const [dataText, setDataText] = useState('');
  const [isSaved, setIsSaved] = useState(false);
  const [hasCsvActive, setHasCsvActive] = useState(false);

  useEffect(() => {
    checkDatasets();
  }, []);

  const checkDatasets = async () => {
    try {
      // 1. Verifica se a OUTRA inserção (CSV) está ativa no sistema
      const persistedCSV = await AsyncStorage.getItem(CSV_KEY);
      if (persistedCSV) {
        setHasCsvActive(true);
        return; // Nem carrega o texto manual se houver um CSV soberano
      }

      // 2. Se não houver CSV, carrega os dados manuais salvos
      const persistedText = await AsyncStorage.getItem(MANUAL_KEY);
      if (persistedText) {
        setDataText(persistedText);
        setIsSaved(true);
      }
    } catch (error) {
      console.log("Erro ao checar armazenamento:", error);
    }
  };

  const calculateTextSizeMB = (text) => {
    const bytes = encodeURIComponent(text).replace(/%[0-9A-F]{2}/g, '').length;
    return bytes / (1024 * 1024);
  };

  const handleSaveData = async () => {
    // REGRA 1: Impede salvamento se houver um CSV ativo no sistema
    if (hasCsvActive) {
      Alert.alert(
        "Operação Bloqueada",
        "O sistema possui um arquivo CSV/XLSX ativo. Remova o arquivo na tela de importação para liberar a digitação manual."
      );
      return;
    }

    if (dataText.trim() === '') {
      Alert.alert("Campo Vazio", "Por favor, digite ou cole os dados antes de salvar.");
      return;
    }

    const regexApenasNumeros = /^[0-9.,;\s\n\r]+$/;
    if (!regexApenasNumeros.test(dataText)) {
      Alert.alert(
        "Dados Inválidos",
        "A inserção manual aceita apenas números inteiros e decimais."
      );
      return;
    }

    const currentSizeMB = calculateTextSizeMB(dataText);
    if (currentSizeMB > LIMITE_TAMANHO_MB) {
      Alert.alert(
        "Limite Excedido",
        `O volume ultrapassa o limite atual de ${LIMITE_TAMANHO_MB} MB.`
      );
      return;
    }

    try {
      setIsSaved(true);
      await AsyncStorage.setItem(MANUAL_KEY, dataText);
      Alert.alert("Sucesso", "Dataset manual registrado e ativo no sistema!");
    } catch (error) {
      Alert.alert("Erro", "Não foi possível persistir os dados.");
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
          onPress: async () => {
            setDataText('');
            setIsSaved(false);
            await AsyncStorage.removeItem(MANUAL_KEY);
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
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.navigate('MainApp', { screen: 'HomeTab' })}>
          <Feather name="arrow-left" size={24} color="#4A9F43" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Inserção Manual</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.inputContainer}>
          <Text style={styles.inputLabel}>
            {hasCsvActive 
              ? "Bloqueado: Um arquivo CSV/XLSX já está ativo como fonte de dados atual." 
              : "Digite ou cole seus números inteiros ou decimais:"}
          </Text>
          <TextInput
            style={[styles.textArea, (isSaved || hasCsvActive) && styles.textAreaDisabled]}
            multiline
            numberOfLines={10}
            placeholder={hasCsvActive ? "Libere o espaço removendo o arquivo CSV ativo..." : "Ex: 12, 15.4, 18..."}
            placeholderTextColor="#999999"
            value={dataText}
            onChangeText={setDataText}
            editable={!isSaved && !hasCsvActive} // Bloqueia totalmente o input
            textAlignVertical="top"
            keyboardType={Platform.OS === 'ios' ? 'decimal-pad' : 'numeric'}
          />
        </View>

        {!isSaved ? (
          <TouchableOpacity 
            style={[styles.buttonSalvar, hasCsvActive && { backgroundColor: '#cccccc' }]} 
            onPress={handleSaveData} 
            activeOpacity={0.8}
            disabled={hasCsvActive}
          >
            <Text style={styles.buttonTextLight}>
              {hasCsvActive ? "Bloqueado por arquivo CSV" : "Salvar e Ativar Dataset"}
            </Text>
            <Feather name={hasCsvActive ? "lock" : "check-circle"} size={18} color="#ffffff" />
          </TouchableOpacity>
        ) : (
          <View style={styles.activeDatasetCard}>
            <View style={styles.fileIconWrapper}>
              <MaterialCommunityIcons name="database-edit" size={32} color="#1B4332" />
            </View>
            
            <View style={styles.fileMetaContainer}>
              <Text style={styles.datasetLabel}>Dataset ativo</Text>
              <Text style={styles.datasetName} numberOfLines={1}>
                Inserção Manual ({calculateTextSizeMB(dataText) < 0.01 ? "Poucos KB" : `${calculateTextSizeMB(dataText).toFixed(2)} MB`})
              </Text>
              <Text style={styles.datasetMeta}>Pronto para análise</Text>
            </View>

            <TouchableOpacity style={styles.deleteButton} onPress={handleDeleteDataset}>
              <Feather name="trash-2" size={20} color="#8B0000" />
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

export default IngestaoManualScreen;