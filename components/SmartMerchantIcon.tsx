import React, { useMemo } from 'react';
import { View, StyleProp, ViewStyle, StyleSheet } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Transaction } from '../lib/data';
import { recognizeMerchant } from '../lib/merchants';
import { getCategoryDefinition } from '../lib/categories';
import { BrandLogo } from './BrandLogo';
import { CategoryIcon } from './CategoryIcon';
import { useFinance } from '../lib/FinanceContext';

export interface SmartMerchantIconProps {
  transaction?: Transaction;
  merchant?: string;
  category?: string;
  size?: number;
  style?: StyleProp<ViewStyle>;
  showContainer?: boolean;
}

export function SmartMerchantIcon({
  transaction,
  merchant: merchantProp,
  category: categoryProp,
  size = 40,
  style,
  showContainer = true,
}: SmartMerchantIconProps) {
  const { colors, dark } = useFinance();

  const rawMerchant = merchantProp ?? transaction?.merchant ?? '';
  const rawCategory = categoryProp ?? transaction?.category ?? '';

  // 1. Try brand recognition
  const brand = useMemo(() => {
    return rawMerchant ? recognizeMerchant(rawMerchant) : null;
  }, [rawMerchant]);

  // If a real brand logo is recognized, render the official vector mark
  if (brand) {
    return (
      <BrandLogo
        brand={brand}
        size={size}
        style={style}
        showContainer={showContainer}
      />
    );
  }

  // 2. Try expense category icon
  if (rawCategory) {
    const categoryDef = getCategoryDefinition(rawCategory);
    if (categoryDef) {
      return (
        <CategoryIcon
          definition={categoryDef}
          size={size}
          style={style}
          showContainer={showContainer}
        />
      );
    }
  }

  // 3. Fallback: Generic clean merchant icon
  const iconSize = Math.max(12, Math.round(size * 0.48));
  const borderRadius = Math.round(size * 0.28);
  const fallbackBg = dark ? '#1E2522' : '#F1F5F3';
  const fallbackColor = colors.secondary;

  const iconElement = (
    <Ionicons
      name="storefront-outline"
      size={iconSize}
      color={fallbackColor}
    />
  );

  if (!showContainer) {
    return iconElement;
  }

  return (
    <View
      accessibilityRole="image"
      accessibilityLabel={rawMerchant || 'Merchant'}
      style={[
        styles.container,
        {
          width: size,
          height: size,
          borderRadius,
          backgroundColor: fallbackBg,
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
