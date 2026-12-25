import Image from "next/image";
import Link from "next/link";
import About from "@/components/About";
import ProductCategory from "@/components/ProductCategory";
import Reveal from "@/components/Reveal";
import type { Product } from "@/types/product";

interface CategoryViewProps {
  title: string;
  products: Product[];
  /** Tailwind sizes of the space around the picture, and of the picture. */
  frame?: string;
  picture?: string;
}

export default function CategoryView({
  title,
  products,
  frame = "w-[349px] h-[386px]",
  picture = "lg:w-[349.24px] lg:h-[386px] h-[243px] w-[220px]",
}: CategoryViewProps) {
  return (
    <div>
      <h1 className="font-bold text-white bg-dark text-[40px] text-center px-5 py-20">
        {title}
      </h1>

      {products.map((product, index) => {
        const flipped = index % 2 === 1;
        const image = (
          <div
            className={`${frame} flex items-center justify-center`}
            style={{ filter: "drop-shadow(0 25px 25px rgba(0, 0, 0, 0.35))" }}
          >
            <Image
              src={product.image}
              alt={product.name}
              width={381}
              height={421}
              preload={index === 0}
              className={`object-contain ${picture}`}
            />
          </div>
        );
        const text = (
          <>
            {product.isNew && (
              <p className="text-primary text-sm font-bold tracking-[10px]">
                NEW PRODUCT
              </p>
            )}
            <h2 className="font-bold text-[40px] leading-11">
              {product.name.toUpperCase()}
            </h2>
            <p className="text-[15px] leading-[25px] text-gray-600">
              {product.description}
            </p>
            <div>
              <Link
                href={`/products/${product.slug}`}
                className="bg-primary text-white px-8 py-3 font-bold text-[13px] tracking-wide hover:bg-primary-light hover:scale-105 active:scale-95 transition inline-block"
              >
                SEE PRODUCT
              </Link>
            </div>
          </>
        );
        const imageBox = `bg-gray-light rounded-lg lg:p-10 lg:px-0 py-5 px-7 flex items-center justify-center ${
          flipped ? "lg:order-2" : ""
        }`;
        const textBox = `flex flex-col gap-6 lg:w-[445px] lg:mx-0 mx-auto text-center lg:text-left ${
          flipped ? "lg:order-1" : ""
        }`;

        return (
          <section
            key={product._id}
            className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:px-20 md:px-10 px-5 items-center py-20 overflow-x-clip"
          >
            {/* The first product is on screen straight away, so it doesn't wait for JavaScript. */}
            {index === 0 ? (
              <>
                <div className={imageBox}>{image}</div>
                <div className={`${textBox} enter`}>{text}</div>
              </>
            ) : (
              <>
                <Reveal x={flipped ? 30 : -30} delay={0} className={imageBox}>
                  {image}
                </Reveal>
                <Reveal x={flipped ? -30 : 30} delay={0.15} className={textBox}>
                  {text}
                </Reveal>
              </>
            )}
          </section>
        );
      })}

      <ProductCategory />
      <About />
    </div>
  );
}
