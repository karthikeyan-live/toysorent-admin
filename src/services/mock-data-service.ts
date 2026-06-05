import type { DataService, Product, ProductInput, Order } from "./data-service";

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
}
