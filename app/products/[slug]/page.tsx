import { notFound } from "next/navigation";
import About from "@/components/About";
import AlsoLike from "@/components/AlsoLike";
import ProductCategory from "@/components/ProductCategory";
import ProductView from "@/components/ProductView";
import { getAllProducts, getProduct } from "@/lib/products";

export const revalidate = 300;

export async function generateStaticParams() {
  return (await getAllProducts()).map(({ slug }) => ({ slug }));
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const product = await getProduct((await params).slug);
  if (!product) notFound();

  return (
    <div>
      <ProductView product={product} />
      <AlsoLike />
      <ProductCategory />
      <About />
    </div>
  );
}
