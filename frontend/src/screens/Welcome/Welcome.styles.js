import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#76B672', // Tom de verde oficial do EpData
  },
  greenSection: {
    flex: 3,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logo: {
    width: 270,
    height: 270,
    //marginBottom: 10,
  },
  title: {
    fontFamily: 'Poppins-Bold',
    fontSize: 26, // Reduzido proporcionalmente de 32 para 26 para acompanhar o padrão sutil do app
    color: '#ffffff',
    marginTop: 24,
    letterSpacing: 0.5,
  },
  whiteSection: {
    flex: 2,
    backgroundColor: '#ffffff',
    borderTopLeftRadius: 200, // Efeito oval curvado do Figma
    borderTopRightRadius: 200,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
  },
  buttonComecar: {
    width: '80%',
    height: 56,
    borderWidth: 2,
    borderColor: '#76B672',
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  buttonText: {
    fontFamily: 'Poppins-Bold',
    color: '#76B672',
    fontSize: 15, // Reduzido de 18 para 15 para alinhar com os botões internos
    letterSpacing: 0.5,
  },
  buttonSair: {
    padding: 10,
  },
  sairText: {
    fontFamily: 'Poppins-Bold',
    color: '#8B0000',
    fontSize: 14, // Reduzido de 16 para 14 para manter a hierarquia secundária limpa
    letterSpacing: 0.5,
  }
});

export default styles;