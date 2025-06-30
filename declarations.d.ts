declare module 'react-native-switch-selector' {
    import { ComponentType } from 'react';
    interface Option {
      label: string;
      value: string;
      imageIcon?: any;
      customIcon?: any;
      activeColor?: string;
      disabled?: boolean;
    }
  
    interface SwitchSelectorProps {
      options: Option[];
      initial?: number;
      onPress: (value: string) => void;
      textColor?: string;
      selectedColor?: string;
      buttonColor?: string;
      borderColor?: string;
      backgroundColor?: string;
      hasPadding?: boolean;
      valuePadding?: number;
      borderRadius?: number;
      height?: number;
      fontSize?: number;
      bold?: boolean;
      animationDuration?: number;
      style?: any;
      accessibilityLabel?: string;
    }
  
    const SwitchSelector: ComponentType<SwitchSelectorProps>;
    export default SwitchSelector;
  }
  