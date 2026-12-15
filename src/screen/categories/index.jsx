import React, {useCallback, useEffect, useRef, useState} from 'react';
import {
  Animated,
  FlatList,
  Image,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import AppHeader from '../../commonComponents/AppHeader';
import api from '../../config/frontApi.config';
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
  const pulse = useRef(new Animated.Value(0.35)).current;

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

  const renderCategory = ({item}) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() => navigation.navigate('CategoryType', {category: item})}
      accessibilityRole="button"
      accessibilityLabel={`View ${item.title} types`}>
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
    </View>
  );
}
