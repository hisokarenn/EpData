import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import { useCachedFetch } from '../../hooks/useCachedFetch.js'; // Importa o otimizador do MVC
import styles from './Apostilas.styles.js';

const ApostilasScreen = ({ navigation }) => {
  // Consome dinamicamente os PDFs e apostilas reais da API do backend
  const { data: apostilas, loading, error } = useCachedFetch('/aprendizado/apostilas');

  return (
    <View style={styles.container}>
      {/* Header Unificado com o padrão do EpData e Seta de Voltar para a Home */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.navigate('MainApp', { screen: 'HomeTab' })}>
          <Feather name="arrow-left" size={24} color="#4A9F43" />
        </TouchableOpacity>
        
        <Text style={styles.headerTitle}>Material de Apoio</Text>
        
        <TouchableOpacity style={styles.iconButton}>
          <Feather name="download-cloud" size={20} color="#4A9F43" />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        {/* Card Informativo Principal (Destaque do Layout) */}
        <View style={styles.infoCard}>
          <View style={styles.infoCardTextContainer}>
            <Text style={styles.infoCardTitle}>Leitura Ativa</Text>
            <Text style={styles.infoCardSubtitle}>Estude no seu ritmo com os nossos PDFs e roteiros estruturados.</Text>
          </View>
          <MaterialCommunityIcons name="book-open-page-variant" size={40} color="#4A9F43" />
        </View>

        {/* Listagem de Materiais */}
        <View style={styles.sectionContainer}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Apostilas e PDFs</Text>
            <View style={styles.sectionLine} />
          </View>

          {/* Tratamento visual de Carregamento e Erros de Conexão */}
          {loading && <ActivityIndicator size="large" color="#4A9F43" style={{ marginTop: 20 }} />}

          {error && (
            <Text style={[styles.materialTitle, { color: '#8B0000', textAlign: 'center', marginTop: 10 }]}>
              {error}
            </Text>
          )}

          {!loading && !error && apostilas && apostilas.map((item) => (
            <TouchableOpacity 
              key={item.id} 
              style={[styles.materialItem, item.read && styles.materialItemRead]}
              activeOpacity={0.8}
            >
              <View style={styles.materialInfo}>
                <MaterialCommunityIcons 
                  name="file-pdf-box" 
                  size={32} 
                  color={item.read ? "#4A9F43" : "#D11A2A"}
                  style={styles.materialIcon}
                />
                <View style={styles.textContainer}>
                  <Text style={[styles.materialTitle, item.read && styles.materialTitleRead]}>
                    {item.title}
                  </Text>
                  <Text style={styles.materialSize}>{item.size}</Text>
                </View>
              </View>

              <View style={[styles.statusBadge, item.read ? styles.badgeRead : styles.badgeUnread]}>
                <Text style={[styles.badgeText, item.read ? styles.badgeTextRead : styles.badgeTextUnread]}>
                  {item.read ? 'Lido' : 'Baixar'}
                </Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>

      </ScrollView>
    </View>
  );
};

export default ApostilasScreen;