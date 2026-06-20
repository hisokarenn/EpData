import React, { useState } from 'react';
import { Text, View, ScrollView, TouchableOpacity, Modal } from 'react-native';
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import { useDatasetController } from '../../hooks/useDatasetController.js';
import styles from './Home.styles.js';

const HomeScreen = ({ navigation }) => {
  const { datasetAtivo } = useDatasetController();
  const [modalVisible, setModalVisible] = useState(false);
  const [modalType, setModalType] = useState('menu'); // Pode ser 'menu' ou 'sobre'

  const handleOpenMenu = () => {
    setModalType('menu'); // Garante que abra na tela de opções
    setModalVisible(true);
  };

  return (
    <View style={styles.container}>
      {/* FIX #9: ícone de menu à esquerda antes do nome */}
      <View style={styles.header}>
        <TouchableOpacity
          activeOpacity={0.6}
          onPress={handleOpenMenu}
          style={{ padding: 10, marginLeft: -10, justifyContent: 'center', alignItems: 'center' }}
        >
          <Feather name="menu" size={28} color="#4A9F43" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>EpData</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

        {/* FIX #6: Card branco sem dataset, verde com dataset */}
        <View style={[
          styles.alertCard,
          datasetAtivo && { backgroundColor: '#D8F3DC', borderColor: '#76B672' }
        ]}>
          {datasetAtivo ? (
            <>
              <Text style={[styles.alertTitle, { color: '#1B4332' }]}>Dataset ativo</Text>
              <Text style={[styles.alertText, { fontFamily: 'Poppins-SemiBold', color: '#1B4332' }]}>
                {datasetAtivo.nome}
              </Text>
              <Text style={[styles.alertText, { color: '#40916C' }]}>{datasetAtivo.linhas} elementos carregados</Text>
            </>
          ) : (
            <>
              <Text style={styles.alertTitle}>Olá!</Text>
              <Text style={styles.alertText}>Nenhum dataset carregado</Text>
              <Text style={styles.alertText}>Importe o arquivo ou adicione os dados manualmente</Text>
            </>
          )}
        </View>

        <View style={styles.sectionContainer}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Importar</Text>
            <View style={styles.sectionLine} />
          </View>

          <TouchableOpacity
            style={styles.buttonCsv}
            activeOpacity={0.8}
            onPress={() => navigation.navigate('IngestaoCSV')}
          >
            <Text style={styles.buttonTextLight}>Adicionar arquivo .csv ou .xlsx</Text>
            <Feather name="download" size={24} color="#ffffff" />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.buttonManual}
            activeOpacity={0.8}
            onPress={() => navigation.navigate('IngestaoManual')}
          >
            <Text style={styles.buttonTextLight}>Adicionar Dados Manualmente</Text>
            <Feather name="edit-3" size={24} color="#ffffff" />
          </TouchableOpacity>
        </View>

        <View style={styles.sectionContainer}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Cálculos</Text>
            <View style={styles.sectionLine} />
          </View>

          <TouchableOpacity
            style={styles.buttonCalculo}
            activeOpacity={0.8}
            onPress={() => navigation.navigate('Calculadora')}
          >
            <Text style={styles.buttonTextDark}>Estatística Descritiva</Text>
            <Text style={styles.calculoIconText}>123</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.sectionContainer}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Aprender</Text>
            <View style={styles.sectionLine} />
          </View>

          <TouchableOpacity
            style={styles.buttonAprenderOutline}
            activeOpacity={0.8}
            onPress={() => navigation.navigate('AprendizadoAulas')}
          >
            <Text style={styles.buttonTextAprender}>Assistir Aulas</Text>
            <MaterialCommunityIcons name="presentation" size={24} color="#A06A28" />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.buttonAprenderGreenOutline}
            activeOpacity={0.8}
            onPress={() => navigation.navigate('AprendizadoApostilas')}
          >
            <Text style={styles.buttonTextAprender}>Apostilas de Estudos</Text>
            <Feather name="book-open" size={24} color="#4A9F43" />
          </TouchableOpacity>
        </View>

        <View style={styles.sectionContainer}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Assistência</Text>
            <View style={styles.sectionLine} />
          </View>

          <TouchableOpacity
            style={styles.buttonIAGreenOutline}
            activeOpacity={0.8}
            onPress={() => navigation.navigate('AssistenteVirtual')}
          >
            <Text style={styles.buttonTextAprender}>Assistente Virtual</Text>
            <MaterialCommunityIcons name="robot-outline" size={24} color="#4A9F43" />
          </TouchableOpacity>

        </View>
      </ScrollView>

      {/* Pop-up Personalizado (Modal) */}
      <Modal
        animationType="fade"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>

            {modalType === 'menu' ? (
              /* --- CONTEÚDO DO MENU --- */
              <>
                <Text style={styles.modalTitle}>EpData</Text>
                <Text style={styles.modalSubtitle}>Escolha uma das opções abaixo:</Text>

                <TouchableOpacity style={styles.modalOptionBtn} onPress={() => setModalType('sobre')}>
                  <View style={styles.modalIconBg}>
                    <Feather name="info" size={20} color="#4A9F43" />
                  </View>
                  <Text style={styles.modalOptionText}>Sobre Nós</Text>
                  <Feather name="chevron-right" size={20} color="#ccc" />
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.modalOptionBtn}
                  onPress={() => {
                    setModalVisible(false);
                    navigation.reset({ index: 0, routes: [{ name: 'Welcome' }] });
                  }}
                >
                  <View style={[styles.modalIconBg, { backgroundColor: '#FFEBEE' }]}>
                    <Feather name="log-out" size={20} color="#D32F2F" />
                  </View>
                  <Text style={[styles.modalOptionText, { color: '#D32F2F' }]}>Sair</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.modalCancelBtn} onPress={() => setModalVisible(false)}>
                  <Text style={styles.modalCancelText}>Cancelar</Text>
                </TouchableOpacity>
              </>
            ) : (
              /* --- CONTEÚDO DO SOBRE NÓS --- */
              <>
                <View style={styles.modalHeaderSobre}>
                  <View style={styles.modalIconBgLarge}>
                    <MaterialCommunityIcons name="account-group-outline" size={36} color="#4A9F43" />
                  </View>
                  <Text style={styles.modalTitle}>Sobre a Equipe</Text>
                </View>

                <Text style={styles.modalBodyText}>
                  Olá, nós somos uma equipe de estudantes de Engenharia de Software da Universidade Federal do Amazonas (UFAM).
                </Text>

                <View style={styles.contactBox}>
                  <View style={styles.contactRow}>
                    <Feather name="mail" size={16} color="#40916C" />
                    <Text style={styles.contactText}>contato@epdata.com</Text>
                  </View>
                  <View style={styles.contactRow}>
                    <Feather name="phone" size={16} color="#40916C" />
                    <Text style={styles.contactText}>(92) 99384-3405</Text>
                  </View>
                </View>

                <TouchableOpacity style={styles.modalPrimaryBtn} onPress={() => setModalVisible(false)}>
                  <Text style={styles.modalPrimaryBtnText}>Fechar</Text>
                </TouchableOpacity>
              </>
            )}

          </View>
        </View>
      </Modal>

    </View>
  );
};

export default HomeScreen;