declare module 'react-native-fast-image' {
  import type {ComponentType} from 'react';
  import type {ImageStyle, StyleProp} from 'react-native';

  export type ResizeMode = 'contain' | 'cover' | 'stretch' | 'center';

  export interface FastImageSource {
    uri: string;
    priority?: 'low' | 'normal' | 'high';
    cache?: 'immutable' | 'web' | 'cacheOnly';
  }

  export interface FastImageProps {
    source: FastImageSource;
    style?: StyleProp<ImageStyle>;
    resizeMode?: ResizeMode;
    defaultSource?: number;
  }

  interface FastImageNamespace {
    resizeMode: Record<'contain' | 'cover' | 'stretch' | 'center', ResizeMode>;
    priority: Record<'low' | 'normal' | 'high', FastImageSource['priority']>;
    cacheControl: Record<
      'immutable' | 'web' | 'cacheOnly',
      FastImageSource['cache']
    >;
  }

  const FastImage: ComponentType<FastImageProps> & FastImageNamespace;
  export default FastImage;
}