export interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  imageUrl: string;
  categoryId: number;
  categoryName?: string;
  isAvailable: boolean;
  isFeatured: boolean;
  isSpecial: boolean;
  specialPrice?: number | null;
}