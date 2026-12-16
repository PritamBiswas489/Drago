import React from 'react';
import {ScrollView, Text, View} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import AppHeader from '../../commonComponents/AppHeader';
import {POLICIES} from './policies';
import styles from './style';

export default function PolicyScreen({navigation, route}) {
  const insets = useSafeAreaInsets();
  const policy = POLICIES[route.name];

  if (!policy) {
    throw new Error(`Unknown policy screen: ${route.name}`);
  }

  return (
    <View style={styles.page}>
      <AppHeader title={policy.title} onBack={() => navigation.goBack()} />
      <ScrollView
        contentContainerStyle={[
          styles.content,
          {paddingBottom: insets.bottom + 24},
        ]}
        showsVerticalScrollIndicator={false}
      >
        {policy.sections.map((section, sectionIndex) => (
          <View
            key={`${section.heading || policy.title}-${sectionIndex}`}
            style={styles.section}
          >
            {section.heading ? (
              <Text style={styles.sectionHeading}>{section.heading}</Text>
            ) : null}
            {section.intro ? (
              <Text style={styles.paragraph}>{section.intro}</Text>
            ) : null}
            {section.paragraphs?.map((paragraph, paragraphIndex) => (
              <Text
                key={`${sectionIndex}-paragraph-${paragraphIndex}`}
                style={styles.paragraph}
              >
                {paragraph}
              </Text>
            ))}
            {section.bullets?.map((bullet, bulletIndex) => (
              <View
                key={`${sectionIndex}-bullet-${bulletIndex}`}
                style={styles.bulletRow}
              >
                <View style={styles.bullet} />
                <Text style={styles.bulletText}>{bullet}</Text>
              </View>
            ))}
          </View>
        ))}
      </ScrollView>
    </View>
  );
}
