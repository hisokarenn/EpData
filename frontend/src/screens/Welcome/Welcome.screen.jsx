import React from 'react';
import { Text, View, Image, TouchableOpacity, BackHandler } from 'react-native';
import styles from './Welcome.styles.js'; // Importação do arquivo de estilos isolado

const WelcomeScreen = ({ navigation }) => {

  const handleComecar = () => {
    // Controller/Navegação: Redireciona o usuário para o painel principal
    navigation.navigate('MainApp');
  };

  const handleSair = () => {
    // Encerra o aplicativo nativamente no dispositivo
    BackHandler.exitApp();
  };

  return (
    <View style={styles.container}>
      {/* Secção Superior Verde */}
      <View style={styles.greenSection}>
        {/* A logo transparente agora fica direto no fundo verde, sem o círculo branco */}
        <Image
          source={require('../../../assets/logo.png')}
          style={styles.logo}
          resizeMode="contain"
        />
        <Text style={styles.title}>EpData</Text>
      </View>

      {/* Secção Inferior Branca Curvada */}
      <View style={styles.whiteSection}>
        {/* Botão Começar */}
        <TouchableOpacity
          style={styles.buttonComecar}
          onPress={handleComecar}
          activeOpacity={0.7}
        >
          <Text style={styles.buttonText}>COMEÇAR</Text>
        </TouchableOpacity>

        {/* Botão Sair */}
        <TouchableOpacity
          style={styles.buttonSair}
          onPress={handleSair}
          activeOpacity={0.7}
        >
          <Text style={styles.sairText}>SAIR</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default WelcomeScreen;