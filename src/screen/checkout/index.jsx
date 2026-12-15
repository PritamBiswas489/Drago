import React, {useCallback, useEffect, useMemo, useState} from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import AppHeader from '../../commonComponents/AppHeader';
import api from '../../config/frontApi.config';
import {useAuth} from '../../context/AuthContext';
import {useCart} from '../../context/CartContext';
import {COLORS} from '../../theme/colors';
import {savePaymentState} from '../payment/paymentStorage';
import styles from './style';

const STEPS = ['Customer Info', 'Shipping Method', 'Checkout'];
const SHIPPING_METHOD = {
  id: 'ups-ground',
  name: 'UPS Ground',
  price: 0,
  estimate: '',
};

function FormField({
  label,
  value,
  onChangeText,
  error,
  keyboardType = 'default',
  autoCapitalize = 'words',
  maxLength,
  secureTextEntry = false,
}) {
  return (
    <View style={styles.field}>
      <Text style={styles.fieldLabel}>
        {label}
        <Text style={styles.requiredStar}> *</Text>
      </Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        style={[styles.input, error && styles.inputError]}
        placeholder={`Enter ${label.toLowerCase()}`}
        placeholderTextColor="#8B98A5"
        keyboardType={keyboardType}
        autoCapitalize={autoCapitalize}
        maxLength={maxLength}
        secureTextEntry={secureTextEntry}
      />
      {error ? <Text style={styles.errorText}>{error}</Text> : null}
    </View>
  );
}

function StateField({label, value, onPress, error}) {
  return (
    <View style={styles.field}>
      <Text style={styles.fieldLabel}>
        {label}
        <Text style={styles.requiredStar}> *</Text>
      </Text>
      <Pressable
        style={[styles.input, styles.stateInput, error && styles.inputError]}
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={`${label}, ${value || 'select state'}`}>
        <Text
          numberOfLines={1}
          style={[styles.stateValue, !value && styles.statePlaceholder]}>
          {value || 'Select state'}
        </Text>
        <Icon name="chevron-down" size={18} color={COLORS.muted} />
      </Pressable>
      {error ? <Text style={styles.errorText}>{error}</Text> : null}
    </View>
  );
}

function formatCurrency(value) {
  return `$${value.toFixed(2)}`;
}

