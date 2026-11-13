import React from 'react';
import { View, StyleProp, ViewStyle, StyleSheet } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { BrandDefinition } from '../lib/merchants';
import { useFinance } from '../lib/FinanceContext';

export interface BrandLogoProps {
  brand: BrandDefinition;
  size?: number;
  style?: StyleProp<ViewStyle>;
  showContainer?: boolean;
}

export function BrandLogo({
  brand,
  size = 40,
  style,
  showContainer = true,
}: BrandLogoProps) {
  const { dark } = useFinance();

  const iconSize = Math.round(size * 0.55);
  const borderRadius = Math.round(size * 0.28);
  const iconColor = dark && brand.invertInDark ? '#FFFFFF' : brand.color;
  const bgColor = dark ? brand.bgDark : brand.bgLight;

  const svgElement = (
    <Svg
      width={iconSize}
      height={iconSize}
      viewBox={brand.viewBox || '0 0 24 24'}
      style={styles.svg}
    >
      <Path d={brand.svgPath} fill={iconColor} />
    </Svg>
  );

  if (!showContainer) {
    return svgElement;
  }

  return (
    <View
      accessibilityRole="image"
      accessibilityLabel={brand.name}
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
      {svgElement}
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
  svg: {
    alignSelf: 'center',
  },
});
