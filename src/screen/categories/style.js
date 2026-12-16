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
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 10,
    elevation: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'transparent',
  },
  loadingCard: {
    width: 112,
    height: 112,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingRipple: {
    position: 'absolute',
    width: 76,
    height: 76,
    borderWidth: 2,
    borderColor: 'rgba(25, 115, 165, 0.4)',
    borderRadius: 38,
  },
  loadingFish: {
    width: 72,
    height: 72,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 36,
    backgroundColor: 'rgba(232, 243, 249, 0.9)',
    borderWidth: 1,
    borderColor: 'rgba(25, 115, 165, 0.16)',
  },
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
