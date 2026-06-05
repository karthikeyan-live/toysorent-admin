import type { DataService, Product, ProductInput, Order, Asset, AssetInput, Feedback, Chat } from "./data-service";

let nextId = 1;

export class MockDataService implements DataService {
  private products: Product[] = [];

  async getProducts(): Promise<Product[]> {
    await new Promise((resolve) => setTimeout(resolve, 300));
    return [...this.products];
  }

  async createProduct(product: ProductInput, _imageFiles?: File[]): Promise<Product> {
    void _imageFiles;
    await new Promise((resolve) => setTimeout(resolve, 200));
    const newProduct: Product = { ...product, id: `prod-${String(nextId++).padStart(3, "0")}` };
    this.products.push(newProduct);
    return newProduct;
  }

  async updateProduct(id: string, product: Partial<ProductInput>, _newImageFiles?: File[]): Promise<Product> {
    void _newImageFiles;
    await new Promise((resolve) => setTimeout(resolve, 200));
    const index = this.products.findIndex((p) => p.id === id);
    if (index === -1) throw new Error("Product not found");
    const updated = { ...this.products[index], ...product };
    this.products[index] = updated;
    return updated;
  }

  async deleteProduct(id: string): Promise<void> {
    await new Promise((resolve) => setTimeout(resolve, 200));
    this.products = this.products.filter((p) => p.id !== id);
  }

  async getOrders(): Promise<Order[]> {
    await new Promise((resolve) => setTimeout(resolve, 300));
    return [];
  }

  async getAssets(): Promise<Asset[]> {
    await new Promise((resolve) => setTimeout(resolve, 300));
    return [];
  }

  async createAsset(asset: AssetInput): Promise<Asset> {
    await new Promise((resolve) => setTimeout(resolve, 200));
    return { ...asset, id: `asset-${nextId++}` };
  }

  async updateAsset(_productId: string, assetId: string, asset: Partial<AssetInput>): Promise<Asset> {
    void _productId;
    await new Promise((resolve) => setTimeout(resolve, 200));
    return { id: assetId, productId: "", status: "In Warehouse", statusLastUpdatedOn: new Date().toISOString(), conditionRating: 5, lastUsedOn: "", purchasedOn: "", timesRented: 0, weeksRented: 0, warehouseId: "", mrp: 0, purchasedAmount: 0, currentWorthAmount: 0, notes: "", ...asset };
  }

  async deleteAsset(_productId: string, _assetId: string): Promise<void> {
    void _productId;
    void _assetId;
    await new Promise((resolve) => setTimeout(resolve, 200));
  }

  async getAssetsByProductId(_productId: string): Promise<Asset[]> {
    void _productId;
    await new Promise((resolve) => setTimeout(resolve, 300));
    return [];
  }

  async updateOrderStatus(_orderId: string, _status: string): Promise<void> {
    void _orderId;
    void _status;
    await new Promise((resolve) => setTimeout(resolve, 200));
  }

  async allocateAssetToOrder(_orderId: string, _productId: string, _assetId: string, _orderStatus?: string): Promise<void> {
    void _orderId;
    void _productId;
    void _assetId;
    void _orderStatus;
    await new Promise((resolve) => setTimeout(resolve, 200));
  }

  async closeOrder(_orderId: string, _productId: string, _assetId: string, _assetStatus: string): Promise<void> {
    void _orderId;
    void _productId;
    void _assetId;
    void _assetStatus;
    await new Promise((resolve) => setTimeout(resolve, 200));
  }

  async updateOrderNotes(_orderId: string, _notes: string): Promise<void> {
    void _orderId;
    void _notes;
    await new Promise((resolve) => setTimeout(resolve, 200));
  }

  async updateAssetNotes(_productId: string, _assetId: string, _notes: string): Promise<void> {
    void _productId;
    void _assetId;
    void _notes;
    await new Promise((resolve) => setTimeout(resolve, 200));
  }

  async getFeedbacks(): Promise<Feedback[]> {
    await new Promise((resolve) => setTimeout(resolve, 300));
    return [];
  }

  async markFeedbackAsRead(_feedbackId: string): Promise<void> {
    void _feedbackId;
    await new Promise((resolve) => setTimeout(resolve, 200));
  }

  async getChats(): Promise<Chat[]> {
    await new Promise((resolve) => setTimeout(resolve, 300));
    return [];
  }

  async getChat(_userId: string): Promise<Chat> {
    void _userId;
    await new Promise((resolve) => setTimeout(resolve, 200));
    return { id: _userId, messages: [] };
  }

  async sendChatMessage(_userId: string, _text: string): Promise<void> {
    void _userId;
    void _text;
    await new Promise((resolve) => setTimeout(resolve, 200));
  }

  async deleteChat(_userId: string): Promise<void> {
    void _userId;
    await new Promise((resolve) => setTimeout(resolve, 200));
  }
}
