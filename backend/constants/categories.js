// The one list of business categories used across the whole app.
// The frontend imports this file too (see src/constants/categories.js),
// so dropdowns, interests, seeds and API validation always agree.
// To add a category, add it here and nowhere else.
export const BUSINESS_CATEGORIES = [
  'Food & Restaurants',
  'Technology',
  'Fashion & Clothing',
  'Health & Wellness',
  'Beauty & Hair',
  'Real Estate',
  'Entertainment',
  'Automotive',
  'Professional Services',
  'Retail',
  'Arts & Culture',
  'Education',
  'Home & Garden',
  'Sports & Fitness',
  'Travel & Tourism',
  'Music',
];

export const isValidCategory = (category) => BUSINESS_CATEGORIES.includes(category);
