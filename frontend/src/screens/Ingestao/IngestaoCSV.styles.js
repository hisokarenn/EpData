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
  content: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 24,
  },
  uploadBox: {
    width: '100%',
    height: 140,
    borderWidth: 2,
    borderColor: '#76B672',
    borderStyle: 'dashed',
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F4FBF4',
    padding: 16,
    marginBottom: 24,
  },
  uploadBoxDisabled: {
    borderColor: '#cccccc',
    backgroundColor: '#fafafa',
  },
  uploadBoxText: {
    fontFamily: 'Poppins-SemiBold',
    fontSize: 14,
    color: '#4A9F43',
    marginTop: 10,
    textAlign: 'center',
  },
  uploadBoxTextDisabled: {
    color: '#999999',
  },
  activeDatasetCard: {
    width: '100%',
    backgroundColor: '#D8F3DC', // Verde claro oficial do EpData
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
