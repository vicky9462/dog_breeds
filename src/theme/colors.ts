import {useColorScheme} from 'react-native';

export type AppColors = {
  background: string;
  card: string;
  text: string;
  muted: string;
  border: string;
  primary: string;
  danger: string;
  warning: string;
};

const light: AppColors = {
  background: '#f4f6f8',
  card: '#ffffff',
  text: '#121417',
  muted: '#5c6570',
  border: '#d8dee5',
  primary: '#1f6feb',
  danger: '#c62828',
  warning: '#b26a00',
};

const dark: AppColors = {
  background: '#0f1115',
  card: '#1a1d24',
  text: '#f2f4f8',
  muted: '#a8b0bd',
  border: '#2b313d',
  primary: '#5b9cff',
  danger: '#ff6b6b',
  warning: '#ffb347',
};

export function useAppColors(): AppColors {
  const scheme = useColorScheme();
  return scheme === 'dark' ? dark : light;
}