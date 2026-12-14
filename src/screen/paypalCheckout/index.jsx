import React, {useState} from 'react';
import {
  ActivityIndicator,
  StatusBar,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import WebView from 'react-native-webview';
import AppHeader from '../../commonComponents/AppHeader';
import {COLORS} from '../../theme/colors';
import styles from './style';

export default function PaypalCheckoutScreen({navigation, route}) {
  const approvalUrl = route.params?.approvalUrl;
  const [loadError, setLoadError] = useState('');
  const [webViewKey, setWebViewKey] = useState(0);
  const isValidPaypalUrl =
    typeof approvalUrl === 'string' &&
    /^https:\/\/(?:www\.)?(?:sandbox\.)?paypal\.com\/checkoutnow(?:\?|$)/i.test(
      approvalUrl,
    );

  const retryLoading = () => {
    setLoadError('');
    setWebViewKey(current => current + 1);
  };

  return (
    <SafeAreaView style={styles.page} edges={['left', 'right', 'bottom']}>
      <StatusBar backgroundColor={COLORS.navyDeep} barStyle="light-content" />
      <AppHeader
        title="PayPal Checkout"
        onBack={() => navigation.goBack()}
      />
      {!isValidPaypalUrl ? (
        <View style={styles.messageState}>
          <Text style={styles.messageTitle}>Invalid PayPal link</Text>
          <Text style={styles.messageText}>
            The approval link could not be opened. Return to checkout and try
            again.
          </Text>
        </View>
      ) : loadError ? (
        <View style={styles.messageState}>
          <Text style={styles.messageTitle}>Could not load PayPal</Text>
          <Text style={styles.messageText}>{loadError}</Text>
          <TouchableOpacity
            style={styles.retryButton}
            onPress={retryLoading}
            accessibilityRole="button">
            <Text style={styles.retryButtonText}>Try again</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <WebView
          key={webViewKey}
          source={{uri: approvalUrl}}
          style={styles.webView}
          javaScriptEnabled
          domStorageEnabled
          sharedCookiesEnabled
          thirdPartyCookiesEnabled
          setSupportMultipleWindows={false}
          startInLoadingState
          renderLoading={() => (
            <View style={styles.loadingState}>
              <ActivityIndicator size="large" color={COLORS.blue} />
              <Text style={styles.messageText}>Loading secure PayPal checkout…</Text>
            </View>
          )}
          onError={event => {
            setLoadError(
              event.nativeEvent.description || 'Please check your connection.',
            );
          }}
        />
      )}
    </SafeAreaView>
  );
}
