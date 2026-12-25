import { ConvexHttpClient } from "convex/browser";
import { api } from "@/convex/_generated/api";
import type { Product } from "@/types/product";

// Read on the server, so products are already in the page when it arrives.
const client = () => new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL!);

export const getAllProducts = (): Promise<Product[]> =>
  client().query(api.products.getAllProducts, {});

export const getProduct = (slug: string): Promise<Product | null> =>
  client().query(api.products.getProductBySlug, { slug });

/** The products of one category, those in `order` first. */
export const getCategory = async (
  category: string,
  order: string[]
): Promise<Product[]> => {
  const products: Product[] = await client().query(
    api.products.getProductsByCategory,
    { category }
  );
  const place = ({ slug }: Product) =>
    order.includes(slug) ? order.indexOf(slug) : order.length;
  return products.sort((a, b) => place(a) - place(b));
};
