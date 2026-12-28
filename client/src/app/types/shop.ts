export type Role = "user" | "admin";

export interface User {
  id: string;
  email: string;
  role: Role;
}

export interface Product {
  _id: string;
  name: string;
  description: string;
  price: number;
  discount: number;
  finalPrice?: number;
  imageUrl?: string;
  category: string;
  stock: number;
  createdAt?: string;
}

export function getFinalPrice(product: Pick<Product, "price" | "discount" | "finalPrice">): number {
  if (typeof product.finalPrice === "number") return product.finalPrice;
  return Math.round(product.price * (1 - (product.discount ?? 0) / 100) * 100) / 100;
}

export interface CartItem {
  product: Product;
  quantity: number;
}
