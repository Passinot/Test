import { pickFrom, seededRandom } from '@/shared/utils/helpers';

export type Product = {
  id: string;
  name: string;
  category: string;
  brand: string;
  price: number;
  rating: number;
  inStock: boolean;
  tags: string[];
  description: string;
};

const CATEGORIES = ['Herbal Supplements', 'Oils', 'Teas', 'Skincare', 'Hair Care', 'Immunity'];
const BRANDS = ['Amrutam', 'Dabur', 'Patanjali', 'Himalaya', 'Baidyanath', 'Zandu'];
const HERBS = ['Ashwagandha', 'Triphala', 'Brahmi', 'Neem', 'Turmeric', 'Giloy', 'Shatavari', 'Tulsi'];

export const PRODUCT_COUNT = 20000;

export function generateProduct(index: number): Product {
  const seed = index + 1;
  const herb = pickFrom(HERBS, seed);
  const category = pickFrom(CATEGORIES, seed * 2);
  const brand = pickFrom(BRANDS, seed * 3);
  const variant = Math.floor(seededRandom(seed * 4) * 100);

  return {
    id: `prod-${index}`,
    name: `${brand} ${herb} ${category.split(' ')[0]} ${variant}`,
    category,
    brand,
    price: 99 + Math.floor(seededRandom(seed * 5) * 2500),
    rating: Number((3 + seededRandom(seed * 6) * 2).toFixed(1)),
    inStock: seededRandom(seed * 7) > 0.08,
    tags: [herb.toLowerCase(), category.split(' ')[0]!.toLowerCase(), brand.toLowerCase()],
    description: `Authentic Ayurvedic ${herb} formulation for daily wellness.`,
  };
}

export function generateProductsRange(start: number, count: number): Product[] {
  return Array.from({ length: count }, (_, i) => generateProduct(start + i));
}

export type ProductSort = 'priceAsc' | 'priceDesc' | 'ratingDesc' | 'nameAsc';

export function sortProducts(products: Product[], sort: ProductSort): Product[] {
  const copy = [...products];
  switch (sort) {
    case 'priceAsc':
      return copy.sort((a, b) => a.price - b.price);
    case 'priceDesc':
      return copy.sort((a, b) => b.price - a.price);
    case 'ratingDesc':
      return copy.sort((a, b) => b.rating - a.rating);
    case 'nameAsc':
      return copy.sort((a, b) => a.name.localeCompare(b.name));
    default:
      return copy;
  }
}
