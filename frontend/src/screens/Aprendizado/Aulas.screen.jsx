import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, StatusBar } from 'react-native';
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import styles from './Aulas.styles.js';

const AulasScreen = ({ navigation }) => {
  // Dados simulados do conteúdo de apoio estatístico
  const modulos = [
    { id: 1, title: '01. Introdução à Estatística Descritiva', duration: '12 min', watched: true },
    { id: 2, title: '02. Organização de Dados e Tabelas', duration: '18 min', watched: true },
    { id: 3, title: '03. Medidas de Posição (Média, Mediana, Moda)', duration: '25 min', watched: false },
    { id: 4, title: '04. Medidas de Dispersão e Variabilidade', duration: '22 min', watched: false },
    { id: 5, title: '05. Análise Gráfica: Histograma e Ogiva', duration: '15 min', watched: false },
  ];
  return (
    <View style={styles.container}>
      {/* Header Unificado com Seta de Voltar para a Home */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.navigate('MainApp', { screen: 'HomeTab' })}>
          <Feather name="arrow-left" size={24} color="#4A9F43" />
        </TouchableOpacity>
        
        <Text style={styles.headerTitle}>Módulos e Aulas</Text>
        
        <TouchableOpacity style={styles.iconButton}>
          <Feather name="bookmark" size={20} color="#4A9F43" />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        {/* Player de Vídeo Simulador (Card Principal do Design) */}
        <View style={styles.videoCard}>
          <MaterialCommunityIcons name="play-circle" size={54} color="#ffffff" />
          <Text style={styles.videoTag}>Reproduzindo agora</Text>
          <Text style={styles.videoTitle}>03. Medidas de Posição (Média, Mediana, Moda)</Text>
        </View>

        {/* Seção de Conteúdo da Playlist */}
        <View style={styles.sectionContainer}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Conteúdo do Curso</Text>
            <View style={styles.sectionLine} />
          </View>

          {modulos.map((aula) => (
            <TouchableOpacity 
              key={aula.id} 
              style={[styles.aulaItem, aula.watched && styles.aulaItemWatched]}
              activeOpacity={0.8}
            >
              <View style={styles.aulaInfo}>
                <MaterialCommunityIcons 
                  name={aula.watched ? "checkbox-marked-circle" : "play-circle-outline"} 
                  size={22} 
                  color={aula.watched ? "#4A9F43" : "#666666"} 
                  style={styles.aulaIcon}
                />
                <View style={styles.textContainer}>
                  <Text style={[styles.aulaTitle, aula.watched && styles.aulaTitleWatched]}>
                    {aula.title}
                  </Text>
                  <Text style={styles.aulaDuration}>{aula.duration}</Text>
                </View>
              </View>
              
              <Feather 
                name={aula.watched ? "refresh-cw" : "chevron-right"} 
                size={16} 
                color="#999999" 
              />
            </TouchableOpacity>
          ))}
        </View>

      </ScrollView>
    </View>
  );
};

export default AulasScreen;