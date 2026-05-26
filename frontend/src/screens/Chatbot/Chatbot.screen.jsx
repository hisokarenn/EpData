import React, { useState } from 'react';
import { View, Text, ScrollView, TextInput, TouchableOpacity, KeyboardAvoidingView, Platform } from 'react-native';
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import styles from './Chatbot.styles.js';

const ChatbotScreen = ({ navigation }) => {
  const insets = useSafeAreaInsets();
  const [messages, setMessages] = useState([
    { id: 1, type: 'bot', text: 'Olá! Sou o assistente do EpData. Como posso ajudar na sua análise estatística hoje?' }
  ]);
  const [inputText, setInputText] = useState('');

  const handleSend = () => {
    if (inputText.trim() === '') return;
    
    const userMsg = { id: Date.now(), type: 'user', text: inputText };
    setMessages([...messages, userMsg]);
    setInputText('');

    setTimeout(() => {
      const botMsg = { 
        id: Date.now() + 1, 
        type: 'bot', 
        text: 'Entendido! Estou processando as informações do seu dataset ativo para gerar um insight.' 
      };
      setMessages(prev => [...prev, botMsg]);
    }, 1000);
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container} 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 60}
    >
      {/* Header Unificado com o padrão da Calculadora + Seta de Voltar */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.navigate('HomeTab')}>
          <Feather name="arrow-left" size={24} color="#4A9F43" />
        </TouchableOpacity>
        
        <Text style={styles.headerTitle}>Assistente IA</Text>
        
        <TouchableOpacity style={styles.iconButton}>
          <Feather name="info" size={20} color="#4A9F43" />
        </TouchableOpacity>
      </View>

      {/* Área de mensagens totalmente responsiva */}
      <ScrollView 
        style={styles.chatArea}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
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
            <Text style={[
              msg.type === 'user' ? styles.userText : styles.botText
            ]}>
              {msg.text}
            </Text>
          </View>
        ))}
      </ScrollView>

      {/* Input de mensagem adaptado dinamicamente usando insets para responsividade */}
      <View style={[
        styles.inputWrapper, 
        { paddingBottom: insets.bottom > 0 ? insets.bottom + 8 : 16 }
      ]}>
        <TextInput
          style={styles.inputChat}
          placeholder="Pergunte sobre seus dados..."
          placeholderTextColor="#999999"
          value={inputText}
          onChangeText={setInputText}
          multiline
        />
        <TouchableOpacity style={styles.sendButton} onPress={handleSend}>
          <Feather name="send" size={20} color="#ffffff" />
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
};

export default ChatbotScreen;