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
  scrollContent: {
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 40,
  },
  inputContainer: {
    marginBottom: 24,
  },
  inputLabel: {
    fontFamily: 'Poppins-SemiBold',
    fontSize: 13,
    color: '#555555',
    marginBottom: 10,
    lineHeight: 18,
  },
  textArea: {
    fontFamily: 'Poppins-Regular',
    width: '100%',
    height: 220,
    borderWidth: 1,
    borderColor: '#cccccc',
    borderRadius: 14,
    padding: 16,
    fontSize: 13,
    backgroundColor: '#fafafa',
    color: '#333333',
  },
  textAreaDisabled: {
    backgroundColor: '#eeeeee',
    color: '#888888',
    borderColor: '#cccccc',
  },
  buttonSalvar: {
    backgroundColor: '#4A9F43',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderRadius: 14,
    paddingHorizontal: 20,
    paddingVertical: 18,
  },
  buttonTextLight: {
    fontFamily: 'Poppins-Bold',
    color: '#ffffff',
    fontSize: 14,
  },
  activeDatasetCard: {
    width: '100%',
    backgroundColor: '#D8F3DC',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#76B672',
    flexDirection: 'row',
    alignItems: 'center',
  },
  fileIconWrapper: {
    marginRight: 12,
  },
  fileMetaContainer: {
    flex: 1,
    marginRight: 8,
  },
  datasetLabel: {
    fontFamily: 'Poppins-SemiBold',
    fontSize: 11,
    color: '#40916C',
    marginBottom: 2,
  },
  datasetName: {
    fontFamily: 'Poppins-Bold',
    fontSize: 14,
    color: '#1B4332',
    marginBottom: 2,
  },
  datasetMeta: {
    fontFamily: 'Poppins-Regular',
    fontSize: 11,
    color: '#52B788',
  },
  deleteButton: {
    padding: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default styles;