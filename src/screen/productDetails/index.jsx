import React, {useCallback, useEffect, useMemo, useState} from 'react';
import {
  ActivityIndicator,
  View,
  Text,
  Image,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  Share,
  Alert,
} from 'react-native';
import {
  SafeAreaView,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';
import {PRODUCTS} from '../../data/products';
import api from '../../config/frontApi.config';
import {COLORS} from '../../theme/colors';
import {useCart} from '../../context/CartContext';
import {useWishlist} from '../../context/WishlistContext';
import styles from './style';

// const PRODUCT_IMAGES = [
//   require('../../assets/images/product-details/1.webp'),
//   require('../../assets/images/product-details/2.webp'),
//   require('../../assets/images/product-details/3.webp'),
//   require('../../assets/images/product-details/4.webp'),
// ];

const ROD_LENGTHS = ['6’0”', '6’6”', '7’0”', '7’6”'];

function getVariantPrice(variant) {
  const value =
    variant?.sale_price != null && variant.sale_price !== ''
      ? variant.sale_price
      : variant?.price;
  const price = Number(value);
  return value != null && value !== '' && Number.isFinite(price)
    ? price
    : null;
}

function formatDescription(description) {
  return String(description || '')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(p|li|ul|h[1-6])>/gi, '\n')
    .replace(/<[^>]*>/g, '')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .trim();
}

