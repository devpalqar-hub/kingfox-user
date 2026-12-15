// Size lists shown in the listing filters. Bottom-wear categories use waist
// (number) sizes instead of S / M / XL.
export const LETTER_SIZES = [
  "XL",
  "XXL",
  "3XL",
  "4XL",
  "5XL",
  "6XL",
  "7XL",
  "8XL",
  "9XL",
  "10XL",
  "11XL",
  "12XL",
];

export const NUMBER_SIZES = Array.from({ length: 15 }, (_, i) => String(36 + i));

const NUMBER_SIZE_CATEGORIES = ["JEANS", "LINEN PANT", "TROUSERS"];

export const usesNumberSizes = (categoryName?: string | null) =>
  !!categoryName &&
  NUMBER_SIZE_CATEGORIES.includes(categoryName.trim().toUpperCase());

export const getSizesForCategory = (categoryName?: string | null) =>
  usesNumberSizes(categoryName) ? NUMBER_SIZES : LETTER_SIZES;
