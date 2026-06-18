import React, { useState, useRef, useContext } from 'react';
import { View, Text, ScrollView, TextInput, TouchableOpacity, KeyboardAvoidingView, Platform, ActivityIndicator, Modal } from 'react-native';
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { DatasetContext } from '../../context/DatasetContext.jsx';
import DatasetApi from '../../api/endpoints/dataset.api.js';
import styles from './Chatbot.styles.js';

// FIX #5: renderiza markdown simples (bold, italic) como Text aninhados
const renderFormattedText = (text) => {
  if (!text) return null;
  // Split by **bold**, *italic*, then render
  const parts = [];
  let remaining = text;
  let key = 0;

  while (remaining.length > 0) {
    const boldMatch = remaining.match(/\*\*(.+?)\*\*/);
    const italicMatch = remaining.match(/\*(.+?)\*/);

    let firstMatch = null;
    let firstIndex = Infinity;

    if (boldMatch && boldMatch.index < firstIndex) {
      firstMatch = { type: 'bold', match: boldMatch };
      firstIndex = boldMatch.index;
    }
    if (italicMatch && italicMatch.index < firstIndex) {
      firstMatch = { type: 'italic', match: italicMatch };
      firstIndex = italicMatch.index;
    }

    if (!firstMatch) {
      parts.push(<Text key={key++}>{remaining}</Text>);
      break;
    }

    if (firstIndex > 0) {
      parts.push(<Text key={key++}>{remaining.substring(0, firstIndex)}</Text>);
    }

    if (firstMatch.type === 'bold') {
      parts.push(<Text key={key++} style={{ fontFamily: 'Poppins-Bold' }}>{firstMatch.match[1]}</Text>);
    } else {
      parts.push(<Text key={key++} style={{ fontStyle: 'italic' }}>{firstMatch.match[1]}</Text>);
    }

    remaining = remaining.substring(firstIndex + firstMatch.match[0].length);
  }

  return <Text>{parts}</Text>;
};

