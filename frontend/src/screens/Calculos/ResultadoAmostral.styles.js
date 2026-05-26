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
    marginRight: 40,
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
    color: '#333333',
    marginRight: 12,
  },
  sectionLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#E0E0E0',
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
  formulaCard: {
    backgroundColor: '#D4A373', // Tom bronze/bege característico de EpData
    borderRadius: 16,
    padding: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  formulaCardDarkGreen: {
    backgroundColor: '#1B4332', // Identidade verde profunda para dispersão
    borderRadius: 16,
    padding: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  formulaText: {
    fontFamily: 'Poppins-Bold',
    fontSize: 18,
    color: '#ffffff',
  },
  formulaSubText: {
    fontFamily: 'Poppins-Regular',
    fontSize: 11,
    color: '#ffffff',
    opacity: 0.9,
    marginTop: 4,
  },
  resultGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  resultCard: {
    flex: 0.48,
    backgroundColor: '#FAF7F0',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E8C581',
    alignItems: 'center',
  },
  resultCardGreen: {
    flex: 0.48,
    backgroundColor: '#D8F3DC',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#76B672',
    alignItems: 'center',
  },
  resultCardFull: {
    width: '100%',
    backgroundColor: '#FAF7F0',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E8C581',
    alignItems: 'center',
  },
  resultCardFullGreen: {
    width: '100%',
    backgroundColor: '#D8F3DC',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#76B672',
    alignItems: 'center',
  },
  resultLabel: {
    fontFamily: 'Poppins-SemiBold',
    fontSize: 11,
    color: '#A06A28',
    marginBottom: 4,
  },
  resultLabelGreen: {
    fontFamily: 'Poppins-SemiBold',
    fontSize: 11,
    color: '#40916C',
    marginBottom: 4,
  },
  resultValue: {
    fontFamily: 'Poppins-Bold',
    fontSize: 15,
    color: '#A06A28',
  },
  resultValueGreen: {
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
    marginTop: 8,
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