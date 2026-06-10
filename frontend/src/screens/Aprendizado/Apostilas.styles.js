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
  iconButton: {
    padding: 8,
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 100,
  },
  infoCard: {
    width: '100%',
    backgroundColor: '#D8F3DC',
    borderRadius: 16,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: '#76B672',
    marginBottom: 28,
  },
  infoCardTextContainer: {
    flex: 1,
    marginRight: 12,
  },
  infoCardTitle: {
    fontFamily: 'Poppins-Bold',
    fontSize: 16,
    color: '#1B4332',
    marginBottom: 4,
  },
  infoCardSubtitle: {
    fontFamily: 'Poppins-Regular',
    fontSize: 12,
    color: '#40916C',
    lineHeight: 18,
  },
  sectionContainer: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontFamily: 'Poppins-Bold',
    fontSize: 15,
    color: '#333333',
    marginRight: 12,
  },
  sectionLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#cccccc',
  },
  materialItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#cccccc',
    borderRadius: 14,
    paddingVertical: 18,
    paddingHorizontal: 16,
    backgroundColor: '#ffffff',
    marginBottom: 12,
  },
  materialItemRead: {
    borderColor: '#76B672',
    backgroundColor: '#F4FBF4',
  },
  materialInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 12,
  },
  materialIcon: {
    marginRight: 10,
  },
  textContainer: {
    flex: 1,
  },
  materialTitle: {
    fontFamily: 'Poppins-SemiBold',
    fontSize: 13,
    color: '#444444',
    lineHeight: 18,
  },

  materialDescription: {
    fontFamily: 'Poppins-Regular',
    fontSize: 11,
    color: '#666666',
    marginTop: 2,
    lineHeight: 16,
  },
  materialTitleRead: {
    color: '#1B4332',
  },
  materialSize: {
    fontFamily: 'Poppins-Regular',
    fontSize: 11,
    color: '#888888',
    marginTop: 2,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    minWidth: 65,
  },
  badgeRead: {
    backgroundColor: '#E8F5E9',
  },
  badgeUnread: {
    backgroundColor: '#4A9F43',
  },
  badgeText: {
    fontFamily: 'Poppins-Bold',
    fontSize: 11,
  },
  badgeTextRead: {
    color: '#4A9F43',
  },
  badgeTextUnread: {
    color: '#ffffff',
  },
});

export default styles;