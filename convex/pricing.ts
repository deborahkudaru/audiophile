/** The one place prices are added up. The checkout page shows it, createOrder charges by it. */
const SHIPPING = 50;
const TAX_RATE = 0.2;

export function totalsFor(items: { price: number; quantity: number }[]) {
  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const tax = Math.round(subtotal * TAX_RATE);
  return { subtotal, shipping: SHIPPING, tax, grandTotal: subtotal + SHIPPING + tax };
}
