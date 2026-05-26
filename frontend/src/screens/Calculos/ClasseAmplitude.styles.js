import { StyleSheet, StatusBar } from 'react-native';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
    paddingTop: StatusBar.currentHeight || 44,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#76B672',
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    flex: 1,
    fontFamily: 'Poppins-Bold',
    fontSize: 18,
    color: '#333333',
    textAlign: 'center',
    marginRight: 40, // Compensa o botão de voltar para centralizar
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 40,
  },
  sectionContainer: {
    marginBottom: 28,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontFamily: 'Poppins-Bold',
    fontSize: 14,
    color: '#4A9F43',
    marginRight: 12,
  },
  sectionLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#E0E0E0',
  },
  formulaCard: {
    backgroundColor: '#1B4332',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 3,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 5,
  },
  formulaText: {
    fontFamily: 'Poppins-Bold',
    fontSize: 20,
    color: '#ffffff',
    letterSpacing: 0.5,
  },
  formulaSubText: {
    fontFamily: 'Poppins-SemiBold',
    fontSize: 16,
    color: '#B7E4C7',
    marginTop: 8,
  },
  explanationBox: {
    backgroundColor: '#F8F9FA',
    borderRadius: 12,
    padding: 16,
    borderLeftWidth: 4,
    borderLeftColor: '#76B672',
  },
  explanationText: {
    fontFamily: 'Poppins-Regular',
    fontSize: 13,
    color: '#555555',
    lineHeight: 20,
  },
  resultRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  resultCard: {
    flex: 0.48,
    backgroundColor: '#D8F3DC',
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: '#76B672',
    alignItems: 'center',
  },
  resultLabel: {
    fontFamily: 'Poppins-SemiBold',
    fontSize: 11,
    color: '#40916C',
    textAlign: 'center',
    marginBottom: 8,
  },
  resultValue: {
    fontFamily: 'Poppins-Bold',
    fontSize: 15,
    color: '#1B4332',
  },
  alertBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EDF7ED',
    padding: 12,
    borderRadius: 10,
  },
  alertText: {
    flex: 1,
    fontFamily: 'Poppins-Regular',
    fontSize: 11,
    color: '#40916C',
    marginLeft: 8,
  }
});

export default styles;