export default function CheckoutScreen({navigation, route}) {
  const insets = useSafeAreaInsets();
  const {cartItems} = useCart();
  const {isAuthenticated, token} = useAuth();
  const isGuestCheckout = route?.params?.isGuestCheckout === true;
  const items = Object.values(cartItems);
  const [step, setStep] = useState(0);
  const [createAccount, setCreateAccount] = useState(false);
  const [accountPassword, setAccountPassword] = useState('');
  const [sameAsBilling, setSameAsBilling] = useState(true);
  const [shippingMethod, setShippingMethod] = useState(null);
  const [isShippingLoading, setIsShippingLoading] = useState(false);
  const [shippingError, setShippingError] = useState('');
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponError, setCouponError] = useState('');
  const [isCouponLoading, setIsCouponLoading] = useState(false);
  const [couponSuccess, setCouponSuccess] = useState(null);
  const [states, setStates] = useState([]);
  const [statesLoading, setStatesLoading] = useState(true);
  const [statesError, setStatesError] = useState('');
  const [statePicker, setStatePicker] = useState(null);
  const [serviceTaxRate, setServiceTaxRate] = useState(null);
  const [serviceTaxId, setServiceTaxId] = useState(null);
  const [taxSettingsLoading, setTaxSettingsLoading] = useState(true);
  const [taxSettingsError, setTaxSettingsError] = useState('');
  const [isSubmittingOrder, setIsSubmittingOrder] = useState(false);
  const [errors, setErrors] = useState({});
  const [billing, setBilling] = useState({
    name: '',
    street: '',
    city: '',
    state: '',
    zip: '',
  });
  const [shipping, setShipping] = useState({
    name: '',
    street: '',
    city: '',
    state: '',
    zip: '',
  });
  const [contact, setContact] = useState({email: '', phone: ''});

  const loadStates = useCallback(async () => {
    setStatesLoading(true);
    setStatesError('');

    try {
      const response = await api.get('/checkout/states');
      if (
        response.data?.status !== 'success' ||
        !Array.isArray(response.data?.data)
      ) {
        throw new Error('Invalid states response.');
      }

      const availableStates = response.data.data.filter(
        state => state && typeof state.name === 'string' && state.name.trim(),
      );
      if (!availableStates.length) {
        throw new Error('No states were returned by the server.');
      }
      setStates(availableStates);
    } catch (error) {
      console.error('Failed to load checkout states:', error);
      setStatesError(
        error.response?.data?.message ||
          error.message ||
          'Unable to load states. Please try again.',
      );
    } finally {
      setStatesLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStates();
  }, [loadStates]);

  const loadTaxSettings = useCallback(async () => {
    setTaxSettingsLoading(true);
    setTaxSettingsError('');

    try {
      const response = await api.get('/checkout/setting');
      const rawTaxRate = response.data?.data?.services_tax;
      if (
        response.data?.status !== 'success' ||
        rawTaxRate === null ||
        rawTaxRate === undefined ||
        rawTaxRate === ''
      ) {
        throw new Error('Invalid checkout tax settings response.');
      }

      const rate = Number(rawTaxRate);
      if (!Number.isFinite(rate) || rate < 0) {
        throw new Error('The checkout tax rate is invalid.');
      }
      setServiceTaxRate(rate);
      setServiceTaxId(response.data.data.id ?? null);
    } catch (error) {
      const responseMessage =
        error.response?.data?.message ||
        error.response?.data?.msg ||
        error.message;
      const message =
        typeof responseMessage === 'string'
          ? responseMessage
          : 'Unable to load the checkout tax rate.';
      console.error('Failed to load checkout tax settings:', message);
      setTaxSettingsError(message);
      setServiceTaxRate(null);
      setServiceTaxId(null);
    } finally {
      setTaxSettingsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTaxSettings();
  }, [loadTaxSettings]);

  useEffect(() => {
    if (!couponSuccess) {
      return undefined;
    }

    const timer = setTimeout(() => setCouponSuccess(null), 2400);
    return () => clearTimeout(timer);
  }, [couponSuccess]);

  const subtotal = useMemo(
    () =>
      items.reduce(
        (total, item) =>
          total + Number(item.price) * (Number(item.quantity) || 0),
        0,
      ),
    [items],
  );
  const shippingAddress = sameAsBilling ? billing : shipping;
  const shippingCost = shippingMethod ? shippingMethod.price : 0;
  const discountAmount = appliedCoupon?.discountAmount || 0;
  const discountedSubtotal = Math.max(0, subtotal - discountAmount);
  const tax =
    serviceTaxRate === null
      ? null
      : Math.round(
          (((discountedSubtotal + shippingCost) * serviceTaxRate) / 100 +
            Number.EPSILON) *
            100,
        ) / 100;
  const total =
    tax === null ? null : discountedSubtotal + shippingCost + tax;

  const updateForm = (setter, field, value, errorKey) => {
    setter(current => ({...current, [field]: value}));
    if (errorKey) {
      setErrors(current => ({...current, [errorKey]: undefined}));
    }
  };

  const selectShippingMethod = async () => {
    if (isShippingLoading) {
      return;
    }

    const getStateCode = address =>
      states.find(
        state =>
          state.name.trim().toLowerCase() ===
          address.state.trim().toLowerCase(),
      )?.iso2;
    const billingStateCode = getStateCode(billing);
    const shippingStateCode = getStateCode(shippingAddress);

    if (!billingStateCode || !shippingStateCode) {
      setShippingError('Select a valid state for both addresses.');
      return;
    }

    const payload = {
      billing: {...billing, state: billingStateCode},
      shipping: {...shippingAddress, state: shippingStateCode},
      same_as_billing: sameAsBilling,
      contact: {...contact},
      cart: {...cartItems},
    };

    console.log('UPS Ground shipping request payload:', payload);
    setIsShippingLoading(true);
    setShippingError('');

    try {
      const response = await api.post(
        '/checkout/shipping/ups-ground',
        payload,
      );
      if (response.data?.status !== 1) {
        throw new Error(
          response.data?.msg || 'The shipping method could not be selected.',
        );
      }

      const totalCharges = Number(response.data.totalCharges);
      if (!Number.isFinite(totalCharges) || totalCharges < 0) {
        throw new Error('The shipping response did not include valid charges.');
      }

      setShippingMethod({
        ...SHIPPING_METHOD,
        price: totalCharges,
        service_type: response.data.service_type,
      });
      setErrors(current => ({...current, shippingMethod: undefined}));
    } catch (error) {
      const responseMessage = error.response?.data?.message;
      const message =
        (typeof responseMessage === 'string' && responseMessage) ||
        error.message ||
        'Unable to select UPS Ground. Please try again.';
      console.error('UPS Ground shipping request failed:', message);
      setShippingError(message);
      setShippingMethod(null);
    } finally {
      setIsShippingLoading(false);
    }
  };

  const validateCustomerInfo = () => {
    const nextErrors = {};
    const requiredFields = [
      ['billing.name', billing.name, 'Billing name'],
      ['billing.street', billing.street, 'Billing street address'],
      ['billing.city', billing.city, 'Billing city'],
      ['billing.state', billing.state, 'Billing state'],
      ['billing.zip', billing.zip, 'Billing ZIP code'],
      ['contact.email', contact.email, 'Email address'],
      ['contact.phone', contact.phone, 'Phone number'],
    ];

    if (!sameAsBilling) {
      requiredFields.push(
        ['shipping.name', shipping.name, 'Shipping name'],
        ['shipping.street', shipping.street, 'Shipping street address'],
        ['shipping.city', shipping.city, 'Shipping city'],
        ['shipping.state', shipping.state, 'Shipping state'],
        ['shipping.zip', shipping.zip, 'Shipping ZIP code'],
      );
    }

    requiredFields.forEach(([key, value, label]) => {
      if (!value.trim()) {
        nextErrors[key] = `${label} is required.`;
      }
    });

    if (
      contact.email.trim() &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact.email.trim())
    ) {
      nextErrors['contact.email'] = 'Enter a valid email address.';
    }
    if (
      billing.zip.trim() &&
      !/^[A-Za-z0-9 -]{3,10}$/.test(billing.zip.trim())
    ) {
      nextErrors['billing.zip'] = 'Enter a valid ZIP or postal code.';
    }
    if (
      !sameAsBilling &&
      shipping.zip.trim() &&
      !/^[A-Za-z0-9 -]{3,10}$/.test(shipping.zip.trim())
    ) {
      nextErrors['shipping.zip'] = 'Enter a valid ZIP or postal code.';
    }
    if (contact.phone.trim() && contact.phone.replace(/\D/g, '').length < 7) {
      nextErrors['contact.phone'] = 'Enter a valid phone number.';
    }
    if (isGuestCheckout && createAccount && !accountPassword.trim()) {
      nextErrors.accountPassword = 'Enter a password to create your account.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const continueToNextStep = () => {
    if (step === 0 && !validateCustomerInfo()) {
      return;
    }
    if (step === 1 && !shippingMethod) {
      setErrors(current => ({
        ...current,
        shippingMethod: 'Please select a shipping method.',
      }));
      return;
    }
    setErrors({});
    setStep(current => Math.min(current + 1, STEPS.length - 1));
  };

  const submitOrder = async () => {
    if (isSubmittingOrder) {
      return;
    }
    if (isCouponLoading) {
      Alert.alert(
        'Coupon check in progress',
        'Wait for the promo code to finish validating before submitting your order.',
      );
      return;
    }
    if (!items.length) {
      Alert.alert('Cart is empty', 'Add a product before placing your order.');
      return;
    }
    if (!shippingMethod) {
      Alert.alert('Shipping method required', 'Select UPS Ground to continue.');
      return;
    }
    if (serviceTaxRate === null || tax === null || total === null) {
      Alert.alert(
        'Tax unavailable',
        'The service tax could not be calculated. Please retry loading checkout settings.',
      );
      return;
    }

    const getStateCode = address =>
      states.find(
        state =>
          state.name.trim().toLowerCase() ===
          address.state.trim().toLowerCase(),
      )?.iso2;
    const billingStateCode = getStateCode(billing);
    const shippingStateCode = getStateCode(shippingAddress);
    if (!billingStateCode || !shippingStateCode) {
      Alert.alert(
        'Invalid address',
        'Select a valid state for both addresses before placing your order.',
      );
      return;
    }

    const calculation = {
      item_sub_total: subtotal.toFixed(2),
      coupon_discount_amount: discountAmount.toFixed(2),
      discounted_item_sub_total: discountedSubtotal.toFixed(2),
      shipping_charge: shippingCost.toFixed(2),
      services_tax_id: serviceTaxId,
      services_tax_rate: serviceTaxRate,
      services_tax_amount: tax.toFixed(2),
      total_payable: total.toFixed(2),
    };
    const payload = {
      billing: {...billing, state: billingStateCode},
      shipping: {...shippingAddress, state: shippingStateCode},
      same_as_billing: sameAsBilling,
      contact: {...contact},
      cart: {...cartItems},
      shipping_method: {
        id: shippingMethod.id,
        name: shippingMethod.name,
        service_type: shippingMethod.service_type,
        charge: shippingCost.toFixed(2),
      },
      coupon: appliedCoupon
        ? {
            code: appliedCoupon.code,
            category_ids: appliedCoupon.categories.map(
              category => category.category_id,
            ),
            discount_percent: appliedCoupon.discountPercent,
            discount_amount: discountAmount.toFixed(2),
            category_breakdown: appliedCoupon.categories,
          }
        : null,
      calculation,
      user_login: isAuthenticated ? 'yes' : 'no',
      ...(isAuthenticated && token ? {token} : {}),
      create_account: isGuestCheckout && createAccount ? 'yes' : 'no',
      ...(isGuestCheckout && createAccount
        ? {password: accountPassword}
        : {}),
    };

    const payloadForLog = {...payload};
    if ('password' in payloadForLog) {
      payloadForLog.password = '[REDACTED]';
    }
    if ('token' in payloadForLog) {
      payloadForLog.token = '[REDACTED]';
    }
    console.log('Create order request payload:', payloadForLog);
    setIsSubmittingOrder(true);
    try {
      const response = await api.post('/checkout/create-order', payload);
      const orderData = response.data;
      if (orderData?.success !== true) {
        throw new Error(
          orderData?.message ||
            orderData?.msg ||
            'The order could not be created.',
        );
      }

      if (isGuestCheckout && createAccount) {
        setAccountPassword('');
      }

      const approvalUrl = orderData.approval_url;
      if (
        typeof approvalUrl !== 'string' ||
        !/^https:\/\/(?:www\.)?(?:sandbox\.)?paypal\.com\/checkoutnow(?:\?|$)/i.test(
          approvalUrl,
        )
      ) {
        Alert.alert(
          'Order created',
          `${orderData.message || 'Your PayPal order was created.'} The PayPal approval link is missing or invalid.`,
        );
        return;
      }

      const paymentDetails = {
        status: 'pending',
        localOrderId: orderData.local_order_id,
        paypalOrderId: orderData.paypal_order_id,
        amount: orderData.amount,
        currency: orderData.currency,
        approvalUrl,
        createdAt: new Date().toISOString(),
      };
      try {
        await savePaymentState(paymentDetails);
      } catch (error) {
        console.error('Failed to save PayPal order details:', error);
        Alert.alert(
          'Payment not started',
          `Order ${orderData.local_order_id} was created, but payment details could not be saved on this device. Please contact support before creating another order.`,
        );
        return;
      }
      navigation.navigate('PayPalCheckout', {
        approvalUrl,
        localOrderId: orderData.local_order_id,
        paypalOrderId: orderData.paypal_order_id,
        amount: orderData.amount,
        currency: orderData.currency,
      });
    } catch (error) {
      const responseMessage =
        error.response?.data?.message ||
        error.response?.data?.msg ||
        error.message;
      const message =
        typeof responseMessage === 'string'
          ? responseMessage
          : 'Unable to submit your order. Please try again.';
      console.error('Failed to create checkout order:', message);
      Alert.alert('Order failed', message);
    } finally {
      setIsSubmittingOrder(false);
    }
  };

  const applyCoupon = async () => {
    if (isCouponLoading || appliedCoupon) {
      return;
    }

    const code = couponCode.trim();
    if (!code) {
      setCouponError('Enter a promo code to apply it.');
      return;
    }

    const categorySubtotals = new Map();
    for (const item of items) {
      const categoryId = item.category_id;
      const itemSubtotal =
        Number(item.price) * (Number(item.quantity) || 0);
      if (
        categoryId == null ||
        String(categoryId).trim() === '' ||
        !Number.isFinite(itemSubtotal) ||
        itemSubtotal < 0
      ) {
        setCouponError(
          'A product category is missing, so this coupon cannot be checked.',
        );
        return;
      }

      const key = String(categoryId);
      categorySubtotals.set(
        key,
        (categorySubtotals.get(key) || 0) + itemSubtotal,
      );
    }

    if (!categorySubtotals.size) {
      setCouponError('Add a product to your cart before applying a coupon.');
      return;
    }

    setIsCouponLoading(true);
    setCouponError('');

    try {
      const results = await Promise.all(
        Array.from(categorySubtotals, async ([categoryId, itemSubtotal]) => {
          try {
            const response = await api.post('/checkout/coupon', {
              code,
              category_id: categoryId,
              item_sub_total: itemSubtotal.toFixed(2),
            });
            return response.data;
          } catch (error) {
            const responseMessage =
              error.response?.data?.message ||
              error.response?.data?.msg ||
              error.message;
            return {
              status: 'error',
              message:
                typeof responseMessage === 'string'
                  ? responseMessage
                  : 'Unable to validate this promo code.',
            };
          }
        }),
      );
      const successfulCoupons = results.filter(
        result => result?.status === 'success' && result.data,
      );

      if (!successfulCoupons.length) {
        throw new Error(
          results.find(result => result?.message)?.message ||
            'This promo code is not valid for the items in your cart.',
        );
      }

      const totalDiscount = successfulCoupons.reduce(
        (totalAmount, result) =>
          totalAmount + Number(result.data.discount_amount),
        0,
      );
      if (
        !Number.isFinite(totalDiscount) ||
        totalDiscount < 0 ||
        totalDiscount > subtotal
      ) {
        throw new Error('The coupon response included an invalid discount.');
      }

      const appliedCode = successfulCoupons[0].data.code || code;
      const discountPercent = Number(
        successfulCoupons[0].data.discount_percent,
      );
      const coupon = {
        code: appliedCode,
        discountAmount: totalDiscount,
        discountPercent: Number.isFinite(discountPercent)
          ? discountPercent
          : null,
        categories: successfulCoupons.map(result => ({
          category_id: result.data.category_id,
          item_sub_total: Number(result.data.item_sub_total).toFixed(2),
          discount_amount: Number(result.data.discount_amount).toFixed(2),
          discount_percent: Number.isFinite(
            Number(result.data.discount_percent),
          )
            ? Number(result.data.discount_percent)
            : null,
        })),
      };
      setAppliedCoupon(coupon);
      setCouponCode(appliedCode);
      setCouponSuccess(coupon);
    } catch (error) {
      const message =
        typeof error.message === 'string'
          ? error.message
          : 'Unable to apply this promo code.';
      setCouponError(message);
      console.error('Failed to apply checkout coupon:', message);
    } finally {
      setIsCouponLoading(false);
    }
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
    setCouponCode('');
    setCouponError('');
    setCouponSuccess(null);
  };

  const chooseState = selectedState => {
    if (statePicker === 'billing') {
      updateForm(setBilling, 'state', selectedState.name, 'billing.state');
    } else if (statePicker === 'shipping') {
      updateForm(setShipping, 'state', selectedState.name, 'shipping.state');
    }
    setStatePicker(null);
  };

  const renderProgress = () => (
    <View style={styles.progressCard}>
      {STEPS.map((label, index) => {
        const complete = index < step;
        const active = index === step;
        return (
          <React.Fragment key={label}>
            {index > 0 ? (
              <View
                style={[
                  styles.progressLine,
                  index <= step && styles.progressLineComplete,
                ]}
              />
            ) : null}
            <View style={styles.progressStep}>
              <View
                style={[
                  styles.progressCircle,
                  (active || complete) && styles.progressCircleActive,
                ]}>
                {complete ? (
                  <Icon name="checkmark" size={17} color="#FFFFFF" />
                ) : (
                  <Text
                    style={[
                      styles.progressNumber,
                      active && styles.progressNumberActive,
                    ]}>
                    {index + 1}
                  </Text>
                )}
              </View>
              <Text
                style={[
                  styles.progressLabel,
                  active && styles.progressLabelActive,
                  complete && styles.progressLabelComplete,
                ]}>
                {label}
              </Text>
            </View>
          </React.Fragment>
        );
      })}
    </View>
  );

  const renderCustomerInfo = () => (
    <>
      {statesError ? (
        <View style={styles.stateLoadError}>
          <Text style={styles.stateLoadErrorText}>
            Could not load the state list. {statesError}
          </Text>
          <TouchableOpacity
            onPress={loadStates}
            accessibilityRole="button"
            disabled={statesLoading}>
            <Text style={styles.stateRetryText}>
              {statesLoading ? 'Loading…' : 'Retry'}
            </Text>
          </TouchableOpacity>
        </View>
      ) : null}
      <View style={styles.sectionCard}>
        <View style={styles.sectionHeading}>
          <View style={styles.sectionIcon}>
            <Icon name="receipt-outline" size={19} color={COLORS.navy} />
          </View>
          <View>
            <Text style={styles.sectionTitle}>Billing Address</Text>
            <Text style={styles.sectionHint}>Where should we bill you?</Text>
          </View>
        </View>
        <FormField
          label="Name"
          value={billing.name}
          error={errors['billing.name']}
          onChangeText={value =>
            updateForm(setBilling, 'name', value, 'billing.name')
          }
        />
        <FormField
          label="Street Address"
          value={billing.street}
          error={errors['billing.street']}
          onChangeText={value =>
            updateForm(setBilling, 'street', value, 'billing.street')
          }
        />
        <View style={styles.fieldRow}>
          <FormField
            label="City"
            value={billing.city}
            error={errors['billing.city']}
            onChangeText={value =>
              updateForm(setBilling, 'city', value, 'billing.city')
            }
          />
          <StateField
            label="State"
            value={billing.state}
            onPress={() => setStatePicker('billing')}
            error={errors['billing.state']}
          />
        </View>
        <FormField
          label="ZIP / Postal Code"
          value={billing.zip}
          error={errors['billing.zip']}
          autoCapitalize="characters"
          onChangeText={value =>
            updateForm(setBilling, 'zip', value, 'billing.zip')
          }
        />
      </View>

      <View style={styles.sectionCard}>
        <View style={styles.sectionHeading}>
          <View style={styles.sectionIcon}>
            <Icon name="call-outline" size={19} color={COLORS.navy} />
          </View>
          <View>
            <Text style={styles.sectionTitle}>Contact Information</Text>
            <Text style={styles.sectionHint}>
              For order and delivery updates
            </Text>
          </View>
        </View>
        <FormField
          label="Email Address"
          value={contact.email}
          error={errors['contact.email']}
          keyboardType="email-address"
          autoCapitalize="none"
          onChangeText={value =>
            updateForm(setContact, 'email', value, 'contact.email')
          }
        />
        <FormField
          label="Phone Number"
          value={contact.phone}
          error={errors['contact.phone']}
          keyboardType="phone-pad"
          autoCapitalize="none"
          onChangeText={value =>
            updateForm(setContact, 'phone', value, 'contact.phone')
          }
        />
      </View>

      <View style={styles.sectionCard}>
        <View style={styles.sectionHeading}>
          <View style={styles.sectionIcon}>
            <Icon name="home-outline" size={19} color={COLORS.navy} />
          </View>
          <View>
            <Text style={styles.sectionTitle}>Shipping Information</Text>
            <Text style={styles.sectionHint}>Where should we deliver?</Text>
          </View>
        </View>
        <TouchableOpacity
          style={styles.checkboxRow}
          onPress={() => setSameAsBilling(value => !value)}
          accessibilityRole="checkbox"
          accessibilityState={{checked: sameAsBilling}}>
          <View
            style={[
              styles.checkbox,
              sameAsBilling && styles.checkboxChecked,
            ]}>
            {sameAsBilling ? (
              <Icon name="checkmark" size={14} color="#FFFFFF" />
            ) : null}
          </View>
          <Text style={styles.checkboxLabel}>
            Same as billing address
          </Text>
        </TouchableOpacity>
        {!sameAsBilling ? (
          <>
            <FormField
              label="Name"
              value={shipping.name}
              error={errors['shipping.name']}
              onChangeText={value =>
                updateForm(setShipping, 'name', value, 'shipping.name')
              }
            />
            <FormField
              label="Street Address"
              value={shipping.street}
              error={errors['shipping.street']}
              onChangeText={value =>
                updateForm(setShipping, 'street', value, 'shipping.street')
              }
            />
            <View style={styles.fieldRow}>
              <FormField
                label="City"
                value={shipping.city}
                error={errors['shipping.city']}
                onChangeText={value =>
                  updateForm(setShipping, 'city', value, 'shipping.city')
                }
              />
              <StateField
                label="State"
                value={shipping.state}
                onPress={() => setStatePicker('shipping')}
                error={errors['shipping.state']}
              />
            </View>
            <FormField
              label="ZIP / Postal Code"
              value={shipping.zip}
              error={errors['shipping.zip']}
              autoCapitalize="characters"
              onChangeText={value =>
                updateForm(setShipping, 'zip', value, 'shipping.zip')
              }
            />
          </>
        ) : null}
      </View>

      {isGuestCheckout ? (
        <View style={styles.sectionCard}>
          <TouchableOpacity
            style={styles.checkboxRow}
            onPress={() => {
              const nextValue = !createAccount;
              setCreateAccount(nextValue);
              if (!nextValue) {
                setAccountPassword('');
                setErrors(current => ({
                  ...current,
                  accountPassword: undefined,
                }));
              }
            }}
            accessibilityRole="checkbox"
            accessibilityState={{checked: createAccount}}>
            <View
              style={[
                styles.checkbox,
                createAccount && styles.checkboxChecked,
              ]}>
              {createAccount ? (
                <Icon name="checkmark" size={14} color="#FFFFFF" />
              ) : null}
            </View>
            <Text style={styles.checkboxLabel}>Create An Account</Text>
          </TouchableOpacity>
          {createAccount ? (
            <>
              <View style={styles.accountPasswordNote}>
                <Icon
                  name="information-circle-outline"
                  size={18}
                  color={COLORS.blue}
                />
                <Text style={styles.accountPasswordNoteText}>
                  Password saved. You may enter a different password until
                  your order is submitted.
                </Text>
              </View>
              <FormField
                label="Password"
                value={accountPassword}
                error={errors.accountPassword}
                autoCapitalize="none"
                secureTextEntry
                onChangeText={value => {
                  setAccountPassword(value);
                  setErrors(current => ({
                    ...current,
                    accountPassword: undefined,
                  }));
                }}
              />
            </>
          ) : null}
        </View>
      ) : null}
    </>
  );

  const renderShippingMethod = () => (
    <View style={styles.sectionCard}>
      <View style={styles.sectionHeading}>
        <View style={styles.sectionIcon}>
          <Icon name="cube-outline" size={19} color={COLORS.navy} />
        </View>
        <View>
          <Text style={styles.sectionTitle}>Choose a Shipping Method</Text>
          <Text style={styles.sectionHint}>
            Select how you would like your order delivered.
          </Text>
        </View>
      </View>
      <Pressable
        style={[
          styles.shippingOption,
          shippingMethod?.id === SHIPPING_METHOD.id &&
            styles.shippingOptionSelected,
        ]}
        onPress={selectShippingMethod}
        disabled={isShippingLoading}
        accessibilityRole="radio"
        accessibilityState={{
          selected: shippingMethod?.id === SHIPPING_METHOD.id,
          disabled: isShippingLoading,
        }}>
        <View
          style={[
            styles.radioOuter,
            shippingMethod?.id === SHIPPING_METHOD.id &&
              styles.radioOuterSelected,
          ]}>
          {shippingMethod?.id === SHIPPING_METHOD.id ? (
            <View style={styles.radioInner} />
          ) : null}
        </View>
        <View style={styles.shippingOptionInfo}>
          <Text style={styles.shippingOptionName}>
            {isShippingLoading ? 'Checking UPS Ground...' : SHIPPING_METHOD.name}
          </Text>
          {/* <Text style={styles.shippingEstimate}>
            Estimated delivery: {SHIPPING_METHOD.estimate}
          </Text> */}
        </View>
        {isShippingLoading ? (
          <ActivityIndicator size="small" color={COLORS.blue} />
        ) : null}
        {/* <Text style={styles.shippingPrice}>
          {formatCurrency(SHIPPING_METHOD.price)}
        </Text> */}
      </Pressable>
      {errors.shippingMethod ? (
        <Text style={styles.errorText}>{errors.shippingMethod}</Text>
      ) : null}
      {shippingError ? (
        <Text style={styles.errorText}>{shippingError}</Text>
      ) : null}
      <View style={styles.secureNote}>
        <Icon name="information-circle-outline" size={19} color={COLORS.blue} />
        <Text style={styles.secureNoteText}>
          Delivery estimates begin once your order ships.
        </Text>
      </View>
    </View>
  );

  const renderOrderReview = () => (
    <>
      <View style={styles.reviewGrid}>
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Customer Information</Text>
          <Text style={styles.reviewName}>{billing.name}</Text>
          <Text style={styles.reviewText}>{contact.email}</Text>
          <Text style={styles.reviewText}>{contact.phone}</Text>
        </View>
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Shipping Address</Text>
          <Text style={styles.reviewName}>{shippingAddress.name}</Text>
          <Text style={styles.reviewText}>{shippingAddress.street}</Text>
          <Text style={styles.reviewText}>
            {shippingAddress.city}, {shippingAddress.state}{' '}
            {shippingAddress.zip}
          </Text>
        </View>
      </View>

      <View style={styles.sectionCard}>
        <View style={styles.reviewCardHeader}>
          <Text style={styles.sectionTitle}>Shipping Method</Text>
          <TouchableOpacity
            onPress={() => setStep(1)}
            accessibilityRole="button"
            accessibilityLabel="Change shipping method">
            <Text style={styles.reviewChange}>Change</Text>
          </TouchableOpacity>
        </View>
        <View style={[styles.shippingOption, styles.shippingOptionSelected]}>
          <View style={[styles.radioOuter, styles.radioOuterSelected]}>
            <View style={styles.radioInner} />
          </View>
          <View style={styles.shippingOptionInfo}>
            <Text style={styles.shippingOptionName}>
              {shippingMethod?.name || 'No method selected'}
            </Text>
            <Text style={styles.shippingEstimate}>
              {shippingMethod?.estimate || 'Select a shipping method'}
            </Text>
          </View>
          <Text style={styles.shippingPrice}>
            {formatCurrency(shippingCost)}
          </Text>
        </View>
      </View>

      <View style={[styles.sectionCard, styles.couponCard]}>
        <Text style={styles.couponTitle}>Apply promo code</Text>
        {appliedCoupon ? (
          <View style={styles.appliedCouponRow}>
            <View style={styles.appliedCouponInfo}>
              <Icon
                name="checkmark-circle"
                size={21}
                color={COLORS.green}
              />
              <View style={styles.appliedCouponTextWrap}>
                <Text style={styles.appliedCouponCode}>
                  {appliedCoupon.code}
                </Text>
                <Text style={styles.appliedCouponSaving}>
                  Saved {formatCurrency(appliedCoupon.discountAmount)}
                </Text>
              </View>
            </View>
            <TouchableOpacity
              onPress={removeCoupon}
              accessibilityRole="button"
              accessibilityLabel="Remove coupon">
              <Text style={styles.removeCouponText}>Remove</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.couponControls}>
            <TextInput
              value={couponCode}
              onChangeText={value => {
                setCouponCode(value);
                setCouponError('');
              }}
              style={styles.couponInput}
              placeholder="Enter promo code"
              placeholderTextColor="#8B8064"
              autoCapitalize="none"
              autoCorrect={false}
              accessibilityLabel="Promo code"
              returnKeyType="done"
              onSubmitEditing={applyCoupon}
              editable={!isCouponLoading}
            />
            <TouchableOpacity
              style={[
                styles.couponApplyButton,
                isCouponLoading && styles.couponApplyButtonDisabled,
              ]}
              onPress={applyCoupon}
              disabled={isCouponLoading}
              accessibilityRole="button">
              {isCouponLoading ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <Text style={styles.couponApplyText}>Apply</Text>
              )}
            </TouchableOpacity>
          </View>
        )}
        {couponError ? (
          <Text style={styles.couponErrorText}>{couponError}</Text>
        ) : null}
      </View>

      <View style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>Order Summary</Text>
        {items.map(item => {
          const quantity = Number(item.quantity) || 0;
          const imageUri = item.attributes?.product_image;
          return (
            <View style={styles.orderItem} key={item.id}>
              {imageUri ? (
                <Image
                  source={{uri: imageUri}}
                  style={styles.orderImage}
                  resizeMode="contain"
                />
              ) : (
                <View style={styles.orderImagePlaceholder}>
                  <Icon name="image-outline" size={22} color="#8593A0" />
                </View>
              )}
              <View style={styles.orderItemInfo}>
                <Text style={styles.orderItemName} numberOfLines={2}>
                  {item.name}
                </Text>
                <Text style={styles.orderItemMeta}>Qty {quantity}</Text>
              </View>
              <View style={styles.orderItemPrice}>
                <Text style={styles.orderItemMeta}>
                  {formatCurrency(Number(item.price))} each
                </Text>
                <Text style={styles.orderItemTotal}>
                  {formatCurrency(Number(item.price) * quantity)}
                </Text>
              </View>
            </View>
          );
        })}
        <View style={styles.summaryDivider} />
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Subtotal</Text>
          <Text style={styles.summaryValue}>{formatCurrency(subtotal)}</Text>
        </View>
        {appliedCoupon ? (
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>
              Discount ({appliedCoupon.code})
            </Text>
            <Text style={styles.discountValue}>
              -{formatCurrency(appliedCoupon.discountAmount)}
            </Text>
          </View>
        ) : null}
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Shipping</Text>
          <Text style={styles.summaryValue}>
            {formatCurrency(shippingCost)}
          </Text>
        </View>
        {taxSettingsError ? (
          <View style={styles.taxSettingsError}>
            <Text style={styles.taxSettingsErrorText}>
              Could not load the service tax. {taxSettingsError}
            </Text>
            <TouchableOpacity
              onPress={loadTaxSettings}
              disabled={taxSettingsLoading}
              accessibilityRole="button">
              <Text style={styles.taxSettingsRetry}>
                {taxSettingsLoading ? 'Loading…' : 'Retry'}
              </Text>
            </TouchableOpacity>
          </View>
        ) : null}
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>
            Tax{serviceTaxRate === null ? '' : ` (${serviceTaxRate}%)`}
          </Text>
          <Text style={styles.summaryValue}>
            {tax === null
              ? taxSettingsLoading
                ? 'Loading…'
                : 'Unavailable'
              : formatCurrency(tax)}
          </Text>
        </View>
        <View style={[styles.summaryRow, styles.grandTotalRow]}>
          <Text style={styles.grandTotalLabel}>Total</Text>
          <Text style={styles.grandTotalValue}>
            {total === null
              ? taxSettingsLoading
                ? 'Loading…'
                : 'Unavailable'
              : formatCurrency(total)}
          </Text>
        </View>
      </View>
    </>
  );

  const stepContent = [
    renderCustomerInfo,
    renderShippingMethod,
    renderOrderReview,
  ][step]();

  return (
    <View style={styles.page}>
      <AppHeader title="Checkout" onBack={() => navigation.goBack()} />
      {renderProgress()}
      <KeyboardAvoidingView
        style={styles.content}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>
          <Text style={styles.stepEyebrow}>STEP {step + 1} OF 3</Text>
          <Text style={styles.pageTitle}>{STEPS[step]}</Text>
          <Text style={styles.pageSubtitle}>
            {step === 0
              ? 'Enter your billing, delivery, and contact details.'
              : step === 1
                ? 'Choose the delivery option that works for you.'
                : 'Review your information and order before submitting.'}
          </Text>

          {items.length ? (
            stepContent
          ) : (
            <View style={styles.emptyCart}>
              <Icon name="cart-outline" size={42} color={COLORS.muted} />
              <Text style={styles.emptyTitle}>Your cart is empty</Text>
              <Text style={styles.emptyText}>
                Add a product before continuing to checkout.
              </Text>
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>

      <View
        style={[
          styles.footer,
          {paddingBottom: Math.max(insets.bottom, 16)},
        ]}>
        {step > 0 ? (
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => {
              setErrors({});
              setStep(current => Math.max(current - 1, 0));
            }}
            accessibilityRole="button">
            <Icon name="arrow-back" size={18} color={COLORS.navy} />
            <Text style={styles.backButtonText}>Back</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
            accessibilityRole="button">
            <Icon name="arrow-back" size={18} color={COLORS.navy} />
            <Text style={styles.backButtonText}>Cart</Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity
          style={[
            styles.nextButton,
            (!items.length ||
              isSubmittingOrder ||
              (step === STEPS.length - 1 && isCouponLoading)) &&
              styles.nextButtonDisabled,
          ]}
          disabled={
            !items.length ||
            isSubmittingOrder ||
            (step === STEPS.length - 1 && isCouponLoading)
          }
          onPress={
            step === STEPS.length - 1 ? submitOrder : continueToNextStep
          }
          accessibilityRole="button">
          {isSubmittingOrder ? (
            <>
              <ActivityIndicator size="small" color="#FFFFFF" />
              <Text style={styles.nextButtonText}>Submitting…</Text>
            </>
          ) : (
            <Text style={styles.nextButtonText}>
              {step === STEPS.length - 1 ? 'Submit Order' : 'Continue'}
            </Text>
          )}
          {step < STEPS.length - 1 ? (
            <Icon name="arrow-forward" size={18} color="#FFFFFF" />
          ) : null}
        </TouchableOpacity>
      </View>
      <Modal
        visible={statePicker !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setStatePicker(null)}>
        <View style={styles.stateModalBackdrop}>
          <Pressable
            style={styles.stateModalDismiss}
            onPress={() => setStatePicker(null)}
            accessibilityRole="button"
            accessibilityLabel="Close state list"
          />
          <View style={styles.stateModalCard}>
            <View style={styles.stateModalHeader}>
              <Text style={styles.stateModalTitle}>Select a state</Text>
              <Pressable
                onPress={() => setStatePicker(null)}
                accessibilityRole="button"
                accessibilityLabel="Close state list">
                <Icon name="close" size={23} color={COLORS.navy} />
              </Pressable>
            </View>
            {statesLoading ? (
              <View style={styles.stateModalStatus}>
                <ActivityIndicator size="small" color={COLORS.blue} />
                <Text style={styles.stateModalMessage}>Loading states…</Text>
              </View>
            ) : statesError ? (
              <View style={styles.stateModalStatus}>
                <Text style={styles.stateModalError}>
                  Could not load states. {statesError}
                </Text>
                <TouchableOpacity
                  style={styles.stateRetryButton}
                  onPress={loadStates}
                  accessibilityRole="button">
                  <Text style={styles.stateRetryButtonText}>Try again</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <ScrollView
                style={styles.stateList}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}>
                {states.map(state => (
                  <Pressable
                    key={state.id}
                    style={styles.stateOption}
                    onPress={() => chooseState(state)}
                    accessibilityRole="button">
                    <Text style={styles.stateOptionName}>{state.name}</Text>
                    {state.iso2 ? (
                      <Text style={styles.stateOptionCode}>{state.iso2}</Text>
                    ) : null}
                  </Pressable>
                ))}
              </ScrollView>
            )}
          </View>
        </View>
      </Modal>
      <Modal
        visible={couponSuccess !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setCouponSuccess(null)}>
        <View style={styles.couponSuccessOverlay}>
          <View style={styles.couponSuccessCard}>
            <View style={styles.couponSuccessIcon}>
              <Icon name="checkmark" size={30} color="#FFFFFF" />
            </View>
            <Text style={styles.couponSuccessTitle}>Promo code applied!</Text>
            <Text style={styles.couponSuccessMessage}>
              {couponSuccess?.code} has been added to your order.
            </Text>
            <View style={styles.couponSuccessSavings}>
              <Text style={styles.couponSuccessSavingsLabel}>You saved</Text>
              <Text style={styles.couponSuccessSavingsAmount}>
                {formatCurrency(couponSuccess?.discountAmount || 0)}
              </Text>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}
