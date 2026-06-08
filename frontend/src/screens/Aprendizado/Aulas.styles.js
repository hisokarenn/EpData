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
    fontSize: 18, // Tamanho padrão estabelecido para títulos de topo
    color: '#333333',
  },
  iconButton: {
    padding: 8,
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 40,
  },
  videoCard: {
    width: '100%',
    backgroundColor: '#1B4332', // Tom verde escuro fechado para focar no conteúdo
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 28,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  videoTag: {
    fontFamily: 'Poppins-SemiBold',
    fontSize: 12,
    color: '#D8F3DC',
    textTransform: 'uppercase',
    marginTop: 12,
    marginBottom: 4,
  },
  videoTitle: {
    fontFamily: 'Poppins-Bold',
    fontSize: 16,
    color: '#ffffff',
    textAlign: 'center',
    lineHeight: 22,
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
  aulaItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#cccccc',
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 16,
    backgroundColor: '#ffffff',
    marginBottom: 12,
  },
  aulaItemWatched: {
    borderColor: '#76B672',
    backgroundColor: '#F4FBF4', // Fundo sutilmente esverdeado para indicar progresso concluído
  },
  aulaInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 8,
  },
  aulaIcon: {
    marginRight: 12,
  },
  textContainer: {
    flex: 1,
  },
  aulaTitle: {
    fontFamily: 'Poppins-SemiBold',
    fontSize: 14, // Fonte estável padrão para sub-itens
    color: '#444444',
    lineHeight: 18,
  },
  aulaTitleWatched: {
    color: '#1B4332',
  },
  aulaDuration: {
    fontFamily: 'Poppins-Regular',
    fontSize: 12,
    color: '#888888',
    marginTop: 2,
  },
  aulaDuration: {
    fontFamily: 'Poppins-Regular',
    fontSize: 12,
    color: '#888888',
    marginTop: 2,
  },

  aulaSelecionada: {
    borderWidth: 2,
    borderColor: '#4A9F43',
    backgroundColor: '#F4FAF3',
  },

  aulaTitleSelecionada: {
    color: '#1B4332',
    fontFamily: 'Poppins-Bold',
  }

});

export default styles;