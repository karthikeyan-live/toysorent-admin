import type { DataService, Product, ProductInput, Order } from "./data-service";

const mockProducts: Product[] = [
  {
    id: "prod-001",
    name: "LEGO City Space Station",
    brand: "LEGO",
    description: "Build your own space station with this 400-piece set",
    categories: ["Building Blocks"],
    fromAge: 6,
    toAge: 8,
    images: ["https://placehold.co/200x200?text=LEGO"],
    isAvailable: true,
    weeklyRentalPrice: 120,
    discountedWeeklyPrice: 100,
    minRentalWeeks: 1,
    maxRentalWeeks: 4,
    rating: 4.5,
    totalRatings: 234,
    weight: "1.2kg",
    dimensions: "30x20x10 cm",
    minReqDeposit: 500,
  },
  {
    id: "prod-002",
    name: "Hot Wheels Track Builder Set",
    brand: "Hot Wheels",
    description: "Create amazing tracks with loops and jumps",
    categories: ["Vehicles"],
    fromAge: 3,
    toAge: 8,
    images: ["https://placehold.co/200x200?text=HotWheels"],
    isAvailable: false,
    weeklyRentalPrice: 85,
    discountedWeeklyPrice: 70,
    minRentalWeeks: 1,
    maxRentalWeeks: 3,
    rating: 4.2,
    totalRatings: 156,
    weight: "2kg",
    dimensions: "40x30x15 cm",
    minReqDeposit: 400,
  },
  {
    id: "prod-003",
    name: "Magnetic Tiles 100 Piece Set",
    brand: "Magna-Tiles",
    description: "Colorful magnetic building tiles for creative play",
    categories: ["STEM Kits", "Building Blocks"],
    fromAge: 3,
    toAge: 5,
    images: ["https://placehold.co/200x200?text=MagnaTiles"],
    isAvailable: true,
    weeklyRentalPrice: 150,
    discountedWeeklyPrice: 130,
    minRentalWeeks: 2,
    maxRentalWeeks: 4,
    rating: 4.8,
    totalRatings: 512,
    weight: "3kg",
    dimensions: "35x25x12 cm",
    minReqDeposit: 600,
  },
  {
    id: "prod-004",
    name: "Coding Robot Kit",
    brand: "Botley",
    description: "Introduce kids to coding with this screen-free robot",
    categories: ["STEM Kits"],
    fromAge: 6,
    toAge: 12,
    images: ["https://placehold.co/200x200?text=Botley"],
    isAvailable: true,
    weeklyRentalPrice: 200,
    discountedWeeklyPrice: 180,
    minRentalWeeks: 1,
    maxRentalWeeks: 2,
    rating: 4.6,
    totalRatings: 89,
    weight: "1.5kg",
    dimensions: "25x20x15 cm",
    minReqDeposit: 800,
  },
  {
    id: "prod-005",
    name: "Wooden Puzzle Collection",
    brand: "Melissa & Doug",
    description: "Set of 6 wooden puzzles with storage rack",
    categories: ["Puzzles"],
    fromAge: 0,
    toAge: 5,
    images: ["https://placehold.co/200x200?text=Puzzles"],
    isAvailable: false,
    weeklyRentalPrice: 55,
    discountedWeeklyPrice: 45,
    minRentalWeeks: 1,
    maxRentalWeeks: 4,
    rating: 4.3,
    totalRatings: 345,
    weight: "2.5kg",
    dimensions: "30x25x10 cm",
    minReqDeposit: 300,
  },
];

const mockOrders: Order[] = [
  {
    id: "ORD-1001",
    customerName: "Priya Sharma",
    orderDate: new Date("2024-11-15"),
    status: "Order Placed",
  },
  {
    id: "ORD-1002",
    customerName: "Rahul Patel",
    orderDate: new Date("2024-11-12"),
    status: "Order Confirmed",
  },
  {
    id: "ORD-1003",
    customerName: "Anita Desai",
    orderDate: new Date("2024-11-10"),
    status: "Shipped",
  },
  {
    id: "ORD-1004",
    customerName: "Vikram Singh",
    orderDate: new Date("2024-11-05"),
    status: "Delivered",
  },
  {
    id: "ORD-1005",
    customerName: "Meera Joshi",
    orderDate: new Date("2024-11-14"),
    status: "Order Placed",
  },
  {
    id: "ORD-1006",
    customerName: "Arjun Nair",
    orderDate: new Date("2024-11-08"),
    status: "Cancelled",
  },
  {
    id: "ORD-1007",
    customerName: "Sneha Kapoor",
    orderDate: new Date("2024-11-13"),
    status: "Order Confirmed",
  },
  {
    id: "ORD-1008",
    customerName: "Karthik Rao",
    orderDate: new Date("2024-11-09"),
    status: "Shipped",
  },
];

let nextId = 6;

export class MockDataService implements DataService {
  private products = [...mockProducts];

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
    return mockOrders;
  }
}
