/**
 * Formats a number as a price string with the rupee symbol.
 *
 * @param price - A number representing the price in INR
 * @returns A string formatted as `₹X` or `₹X.XX` for fractional amounts
 *
 * @example
 * formatPrice(0)      // "₹0"
 * formatPrice(106)    // "₹106"
 * formatPrice(12.5)   // "₹12.50"
 */
export function formatPrice(price: number): string {
  if (Number.isInteger(price)) {
    return `₹${price}`;
  }
  return `₹${price.toFixed(2)}`;
}
