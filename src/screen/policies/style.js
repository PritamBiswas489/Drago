import {StyleSheet} from 'react-native';
import {COLORS} from '../../theme/colors';

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: '#F4F7FA',
  },
  content: {
    padding: 16,
    paddingBottom: 24,
  },
  section: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E6EDF2',
    padding: 18,
    marginBottom: 12,
  },
  sectionHeading: {
    color: COLORS.navy,
    fontSize: 17,
    lineHeight: 23,
    fontWeight: '800',
    marginBottom: 10,
  },
  paragraph: {
    color: COLORS.ink,
    fontSize: 14,
    lineHeight: 22,
    marginBottom: 10,
  },
  bulletRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  bullet: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.orange,
    marginTop: 8,
    marginRight: 10,
  },
  bulletText: {
    flex: 1,
    color: COLORS.ink,
    fontSize: 14,
    lineHeight: 22,
  },
});

export default styles;
