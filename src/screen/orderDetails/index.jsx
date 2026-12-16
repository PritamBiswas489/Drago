import React from 'react';
import {Image, ScrollView, Text, View} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';
import AppHeader from '../../commonComponents/AppHeader';
import {COLORS} from '../../theme/colors';
import {
  formatOrderAddress,
  formatOrderAmount,
  formatOrderDate,
  getOrderItemImage,
  getOrderItems,
  getOrderStatus,
} from '../orders/utils';
import styles from './style';

function SummaryLine({label, value, emphasized}) {
  return (
    <View style={styles.summaryLine}>
      <Text style={[styles.summaryLabel, emphasized && styles.totalLabel]}>
        {label}
      </Text>
      <Text style={[styles.summaryValue, emphasized && styles.totalValue]}>
        {value}
      </Text>
    </View>
  );
}

function AddressCard({title, icon, address, name, phone}) {
  return (
    <View style={styles.addressCard}>
      <View style={styles.sectionHeading}>
        <View style={styles.sectionIcon}>
          <Icon name={icon} size={18} color={COLORS.blue} />
        </View>
        <Text style={styles.sectionTitle}>{title}</Text>
      </View>
      <Text style={styles.addressName}>{name || 'Name not available'}</Text>
      <Text style={styles.addressText}>{formatOrderAddress(address)}</Text>
      {phone ? <Text style={styles.addressText}>{phone}</Text> : null}
    </View>
  );
}

export default function OrderDetailsScreen({route, navigation}) {
  const insets = useSafeAreaInsets();
  const order = route.params?.order;
  const items = getOrderItems(order);
  const itemSubtotal = items.reduce((subtotal, item) => {
    const price = Number(item.price);
    const quantity = Number(item.quantity);
    return Number.isFinite(price) && Number.isFinite(quantity) && quantity > 0
      ? subtotal + price * quantity
      : subtotal;
  }, 0);
  const status = getOrderStatus(order?.current_status);
  const trackingNumber =
    order?.trackingNumber ||
    order?.shipmentIdentificationNumber ||
    items.find(item => item.trackingNumber)?.trackingNumber;

  return (
    <View style={styles.page}>
      <AppHeader
        title="Order Details"
        onBack={() => navigation.goBack()}
      />
      {order ? (
        <ScrollView
          contentContainerStyle={[
            styles.content,
            {paddingBottom: insets.bottom + 28},
          ]}
          showsVerticalScrollIndicator={false}>
          <View style={styles.orderSummaryCard}>
            <View style={styles.summaryHeader}>
              <View>
                <Text style={styles.eyebrow}>ORDER NUMBER</Text>
                <Text style={styles.orderNumber}>
                  #{order.order_no || order.id}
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
            <View style={styles.summaryDivider} />
            <View style={styles.metaRow}>
              <Icon name="calendar-outline" size={17} color={COLORS.muted} />
              <Text style={styles.metaText}>
                Placed {formatOrderDate(order.created_at)}
              </Text>
            </View>
            {trackingNumber ? (
              <View style={styles.trackingRow}>
                <Icon name="paper-plane-outline" size={17} color={COLORS.blue} />
                <View style={styles.trackingCopy}>
                  <Text style={styles.trackingLabel}>TRACKING NUMBER</Text>
                  <Text style={styles.trackingNumber}>{trackingNumber}</Text>
                </View>
              </View>
            ) : null}
          </View>

          <View style={styles.sectionCard}>
            <View style={styles.sectionHeading}>
              <View style={styles.sectionIcon}>
                <Icon name="cube-outline" size={18} color={COLORS.blue} />
              </View>
              <Text style={styles.sectionTitle}>Items</Text>
              <Text style={styles.sectionCount}>
                {items.length} {items.length === 1 ? 'item' : 'items'}
              </Text>
            </View>
            {items.length ? (
              items.map((item, index) => {
                const image = getOrderItemImage(item);
                const quantity = Number(item.quantity) || 0;
                const price = Number(item.price);
                const total =
                  Number.isFinite(price) && quantity > 0
                    ? formatOrderAmount(price * quantity)
                    : formatOrderAmount(item.price);

                return (
                  <View
                    key={String(item.id ?? `${item.product_id}-${index}`)}
                    style={[
                      styles.orderItem,
                      index === items.length - 1 && styles.lastOrderItem,
                    ]}>
                    {image ? (
                      <Image
                        source={image}
                        style={styles.itemImage}
                        resizeMode="cover"
                      />
                    ) : (
                      <View style={styles.itemImagePlaceholder}>
                        <Icon
                          name="image-outline"
                          size={23}
                          color={COLORS.muted}
                        />
                      </View>
                    )}
                    <View style={styles.itemInfo}>
                      <Text style={styles.itemName} numberOfLines={2}>
                        {item.name || 'Product'}
                      </Text>
                      <Text style={styles.itemMeta}>
                        Qty {quantity || item.quantity || 1} ·{' '}
                        {formatOrderAmount(item.price)} each
                      </Text>
                    </View>
                    <Text style={styles.itemTotal}>{total}</Text>
                  </View>
                );
              })
            ) : (
              <Text style={styles.noItems}>No item details available.</Text>
            )}
          </View>

          <AddressCard
            title="Shipping address"
            icon="location-outline"
            address={order.user_shipping_address}
            name={order.user_shipping_address?.name || order.name}
            phone={order.phone}
          />
          <AddressCard
            title="Billing address"
            icon="card-outline"
            address={order.user_billing_address}
            name={order.user_billing_address?.name || order.name}
          />

          <View style={styles.sectionCard}>
            <View style={styles.sectionHeading}>
              <View style={styles.sectionIcon}>
                <Icon name="receipt-outline" size={18} color={COLORS.blue} />
              </View>
              <Text style={styles.sectionTitle}>Payment summary</Text>
            </View>
            {items.length ? (
              <SummaryLine
                label="Items total"
                value={formatOrderAmount(itemSubtotal)}
              />
            ) : null}
            {order.discount_amount != null &&
            Number(order.discount_amount) !== 0 ? (
              <SummaryLine
                label="Discount"
                value={`−${formatOrderAmount(order.discount_amount)}`}
              />
            ) : null}
            {order.tax_amount != null && Number(order.tax_amount) !== 0 ? (
              <SummaryLine
                label="Tax"
                value={formatOrderAmount(order.tax_amount)}
              />
            ) : null}
            {order.shipping_charges != null &&
            Number(order.shipping_charges) !== 0 ? (
              <SummaryLine
                label="Shipping"
                value={formatOrderAmount(order.shipping_charges)}
              />
            ) : null}
            <View style={styles.summaryDivider} />
            <SummaryLine
              label="Total paid"
              value={formatOrderAmount(order.total_pay ?? order.total_amount)}
              emphasized
            />
            {order.transaction_id ? (
              <Text style={styles.transactionId}>
                Transaction ID: {order.transaction_id}
              </Text>
            ) : null}
          </View>
        </ScrollView>
      ) : (
        <View style={styles.missingOrder}>
          <Icon name="alert-circle-outline" size={38} color={COLORS.muted} />
          <Text style={styles.missingText}>Order details are unavailable.</Text>
        </View>
      )}
    </View>
  );
}
