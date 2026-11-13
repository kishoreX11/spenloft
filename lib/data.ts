declare const require: any;

export type Category = 'Food & groceries' | 'Shopping' | 'Transport' | 'Subscriptions' | 'Home & bills' | 'Health' | 'Income' | 'Other';
export type Transaction = { id: string; merchant: string; category: Category; amount: number; date: string; method: string; note?: string; receipt?: string };
export type Goal = { id: string; name: string; target: number; saved: number; date: string; icon: string; image?: 'japan' | 'landscape' };
export type UpcomingBill = { id: string; merchant: string; amount: number; date: string; dueDate: string; icon: string; color: string; bg: string; category?: Category; isPaid?: boolean };
export const categories: Category[] = ['Food & groceries', 'Shopping', 'Transport', 'Subscriptions', 'Home & bills', 'Health', 'Other'];
export const categoryMeta: Record<Category, { icon: string; color: string; bg: string }> = {
  'Food & groceries': { icon: 'restaurant-outline', color: '#AF7943', bg: '#FAF0E4' },
  'Shopping': { icon: 'bag-handle-outline', color: '#8474BB', bg: '#F0EDFA' },
  'Transport': { icon: 'car-sport-outline', color: '#557DAD', bg: '#EBF0F7' },
  'Subscriptions': { icon: 'layers-outline', color: '#566977', bg: '#EDF1F3' },

  'Home & bills': { icon: 'home-outline', color: '#568E77', bg: '#EAF3EE' },
  'Health': { icon: 'heart-outline', color: '#BE727B', bg: '#F9EBED' },
  'Income': { icon: 'arrow-down-outline', color: '#087B58', bg: '#E3F2E9' },
  'Other': { icon: 'ellipsis-horizontal', color: '#737973', bg: '#ECEFEC' },
};
export const initialTransactions: Transaction[] = [
  { id: 't1', merchant: 'Apple', category: 'Subscriptions', amount: -14.99, date: '2026-09-19', method: 'Visa •• 4242', note: 'iCloud+ subscription' },
  { id: 't2', merchant: 'Whole Foods Market', category: 'Food & groceries', amount: -86.42, date: '2026-09-19', method: 'Visa •• 4242' },
  { id: 't3', merchant: 'Spotify', category: 'Subscriptions', amount: -10.99, date: '2026-09-18', method: 'Visa •• 4242', note: 'Premium monthly subscription' },
  { id: 't4', merchant: 'Acme Studio', category: 'Income', amount: 7800, date: '2026-09-18', method: 'Bank transfer', note: 'September salary' },
  { id: 't5', merchant: 'Blue Bottle Coffee', category: 'Food & groceries', amount: -6.50, date: '2026-09-18', method: 'Visa •• 4242' },
  { id: 't6', merchant: 'Uber', category: 'Transport', amount: -24.50, date: '2026-09-17', method: 'Visa •• 4242' },
  { id: 't7', merchant: 'Uniqlo', category: 'Shopping', amount: -129.90, date: '2026-09-16', method: 'Visa •• 4242' },
  { id: 't8', merchant: 'Freelance project', category: 'Income', amount: 450, date: '2026-09-15', method: 'Bank transfer' },
  { id: 't9', merchant: 'Sweetgreen', category: 'Food & groceries', amount: -85, date: '2026-09-14', method: 'Visa •• 4242' },
  { id: 't10', merchant: 'September rent', category: 'Home & bills', amount: -1650, date: '2026-09-01', method: 'Bank transfer' },
  { id: 't11', merchant: 'Trader Joe’s', category: 'Food & groceries', amount: -412.08, date: '2026-09-12', method: 'Visa •• 4242' },
  { id: 't12', merchant: 'Nike', category: 'Shopping', amount: -350.10, date: '2026-09-10', method: 'Visa •• 4242' },
  { id: 't13', merchant: 'City transit', category: 'Transport', amount: -175.50, date: '2026-09-08', method: 'Visa •• 4242' },
  { id: 't14', merchant: 'Electric & internet', category: 'Home & bills', amount: -280, date: '2026-09-05', method: 'Bank transfer' },
  { id: 't15', merchant: 'Wellness Studio', category: 'Health', amount: -194.02, date: '2026-09-04', method: 'Visa •• 4242' },
];
export const initialGoals: Goal[] = [
  { id: 'g1', name: 'Japan adventure', target: 6000, saved: 4200, date: '2026-12-15', icon: 'airplane-outline', image: 'japan' },
  { id: 'g2', name: 'Peace-of-mind fund', target: 15000, saved: 9600, date: '2027-06-01', icon: 'shield-checkmark-outline', image: 'landscape' },
  { id: 'g3', name: 'A new creative chapter', target: 3000, saved: 1450, date: '2027-01-01', icon: 'laptop-outline' },
];
export const initialUpcoming: UpcomingBill[] = [
  { id: 'u1', merchant: 'Netflix', amount: 15.49, date: 'Sep 22', dueDate: '2026-09-22', icon: 'play-outline', color: '#BD4444', bg: '#FCEDED', category: 'Subscriptions' },
  { id: 'u2', merchant: 'Internet', amount: 65, date: 'Sep 24', dueDate: '2026-09-24', icon: 'wifi-outline', color: '#557DAD', bg: '#ECF1F8', category: 'Home & bills' },
  { id: 'u3', merchant: 'Rent', amount: 1650, date: 'Oct 01', dueDate: '2026-10-01', icon: 'home-outline', color: '#568E77', bg: '#EAF3EE', category: 'Home & bills' },
];
import { formatMoney, getActiveCurrency } from './currencies';

export const upcoming = initialUpcoming;
export const money = (value: number, decimals = 0, currencyOverride?: string) =>
  formatMoney(value, currencyOverride || getActiveCurrency(), decimals);
export const formatDate = (date: string) => new Date(date + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
export const goalImages = { japan: require('../assets/images/japan.jpg'), landscape: require('../assets/images/landscape.jpg') };
