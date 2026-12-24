/// <reference types="vite/client" />
import { convexTest } from "convex-test";
import { getFunctionName } from "convex/server";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { api, internal } from "../convex/_generated/api";
import schema from "../convex/schema";

const sent = vi.hoisted(() => [] as { to: { address: string }; html: string }[]);
vi.mock("nodemailer", () => ({
  default: { createTransport: () => ({ sendMail: async (mail: (typeof sent)[number]) => void sent.push(mail) }) },
}));

const modules = import.meta.glob("../convex/**/*.*s");
const buyer = {
  customer: { name: "<a href='https://bad.example'>Win</a>", email: "Buyer@Example.com", phone: "1" },
  shipping: { address: "1 Road", city: "Jos", country: "Nigeria", zip: "930001" },
};

async function shop() {
  const t = convexTest(schema, modules);
  await t.mutation(internal.products.seedAllProducts, {});
  const product = (await t.query(api.products.getProductBySlug, { slug: "zx9-speaker" }))!;
  return { t, id: product._id };
}

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubEnv("EMAIL_USER", "shop@example.com");
  vi.stubEnv("EMAIL_PASS", "secret");
  sent.length = 0;
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
});

test("only product lookups and createOrder are open to the public", async () => {
  const files = Object.entries(modules).filter(([path]) => !path.includes("_generated"));
  const open: string[] = [];
  for (const [path, load] of files)
    for (const [name, fn] of Object.entries((await load()) as Record<string, { isPublic?: boolean }>))
      if (fn?.isPublic) open.push(`${path.split("/").pop()!.replace(".ts", "")}:${name}`);
  expect(open.sort()).toEqual([
    "orders:createOrder",
    "products:getAllProducts",
    "products:getProductBySlug",
    "products:getProductsByCategory",
  ]);
  expect(getFunctionName(api.orders.createOrder)).toBe("orders:createOrder");
});

test("the price comes from the database", async () => {
  const { t, id } = await shop();
  const { orderId, totals } = await t.mutation(api.orders.createOrder, { ...buyer, items: [{ id, quantity: 2 }] });
  expect(totals).toEqual({ subtotal: 9000, shipping: 50, tax: 1800, grandTotal: 10850 });
  const order = await t.query(internal.orders.getOrderById, { id: orderId });
  expect(order).toMatchObject({ totals, items: [{ name: "ZX9 Speaker", price: 4500, quantity: 2 }] });
});

test("a price or total sent by the browser is refused", async () => {
  const { t, id } = await shop();
  const cheap = { ...buyer, items: [{ id, quantity: 1, price: 1 }] };
  await expect(t.mutation(api.orders.createOrder, cheap)).rejects.toThrow();
});

test.each([0, -1, 1.5, 100, NaN])("a quantity of %s is refused", async (quantity) => {
  const { t, id } = await shop();
  await expect(t.mutation(api.orders.createOrder, { ...buyer, items: [{ id, quantity }] })).rejects.toThrow("1 to 99");
});

test("an empty cart is refused", async () => {
  const { t } = await shop();
  await expect(t.mutation(api.orders.createOrder, { ...buyer, items: [] })).rejects.toThrow("empty");
});

test.each(["a@b.co, c@d.co", "a@b.co\nBcc: c@d.co", "Me <a@b.co>", "nope"])("the email %j is refused", async (email) => {
  const { t, id } = await shop();
  const order = { ...buyer, customer: { ...buyer.customer, email }, items: [{ id, quantity: 1 }] };
  await expect(t.mutation(api.orders.createOrder, order)).rejects.toThrow("valid email");
});

test("the buyer gets one email, with none of their own text in it", async () => {
  const { t, id } = await shop();
  await t.mutation(api.orders.createOrder, { ...buyer, items: [{ id, quantity: 1 }] });
  await t.finishAllScheduledFunctions(vi.runAllTimers);
  expect(sent).toHaveLength(1);
  expect(sent[0].to.address).toBe("buyer@example.com");
  expect(sent[0].html).toContain("ZX9 Speaker");
  expect(sent[0].html).not.toContain("bad.example");
});

test("one address can order three times an hour", async () => {
  const { t, id } = await shop();
  const order = { ...buyer, items: [{ id, quantity: 1 }] };
  for (let i = 0; i < 3; i++) await t.mutation(api.orders.createOrder, order);
  await expect(t.mutation(api.orders.createOrder, order)).rejects.toThrow("Too many orders");
  vi.advanceTimersByTime(61 * 60 * 1000);
  await t.mutation(api.orders.createOrder, order);
  await t.finishAllScheduledFunctions(vi.runAllTimers); // or their emails land in the next test
});

test("a flood of orders sends 30 emails at most", async () => {
  const { t, id } = await shop();
  for (let i = 0; i < 35; i++)
    await t.mutation(api.orders.createOrder, {
      ...buyer,
      customer: { ...buyer.customer, email: `b${i}@example.com` },
      items: [{ id, quantity: 1 }],
    });
  await t.finishAllScheduledFunctions(vi.runAllTimers);
  expect(sent).toHaveLength(30);
});
