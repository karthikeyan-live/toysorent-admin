import type { FirebaseApp } from "firebase/app";
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  getFirestore,
  setDoc,
  updateDoc,
} from "firebase/firestore";
import {
  getStorage,
  ref,
  uploadBytes,
  getDownloadURL,
} from "firebase/storage";
import type { DataService, Order, OrderStatus, Product, ProductInput, Asset, AssetInput, AssetStatus, Feedback, Chat, ChatMessage } from "./data-service";

function mapAssetDoc(docSnap: { id: string; data: () => Record<string, unknown> }, fallbackProductId: string): Asset {
  const data = docSnap.data();
  return {
    id: docSnap.id,
    productId: (data.productId as string) || fallbackProductId,
    status: (data.status as AssetStatus) || "In Warehouse",
    statusLastUpdatedOn: (data.statusLastUpdatedOn as string) || "",
    conditionRating: (data.conditionRating as number) || 5,
    lastUsedOn: (data.lastUsedOn as string) || "",
    purchasedOn: (data.purchasedOn as string) || "",
    timesRented: (data.timesRented as number) || 0,
    weeksRented: (data.weeksRented as number) || 0,
    warehouseId: (data.warehouseId as string) || "",
    mrp: (data.mrp as number) || 0,
    purchasedAmount: (data.purchasedAmount as number) || 0,
    currentWorthAmount: (data.currentWorthAmount as number) || 0,
    notes: (data.notes as string) || "",
  };
}

export class FirebaseDataService implements DataService {
  private readonly app: FirebaseApp;

  constructor(app: FirebaseApp) {
    this.app = app;
  }

  private async uploadImages(productId: string, files: File[]): Promise<string[]> {
    const storage = getStorage(this.app);
    const urls: string[] = [];
    for (const file of files) {
      const fileName = `${Date.now()}_${file.name}`;
      const storageRef = ref(storage, `products/${productId}/${fileName}`);
      const snapshot = await uploadBytes(storageRef, file);
      const url = await getDownloadURL(snapshot.ref);
      urls.push(url);
    }
    return urls;
  }

  async getProducts(): Promise<Product[]> {
    const db = getFirestore(this.app);
    const snapshot = await getDocs(collection(db, "products"));
    return snapshot.docs.map((docSnap) => {
      const data = docSnap.data();
      return {
        id: docSnap.id,
        name: (data.name as string) || "",
        brand: (data.brand as string) || "",
        description: (data.description as string) || "",
        categories: (data.categories as string[]) || [],
        fromAge: (data.fromAge as number) ?? 0,
        toAge: (data.toAge as number) ?? 0,
        images: (data.images as string[]) || [],
        isAvailable: data.isAvailable as boolean ?? true,
        weeklyRentalPrice: (data.weeklyRentalPrice as number) || 0,
        discountedWeeklyPrice: (data.discountedWeeklyPrice as number) || 0,
        minRentalWeeks: (data.minRentalWeeks as number) || 1,
        maxRentalWeeks: (data.maxRentalWeeks as number) || 4,
        rating: (data.rating as number) || 0,
        totalRatings: (data.totalRatings as number) || 0,
        weight: (data.weight as string) || "",
        dimensions: (data.dimensions as string) || "",
        minReqDeposit: (data.minReqDeposit as number) || 0,
      };
    });
  }

  async createProduct(product: ProductInput, imageFiles?: File[]): Promise<Product> {
    const db = getFirestore(this.app);
    const docRef = doc(collection(db, "products"));
    const productId = docRef.id;
    let imageUrls = product.images;
    if (imageFiles && imageFiles.length > 0) {
      const uploadedUrls = await this.uploadImages(productId, imageFiles);
      imageUrls = [...imageUrls, ...uploadedUrls];
    }
    const productData = { ...product, images: imageUrls, id: productId };
    await setDoc(docRef, productData);
    return { ...productData, id: productId };
  }

