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
import type { DataService, Order, OrderStatus, Product, ProductInput } from "./data-service";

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

    // Generate a Firestore document ID first
    const docRef = doc(collection(db, "products"));
    const productId = docRef.id;

    // Upload images if provided
    let imageUrls = product.images;
    if (imageFiles && imageFiles.length > 0) {
      const uploadedUrls = await this.uploadImages(productId, imageFiles);
      imageUrls = [...imageUrls, ...uploadedUrls];
    }

    const productData = {
      ...product,
      images: imageUrls,
      id: productId, // Store the ID inside the document as per your schema
    };

    await setDoc(docRef, productData);
    return { ...productData, id: productId };
  }

  async updateProduct(id: string, product: Partial<ProductInput>, newImageFiles?: File[]): Promise<Product> {
    const db = getFirestore(this.app);
    const docRef = doc(db, "products", id);

    // Upload new images if provided
    let newImageUrls: string[] = [];
    if (newImageFiles && newImageFiles.length > 0) {
      newImageUrls = await this.uploadImages(id, newImageFiles);
    }

    // Merge new image URLs with the existing images in the update
    const updateData = { ...product };
    if (newImageUrls.length > 0) {
      updateData.images = [...(product.images || []), ...newImageUrls];
    }

    await updateDoc(docRef, { ...updateData });

    // Fetch the updated document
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
    const docRef = doc(db, "products", id);
    await deleteDoc(docRef);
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
}