const ChatbotScreen = ({ navigation }) => {
  const insets = useSafeAreaInsets();
  const { datasetAtivo, resultadosCalculados } = useContext(DatasetContext);
  const scrollViewRef = useRef(null);
  const [showInfoModal, setShowInfoModal] = useState(false);

  const [messages, setMessages] = useState([
    { id: 1, type: 'bot', text: 'Olá! Sou o Assistente Virtual do EpData. Como posso ajudar na sua análise estatística hoje?' }
  ]);
  const [inputText, setInputText] = useState('');
  const [loadingBot, setLoadingBot] = useState(false);

  const handleSend = async () => {
    const pergunta = inputText.trim();
    if (!pergunta) return;

    const userMsg = { id: Date.now(), type: 'user', text: pergunta };
    setMessages(prev => [...prev, userMsg]);
    setInputText('');
    setLoadingBot(true);

    try {

      const estatisticasResumo = {
        tipoDados:
          resultadosCalculados?.tipoDados,

        dadosGerais:
          resultadosCalculados?.dadosGerais,

        possuiTabelaFrequencias:
          !!resultadosCalculados?.tabelaFrequencias,

        possuiRamosFolhas:
          !!resultadosCalculados?.diagramaRamosFolhas
      };

      console.log(
        'TAMANHO RESUMO:',
        JSON.stringify(estatisticasResumo).length
      );

      console.log('ESTATISTICAS:', estatisticasResumo);
      console.log(
        'CHAVES:',
        Object.keys(estatisticasResumo || {})
      );

      console.log(
        JSON.stringify(estatisticasResumo, null, 2)
          .substring(0, 3000)
      );

      const response = await DatasetApi.perguntarAoAssistente(pergunta, datasetAtivo?.id, estatisticasResumo);

      console.log('RESPOSTA IA:', response);

      const botMsg = {
        id: Date.now() + 1,
        type: 'bot',
        text: response?.response || 'Não foi possível obter uma resposta.'
      };
      setMessages(prev => [...prev, botMsg]);
    } catch (error) {
      console.log('ERRO COMPLETO:', error);
      console.log('ERRO RESPONSE:', error.response?.data);

      const errMsg = {
        id: Date.now() + 1,
        type: 'bot',
        text: error.response?.data?.message || 'Erro ao conectar com o assistente. Verifique sua conexão.'
      };
      setMessages(prev => [...prev, errMsg]);
    } finally {
      setLoadingBot(false);
      setTimeout(() => scrollViewRef.current?.scrollToEnd({ animated: true }), 100);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 60}
    >
      {/* FIX #5: "Assistente Virtual" em vez de "Assistente IA" */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.navigate('HomeTab')}>
          <Feather name="arrow-left" size={24} color="#4A9F43" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Assistente Virtual</Text>
        {/* FIX #11: ícone info abre popup descritivo */}
        <TouchableOpacity style={styles.iconButton} onPress={() => setShowInfoModal(true)}>
          <Feather name="info" size={20} color="#4A9F43" />
        </TouchableOpacity>
      </View>

      <ScrollView
        ref={scrollViewRef}
        style={styles.chatArea}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        onContentSizeChange={() => scrollViewRef.current?.scrollToEnd({ animated: true })}
      >
        {messages.map((msg) => (
          <View
            key={msg.id}
            style={[
              styles.messageBubble,
              msg.type === 'user' ? styles.userBubble : styles.botBubble
            ]}
          >
            {msg.type === 'bot' && (
              <MaterialCommunityIcons name="robot" size={18} color="#4A9F43" style={{ marginBottom: 4 }} />
            )}
            {/* FIX #5: renderiza markdown formatado */}
            <Text style={[msg.type === 'user' ? styles.userText : styles.botText]}>
              {renderFormattedText(msg.text)}
            </Text>
          </View>
        ))}

        {loadingBot && (
          <View style={[styles.messageBubble, styles.botBubble]}>
            <MaterialCommunityIcons name="robot" size={18} color="#4A9F43" style={{ marginBottom: 4 }} />
            <ActivityIndicator size="small" color="#4A9F43" />
          </View>
        )}
      </ScrollView>

      <View style={[styles.inputWrapper, { paddingBottom: insets.bottom > 0 ? insets.bottom + 8 : 16 }]}>
        <TextInput
          style={styles.inputChat}
          placeholder="Pergunte sobre seus dados..."
          placeholderTextColor="#999999"
          value={inputText}
          onChangeText={setInputText}
          multiline
          editable={!loadingBot}
        />
        <TouchableOpacity style={styles.sendButton} onPress={handleSend} disabled={loadingBot}>
          {loadingBot
            ? <ActivityIndicator size="small" color="#ffffff" />
            : <Feather name="send" size={20} color="#ffffff" />}
        </TouchableOpacity>
      </View>

      {/* FIX #11: Modal de informações do chatbot */}
      <Modal
        visible={showInfoModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowInfoModal(false)}
      >
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'center', alignItems: 'center', padding: 24 }}>
          <View style={{ backgroundColor: '#ffffff', borderRadius: 20, padding: 28, width: '100%' }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 16 }}>
              <MaterialCommunityIcons name="robot-outline" size={28} color="#4A9F43" />
              <Text style={{ fontFamily: 'Poppins-Bold', fontSize: 17, color: '#333333', marginLeft: 12 }}>
                Assistente Virtual
              </Text>
            </View>
            <Text style={{ fontFamily: 'Poppins-Regular', fontSize: 13, color: '#555555', lineHeight: 20, marginBottom: 12 }}>
              O Assistente Virtual do EpData é um chatbot alimentado por IA que pode responder dúvidas sobre estatística descritiva, ajudar a interpretar resultados dos seus cálculos e explicar conceitos como média, mediana, desvio padrão, histogramas e muito mais.
            </Text>
            <Text style={{ fontFamily: 'Poppins-SemiBold', fontSize: 13, color: '#4A9F43', lineHeight: 20, marginBottom: 20 }}>
              Dica: com um dataset ativo, você pode perguntar sobre os seus próprios dados!
            </Text>
            <TouchableOpacity
              style={{ backgroundColor: '#4A9F43', borderRadius: 12, paddingVertical: 14, alignItems: 'center' }}
              onPress={() => setShowInfoModal(false)}
            >
              <Text style={{ fontFamily: 'Poppins-Bold', color: '#ffffff', fontSize: 14 }}>Entendido</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </KeyboardAvoidingView>
  );
};

export default ChatbotScreen;
