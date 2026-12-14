import {
  Award,
  Briefcase,
  Car,
  Film,
  Gift,
  HeartPulse,
  Home,
  Laptop,
  MoreHorizontal,
  Receipt,
  RotateCcw,
  ShoppingBag,
  Sparkles,
  TrendingUp,
  Utensils,
} from 'lucide-react';

export function CategoryIcon({ category, size = 18 }) {
  switch (category) {
    case 'work':
      return <Briefcase size={size} aria-hidden="true" />;
    case 'gift':
      return <Gift size={size} aria-hidden="true" />;
    case 'freelance':
      return <Laptop size={size} aria-hidden="true" />;
    case 'bonus':
      return <Award size={size} aria-hidden="true" />;
    case 'investment':
      return <TrendingUp size={size} aria-hidden="true" />;
    case 'refund':
      return <RotateCcw size={size} aria-hidden="true" />;
    case 'other_income':
      return <Sparkles size={size} aria-hidden="true" />;
    case 'food':
      return <Utensils size={size} aria-hidden="true" />;
    case 'housing':
      return <Home size={size} aria-hidden="true" />;
    case 'transport':
      return <Car size={size} aria-hidden="true" />;
    case 'shopping':
      return <ShoppingBag size={size} aria-hidden="true" />;
    case 'bills':
      return <Receipt size={size} aria-hidden="true" />;
    case 'health':
      return <HeartPulse size={size} aria-hidden="true" />;
    case 'entertainment':
      return <Film size={size} aria-hidden="true" />;
    case 'other_expense':
    default:
      return <MoreHorizontal size={size} aria-hidden="true" />;
  }
}
