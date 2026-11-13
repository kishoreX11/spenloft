export interface CategoryDefinition {
  id: string;
  name: string;
  icon: string; // Ionicons icon name
  color: string;
  bgLight: string;
  bgDark: string;
  isIncome?: boolean;
}

export const CATEGORY_DEFINITIONS: Record<string, CategoryDefinition> = {
  // Required 26 categories
  'Food & Dining': {
    id: 'food_dining',
    name: 'Food & Dining',
    icon: 'restaurant-outline',
    color: '#AF7943',
    bgLight: '#FAF0E4',
    bgDark: '#33271A',
  },
  'Groceries': {
    id: 'groceries',
    name: 'Groceries',
    icon: 'cart-outline',
    color: '#3B8A61',
    bgLight: '#E8F5EE',
    bgDark: '#1A3324',
  },
  'Rent': {
    id: 'rent',
    name: 'Rent',
    icon: 'home-outline',
    color: '#568E77',
    bgLight: '#EAF3EE',
    bgDark: '#1E332A',
  },
  'Electricity': {
    id: 'electricity',
    name: 'Electricity',
    icon: 'flash-outline',
    color: '#C78928',
    bgLight: '#FCF5E8',
    bgDark: '#382B14',
  },
  'Water': {
    id: 'water',
    name: 'Water',
    icon: 'water-outline',
    color: '#4288B5',
    bgLight: '#EAF3F9',
    bgDark: '#162D3D',
  },
  'Gas': {
    id: 'gas',
    name: 'Gas',
    icon: 'flame-outline',
    color: '#D46345',
    bgLight: '#FDF0EC',
    bgDark: '#3B1E16',
  },
  'Internet': {
    id: 'internet',
    name: 'Internet',
    icon: 'wifi-outline',
    color: '#557DAD',
    bgLight: '#EBF0F7',
    bgDark: '#1A293B',
  },
  'Mobile Recharge': {
    id: 'mobile_recharge',
    name: 'Mobile Recharge',
    icon: 'phone-portrait-outline',
    color: '#7060A8',
    bgLight: '#F1EFF8',
    bgDark: '#27203B',
  },
  'Transportation': {
    id: 'transportation',
    name: 'Transportation',
    icon: 'car-sport-outline',
    color: '#557DAD',
    bgLight: '#EBF0F7',
    bgDark: '#1A293B',
  },
  'Fuel': {
    id: 'fuel',
    name: 'Fuel',
    icon: 'speedometer-outline',
    color: '#C4623B',
    bgLight: '#FCF0EC',
    bgDark: '#361D15',
  },
  'Shopping': {
    id: 'shopping',
    name: 'Shopping',
    icon: 'bag-handle-outline',
    color: '#8474BB',
    bgLight: '#F0EDFA',
    bgDark: '#29213D',
  },
  'Healthcare': {
    id: 'healthcare',
    name: 'Healthcare',
    icon: 'medkit-outline',
    color: '#BE727B',
    bgLight: '#F9EBED',
    bgDark: '#3A1E22',
  },
  'Education': {
    id: 'education',
    name: 'Education',
    icon: 'school-outline',
    color: '#3F88A8',
    bgLight: '#EBF4F8',
    bgDark: '#172C36',
  },
  'Entertainment': {
    id: 'entertainment',
    name: 'Entertainment',
    icon: 'film-outline',
    color: '#A05995',
    bgLight: '#F7EDF5',
    bgDark: '#331A2F',
  },
  'Subscriptions': {
    id: 'subscriptions',
    name: 'Subscriptions',
    icon: 'layers-outline',
    color: '#566977',
    bgLight: '#EDF1F3',
    bgDark: '#1F292E',
  },
  'Insurance': {
    id: 'insurance',
    name: 'Insurance',
    icon: 'shield-checkmark-outline',
    color: '#498E75',
    bgLight: '#E8F5EF',
    bgDark: '#163126',
  },
  'Travel': {
    id: 'travel',
    name: 'Travel',
    icon: 'airplane-outline',
    color: '#3D82A4',
    bgLight: '#EBF3F7',
    bgDark: '#182C38',
  },
  'Fitness': {
    id: 'fitness',
    name: 'Fitness',
    icon: 'barbell-outline',
    color: '#2D8A66',
    bgLight: '#E6F5EE',
    bgDark: '#143023',
  },
  'Personal Care': {
    id: 'personal_care',
    name: 'Personal Care',
    icon: 'sparkles-outline',
    color: '#9C6287',
    bgLight: '#F8EEF4',
    bgDark: '#331B2B',
  },
  'Home Maintenance': {
    id: 'home_maintenance',
    name: 'Home Maintenance',
    icon: 'construct-outline',
    color: '#7E7A52',
    bgLight: '#F5F4EC',
    bgDark: '#2B2A1B',
  },
  'Investments': {
    id: 'investments',
    name: 'Investments',
    icon: 'trending-up-outline',
    color: '#087B57',
    bgLight: '#EAF5EF',
    bgDark: '#122D20',
  },
  'Savings': {
    id: 'savings',
    name: 'Savings',
    icon: 'wallet-outline',
    color: '#288768',
    bgLight: '#E9F5F0',
    bgDark: '#142E23',
  },
  'Gifts': {
    id: 'gifts',
    name: 'Gifts',
    icon: 'gift-outline',
    color: '#B65A68',
    bgLight: '#FBEFF1',
    bgDark: '#381A20',
  },
  'Donations': {
    id: 'donations',
    name: 'Donations',
    icon: 'heart-outline',
    color: '#C45768',
    bgLight: '#FCEEF0',
    bgDark: '#3B1A20',
  },
  'Taxes': {
    id: 'taxes',
    name: 'Taxes',
    icon: 'receipt-outline',
    color: '#6F7379',
    bgLight: '#EFF0F2',
    bgDark: '#242629',
  },
  'Other Expenses': {
    id: 'other_expenses',
    name: 'Other Expenses',
    icon: 'ellipsis-horizontal-outline',
    color: '#737973',
    bgLight: '#ECEFEC',
    bgDark: '#242825',
  },

  // Legacy/existing aliases for 100% backward compatibility
  'Food & groceries': {
    id: 'food_groceries',
    name: 'Food & groceries',
    icon: 'restaurant-outline',
    color: '#AF7943',
    bgLight: '#FAF0E4',
    bgDark: '#33271A',
  },
  'Transport': {
    id: 'transport',
    name: 'Transport',
    icon: 'car-sport-outline',
    color: '#557DAD',
    bgLight: '#EBF0F7',
    bgDark: '#1A293B',
  },
  'Home & bills': {
    id: 'home_bills',
    name: 'Home & bills',
    icon: 'home-outline',
    color: '#568E77',
    bgLight: '#EAF3EE',
    bgDark: '#1E332A',
  },
  'Health': {
    id: 'health',
    name: 'Health',
    icon: 'heart-outline',
    color: '#BE727B',
    bgLight: '#F9EBED',
    bgDark: '#3A1E22',
  },
  'Other': {
    id: 'other',
    name: 'Other',
    icon: 'ellipsis-horizontal',
    color: '#737973',
    bgLight: '#ECEFEC',
    bgDark: '#242825',
  },
  'Income': {
    id: 'income',
    name: 'Income',
    icon: 'arrow-down-outline',
    color: '#087B57',
    bgLight: '#E3F2E9',
    bgDark: '#133524',
    isIncome: true,
  },
};

