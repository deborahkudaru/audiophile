import CategoryView from "@/components/CategoryView";
import { getCategory } from "@/lib/products";

export const revalidate = 300;

export default async function Earphones() {
  const products = await getCategory("earphones", ["yx1-wireless-earphones"]);
  return (
    <CategoryView
      title="EARPHONES"
      products={products}
      picture="h-[243px] w-[220px] md:h-[421px] md:w-[381px]"
    />
  );
}
