import React, {useCallback, useRef, useState} from 'react';
import {
  ActivityIndicator,
  FlatList,
  Image,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {useFocusEffect} from '@react-navigation/native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';
import AppHeader from '../../commonComponents/AppHeader';
import api from '../../config/frontApi.config';
import {useAuth} from '../../context/AuthContext';
import {COLORS} from '../../theme/colors';
import {
  formatOrderAmount,
  formatOrderDate,
  getOrderItemImage,
  getOrderItems,
  getOrderStatus,
} from './utils';
import styles from './style';

export default function OrdersScreen({navigation}) {
  const insets = useSafeAreaInsets();
  const {token} = useAuth();
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [loadMoreError, setLoadMoreError] = useState(false);
  const ordersRef = useRef([]);
  const nextPageRef = useRef(1);
  const hasMoreRef = useRef(true);
  const requestInProgressRef = useRef(false);

  const loadPage = useCallback(
    async (page, replace = false) => {
      if (requestInProgressRef.current) {
        return;
      }

      if (!token) {
        setHasError(true);
        setErrorMessage('Please log in to view your orders.');
        setIsLoading(false);
        hasMoreRef.current = false;
        return;
      }

      requestInProgressRef.current = true;
      if (replace) {
        setIsLoading(!ordersRef.current.length);
        setIsRefreshing(Boolean(ordersRef.current.length));
        setHasError(false);
        setLoadMoreError(false);
      } else {
        setIsLoadingMore(true);
        setLoadMoreError(false);
      }
      setErrorMessage('');

      try {
        const response = await api.get('/orders', {
          params: {page},
          headers: {Authorization: `Bearer ${token}`},
        });
        const pageData = response.data?.data;
        if (
          response.data?.status !== 'success' ||
          !Array.isArray(pageData?.data)
        ) {
          throw new Error(
            response.data?.message || 'Invalid orders response',
          );
        }

        const items = pageData.data.filter(
          order => order && order.id != null,
        );
        const existingOrders = replace ? [] : ordersRef.current;
        const existingIds = new Set(
          existingOrders.map(order => String(order.id)),
        );
        const updatedOrders = [
          ...existingOrders,
          ...items.filter(order => !existingIds.has(String(order.id))),
        ];
        ordersRef.current = updatedOrders;
        setOrders(updatedOrders);

        const currentPage = Number(pageData.current_page) || page;
        const lastPage = Number(pageData.last_page) || currentPage;
        nextPageRef.current = currentPage + 1;
        hasMoreRef.current =
          currentPage < lastPage && items.length > 0;
      } catch (error) {
        console.error('Failed to load orders:', error);
        const responseMessage =
          error.response?.data?.message ||
          error.message ||
          'Unable to load your orders.';
        setErrorMessage(
          typeof responseMessage === 'string'
            ? responseMessage
            : 'Unable to load your orders.',
        );
        if (replace) {
          if (!ordersRef.current.length) {
            hasMoreRef.current = false;
          }
          setHasError(true);
        } else {
          hasMoreRef.current = false;
          setLoadMoreError(true);
        }
      } finally {
        requestInProgressRef.current = false;
        setIsLoading(false);
        setIsRefreshing(false);
        setIsLoadingMore(false);
      }
    },
    [token],
  );

  useFocusEffect(
    useCallback(() => {
      loadPage(1, true);
    }, [loadPage]),
  );

  const loadMore = useCallback(() => {
    if (!requestInProgressRef.current && hasMoreRef.current) {
      loadPage(nextPageRef.current);
    }
  }, [loadPage]);

  const retryLoadMore = useCallback(() => {
    hasMoreRef.current = true;
    loadMore();
  }, [loadMore]);

  const renderOrder = ({item}) => {
    const orderItems = getOrderItems(item);
    const firstItem = orderItems[0];
    const itemImage = getOrderItemImage(firstItem);
    const status = getOrderStatus(item.current_status);

    return (
      <TouchableOpacity
        style={styles.orderCard}
        activeOpacity={0.82}
        onPress={() => navigation.navigate('OrderDetails', {order: item})}
        accessibilityRole="button"
        accessibilityLabel={`Order ${item.order_no || item.id}, ${status.label}, view details`}>
        <View style={styles.orderHeader}>
          <View>
            <Text style={styles.orderEyebrow}>ORDER</Text>
            <Text style={styles.orderNumber}>
              #{item.order_no || item.id}
            </Text>
          </View>
          <View style={[styles.statusPill, styles[`status_${status.tone}`]]}>
            <Text
              style={[
                styles.statusText,
                styles[`statusText_${status.tone}`],
              ]}>
              {status.label}
            </Text>
          </View>
        </View>

        <View style={styles.dateRow}>
          <Icon name="calendar-outline" size={15} color={COLORS.muted} />
          <Text style={styles.dateText}>
            Placed {formatOrderDate(item.created_at)}
          </Text>
        </View>

        <View style={styles.itemPreview}>
          {itemImage ? (
            <Image source={itemImage} style={styles.itemImage} />
          ) : (
            <View style={styles.itemImagePlaceholder}>
              <Icon name="cube-outline" size={23} color={COLORS.muted} />
            </View>
          )}
          <View style={styles.itemSummary}>
            <Text style={styles.itemName} numberOfLines={1}>
              {firstItem?.name || 'Order items'}
            </Text>
            <Text style={styles.itemCount}>
              {orderItems.length}{' '}
              {orderItems.length === 1 ? 'item' : 'items'}
              {firstItem?.quantity ? ` · Qty ${firstItem.quantity}` : ''}
              {orderItems.length > 1 ? ' · View all items' : ''}
            </Text>
          </View>
        </View>

        <View style={styles.orderFooter}>
          <View>
            <Text style={styles.totalLabel}>ORDER TOTAL</Text>
            <Text style={styles.totalAmount}>
              {formatOrderAmount(item.total_pay ?? item.total_amount)}
            </Text>
          </View>
          <View style={styles.detailsLink}>
            <Text style={styles.detailsText}>Details</Text>
            <Icon name="chevron-forward" size={18} color={COLORS.blue} />
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.page}>
      <AppHeader
        title="My Orders"
        onBack={() => navigation.goBack()}
      />
      <FlatList
        data={orders}
        keyExtractor={item => String(item.id)}
        renderItem={renderOrder}
        contentContainerStyle={[
          styles.list,
          !orders.length && styles.emptyList,
          {paddingBottom: insets.bottom + 28},
        ]}
        onRefresh={() => loadPage(1, true)}
        refreshing={isRefreshing}
        onEndReached={loadMore}
        onEndReachedThreshold={0.4}
        ListHeaderComponent={
          <View>
            <View style={styles.intro}>
              <View style={styles.introIcon}>
                <Icon name="receipt-outline" size={23} color={COLORS.blue} />
              </View>
              <View style={styles.introCopy}>
                <Text style={styles.introTitle}>Your orders</Text>
                <Text style={styles.introText}>
                  Track purchases and view order details.
                </Text>
              </View>
              <Text style={styles.orderCount}>{orders.length}</Text>
            </View>
            {hasError && orders.length ? (
              <View style={styles.inlineError}>
                <Text style={styles.inlineErrorText}>
                  Unable to refresh orders: {errorMessage}
                </Text>
                <TouchableOpacity
                  onPress={() => loadPage(1, true)}
                  accessibilityRole="button">
                  <Text style={styles.inlineRetry}>Retry</Text>
                </TouchableOpacity>
              </View>
            ) : null}
          </View>
        }
        ListEmptyComponent={
          isLoading ? (
            <View style={styles.state}>
              <ActivityIndicator size="large" color={COLORS.blue} />
              <Text style={styles.stateText}>Loading your orders...</Text>
            </View>
          ) : (
            <View style={styles.state}>
              <View style={styles.emptyIcon}>
                <Icon
                  name={hasError ? 'alert-circle-outline' : 'receipt-outline'}
                  size={34}
                  color={hasError ? COLORS.red : '#9AA8B3'}
                />
              </View>
              <Text style={styles.emptyTitle}>
                {hasError ? 'Orders unavailable' : 'No orders yet'}
              </Text>
              <Text style={styles.emptyText}>
                {hasError
                  ? errorMessage
                  : 'When you place an order, it will appear here.'}
              </Text>
              {hasError ? (
                <TouchableOpacity
                  style={styles.retryButton}
                  onPress={() => loadPage(1, true)}
                  accessibilityRole="button">
                  <Text style={styles.retryText}>Try again</Text>
                </TouchableOpacity>
              ) : null}
            </View>
          )
        }
        ListFooterComponent={
          isLoadingMore ? (
            <ActivityIndicator
              style={styles.footer}
              size="small"
              color={COLORS.blue}
            />
          ) : loadMoreError ? (
            <TouchableOpacity
              style={styles.moreRetry}
              onPress={retryLoadMore}
              accessibilityRole="button">
              <Text style={styles.retryText}>Couldn’t load more · Try again</Text>
            </TouchableOpacity>
          ) : null
        }
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}
