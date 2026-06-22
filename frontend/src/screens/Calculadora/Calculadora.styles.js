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
    marginRight: 8,
  },
  headerTitle: {
    flex: 1,
    fontFamily: 'Poppins-Bold',
    fontSize: 18, 
    color: '#333333',
  },
  headerIcons: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconButton: {
    padding: 8,
    marginLeft: 4,
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 100, 
  },
  activeDatasetCard: {
    backgroundColor: '#D8F3DC', 
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: '#76B672',
    marginBottom: 24,
  },
  datasetLabel: {
    fontFamily: 'Poppins-SemiBold',
    fontSize: 11, 
    color: '#40916C',
    marginBottom: 6,
  },
  datasetName: {
    fontFamily: 'Poppins-Bold',
    fontSize: 14, 
    color: '#1B4332',
    marginBottom: 4,
  },
  datasetMeta: {
    fontFamily: 'Poppins-Regular',
    fontSize: 11, 
    color: '#52B788',
  },
  rowToggle: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  toggleText: {
    fontFamily: 'Poppins-Bold',
    fontSize: 14, 
    color: '#333333',
  },
  inputAmostra: {
    fontFamily: 'Poppins-Regular',
    borderWidth: 1,
    borderColor: '#cccccc',
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 13, 
    backgroundColor: '#fafafa',
    color: '#333333',
    marginBottom: 24,
  },
  sectionContainer: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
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
    backgroundColor: '#cccccc',
  },
  buttonOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#D4A373', 
    borderRadius: 14,
    paddingVertical: 18,
    paddingHorizontal: 20,
    backgroundColor: '#ffffff',
    marginBottom: 12,
  },
  buttonOptionGreen: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#76B672', 
    borderRadius: 14,
    paddingVertical: 18,
    paddingHorizontal: 20,
    backgroundColor: '#ffffff',
    marginBottom: 12,
  },
  buttonOptionBlue: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#A8DADC', 
    borderRadius: 14,
    paddingVertical: 18,
    paddingHorizontal: 20,
    backgroundColor: '#ffffff',
    marginBottom: 12,
  },
  buttonText: {
    fontFamily: 'Poppins-SemiBold',
    fontSize: 14,
    color: '#4A4A4A',
  },
  title: {
    fontFamily: 'Poppins-Bold', 
    fontSize: 20, 
    color: '#ffffff',
  },
  textRegular: {
    fontFamily: 'Poppins-Regular', 
    fontSize: 13, 
  }
});

export default styles;