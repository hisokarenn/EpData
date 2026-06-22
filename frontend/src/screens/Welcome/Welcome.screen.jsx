import React from 'react';
import { Text, View, Image, TouchableOpacity, BackHandler } from 'react-native';
import styles from './Welcome.styles.js'; 

const WelcomeScreen = ({ navigation }) => {
  const handleComecar = () => {
    navigation.navigate('MainApp');
  };

  const handleSair = () => {
    BackHandler.exitApp();
  };

  return (
    <View style={styles.container}>
      <View style={styles.greenSection}>
        <Image
          source={require('../../../assets/logo.png')}
          style={styles.logo}
          resizeMode="contain"
        />
        <Text style={styles.title}>EpData</Text>
      </View>

      <View style={styles.whiteSection}>
        <TouchableOpacity
          style={styles.buttonComecar}
          onPress={handleComecar}
          activeOpacity={0.7}
        >
          <Text style={styles.buttonText}>COMEÇAR</Text>
        </TouchableOpacity>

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