/**
 * Normalizes a category string and returns the matching CategoryDefinition
 */
export function getCategoryDefinition(rawCategory?: string): CategoryDefinition {
  if (!rawCategory) return CATEGORY_DEFINITIONS['Other Expenses'];
  const direct = CATEGORY_DEFINITIONS[rawCategory];
  if (direct) return direct;

  const clean = rawCategory.trim().toLowerCase();
  for (const [key, def] of Object.entries(CATEGORY_DEFINITIONS)) {
    if (key.toLowerCase() === clean) return def;
  }

  // Keyword-based fallback
  if (clean.includes('food') || clean.includes('dining') || clean.includes('restaurant') || clean.includes('cafe')) {
    return CATEGORY_DEFINITIONS['Food & Dining'];
  }
  if (clean.includes('grocer') || clean.includes('supermarket') || clean.includes('mart')) {
    return CATEGORY_DEFINITIONS['Groceries'];
  }
  if (clean.includes('rent')) return CATEGORY_DEFINITIONS['Rent'];
  if (clean.includes('electric') || clean.includes('power')) return CATEGORY_DEFINITIONS['Electricity'];
  if (clean.includes('water')) return CATEGORY_DEFINITIONS['Water'];
  if (clean.includes('gas') || clean.includes('lpg')) return CATEGORY_DEFINITIONS['Gas'];
  if (clean.includes('internet') || clean.includes('wifi') || clean.includes('broadband')) return CATEGORY_DEFINITIONS['Internet'];
  if (clean.includes('phone') || clean.includes('recharge') || clean.includes('mobile')) return CATEGORY_DEFINITIONS['Mobile Recharge'];
  if (clean.includes('transport') || clean.includes('transit') || clean.includes('metro') || clean.includes('bus') || clean.includes('train')) {
    return CATEGORY_DEFINITIONS['Transportation'];
  }
  if (clean.includes('fuel') || clean.includes('petrol') || clean.includes('diesel')) return CATEGORY_DEFINITIONS['Fuel'];
  if (clean.includes('shop') || clean.includes('clothing') || clean.includes('apparel') || clean.includes('retail')) {
    return CATEGORY_DEFINITIONS['Shopping'];
  }
  if (clean.includes('health') || clean.includes('medical') || clean.includes('pharmacy') || clean.includes('doctor')) {
    return CATEGORY_DEFINITIONS['Healthcare'];
  }
  if (clean.includes('edu') || clean.includes('school') || clean.includes('course') || clean.includes('tuition')) {
    return CATEGORY_DEFINITIONS['Education'];
  }
  if (clean.includes('entertain') || clean.includes('movie') || clean.includes('cinema') || clean.includes('theatre')) {
    return CATEGORY_DEFINITIONS['Entertainment'];
  }
  if (clean.includes('sub') || clean.includes('stream') || clean.includes('member')) return CATEGORY_DEFINITIONS['Subscriptions'];
  if (clean.includes('insur')) return CATEGORY_DEFINITIONS['Insurance'];
  if (clean.includes('travel') || clean.includes('flight') || clean.includes('hotel') || clean.includes('tour')) return CATEGORY_DEFINITIONS['Travel'];
  if (clean.includes('fit') || clean.includes('gym') || clean.includes('workout')) return CATEGORY_DEFINITIONS['Fitness'];
  if (clean.includes('care') || clean.includes('salon') || clean.includes('beauty')) return CATEGORY_DEFINITIONS['Personal Care'];
  if (clean.includes('home') || clean.includes('repair') || clean.includes('maintenance')) return CATEGORY_DEFINITIONS['Home Maintenance'];
  if (clean.includes('invest') || clean.includes('stock') || clean.includes('mutual') || clean.includes('crypto')) return CATEGORY_DEFINITIONS['Investments'];
  if (clean.includes('sav') || clean.includes('deposit')) return CATEGORY_DEFINITIONS['Savings'];
  if (clean.includes('gift')) return CATEGORY_DEFINITIONS['Gifts'];
  if (clean.includes('donat') || clean.includes('charity')) return CATEGORY_DEFINITIONS['Donations'];
  if (clean.includes('tax')) return CATEGORY_DEFINITIONS['Taxes'];
  if (clean.includes('income') || clean.includes('salary') || clean.includes('interest')) return CATEGORY_DEFINITIONS['Income'];

  return CATEGORY_DEFINITIONS['Other Expenses'];
}

