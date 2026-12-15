import React, {useRef, useState} from 'react';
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
  const paymentDetails = {
    localOrderId: route.params?.localOrderId,
    paypalOrderId: route.params?.paypalOrderId,
    amount: route.params?.amount,
    currency: route.params?.currency,
    approvalUrl,
  };
  const [loadError, setLoadError] = useState('');
  const [webViewKey, setWebViewKey] = useState(0);
  const handledCallback = useRef(false);
  const isValidPaypalUrl =
    typeof approvalUrl === 'string' &&
    /^https:\/\/(?:www\.)?(?:sandbox\.)?paypal\.com\/checkoutnow(?:\?|$)/i.test(
      approvalUrl,
    );

  const retryLoading = () => {
    setLoadError('');
    setWebViewKey(current => current + 1);
  };

  const handlePaymentRedirect = request => {
    const url = request.url || '';
    const path = url.split(/[?#]/)[0].replace(/\/+$/, '').toLowerCase();
    const query = url.split('?')[1]?.split('#')[0] || '';
    const getParameter = name => {
      const entry = query.split('&').find(part => {
        const key = part.split('=')[0];
        try {
          return decodeURIComponent(key.replace(/\+/g, ' ')).toLowerCase() ===
            name.toLowerCase();
        } catch {
          return false;
        }
      });
      if (!entry) {
        return null;
      }

      try {
        return decodeURIComponent(
          entry.slice(entry.indexOf('=') + 1).replace(/\+/g, ' '),
        );
      } catch {
        return null;
      }
    };

    let destination;
    let params;
    if (path.endsWith('/capture-order')) {
      destination = 'PayPalReturn';
      params = {
        callback: {
          localOrderId: getParameter('local_order_id'),
          paypalOrderId: getParameter('token'),
          token: getParameter('token'),
          payerId: getParameter('PayerID'),
        },
      };
    } else if (
      /\/(?:checkout\/cancel|payment\/cancel|cancel-payment)$/i.test(path)
    ) {
      destination = 'PaymentCancel';
      params = paymentDetails;
    }

    if (destination && !handledCallback.current) {
      handledCallback.current = true;
      navigation.replace(destination, params);
      return false;
    }

    return !destination;
  };

  return (
    <SafeAreaView style={styles.page} edges={['left', 'right', 'bottom']}>
      <StatusBar backgroundColor={COLORS.navyDeep} barStyle="light-content" />
      <AppHeader
        title="PayPal Checkout"
        onBack={() => navigation.replace('PaymentCancel', paymentDetails)}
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
          onShouldStartLoadWithRequest={handlePaymentRedirect}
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
