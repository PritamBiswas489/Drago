import { StyleSheet } from 'react-native';
import { COLORS } from '../../../theme/colors';

const styles = StyleSheet.create({page:{flexGrow:1,backgroundColor:'#fff',padding:28,justifyContent:'center'},brand:{fontSize:48,fontWeight:'900',letterSpacing:2,color:'#087CC0',textAlign:'center'},subBrand:{fontSize:15,letterSpacing:4,color:'#7C8790',textAlign:'center',marginBottom:38},title:{fontSize:32,fontWeight:'800',color:COLORS.navy,textAlign:'center'},subtitle:{fontSize:17,color:COLORS.muted,textAlign:'center',marginBottom:28},input:{height:56,borderWidth:1,borderColor:COLORS.border,borderRadius:18,paddingHorizontal:18,marginBottom:14,fontSize:16,color:COLORS.ink},forgot:{alignItems:'flex-end',marginBottom:24},link:{color:COLORS.blue,fontWeight:'700'},errorMessage:{color:COLORS.red,fontSize:14,marginBottom:12,textAlign:'center'},or:{textAlign:'center',color:COLORS.muted,marginVertical:22},social:{height:54,borderWidth:1,borderColor:COLORS.border,borderRadius:28,justifyContent:'center',alignItems:'center',marginBottom:12},socialText:{fontSize:16,fontWeight:'600',color:COLORS.ink},bottom:{textAlign:'center',marginTop:22,color:COLORS.muted,fontSize:15}});

export default styles;
