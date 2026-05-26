import { StyleSheet } from 'react-native';
// Assumindo que o ficheiro metrics.js está na pasta utils
import { scale, verticalScale, fontScale } from '../../utils/metrics'; 

const styles = StyleSheet.create({
  container: {
    flex: 1, // Já é totalmente responsivo
    backgroundColor: '#76B672', // Tom de verde oficial do EpData
  },
  greenSection: {
    flex: 3, // Proporção garantida em qualquer ecrã
    justifyContent: 'center',
    alignItems: 'center',
  },
  logo: {
    width: scale(270),
    height: verticalScale(270),
    //marginBottom: verticalScale(10),
  },
  title: {
    fontFamily: 'Poppins-Bold',
    fontSize: fontScale(26), // Adapta-se às configurações de acessibilidade do telemóvel
    color: '#ffffff',
    marginTop: verticalScale(24),
    letterSpacing: 0.5, // Valores muito pequenos de tipografia podem manter-se fixos
  },
  whiteSection: {
    flex: 2,
    backgroundColor: '#ffffff',
    borderTopLeftRadius: scale(200), // Mantém a curvatura oval proporcional ao ecrã
    borderTopRightRadius: scale(200),
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: scale(40),
  },
  buttonComecar: {
    width: '80%', // Percentagens já são fluidas
    height: verticalScale(56),
    borderWidth: 2,
    borderColor: '#76B672',
    borderRadius: scale(28),
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: verticalScale(20),
  },
  buttonText: {
    fontFamily: 'Poppins-Bold',
    color: '#76B672',
    fontSize: fontScale(15), 
    letterSpacing: 0.5,
  },
  buttonSair: {
    padding: scale(10), // Aumenta a área de toque em ecrãs maiores
  },
  sairText: {
    fontFamily: 'Poppins-Bold',
    color: '#8B0000',
    fontSize: fontScale(14), 
    letterSpacing: 0.5,
  }
});

export default styles;