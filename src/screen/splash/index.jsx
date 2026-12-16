import React, {useEffect} from 'react';
import {
  View,
  Image,
  ImageBackground,
  StatusBar,
  useWindowDimensions,
} from 'react-native';
import {useAuth} from '../../context/AuthContext';

export default function SplashScreen({navigation}) {
  const {width, height} = useWindowDimensions();
  const {isAuthReady} = useAuth();

  useEffect(() => {
    if (!isAuthReady) {
      return undefined;
    }

    const timer = setTimeout(() => {
      navigation.replace('Main');
    }, 2200);

    return () => clearTimeout(timer);
  }, [isAuthReady, navigation]);

  return (
    <ImageBackground
      source={require('../../assets/images/splash/splash.png')}
      resizeMode="cover"
      style={{
        flex: 1,
        width,
        height,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <StatusBar barStyle="light-content" backgroundColor="#062849" />
      <View style={{width: '78%', alignItems: 'center'}}>
        <Image
          source={require('../../assets/images/splash/logo 5.png')}
          resizeMode="contain"
          style={{width: '100%', height: 105}}
        />
      </View>
    </ImageBackground>
  );
}
