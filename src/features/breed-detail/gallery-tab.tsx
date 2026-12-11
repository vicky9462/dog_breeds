import React, {useState} from 'react';
import {
  Dimensions,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import FastImage from 'react-native-fast-image';
import type {BreedImage} from '@/api/types';
import {useAppColors} from '@/theme/colors';

type Props = {
  images: BreedImage[];
};

const width = Dimensions.get('window').width;

export function GalleryTab({images}: Props) {
  const colors = useAppColors();
  const [index, setIndex] = useState(0);

  if (images.length === 0) {
    return (
      <View style={styles.empty}>
        <Text style={{color: colors.muted}}>No images available.</Text>
      </View>
    );
  }

  const current = images[index] ?? images[0];

  return (
    <View style={styles.container}>
      <ScrollView
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={event => {
          const nextIndex = Math.round(
            event.nativeEvent.contentOffset.x / width,
          );
          setIndex(nextIndex);
        }}>
        {images.map(image => (
          <FastImage
            key={image.id}
            source={{
              uri: image.medium,
              priority: FastImage.priority.normal,
              cache: FastImage.cacheControl.immutable,
            }}
            style={{width, height: 280}}
            resizeMode={FastImage.resizeMode.cover}
          />
        ))}
      </ScrollView>
      <View style={[styles.attribution, {backgroundColor: colors.card}]}>
        <Text style={[styles.caption, {color: colors.text}]}>
          Photo by {current.attribution.author} · {current.attribution.license}
        </Text>
        <Text style={[styles.caption, {color: colors.muted}]}>
          Source: {current.attribution.source}
        </Text>
        {current.attribution.source_url ? (
          <Text style={[styles.caption, {color: colors.muted}]} numberOfLines={2}>
            {current.attribution.source_url}
          </Text>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  attribution: {
    padding: 16,
    gap: 4,
  },
  caption: {
    fontSize: 12,
    lineHeight: 18,
  },
});