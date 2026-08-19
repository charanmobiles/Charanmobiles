export type ProductCondition = "NEW" | "USED" | "REFURBISHED" | "OPEN_BOX";
export type ProductCategory = "MOBILE_PHONES" | "ACCESSORIES";
export type UserRole = "OWNER" | "ADMIN" | "CUSTOMER";

export interface Product {
  id: string;
  name: string;
  category: ProductCategory;
  brand: string;
  price: number;
  previous_price: number | null;
  condition: ProductCondition;
  description: string | null;
  specifications: Record<string, string> | null;
  stock_status: "IN_STOCK" | "OUT_OF_STOCK" | "LIMITED";
  featured: boolean;
  published: boolean;
  created_at: string;
  updated_at: string;
  images?: ProductImage[];
}

export interface ProductImage {
  id: string;
  product_id: string;
  url: string;
  storage_path: string;
  sort_order: number;
}

export interface Offer {
  id: string;
  title: string;
  description: string | null;
  percentage: number | null;
  product_id: string | null;
  starts_at: string | null;
  ends_at: string | null;
  active: boolean;
}

export interface Gift {
  id: string;
  name: string;
  image_url: string | null;
  description: string | null;
  product_id: string | null;
  availability: string | null;
  starts_at: string | null;
  ends_at: string | null;
  active: boolean;
}

export interface ShopEvent {
  id: string;
  title: string;
  description: string | null;
  poster_url: string | null;
  event_date: string | null;
  active: boolean;
}

export interface Review {
  id: string;
  name: string;
  stars: 1 | 2 | 3 | 4 | 5;
  review: string;
  approved: boolean;
  created_at: string;
}

export interface Profile {
  id: string;
  username: string;
  display_name: string | null;
  role: UserRole;
  permissions: string[];
  created_at: string;
}

export interface ShopSettings {
  business_name: string;
  owner_name: string;
  phone: string;
  whatsapp: string;
  address: string;
  instagram: string;
  logo_url: string | null;
}
