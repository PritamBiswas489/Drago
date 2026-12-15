import React from 'react';
import {
  FlatList,
  Image,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import AppHeader from '../../commonComponents/AppHeader';
import PrimaryButton from '../../commonComponents/PrimaryButton';
import {useCart} from '../../context/CartContext';
import {useAuth} from '../../context/AuthContext';
import styles from './style';
export default function CartScreen({navigation}) {
  const insets = useSafeAreaInsets();
  const {cartItems, removeCartItem, updateCartItemQuantity} = useCart();
  const {isAuthenticated} = useAuth();
  const items = Object.values(cartItems);
  const itemCount = items.reduce(
    (total, item) => total + (Number(item.quantity) || 0),
    0,
  );
  const subtotal = items.reduce(
    (total, item) =>
      total + Number(item.price) * (Number(item.quantity) || 0),
    0,
  );
  const shipping = items.length ? 9.95 : 0;
  const tax = subtotal * 0.08;

  const renderItem = ({item}) => {
    const quantity = Number(item.quantity) || 1;
    const imageUri = item.attributes?.product_image;

    return (
      <View style={styles.row}>
        {imageUri ? (
          <Image
            source={{uri: imageUri}}
            style={styles.image}
            resizeMode="contain"
          />
        ) : (
          <View style={styles.imagePlaceholder}>
            <Icon name="image-outline" size={32} color="#75808D" />
          </View>
        )}
        <View style={styles.details}>
          <Text style={styles.name}>{item.name}</Text>
          <Text style={styles.price}>
            ${Number(item.price).toFixed(2)}
          </Text>
          {item.attributes?.size_attribute_name ? (
            <Text style={styles.option}>
              {item.attributes.size_attribute_name}
            </Text>
          ) : null}
          <View style={styles.itemActions}>
            <View style={styles.quantityControl}>
              <TouchableOpacity
                onPress={() =>
                  updateCartItemQuantity(item.id, quantity - 1)
                }
                style={styles.quantityButton}
                accessibilityRole="button"
                accessibilityLabel="Decrease quantity">
                <Icon name="remove" size={19} color="#071B29" />
              </TouchableOpacity>
              <Text style={styles.quantity}>{quantity}</Text>
              <TouchableOpacity
                onPress={() =>
                  updateCartItemQuantity(item.id, quantity + 1)
                }
                style={styles.quantityButton}
                accessibilityRole="button"
                accessibilityLabel="Increase quantity">
                <Icon name="add" size={19} color="#071B29" />
              </TouchableOpacity>
            </View>
            <TouchableOpacity
              onPress={() => removeCartItem(item.id)}
              style={styles.removeButton}
              accessibilityRole="button"
              accessibilityLabel={`Remove ${item.name} from cart`}>
              <Icon name="trash-outline" size={21} color="#B42318" />
              <Text style={styles.removeText}>Remove</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.page}>
      <AppHeader
        title={`My Cart (${itemCount})`}
        onBack={() => navigation.goBack()}
      />
      <FlatList
        data={items}
        keyExtractor={item => item.id}
        renderItem={renderItem}
        contentContainerStyle={[
          styles.list,
          !items.length && styles.emptyList,
        ]}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Icon name="cart-outline" size={52} color="#9AA8B3" />
            <Text style={styles.emptyTitle}>Your cart is empty</Text>
            <Text style={styles.emptyText}>
              Add a product option to see it here.
            </Text>
          </View>
        }
      />
      {items.length ? (
        <>
          <View style={styles.summary}>
            <Text style={styles.line}>
              Subtotal <Text>${subtotal.toFixed(2)}</Text>
            </Text>
            <Text style={styles.line}>
              Shipping <Text>${shipping.toFixed(2)}</Text>
            </Text>
            <Text style={styles.line}>
              Tax (8%) <Text>${tax.toFixed(2)}</Text>
            </Text>
            <View style={styles.divider} />
            <Text style={styles.total}>
              Total <Text>${(subtotal + shipping + tax).toFixed(2)}</Text>
            </Text>
          </View>
          <View
            style={[
              styles.bottom,
              {paddingBottom: Math.max(insets.bottom, 18)},
            ]}>
            <PrimaryButton
              title="Proceed to Checkout"
              onPress={() =>
                isAuthenticated
                  ? navigation.navigate('Checkout', {
                      isGuestCheckout: false,
                    })
                  : navigation.navigate('Login', {returnTo: 'Checkout'})
              }
            />
          </View>
        </>
      ) : null}
    </View>
  );
}
