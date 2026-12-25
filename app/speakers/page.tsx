import CategoryView from "@/components/CategoryView";
import { getCategory } from "@/lib/products";

export const revalidate = 300;

export default async function Speakers() {
  const products = await getCategory("speakers", ["zx9-speaker", "zx7-speaker"]);
  return (
    <CategoryView
      title="SPEAKERS"
      products={products}
      frame="w-[327px] h-[327px]"
      picture="lg:w-[291.24px] lg:h-[350px] md:w-[202.2px] md:h-[243px] h-[202px] w-[140.62px]"
    />
  );
}
