import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  ActivityIndicator,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import {SafeAreaView} from 'react-native-safe-area-context';
import AppHeader from '../../commonComponents/AppHeader';
import api from '../../config/frontApi.config';
import {COLORS} from '../../theme/colors';
import {loadPaymentState, savePaymentState} from './paymentStorage';
import styles from './style';

export default function PayPalReturnScreen({navigation, route}) {
  const callback = useMemo(
    () => route.params?.callback || {},
    [route.params?.callback],
  );
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const processing = useRef(false);
  const isValidCallback = Boolean(
    callback.localOrderId && callback.token && callback.payerId,
  );

  const capturePayment = useCallback(async () => {
    if (!isValidCallback || processing.current) {
      return;
    }

    processing.current = true;
    setIsProcessing(true);
    setErrorMessage('');

    try {
      const previousState = await loadPaymentState();
      if (
        previousState?.status === 'paid' &&
        String(previousState.localOrderId) === String(callback.localOrderId) &&
        previousState.captureResult
      ) {
        navigation.replace('PaymentSuccess', {
          payment: previousState.captureResult,
        });
        return;
      }

      await savePaymentState({
        ...previousState,
        status: 'capturing',
        localOrderId: callback.localOrderId,
        paypalOrderId: callback.paypalOrderId || callback.token,
        callback,
        updatedAt: new Date().toISOString(),
      });

      const response = await api.get('/capture-order', {
        params: {
          local_order_id: callback.localOrderId,
          token: callback.token,
          PayerID: callback.payerId,
        },
      });
      const responseData = response.data;
      if (
        responseData?.success !== true ||
        String(responseData?.payment_status).toLowerCase() !== 'paid'
      ) {
        throw new Error(
          responseData?.message || 'PayPal could not confirm the payment.',
        );
      }

      const payment = {
        ...responseData,
        local_order_id:
          responseData.local_order_id || callback.localOrderId,
        paypal_order_id:
          responseData.paypal_order_id ||
          callback.paypalOrderId ||
          callback.token,
      };
      await savePaymentState({
        ...previousState,
        status: 'paid',
        localOrderId: payment.local_order_id,
        paypalOrderId: payment.paypal_order_id,
        amount: payment.amount || previousState?.amount,
        currency: payment.currency || previousState?.currency,
        captureResult: payment,
        updatedAt: new Date().toISOString(),
      });
      navigation.replace('PaymentSuccess', {payment});
    } catch (error) {
      console.error('Failed to capture PayPal payment:', error);
      const message =
        error.response?.data?.message ||
        error.message ||
        'Unable to confirm your payment. Please try again.';
      setErrorMessage(
        typeof message === 'string'
          ? message
          : 'Unable to confirm your payment. Please try again.',
      );
    } finally {
      processing.current = false;
      setIsProcessing(false);
    }
  }, [callback, isValidCallback, navigation]);

  useEffect(() => {
    if (isValidCallback) {
      capturePayment();
    } else {
      setErrorMessage(
        'The PayPal return details are incomplete. Your payment could not be confirmed.',
      );
    }
  }, [capturePayment, isValidCallback]);

  return (
    <SafeAreaView
      style={styles.page}
      edges={['left', 'right', 'bottom']}
      mode="padding">
      <AppHeader
        title="Confirming Payment"
        onBack={
          isProcessing
            ? undefined
            : () =>
                navigation.replace('PaymentCancel', {
                  localOrderId: callback.localOrderId,
                  paypalOrderId: callback.paypalOrderId || callback.token,
                })
        }
      />
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}>
        {isProcessing ? (
          <>
            <ActivityIndicator size="large" color={COLORS.blue} />
            <Text style={styles.title}>Confirming your payment</Text>
            <Text style={styles.description}>
              Please keep this screen open while we securely verify your
              PayPal payment.
            </Text>
          </>
        ) : (
          <>
            <View style={[styles.iconCircle, styles.errorIconCircle]}>
              <Icon name="alert-circle-outline" size={46} color={COLORS.red} />
            </View>
            <Text style={styles.title}>Payment confirmation needed</Text>
            <Text style={styles.description}>{errorMessage}</Text>
            {isValidCallback ? (
              <TouchableOpacity
                style={styles.primaryButton}
                onPress={capturePayment}
                accessibilityRole="button">
                <Text style={styles.primaryButtonText}>Try again</Text>
              </TouchableOpacity>
            ) : null}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
