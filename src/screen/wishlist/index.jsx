import React from 'react';
import {
  FlatList,
  Image,
  Pressable,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import AppHeader from '../../commonComponents/AppHeader';
import {useWishlist} from '../../context/WishlistContext';
import styles from './style';

function getPriceLabel(product) {
  if (product.priceLabel) {
    return product.priceLabel;
  }

  const variants = Array.isArray(product.product_attribute_item)
    ? product.product_attribute_item
    : [];
  const prices = variants
    .map(variant => {
      const value =
        variant.sale_price != null && variant.sale_price !== ''
          ? variant.sale_price
          : variant.price;
      const price = Number(value);
      return value != null && value !== '' && Number.isFinite(price)
        ? price
        : null;
    })
    .filter(price => price != null);

  if (prices.length) {
    const lowest = Math.min(...prices);
    const highest = Math.max(...prices);
    return lowest === highest
      ? `$${lowest.toFixed(2)}`
      : `$${lowest.toFixed(2)} - $${highest.toFixed(2)}`;
  }

  const value = [
    product.price,
    product.product_offerprice,
    product.product_price,
  ].find(price => price != null && price !== '');
  const price = Number(value);
  return value != null && Number.isFinite(price)
    ? `$${price.toFixed(2)}`
    : 'Price unavailable';
}

function getProductImage(product) {
  if (product.image) {
    return product.image;
  }

  const imageUri =
    product.main_image_name_full ||
    product.product_image?.[0]?.product_img_full ||
    product.product_attribute_item?.[0]?.product_attribute_item_image?.[0]
      ?.image_name_full;
  return imageUri ? {uri: imageUri} : null;
}

export default function WishlistScreen({navigation}) {
  const {toggleWishlist, wishlistItems} = useWishlist();
  const products = Object.values(wishlistItems);

  const renderProduct = ({item}) => {
    const name = item.name || item.product_title || 'Product';
    const image = getProductImage(item);

    return (
      <Pressable
        style={styles.row}
        onPress={() =>
          navigation.navigate('ProductDetails', {product: item})
        }
        accessibilityRole="button"
        accessibilityLabel={`View ${name} details`}>
        {image ? (
          <Image
            source={image}
            style={styles.image}
            resizeMode="cover"
            accessibilityLabel={name}
          />
        ) : (
          <View style={styles.imagePlaceholder}>
            <Icon name="image-outline" size={30} color="#75808D" />
          </View>
        )}
        <View style={styles.productInfo}>
          <Text style={styles.name} numberOfLines={2}>
            {name}
          </Text>
          <Text style={styles.price}>{getPriceLabel(item)}</Text>
        </View>
        <TouchableOpacity
          onPress={event => {
            event.stopPropagation();
            toggleWishlist(item);
          }}
          style={styles.heartButton}
          accessibilityRole="button"
          accessibilityLabel={`Remove ${name} from wishlist`}>
          <Icon name="heart" size={27} color="#E53950" />
        </TouchableOpacity>
      </Pressable>
    );
  };

  return (
    <View style={styles.page}>
      <AppHeader
        title="Wishlist"
        onBack={() => navigation.navigate('Account')}
      />
      <FlatList
        data={products}
        keyExtractor={item => String(item.id)}
        renderItem={renderProduct}
        contentContainerStyle={[
          styles.list,
          products.length === 0 && styles.emptyList,
        ]}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <View style={styles.intro}>
            <View style={styles.introIcon}>
              <Icon name="heart" size={22} color="#E65B66" />
            </View>
            <View style={styles.introCopy}>
              <Text style={styles.eyebrow}>YOUR COLLECTION</Text>
              <Text style={styles.introTitle}>Saved for later</Text>
              <Text style={styles.introText}>
                {products.length
                  ? `${products.length} ${products.length === 1 ? 'item' : 'items'} saved to your wishlist`
                  : 'Keep the gear you love all in one place.'}
              </Text>
            </View>
          </View>
        }
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <View style={styles.emptyIcon}>
              <Icon name="heart-outline" size={34} color="#9AA8B3" />
            </View>
            <Text style={styles.emptyTitle}>Your wishlist is empty</Text>
            <Text style={styles.emptyText}>
              Browse the collection and tap the heart on anything you’d like to
              save.
            </Text>
            <TouchableOpacity
              style={styles.browseButton}
              onPress={() => navigation.navigate('Categories')}
              accessibilityRole="button">
              <Text style={styles.browseButtonText}>Explore categories</Text>
              <Icon name="arrow-forward" size={17} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        }
      />
    </View>
  );
}
