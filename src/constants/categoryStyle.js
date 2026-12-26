import {
  Briefcase, Car, Clapperboard, Dumbbell, GraduationCap, HeartPulse, KeyRound, Monitor,
  Music, Palette, Plane, Scissors, Shirt, ShoppingBag, Sprout, Store, Utensils,
} from 'lucide-react';

// Short label and icon for each entry in BUSINESS_CATEGORIES.
const CATEGORY_STYLE = {
  'Food & Restaurants': { label: 'Food', Icon: Utensils },
  'Technology': { label: 'Tech', Icon: Monitor },
  'Fashion & Clothing': { label: 'Fashion', Icon: Shirt },
  'Health & Wellness': { label: 'Wellness', Icon: HeartPulse },
  'Beauty & Hair': { label: 'Beauty & hair', Icon: Scissors },
  'Real Estate': { label: 'Real estate', Icon: KeyRound },
  'Entertainment': { label: 'Entertainment', Icon: Clapperboard },
  'Automotive': { label: 'Automotive', Icon: Car },
  'Professional Services': { label: 'Services', Icon: Briefcase },
  'Retail': { label: 'Shops', Icon: ShoppingBag },
  'Arts & Culture': { label: 'Arts & culture', Icon: Palette },
  'Education': { label: 'Education', Icon: GraduationCap },
  'Home & Garden': { label: 'Home & garden', Icon: Sprout },
  'Sports & Fitness': { label: 'Fitness', Icon: Dumbbell },
  'Travel & Tourism': { label: 'Travel', Icon: Plane },
  'Music': { label: 'Music', Icon: Music },
};

export const categoryStyle = (category) =>
  CATEGORY_STYLE[category] || { label: category || 'Business', Icon: Store };