export default function ProductDetailsScreen({route, navigation}) {
  const insets = useSafeAreaInsets();
  const linkedSlug = route.params?.slug;
  const initialProduct =
    route.params?.product ||
    (linkedSlug ? {product_slug: linkedSlug} : PRODUCTS[2]);
  const slug = initialProduct.product_slug;
  const {addCartItem} = useCart();
  const {isWishlisted, toggleWishlist} = useWishlist();
  const [loadedProduct, setLoadedProduct] = useState(null);
  const [isLoading, setIsLoading] = useState(Boolean(slug));
  const [hasError, setHasError] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [selectedLength, setSelectedLength] = useState('6’6”');
  const [selectedImage, setSelectedImage] = useState(0);
  const [hasSelectedVariantOption, setHasSelectedVariantOption] =
    useState(false);
  const [selectedVariantId, setSelectedVariantId] = useState('');
  const product = loadedProduct || initialProduct;
  const variants = useMemo(
    () =>
      Array.isArray(product.product_attribute_item)
        ? product.product_attribute_item
        : [],
    [product.product_attribute_item],
  );
  const selectedVariant = variants.find(
    item => String(item.id) === selectedVariantId,
  );
  const variantPrices = variants
    .map(getVariantPrice)
    .filter(price => price != null);
  const lowestVariantPrice = variantPrices.length
    ? Math.min(...variantPrices)
    : null;
  const highestVariantPrice = variantPrices.length
    ? Math.max(...variantPrices)
    : null;
  const productPriceValue = [
    product.product_offerprice,
    product.product_price,
    product.price,
  ].find(value => value != null && value !== '');
  const selectedPrice = selectedVariant
    ? getVariantPrice(selectedVariant)
    : variants.length
      ? null
      : productPriceValue == null
        ? null
        : Number(productPriceValue);
  const validPrice =
    selectedPrice != null && Number.isFinite(selectedPrice)
      ? selectedPrice
      : null;
  const productName = product.product_title || product.name;
  const isFavorite = isWishlisted(product.id);
  const description = formatDescription(
    selectedVariant?.product_overview ||
      product.product_desc ||
      product.description,
  );

  const galleryImages = useMemo(() => {
    if (hasSelectedVariantOption) {
      const selectedVariantImages = (
        selectedVariant?.product_attribute_item_image || []
      )
        .map(image => image.image_name_full)
        .filter(Boolean);
      return [...new Set(selectedVariantImages)].map(uri => ({uri}));
    }

    const allVariantImages = variants.flatMap(
      variant =>
        variant.product_attribute_item_image?.map(
          image => image.image_name_full,
        ) || [],
    );
    const remoteImages = [
      product.main_image_name_full,
      ...allVariantImages,
      ...(Array.isArray(product.product_image)
        ? product.product_image.map(image => image.product_img_full)
        : []),
    ].filter(Boolean);

    return remoteImages.length
      ? [...new Set(remoteImages)].map(uri => ({uri}))
      : product.image
        ? [product.image]
        : [];
  }, [hasSelectedVariantOption, product, selectedVariant, variants]);

  const loadProduct = useCallback(async () => {
    if (!slug) {
      return;
    }

    setIsLoading(true);
    setHasError(false);
    try {
      const response = await api.get(
        `/products/${encodeURIComponent(slug)}`,
      );
      const productData = response.data?.data;
      if (
        response.data?.status !== 'success' ||
        !productData ||
        typeof productData !== 'object'
      ) {
        throw new Error('Invalid product details response');
      }

      setLoadedProduct(productData);
      setSelectedVariantId('');
      setHasSelectedVariantOption(false);
      setSelectedImage(0);
    } catch (error) {
      console.error('Failed to load product details:', error);
      setHasError(true);
    } finally {
      setIsLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    loadProduct();
  }, [loadProduct]);

  const handleShare = async () => {
    const productSlug = product.product_slug || slug;
    if (!productSlug) {
      Alert.alert('Unable to share product', 'This product has no share link.');
      return;
    }

    const productUrl = `https://dragocustomrods.com/product-details/${encodeURIComponent(
      productSlug,
    )}`;

    try {
      await Share.share({
        title: productName || 'Drago Custom Rods',
        message: `${productName || 'Drago Custom Rods'}\n${productUrl}`,
      });
    } catch (error) {
      console.error('Failed to share product:', error);
      Alert.alert('Unable to share product', 'Please try again.');
    }
  };

  const handleAddToCart = () => {
    if (variants.length && !selectedVariant) {
      Alert.alert(
        'Select an option',
        'Please select any option before adding to cart.',
      );
      return;
    }

    if (validPrice == null) {
      Alert.alert('Price unavailable', 'This product cannot be added to cart.');
      return;
    }

    const variantImage =
      selectedVariant?.product_attribute_item_image?.[0];
    const itemId = selectedVariant
      ? `${product.id}_${selectedVariant.id}`
      : `${product.id}_${selectedLength}`;

    addCartItem({
      id: itemId,
      name: selectedVariant
        ? `${productName} ${selectedVariant.name}`.trim()
        : productName,
      price: validPrice,
      quantity: String(quantity),
      category_id:
        product.category_id ??
        product.category?.id ??
        product.categories?.[0]?.id ??
        null,
      attributes: {
        attribute_items_id: selectedVariant
          ? String(selectedVariant.id)
          : String(selectedLength),
        product_image:
          variantImage?.image_name_full ||
          variantImage?.image_name ||
          product.main_image_name_full ||
          product.main_image_name ||
          '',
        is_variation: String(product.is_variation || '0'),
        size_attribute_name: selectedVariant?.name_attribute ?? null,
      },
      conditions: [],
    });

    navigation.navigate('Main', {screen: 'Cart'});
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <StatusBar
        backgroundColor="#052F46"
        barStyle="light-content"
        translucent={false}
      />

      <View style={styles.page}>
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.headerButton}
            activeOpacity={0.75}
            onPress={() => navigation.goBack()}
            accessibilityRole="button"
            accessibilityLabel="Go back"
          >
            <Icon name="chevron-back" size={27} color="#FFFFFF" />
          </TouchableOpacity>

          <View style={styles.headerSpacer} />

          <TouchableOpacity
            style={styles.headerButton}
            activeOpacity={0.75}
            onPress={handleShare}
            accessibilityRole="button"
            accessibilityLabel="Share product"
          >
            <Icon name="share-outline" size={22} color="#FFFFFF" />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.headerButton}
            activeOpacity={0.75}
            onPress={() => toggleWishlist(product)}
            accessibilityRole="button"
            accessibilityLabel={
              isFavorite ? 'Remove from wishlist' : 'Add to wishlist'
            }
          >
            <Icon
              name={isFavorite ? 'heart' : 'heart-outline'}
              size={23}
              color={isFavorite ? '#F32332' : '#FFFFFF'}
            />
          </TouchableOpacity>
        </View>

        {isLoading ? (
          <View style={styles.loadingState}>
            <ActivityIndicator size="small" color={COLORS.navy} />
            <Text style={styles.statusText}>Loading product details...</Text>
          </View>
        ) : null}
        {hasError ? (
          <View style={styles.errorState}>
            <Text style={styles.statusText}>
              Unable to load the latest product details.
            </Text>
            <TouchableOpacity
              onPress={loadProduct}
              style={styles.retryButton}
              accessibilityRole="button">
              <Text style={styles.retryText}>Try again</Text>
            </TouchableOpacity>
          </View>
        ) : null}

        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.gallery}>
            <View style={styles.mainImageFrame}>
              {galleryImages.length ? (
                <Image
                  source={galleryImages[selectedImage] || galleryImages[0]}
                  style={styles.mainImage}
                  resizeMode="contain"
                />
              ) : (
                <View style={styles.imagePlaceholder}>
                  <Icon
                    name="image-outline"
                    size={42}
                    color={COLORS.muted}
                  />
                  <Text style={styles.imagePlaceholderText}>
                    Image unavailable
                  </Text>
                </View>
              )}
              {galleryImages.length > 1 ? (
                <View style={styles.imageCounter}>
                  <Icon name="images-outline" size={14} color="#FFFFFF" />
                  <Text style={styles.imageCounterText}>
                    {selectedImage + 1} / {galleryImages.length}
                  </Text>
                </View>
              ) : null}
            </View>

            {galleryImages.length > 1 ? (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                style={styles.thumbnailScroll}>
                <View style={styles.thumbnailRow}>
                  {galleryImages.map((source, index) => (
                    <TouchableOpacity
                      key={`product-image-${index}`}
                      activeOpacity={0.8}
                      onPress={() => setSelectedImage(index)}
                      style={[
                        styles.thumbnailFrame,
                        selectedImage === index && styles.thumbnailSelected,
                      ]}>
                      <Image
                        source={source}
                        style={styles.thumbnail}
                        resizeMode="cover"
                      />
                    </TouchableOpacity>
                  ))}
                </View>
              </ScrollView>
            ) : null}
          </View>

          <View style={styles.body}>
            <Text style={styles.name}>{productName}</Text>
            <View style={styles.priceBlock}>
              <Text style={styles.price}>
                {variants.length && !selectedVariant
                  ? lowestVariantPrice == null
                    ? 'Price unavailable'
                    : lowestVariantPrice === highestVariantPrice
                      ? `$${lowestVariantPrice.toFixed(2)}`
                      : `$${lowestVariantPrice.toFixed(2)} - $${highestVariantPrice.toFixed(2)}`
                  : validPrice == null
                    ? 'Price unavailable'
                    : `$${validPrice.toFixed(2)}`}
              </Text>
              {variants.length ? (
                <Text style={styles.priceCaption}>
                  {selectedVariant ? 'Selected option price' : 'Price range'}
                </Text>
              ) : null}
            </View>

            {variants.length ? (
              <>
                <View style={styles.sectionTitleRow}>
                  <Text style={styles.sectionLabel}>Select an option</Text>
                  <Text
                    style={[
                      styles.optionStatus,
                      selectedVariant && styles.optionStatusSelected,
                    ]}>
                    {selectedVariant ? 'Selected' : 'Required'}
                  </Text>
                </View>
                <View style={styles.variantList}>
                  {variants.map(variant => {
                    const selected =
                      String(variant.id) === String(selectedVariant?.id);
                    const price = getVariantPrice(variant);
                    return (
                      <TouchableOpacity
                        key={String(variant.id)}
                        activeOpacity={0.8}
                        onPress={() => {
                          setSelectedVariantId(String(variant.id));
                          setHasSelectedVariantOption(true);
                          setSelectedImage(0);
                        }}
                        style={[
                          styles.variantOption,
                          selected && styles.variantOptionSelected,
                        ]}
                        accessibilityRole="button"
                        accessibilityState={{selected}}
                        accessibilityLabel={`${variant.name}, ${
                          price == null ? 'price unavailable' : `$${price.toFixed(2)}`
                        }`}>
                        <View style={styles.variantHeader}>
                          <Text
                            style={[
                              styles.variantName,
                              selected && styles.variantTextSelected,
                            ]}
                            numberOfLines={2}>
                            {variant.name}
                          </Text>
                          {selected ? (
                            <Icon
                              name="checkmark-circle"
                              size={18}
                              color={COLORS.blue}
                            />
                          ) : null}
                        </View>
                        <Text
                          style={[
                            styles.variantPrice,
                            selected && styles.variantTextSelected,
                          ]}>
                          {price == null
                            ? 'Price unavailable'
                            : `$${price.toFixed(2)}`}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </>
            ) : !product.product_slug ? (
              <>
                <View style={styles.sectionTitleRow}>
                  <Text style={styles.sectionLabel}>Rod length</Text>
                  <Text style={[styles.optionStatus, styles.optionStatusSelected]}>
                    Selected
                  </Text>
                </View>
                <View style={styles.lengthRow}>
                  {ROD_LENGTHS.map(length => {
                    const selected = selectedLength === length;
                    return (
                      <TouchableOpacity
                        key={length}
                        activeOpacity={0.8}
                        onPress={() => setSelectedLength(length)}
                        style={[
                          styles.lengthOption,
                          selected && styles.lengthOptionSelected,
                        ]}>
                        <Text
                          style={[
                            styles.lengthText,
                            selected && styles.lengthTextSelected,
                          ]}>
                          {length}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </>
            ) : null}

            <View style={styles.quantityRow}>
              <View>
                <Text style={styles.quantityLabel}>Quantity</Text>
                <Text style={styles.quantityHint}>Choose how many to add</Text>
              </View>
              <View style={styles.quantityControl}>
                <TouchableOpacity
                  onPress={() => setQuantity(value => Math.max(1, value - 1))}
                  style={styles.quantityButton}
                  activeOpacity={0.7}
                  accessibilityRole="button"
                  accessibilityLabel="Decrease quantity"
                >
                  <Icon name="remove" size={25} color="#071B29" />
                </TouchableOpacity>

                <Text style={styles.quantityValue}>{quantity}</Text>

                <TouchableOpacity
                  onPress={() => setQuantity(value => value + 1)}
                  style={styles.quantityButton}
                  activeOpacity={0.7}
                  accessibilityRole="button"
                  accessibilityLabel="Increase quantity"
                >
                  <Icon name="add" size={27} color="#071B29" />
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.overviewCard}>
              <View style={styles.overviewHeading}>
                <Icon
                  name="information-circle-outline"
                  size={20}
                  color={COLORS.blue}
                />
                <Text style={styles.overviewTitle}>Product overview</Text>
              </View>
              <Text style={styles.description}>
                {description ||
                  'High-performance fishing rod designed for superior strength, sensitivity and control.'}
              </Text>
            </View>
          </View>
        </ScrollView>

        <View
          style={[
            styles.bottomAction,
            {paddingBottom: insets.bottom + 16},
          ]}>
          <TouchableOpacity
            style={styles.addToCartButton}
            activeOpacity={0.85}
            onPress={handleAddToCart}
            accessibilityRole="button">
            <Icon name="cart-outline" size={21} color="#FFFFFF" />
            <Text style={styles.addToCartText}>Add to cart</Text>
            <Icon name="arrow-forward" size={18} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}
