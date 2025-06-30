import { DefaultTheme } from 'react-native-paper';

export const customTheme = {
  ...DefaultTheme,
  roundness: 8,
  colors: {
    ...DefaultTheme.colors,
    primary: '#FF9800 ',
    accent: '#FFA726 ',  
    background: '#f5f7fa ',
    surface: '#FFFFFF ',
    text: '#34495e ',
    placeholder: '#bdc3c7 ',
    onSurface: '#2c3e50 ',
    onSurfaceVariant: '#95a5a6 ',
    error: '#e74c3c ',
    outline: '#e0e0e0 ',
  },
  fonts: {
    ...DefaultTheme.fonts,
  },
};