import React from 'react';
import {Text, TouchableOpacity, View} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';
import styles from './AppHeader.style';

export default function AppHeader({title, onBack, rightIcon, onRight}) {
  return (
    <SafeAreaView
      style={styles.safeArea}
      edges={['top']}
      mode="padding">
      <View style={styles.wrap}>
        {onBack ? (
          <TouchableOpacity
            onPress={onBack}
            style={styles.side}
            accessibilityRole="button"
            accessibilityLabel="Go back">
            <Icon name="chevron-back" size={30} color="#FFFFFF" />
          </TouchableOpacity>
        ) : (
          <View style={styles.side} />
        )}
        <Text
          style={styles.title}
          numberOfLines={1}
          ellipsizeMode="tail">
          {title}
        </Text>
        {rightIcon ? (
          <TouchableOpacity
            onPress={onRight}
            style={styles.side}
            accessibilityRole="button"
            accessibilityLabel="Header action">
            <Icon name={rightIcon} size={25} color="#FFFFFF" />
          </TouchableOpacity>
        ) : (
          <View style={styles.side} />
        )}
      </View>
    </SafeAreaView>
  );
}
