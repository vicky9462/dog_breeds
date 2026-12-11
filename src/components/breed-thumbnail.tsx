import React from 'react';
import {StyleSheet, View} from 'react-native';
import FastImage from 'react-native-fast-image';
import {useAppColors} from '@/theme/colors';

type Props = {
  uri: string | null;
  size?: number;
};

export function BreedThumbnail({uri, size = 56}: Props) {
  const colors = useAppColors();

  if (!uri) {
    return (
      <View
        style={[
          styles.placeholder,
          {width: size, height: size, backgroundColor: colors.border},
        ]}
      />
    );
  }

  return (
    <FastImage
      style={{width: size, height: size, borderRadius: 8}}
      source={{
        uri,
        priority: FastImage.priority.normal,
        cache: FastImage.cacheControl.immutable,
      }}
      resizeMode={FastImage.resizeMode.cover}
      defaultSource={undefined}
    />
  );
}

const styles = StyleSheet.create({
  placeholder: {
    borderRadius: 8,
  },
});