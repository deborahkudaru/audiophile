import { ConvexError, v } from "convex/values";
import { internal } from "./_generated/api";
import { internalMutation, internalQuery, mutation } from "./_generated/server";
import { totalsFor } from "./pricing";

const HOUR = 60 * 60 * 1000;
const ORDERS_PER_EMAIL_PER_HOUR = 3;
const EMAILS_PER_HOUR = 30;
const MOST_OF_ONE_ITEM = 99;
const MOST_ITEMS = 20;
const LONGEST_FIELD = 200;

const clean = (label: string, value: string) => {
  const text = value.trim();
  if (!text) throw new ConvexError(`${label} is required`);
  if (text.length > LONGEST_FIELD) throw new ConvexError(`${label} is too long`);
  return text;
};

/**
 * Places an order. The browser only says which products and how many: names and prices come from
 * the database, so a buyer cannot choose what to pay.
 */
export const createOrder = mutation({
  args: {
    customer: v.object({ name: v.string(), email: v.string(), phone: v.string() }),
    shipping: v.object({ address: v.string(), city: v.string(), country: v.string(), zip: v.string() }),
    items: v.array(v.object({ id: v.id("products"), quantity: v.number() })),
  },
  handler: async (ctx, args) => {
    const customer = {
      name: clean("Name", args.customer.name),
      email: clean("Email", args.customer.email).toLowerCase(),
      phone: clean("Phone", args.customer.phone),
    };
    // One plain address: no lists, names or line breaks that a mail program could read as more
    if (!/^[^\s@,;:<>"()]+@[^\s@,;:<>"()]+\.[^\s@,;:<>"()]+$/.test(customer.email))
      throw new ConvexError("Enter a valid email");
    const shipping = {
      address: clean("Address", args.shipping.address),
      city: clean("City", args.shipping.city),
      country: clean("Country", args.shipping.country),
      zip: clean("ZIP code", args.shipping.zip),
    };

    if (args.items.length === 0) throw new ConvexError("Your cart is empty");
    if (args.items.length > MOST_ITEMS) throw new ConvexError("Too many different items in one order");
    const items = [];
    for (const { id, quantity } of args.items) {
      if (!Number.isInteger(quantity) || quantity < 1 || quantity > MOST_OF_ONE_ITEM)
        throw new ConvexError(`You can order 1 to ${MOST_OF_ONE_ITEM} of each item`);
      const product = await ctx.db.get(id);
      if (!product) throw new ConvexError("An item in your cart is no longer available");
      items.push({ id, name: product.name, price: product.price, quantity, image: product.image });
    }

    const since = Date.now() - HOUR;
    const sameEmail = await ctx.db
      .query("orders")
      .withIndex("by_email", (q) => q.eq("customer.email", customer.email).gt("_creationTime", since))
      .take(ORDERS_PER_EMAIL_PER_HOUR);
    if (sameEmail.length === ORDERS_PER_EMAIL_PER_HOUR)
      throw new ConvexError("Too many orders for this email. Try again in an hour");
    const recent = await ctx.db
      .query("orders")
      .withIndex("by_creation_time", (q) => q.gt("_creationTime", since))
      .take(EMAILS_PER_HOUR);

    const totals = totalsFor(items);
    const orderId = await ctx.db.insert("orders", {
      customer,
      shipping,
      items,
      totals,
      status: "pending",
      createdAt: new Date().toISOString(),
    });
    // A flood of orders must not become a flood of emails; the orders themselves still count
    if (recent.length < EMAILS_PER_HOUR)
      await ctx.scheduler.runAfter(0, internal.email.sendConfirmation, { orderId });
    return { orderId, totals };
  },
});

// Orders hold names, addresses and phone numbers, so everything below is internal: it can be run
// from the Convex dashboard or by other functions here, never from a browser.

export const getAllOrders = internalQuery({
  args: {},
  handler: (ctx) => ctx.db.query("orders").order("desc").collect(),
});

export const getOrderById = internalQuery({
  args: { id: v.id("orders") },
  handler: (ctx, args) => ctx.db.get(args.id),
});

export const updateOrderStatus = internalMutation({
  args: { id: v.id("orders"), status: v.string() },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.id, { status: args.status });
  },
});