  async updateProduct(id: string, product: Partial<ProductInput>, newImageFiles?: File[]): Promise<Product> {
    const db = getFirestore(this.app);
    const docRef = doc(db, "products", id);
    let newImageUrls: string[] = [];
    if (newImageFiles && newImageFiles.length > 0) {
      newImageUrls = await this.uploadImages(id, newImageFiles);
    }
    const updateData = { ...product };
    if (newImageUrls.length > 0) {
      updateData.images = [...(product.images || []), ...newImageUrls];
    }
    await updateDoc(docRef, { ...updateData });
    const snapshot = await getDocs(collection(db, "products"));
    const updatedDoc = snapshot.docs.find((d) => d.id === id);
    if (!updatedDoc) throw new Error("Product not found after update");
    const data = updatedDoc.data();
    return {
      id: updatedDoc.id,
      name: (data.name as string) || "",
      brand: (data.brand as string) || "",
      description: (data.description as string) || "",
      categories: (data.categories as string[]) || [],
      fromAge: (data.fromAge as number) ?? 0,
      toAge: (data.toAge as number) ?? 0,
      images: (data.images as string[]) || [],
      isAvailable: data.isAvailable as boolean ?? true,
      weeklyRentalPrice: (data.weeklyRentalPrice as number) || 0,
      discountedWeeklyPrice: (data.discountedWeeklyPrice as number) || 0,
      minRentalWeeks: (data.minRentalWeeks as number) || 1,
      maxRentalWeeks: (data.maxRentalWeeks as number) || 4,
      rating: (data.rating as number) || 0,
      totalRatings: (data.totalRatings as number) || 0,
      weight: (data.weight as string) || "",
      dimensions: (data.dimensions as string) || "",
      minReqDeposit: (data.minReqDeposit as number) || 0,
    };
  }

  async deleteProduct(id: string): Promise<void> {
    const db = getFirestore(this.app);
    await deleteDoc(doc(db, "products", id));
  }

  async getOrders(): Promise<Order[]> {
    const db = getFirestore(this.app);
    const snapshot = await getDocs(collection(db, "orders"));
    return snapshot.docs.map((docSnap) => {
      const data = docSnap.data();
      const address = (data.deliveryAddress as Record<string, string>) || {};
      return {
        id: docSnap.id,
        orderId: (data.orderId as string) || docSnap.id,
        userId: (data.userId as string) || "",
        productId: (data.productId as string) || "",
        productName: (data.productName as string) || "",
        productImage: (data.productImage as string) || "",
        quantity: (data.quantity as number) || 1,
        rentWeeks: (data.rentWeeks as number) || 0,
        rentAmount: (data.rentAmount as number) || 0,
        discount: (data.discount as number) || 0,
        totalPaidAmount: (data.totalPaidAmount as number) || 0,
        depositFrozen: (data.depositFrozen as number) || 0,
        depositShortFall: (data.depositShortFall as number) || 0,
        deliveryCharges: (data.deliveryCharges as number) || 0,
        expectedDeliveryDate: (data.expectedDeliveryDate as number) || 0,
        orderPlacedOn: (data.orderPlacedOn as string) || "",
        status: (data.status as OrderStatus) || "Order Placed",
        statusLastUpdatedOn: (data.statusLastUpdatedOn as string) || "",
        assetId: (data.assetId as string) || "",
        notes: (data.notes as string) || "",
        deliveryAddress: {
          addressId: address.addressId || "",
          addressLine1: address.addressLine1 || "",
          addressLine2: address.addressLine2 || "",
          city: address.city || "",
          contactName: address.contactName || "",
          landmark: address.landmark || "",
          phoneNumber: address.phoneNumber || "",
          pincode: address.pincode || "",
          state: address.state || "",
        },
      };
    });
  }

  async getAssets(): Promise<Asset[]> {
    const db = getFirestore(this.app);
    const snapshot = await getDocs(collection(db, "assets"));
    const assets: Asset[] = [];
    for (const productDoc of snapshot.docs) {
      const productId = productDoc.id;
      const assetsSnapshot = await getDocs(collection(db, "assets", productId, "assets"));
      for (const assetDoc of assetsSnapshot.docs) {
        assets.push(mapAssetDoc(assetDoc, productId));
      }
    }
    return assets;
  }

  async createAsset(asset: AssetInput): Promise<Asset> {
    const db = getFirestore(this.app);
    const docRef = doc(collection(db, "assets", asset.productId, "assets"));
    const assetId = docRef.id;
    const assetData = { ...asset, id: assetId, statusLastUpdatedOn: new Date().toISOString() };
    await setDoc(docRef, assetData);
    return { ...assetData, id: assetId };
  }

  async updateAsset(productId: string, assetId: string, asset: Partial<AssetInput>): Promise<Asset> {
    const db = getFirestore(this.app);
    const docRef = doc(db, "assets", productId, "assets", assetId);
    const updateData = { ...asset };
    if (asset.status) {
      updateData.statusLastUpdatedOn = new Date().toISOString();
    }
    await updateDoc(docRef, { ...updateData });
    const snapshot = await getDocs(collection(db, "assets", productId, "assets"));
    const updatedDoc = snapshot.docs.find((d) => d.id === assetId);
    if (!updatedDoc) throw new Error("Asset not found after update");
    return mapAssetDoc(updatedDoc, productId);
  }

