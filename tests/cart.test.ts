import { expect, test } from "vitest";
import { parseCart } from "../context/cart-store";

const item = { id: "a", name: "ZX9", price: 4500, quantity: 2, image: "/images/speaker.png" };

test("a saved cart comes back as it was", () => {
  expect(parseCart(JSON.stringify([item]))).toEqual([item]);
});

test("nothing saved, broken text or the wrong shape gives an empty cart", () => {
  for (const saved of [null, "", "[{", "null", "{}", "5"]) expect(parseCart(saved)).toEqual([]);
});

test("broken items are dropped and good ones kept", () => {
  const bad = [
    null,
    { ...item, quantity: 0 },
    { ...item, quantity: 1.5 },
    { ...item, price: "4500" },
    { ...item, image: "https://example.com/x.png" },
    { ...item, image: "//example.com/x.png" },
  ];
  expect(parseCart(JSON.stringify([...bad, item]))).toEqual([item]);
});
