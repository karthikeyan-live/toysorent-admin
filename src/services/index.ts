import type { FirebaseApp } from "firebase/app";
import type { DataService } from "./data-service";
import { FirebaseDataService } from "./firebase-data-service";
import { MockDataService } from "./mock-data-service";

export type { DataService, Product, ProductInput, Order, OrderStatus, DeliveryAddress, Asset, AssetInput, AssetStatus, Feedback, Chat, ChatMessage } from "./data-service";

/**
 * Factory function that returns the appropriate DataService implementation.
 * Returns FirebaseDataService when a valid FirebaseApp is provided,
 * otherwise falls back to MockDataService with sample data.
 */
export function createDataService(firebaseApp: FirebaseApp | null): DataService {
  if (firebaseApp) {
    return new FirebaseDataService(firebaseApp);
  }
  return new MockDataService();
}
