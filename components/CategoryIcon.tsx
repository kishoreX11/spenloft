import React from 'react';
import { View, StyleProp, ViewStyle, StyleSheet } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { getCategoryDefinition, CategoryDefinition } from '../lib/categories';
import { useFinance } from '../lib/FinanceContext';

export interface CategoryIconProps {
  category?: string;
  definition?: CategoryDefinition;
  size?: number;
  style?: StyleProp<ViewStyle>;
  showContainer?: boolean;
  colorOverride?: string;
  bgOverride?: string;
}

export function CategoryIcon({
  category,
  definition,
  size = 40,
  style,
  showContainer = true,
  colorOverride,
  bgOverride,
}: CategoryIconProps) {
  const { dark } = useFinance();
  const def = definition || getCategoryDefinition(category);

  const iconSize = Math.max(12, Math.round(size * 0.48));
  const borderRadius = Math.round(size * 0.28);
  const iconColor = colorOverride || def.color;
  const bgColor = bgOverride || (dark ? def.bgDark : def.bgLight);

  const iconElement = (
    <Ionicons
      name={def.icon as any}
      size={iconSize}
      color={iconColor}
    />
  );

  if (!showContainer) {
    return iconElement;
  }

  return (
    <View
      accessibilityRole="image"
      accessibilityLabel={def.name}
      style={[
        styles.container,
        {
          width: size,
          height: size,
          borderRadius,
          backgroundColor: bgColor,
          borderColor: dark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.04)',
        },
        style,
      ]}
    >
      {iconElement}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    overflow: 'hidden',
  },
});
