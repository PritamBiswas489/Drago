import React, {useState} from 'react';
import {ActivityIndicator, StatusBar, Text, View} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import WebView from 'react-native-webview';
import AppHeader from '../../commonComponents/AppHeader';
import {COLORS} from '../../theme/colors';
import styles from './style';

export default function SocialWebScreen({navigation, route}) {
  const title = route.params?.title || 'Social Media';
  const url = route.params?.url;
  const [loadError, setLoadError] = useState('');
  const isValidUrl = typeof url === 'string' && /^https:\/\//i.test(url);

  return (
    <SafeAreaView style={styles.page} edges={['left', 'right', 'bottom']}>
      <StatusBar backgroundColor={COLORS.navyDeep} barStyle="light-content" />
      <AppHeader title={title} onBack={() => navigation.goBack()} />
      {isValidUrl && !loadError ? (
        <WebView
          source={{uri: url}}
          style={styles.webView}
          javaScriptEnabled
          domStorageEnabled
          sharedCookiesEnabled
          thirdPartyCookiesEnabled
          setSupportMultipleWindows={false}
          startInLoadingState
          renderLoading={() => (
            <View style={styles.loading}>
              <ActivityIndicator size="large" color={COLORS.blue} />
            </View>
          )}
          onError={event => {
            setLoadError(
              event.nativeEvent.description || 'Please check your connection.',
            );
          }}
        />
      ) : (
        <View style={styles.message}>
          <Text style={styles.messageText}>
            {loadError || 'This social media link is invalid.'}
          </Text>
        </View>
      )}
    </SafeAreaView>
  );
}
