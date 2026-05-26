import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, StatusBar } from 'react-native';
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import styles from './Apostilas.styles.js';

const ApostilasScreen = ({ navigation }) => {
  // Lista simulada de apostilas em PDF para o suporte estatístico
  const apostilas = [
    { id: 1, title: 'Apostila 01 - Fundamentos de Estatística', size: '2.4 MB', read: true },
    { id: 2, title: 'Apostila 02 - Distribuição de Frequências', size: '3.1 MB', read: true },
    { id: 3, title: 'Apostila 03 - Medidas Centrais e Separatrizes', size: '1.8 MB', read: false },
    { id: 4, title: 'Apostila 04 - Variabilidade e Dispersão de Dados', size: '4.2 MB', read: false },
    { id: 5, title: 'Formulário Completo de Estatística Descritiva', size: '950 KB', read: false },
  ];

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

          {apostilas.map((item) => (
            <TouchableOpacity 
              key={item.id} 
              style={[styles.materialItem, item.read && styles.materialItemRead]}
              activeOpacity={0.8}
            >
              <View style={styles.materialInfo}>
                <MaterialCommunityIcons 
                  name="file-pdf-box" 
                  size={32} 
                  color={item.read ? "#4A9F43" : "#D11A2A"} // Verde se já leu, Vermelho PDF clássico se não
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