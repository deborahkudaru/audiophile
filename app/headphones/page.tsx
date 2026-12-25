import CategoryView from "@/components/CategoryView";
import { getCategory } from "@/lib/products";

export const revalidate = 300;

export default async function Headphones() {
  const products = await getCategory("headphones", [
    "xx99-mark-ii-headphones",
    "xx99-mark-i-headphones",
    "xx59-headphones",
  ]);
  return <CategoryView title="HEADPHONES" products={products} />;
}
