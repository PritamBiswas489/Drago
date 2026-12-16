import {StyleSheet} from 'react-native';
import {COLORS} from '../../theme/colors';

const styles = StyleSheet.create({
  page: {flex: 1, backgroundColor: '#fff'},
  list: {padding: 16, flexGrow: 1},
  card: {
    flex: 1,
    backgroundColor: '#F0F5FA',
    borderRadius: 20,
    overflow: 'hidden',
    marginBottom: 14,
  },
  image: {width: '100%', height: 145},
  imagePlaceholder: {width: '100%', height: 145, backgroundColor: '#E2EAF1'},
  name: {
    fontSize: 17,
    fontWeight: '800',
    textAlign: 'center',
    color: COLORS.ink,
    padding: 12,
  },
  skeletonImage: {width: '100%', height: 145, backgroundColor: '#DCE5ED'},
  skeletonName: {
    height: 16,
    width: '60%',
    alignSelf: 'center',
    backgroundColor: '#DCE5ED',
    borderRadius: 8,
    marginVertical: 18,
  },
  columnWrapper: {gap: 14},
  descriptionCard: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E6EDF2',
    borderRadius: 16,
    marginBottom: 18,
    padding: 16,
    shadowColor: '#18364B',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  descriptionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 12,
  },
  descriptionIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#EAF4FB',
  },
  descriptionHeading: {
    flex: 1,
  },
  descriptionEyebrow: {
    color: COLORS.blue,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.9,
  },
  descriptionTitle: {
    color: COLORS.ink,
    fontSize: 16,
    fontWeight: '800',
    marginTop: 3,
  },
  descriptionText: {
    color: COLORS.muted,
    fontSize: 14,
    lineHeight: 22,
  },
  emptyState: {alignItems: 'center', justifyContent: 'center', padding: 32},
  emptyText: {color: COLORS.ink, fontSize: 16, textAlign: 'center'},
  retryButton: {
    marginTop: 16,
    backgroundColor: COLORS.blue,
    borderRadius: 8,
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  retryText: {color: '#FFFFFF', fontSize: 15, fontWeight: '700'},
});

export default styles;
