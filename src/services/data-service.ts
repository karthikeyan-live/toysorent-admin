export interface Product {
  id: string;
  name: string;
  brand: string;
  description: string;
  categories: string[];
  fromAge: number;
  toAge: number;
  images: string[];
  isAvailable: boolean;
  weeklyRentalPrice: number;
  discountedWeeklyPrice: number;
  minRentalWeeks: number;
  maxRentalWeeks: number;
  rating: number;
  totalRatings: number;
  weight: string;
  dimensions: string;
  minReqDeposit: number;
}

export type ProductInput = Omit<Product, "id">;

export type OrderStatus =
  | "Order Placed"
  | "Order Confirmed"
  | "Shipped"
  | "Delivered"
  | "Cancelled";

export interface Order {
  id: string;
  customerName: string;
  orderDate: Date;
  status: OrderStatus;
}

export interface DataService {
  getProducts(): Promise<Product[]>;
  createProduct(product: ProductInput, imageFiles?: File[]): Promise<Product>;
  updateProduct(id: string, product: Partial<ProductInput>, newImageFiles?: File[]): Promise<Product>;
  deleteProduct(id: string): Promise<void>;
  getOrders(): Promise<Order[]>;
}
