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
  | "Purchasing"
  | "Asset Allocated"
  | "Shipped"
  | "With Customer"
  | "Received from Customer"
  | "Sanitize"
  | "Workshop"
  | "Closed";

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
  statusLastUpdatedOn: string;
  assetId: string;
  notes: string;
  deliveryAddress: DeliveryAddress;
}

export interface DataService {
  getProducts(): Promise<Product[]>;
  createProduct(product: ProductInput, imageFiles?: File[]): Promise<Product>;
  updateProduct(id: string, product: Partial<ProductInput>, newImageFiles?: File[]): Promise<Product>;
  deleteProduct(id: string): Promise<void>;
  getOrders(): Promise<Order[]>;
  getAssets(): Promise<Asset[]>;
  getAssetsByProductId(productId: string): Promise<Asset[]>;
  createAsset(asset: AssetInput): Promise<Asset>;
  updateAsset(productId: string, assetId: string, asset: Partial<AssetInput>): Promise<Asset>;
  deleteAsset(productId: string, assetId: string): Promise<void>;
  updateOrderStatus(orderId: string, status: OrderStatus): Promise<void>;
  allocateAssetToOrder(orderId: string, productId: string, assetId: string, orderStatus?: OrderStatus): Promise<void>;
  closeOrder(orderId: string, productId: string, assetId: string, assetStatus: "In Warehouse" | "Totaled"): Promise<void>;
  getFeedbacks(): Promise<Feedback[]>;
  markFeedbackAsRead(feedbackId: string): Promise<void>;
  getChats(): Promise<Chat[]>;
  getChat(userId: string): Promise<Chat>;
  sendChatMessage(userId: string, text: string): Promise<void>;
  deleteChat(userId: string): Promise<void>;
  updateOrderNotes(orderId: string, notes: string): Promise<void>;
  updateAssetNotes(productId: string, assetId: string, notes: string): Promise<void>;
}

export type AssetStatus =
  | "Purchasing"
  | "In Warehouse"
  | "In Transit"
  | "Allocated"
  | "With Customer"
  | "Need to Repair"
  | "In Workshop"
  | "Sanitizing"
  | "Totaled";

export interface Asset {
  id: string;
  productId: string;
  status: AssetStatus;
  statusLastUpdatedOn: string;
  conditionRating: number;
  lastUsedOn: string;
  purchasedOn: string;
  timesRented: number;
  weeksRented: number;
  warehouseId: string;
  mrp: number;
  purchasedAmount: number;
  currentWorthAmount: number;
  notes: string;
}

export type AssetInput = Omit<Asset, "id">;

export interface Feedback {
  id: string;
  feedback: string;
  timestamp: number;
  userId: string;
  isRead: boolean;
}

export interface ChatMessage {
  sender: "user" | "admin";
  text: string;
  timestamp: number;
}

export interface Chat {
  id: string;
  messages: ChatMessage[];
}
