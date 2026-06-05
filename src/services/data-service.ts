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

export interface DeliveryAddress {
  addressId: string;
  addressLine1: string;
  addressLine2: string;
  city: string;
  contactName: string;
  landmark: string;
  phoneNumber: string;
  pincode: string;
  state: string;
}

export interface Order {
  id: string;
  orderId: string;
  userId: string;
  productId: string;
  productName: string;
  productImage: string;
  quantity: number;
  rentWeeks: number;
  rentAmount: number;
  discount: number;
  totalPaidAmount: number;
  depositFrozen: number;
  depositShortFall: number;
  deliveryCharges: number;
  expectedDeliveryDate: number;
  orderPlacedOn: string;
  status: OrderStatus;
  deliveryAddress: DeliveryAddress;
}

export interface DataService {
  getProducts(): Promise<Product[]>;
  createProduct(product: ProductInput, imageFiles?: File[]): Promise<Product>;
  updateProduct(id: string, product: Partial<ProductInput>, newImageFiles?: File[]): Promise<Product>;
  deleteProduct(id: string): Promise<void>;
  getOrders(): Promise<Order[]>;
}
