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
    return snapshot.docs.map((docSnap) => ({
      id: docSnap.id,
      customerName: docSnap.data().customerName as string,
      orderDate: (docSnap.data().orderDate as { toDate(): Date }).toDate(),
      status: docSnap.data().status as OrderStatus,
    }));
  }
}