  async deleteAsset(productId: string, assetId: string): Promise<void> {
    const db = getFirestore(this.app);
    await deleteDoc(doc(db, "assets", productId, "assets", assetId));
  }

  async getAssetsByProductId(productId: string): Promise<Asset[]> {
    const db = getFirestore(this.app);
    const snapshot = await getDocs(collection(db, "assets", productId, "assets"));
    return snapshot.docs.map((docSnap) => mapAssetDoc(docSnap, productId));
  }

  async updateOrderStatus(orderId: string, status: OrderStatus): Promise<void> {
    const db = getFirestore(this.app);
    await updateDoc(doc(db, "orders", orderId), { status, statusLastUpdatedOn: new Date().toISOString() });
  }

  async allocateAssetToOrder(orderId: string, productId: string, assetId: string, orderStatus?: OrderStatus): Promise<void> {
    const db = getFirestore(this.app);
    const now = new Date().toISOString();
    const status = orderStatus || "Asset Allocated";
    await updateDoc(doc(db, "orders", orderId), { status, assetId, statusLastUpdatedOn: now });
    await updateDoc(doc(db, "assets", productId, "assets", assetId), { status: "Allocated", statusLastUpdatedOn: now });
  }

  async closeOrder(orderId: string, productId: string, assetId: string, assetStatus: "In Warehouse" | "Totaled"): Promise<void> {
    const db = getFirestore(this.app);
    const now = new Date().toISOString();
    await updateDoc(doc(db, "orders", orderId), { status: "Closed", statusLastUpdatedOn: now });
    if (assetId) {
      await updateDoc(doc(db, "assets", productId, "assets", assetId), { status: assetStatus, statusLastUpdatedOn: now });
    }
  }

  async updateOrderNotes(orderId: string, notes: string): Promise<void> {
    const db = getFirestore(this.app);
    await updateDoc(doc(db, "orders", orderId), { notes });
  }

  async updateAssetNotes(productId: string, assetId: string, notes: string): Promise<void> {
    const db = getFirestore(this.app);
    await updateDoc(doc(db, "assets", productId, "assets", assetId), { notes });
  }

  async getFeedbacks(): Promise<Feedback[]> {
    const db = getFirestore(this.app);
    const snapshot = await getDocs(collection(db, "feedback"));
    return snapshot.docs.map((docSnap) => {
      const data = docSnap.data();
      return {
        id: docSnap.id,
        feedback: (data.feedback as string) || "",
        timestamp: (data.timestamp as number) || 0,
        userId: (data.userId as string) || "",
        isRead: (data.isRead as boolean) ?? false,
      };
    });
  }

  async markFeedbackAsRead(feedbackId: string): Promise<void> {
    const db = getFirestore(this.app);
    await updateDoc(doc(db, "feedback", feedbackId), { isRead: true });
  }

  async getChats(): Promise<Chat[]> {
    const db = getFirestore(this.app);
    const snapshot = await getDocs(collection(db, "chat"));
    return snapshot.docs.map((docSnap) => {
      const data = docSnap.data();
      return {
        id: docSnap.id,
        messages: (data.messages as ChatMessage[]) || [],
      };
    });
  }

  async getChat(userId: string): Promise<Chat> {
    const db = getFirestore(this.app);
    const snapshot = await getDocs(collection(db, "chat"));
    const chatDoc = snapshot.docs.find((d) => d.id === userId);
    if (!chatDoc) return { id: userId, messages: [] };
    const data = chatDoc.data();
    return {
      id: chatDoc.id,
      messages: (data.messages as ChatMessage[]) || [],
    };
  }

  async sendChatMessage(userId: string, text: string): Promise<void> {
    const db = getFirestore(this.app);
    const chatRef = doc(db, "chat", userId);
    const snapshot = await getDocs(collection(db, "chat"));
    const chatDoc = snapshot.docs.find((d) => d.id === userId);
    const existing = chatDoc ? (chatDoc.data().messages as ChatMessage[]) || [] : [];
    const newMessage: ChatMessage = { sender: "admin", text, timestamp: Date.now() };
    await updateDoc(chatRef, { messages: [...existing, newMessage] });
  }

  async deleteChat(userId: string): Promise<void> {
    const db = getFirestore(this.app);
    await deleteDoc(doc(db, "chat", userId));
  }
}
