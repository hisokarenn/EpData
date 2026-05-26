import { StyleSheet, StatusBar, Dimensions } from 'react-native';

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
  headerTitle: {
    flex: 1,
    fontFamily: 'Poppins-Bold',
    fontSize: 18,
    color: '#333333',
    textAlign: 'center',
    marginRight: 40,
  },
  tabContainer: {
    flexDirection: 'row',
    padding: 16,
    justifyContent: 'center',
    backgroundColor: '#FDFCF0',
  },
  tabButton: {
    paddingVertical: 8,
    paddingHorizontal: 20,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#76B672',
    marginHorizontal: 5,
  },
  tabActive: {
    backgroundColor: '#4A9F43',
    borderColor: '#4A9F43',
  },
  tabText: {
    fontFamily: 'Poppins-SemiBold',
    fontSize: 12,
    color: '#4A9F43',
  },
  tabTextActive: {
    color: '#ffffff',
  },
  scrollContent: {
    padding: 20,
    alignItems: 'center',
  },
  chartWrapper: {
    width: '100%',
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 10,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  explanationBox: {
    marginTop: 30,
    padding: 16,
    backgroundColor: '#F8F9FA',
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#D4A373',
  },
  explTitle: {
    fontFamily: 'Poppins-Bold',
    fontSize: 14,
    color: '#1B4332',
    marginBottom: 6,
  },
  explText: {
    fontFamily: 'Poppins-Regular',
    fontSize: 12,
    color: '#555555',
    lineHeight: 18,
  },
  bold: {
    fontFamily: 'Poppins-Bold',
  },
  infoFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 24,
    opacity: 0.6,
  },
  infoFooterText: {
    fontFamily: 'Poppins-Regular',
    fontSize: 10,
    color: '#40916C',
    marginLeft: 6,
  }
});

export default styles;