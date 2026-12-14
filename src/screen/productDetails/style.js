import { StyleSheet } from 'react-native';
import { COLORS } from '../../theme/colors';

const NAVY = '#052F46';

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: NAVY,
  },
  page: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  header: {
    height: 72,
    backgroundColor: NAVY,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 22,
  },
  headerButton: {
    width: 58,
    height: 58,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerSpacer: {
    flex: 1,
  },
  scroll: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  scrollContent: {
    paddingBottom: 28,
  },
  loadingState: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingVertical: 12,
  },
  errorState: {
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  statusText: {
    color: COLORS.ink,
    fontSize: 14,
    textAlign: 'center',
  },
  retryButton: {
    marginTop: 10,
    backgroundColor: COLORS.navy,
    borderRadius: 8,
    paddingHorizontal: 18,
    paddingVertical: 8,
  },
  retryText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  gallery: {
    paddingTop: 12,
    paddingHorizontal: 15,
  },
  mainImageFrame: {
    width: '100%',
    height: 255,
    borderRadius: 20,
    overflow: 'hidden',
    backgroundColor: '#EDF3F8',
  },
  mainImage: {
    width: '100%',
    height: '100%',
  },
  thumbnailRow: {
    flexDirection: 'row',
    marginTop: 18,
    paddingHorizontal: 5,
    gap: 10,
  },
  thumbnailScroll: {
    marginTop: 18,
  },
  thumbnailFrame: {
    width: 82,
    height: 86,
    borderRadius: 15,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: 'transparent',
    backgroundColor: '#EDF3F8',
  },
  thumbnailSelected: {
    borderColor: '#0877D1',
  },
  thumbnail: {
    width: '100%',
    height: '100%',
  },
  body: {
    paddingHorizontal: 22,
    paddingTop: 22,
  },
  name: {
    color: '#071B29',
    fontSize: 27,
    lineHeight: 34,
    fontWeight: '800',
  },
  price: {
    color: '#071B29',
    fontSize: 30,
    lineHeight: 38,
    fontWeight: '800',
    marginTop: 5,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
  },
  rating: {
    color: '#F5B900',
    fontSize: 22,
    letterSpacing: -1,
  },
  ratingMuted: {
    color: '#D8DCE0',
    fontSize: 22,
  },
  review: {
    color: '#071B29',
    fontSize: 17,
  },
  description: {
    color: '#101C2A',
    fontSize: 18,
    lineHeight: 25,
    marginTop: 12,
  },
  sectionLabel: {
    color: '#071B29',
    fontSize: 22,
    lineHeight: 28,
    fontWeight: '800',
    marginTop: 26,
    marginBottom: 14,
  },
  lengthRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 9,
  },
  lengthOption: {
    flex: 1,
    minHeight: 56,
    borderWidth: 1.5,
    borderColor: '#D7DCE1',
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
  },
  lengthOptionSelected: {
    backgroundColor: NAVY,
    borderColor: NAVY,
  },
  lengthText: {
    color: '#071B29',
    fontSize: 19,
    fontWeight: '700',
  },
  lengthTextSelected: {
    color: '#FFFFFF',
  },
  variantList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  variantOption: {
    width: '47%',
    minHeight: 68,
    borderWidth: 1.5,
    borderColor: '#D7DCE1',
    borderRadius: 14,
    justifyContent: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: '#FFFFFF',
  },
  variantOptionSelected: {
    backgroundColor: NAVY,
    borderColor: NAVY,
  },
  variantName: {
    color: '#071B29',
    fontSize: 14,
    fontWeight: '700',
  },
  variantPrice: {
    color: '#071B29',
    fontSize: 14,
    marginTop: 4,
  },
  variantTextSelected: {
    color: '#FFFFFF',
  },
  quantityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 34,
    marginBottom: 28,
    gap: 28,
  },
  quantityLabel: {
    color: '#071B29',
    fontSize: 23,
    fontWeight: '800',
  },
  quantityControl: {
    height: 58,
    minWidth: 150,
    borderWidth: 1.5,
    borderColor: '#C9CDD1',
    borderRadius: 30,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 10,
  },
  quantityButton: {
    width: 42,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quantityValue: {
    minWidth: 28,
    textAlign: 'center',
    color: '#071B29',
    fontSize: 22,
    fontWeight: '700',
  },
  addToCartButton: {
    minHeight: 76,
    width: '100%',
    borderRadius: 38,
    backgroundColor: '#FF6500',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 18,
    marginTop: 12,
    elevation: 3,
  },
  addToCartText: {
    color: '#FFFFFF',
    fontSize: 25,
    fontWeight: '800',
  },
});

export default styles;
