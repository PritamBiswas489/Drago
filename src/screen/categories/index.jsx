import React, {useCallback, useEffect, useRef, useState} from 'react';
import {
  Animated,
  FlatList,
  Image,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import AppHeader from '../../commonComponents/AppHeader';
import api from '../../config/frontApi.config';
import {COLORS} from '../../theme/colors';
import styles from './style';

const SKELETON_CATEGORIES = Array.from({length: 6}, (_, index) => ({
  id: `skeleton-${index}`,
}));

function SkeletonCard({opacity}) {
  return (
    <View style={styles.card}>
      <Animated.View style={[styles.skeletonImage, {opacity}]} />
      <Animated.View style={[styles.skeletonName, {opacity}]} />
    </View>
  );
}

export default function CategoriesScreen({navigation}) {
  const [categories, setCategories] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [openingCategoryId, setOpeningCategoryId] = useState(null);
  const pulse = useRef(new Animated.Value(0.35)).current;
  const fishScale = useRef(new Animated.Value(1)).current;
  const fishRipple = useRef(new Animated.Value(0)).current;

  const loadCategories = useCallback(async (refresh = false) => {
    if (refresh) {
      setIsRefreshing(true);
    } else {
      setIsLoading(true);
    }
    setHasError(false);

    try {
      const response = await api.get('/categories');
      if (
        response.data?.status !== 'success' ||
        !Array.isArray(response.data?.data)
      ) {
        throw new Error('Invalid categories response');
      }

      setCategories(response.data.data);
    } catch (error) {
      console.error('Failed to load categories:', error);
      setHasError(true);
    } finally {
      if (refresh) {
        setIsRefreshing(false);
      } else {
        setIsLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  useEffect(() => {
    if (!isLoading) {
      return undefined;
    }

    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1,
          duration: 700,
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 0.35,
          duration: 700,
          useNativeDriver: true,
        }),
      ]),
    );
    animation.start();

    return () => animation.stop();
  }, [isLoading, pulse]);

  useEffect(() => {
    if (openingCategoryId == null) {
      return undefined;
    }

    const animation = Animated.parallel([
      Animated.loop(
        Animated.sequence([
          Animated.timing(fishScale, {
            toValue: 1.07,
            duration: 650,
            useNativeDriver: true,
          }),
          Animated.timing(fishScale, {
            toValue: 1,
            duration: 650,
            useNativeDriver: true,
          }),
        ]),
      ),
      Animated.loop(
        Animated.timing(fishRipple, {
          toValue: 1,
          duration: 1200,
          useNativeDriver: true,
        }),
      ),
    ]);
    animation.start();

    return () => animation.stop();
  }, [fishRipple, fishScale, openingCategoryId]);

  const openCategory = async category => {
    if (openingCategoryId != null) {
      return;
    }

    setOpeningCategoryId(category.id);
    try {
      const response = await api.get(
        `/categories/${encodeURIComponent(category.slug)}/types`,
      );
      if (
        response.data?.status !== 'success' ||
        !Array.isArray(response.data?.data)
      ) {
        throw new Error('Invalid category types response');
      }

      if (!response.data.data.length) {
        navigation.navigate('Shop', {
          categoryId: category.id,
          categoryTitle: category.title,
        });
        return;
      }

      navigation.navigate('CategoryType', {
        category,
        categoryTypes: response.data.data,
      });
    } catch (error) {
      console.error('Failed to load category types:', error);
      navigation.navigate('CategoryType', {category});
    } finally {
      setOpeningCategoryId(null);
    }
  };

  const renderCategory = ({item}) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() => openCategory(item)}
      disabled={openingCategoryId != null}
      accessibilityRole="button"
      accessibilityLabel={`View ${item.title} products`}
      accessibilityState={{disabled: openingCategoryId != null}}>
      {item.categoryimage_full ? (
        <Image
          source={{uri: item.categoryimage_full}}
          style={styles.image}
          resizeMode="contain"
          accessibilityLabel={`${item.title} category`}
        />
      ) : (
        <View style={styles.imagePlaceholder} />
      )}
      <Text style={styles.name}>{item.title}</Text>
    </TouchableOpacity>
  );
  const rippleScale = fishRipple.interpolate({
    inputRange: [0, 1],
    outputRange: [0.85, 1.45],
  });
  const rippleOpacity = fishRipple.interpolate({
    inputRange: [0, 0.75, 1],
    outputRange: [0.55, 0.12, 0],
  });

  return (
    <View style={styles.page}>
      <AppHeader
        title="Categories"
        onBack={() => navigation.navigate('Home')}
        // rightIcon="search-outline"
      />
      <FlatList
        data={isLoading ? SKELETON_CATEGORIES : categories}
        numColumns={2}
        keyExtractor={item => String(item.id)}
        contentContainerStyle={styles.list}
        columnWrapperStyle={styles.columnWrapper}
        onRefresh={() => loadCategories(true)}
        refreshing={isRefreshing}
        renderItem={
          isLoading
            ? () => <SkeletonCard opacity={pulse} />
            : renderCategory
        }
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>
              {hasError ? 'Unable to load categories.' : 'No categories found.'}
            </Text>
            {hasError ? (
              <TouchableOpacity
                onPress={loadCategories}
                style={styles.retryButton}
                accessibilityRole="button">
                <Text style={styles.retryText}>Try again</Text>
              </TouchableOpacity>
            ) : null}
          </View>
        }
        showsVerticalScrollIndicator={false}
      />
      {openingCategoryId != null ? (
        <View
          style={styles.loadingOverlay}
          accessibilityRole="progressbar"
          accessibilityLabel="Loading category products"
        >
          <View style={styles.loadingCard}>
            <Animated.View
              style={[
                styles.loadingRipple,
                {
                  opacity: rippleOpacity,
                  transform: [{scale: rippleScale}],
                },
              ]}
            />
            <Animated.View
              style={[
                styles.loadingFish,
                {transform: [{scale: fishScale}]},
              ]}
            >
              <Icon name="fish-outline" size={48} color={COLORS.blue} />
            </Animated.View>
          </View>
        </View>
      ) : null}
    </View>
  );
}
