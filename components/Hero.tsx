import Image from "next/image";
import Link from "next/link";

export default function Hero() {
  return (
    <div className="bg-dark text-white">
      {/* Mobile/Tablet View */}
      <div className="lg:hidden relative overflow-hidden">
        <div className="absolute inset-0 opacity-40 scale-125">
          <Image
            src="/images/hero-image.png"
            alt="Hero Image"
            fill
            sizes="(max-width: 640px) 640px, 125vw"
            fetchPriority="high"
            className="object-cover object-center"
          />
        </div>

        {/* Content with Staggered Animation */}
        <div className="relative z-10 min-h-[600px] flex items-center justify-center px-6 py-20">
          <div className="max-w-[398px] flex flex-col gap-6 text-center lg:mx-0 md:mx-0 mx-10">
            <p className="enter text-sm text-white/50 tracking-[10px] font-normal">
              NEW PRODUCT
            </p>
            <h1
              className="enter font-bold text-4xl leading-tight tracking-wider"
              style={{ animationDelay: "0.1s" }}
            >
              XX99 MARK II HEADPHONES
            </h1>
            <p
              className="enter font-medium text-[15px] leading-[25px] text-white/75"
              style={{ animationDelay: "0.2s" }}
            >
              Experience natural, lifelike audio and exceptional build quality
              made for the passionate music enthusiast.
            </p>
            <div
              className="enter"
              style={{ animationDelay: "0.3s" }}
            >
              <Link href="/products/xx99-mark-ii-headphones">
                <button className="bg-primary font-bold text-[13px] tracking-wider py-4 px-8 hover:bg-opacity-90 transition hover:scale-105 active:scale-95">
                  SEE PRODUCT
                </button>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Desktop View (Updated) */}
      <div className="hidden lg:flex justify-between items-center px-20 relative overflow-hidden min-h-[750px]">
        {/* Left Content */}
        <div className="max-w-[420px] flex flex-col gap-6">
          <p className="enter text-sm text-white/50 tracking-[10px] font-normal">
            NEW PRODUCT
          </p>
          <h1
            className="enter font-bold text-[60px] leading-16"
            style={{ animationDelay: "0.1s" }}
          >
            XX99 MARK II HEADPHONES
          </h1>
          <p
            className="enter font-semibold text-[16px] leading-7 text-white/80"
            style={{ animationDelay: "0.2s" }}
          >
            Experience natural, lifelike audio and exceptional build quality
            made for the passionate music enthusiast.
          </p>
          <div
            className="enter"
            style={{ animationDelay: "0.3s" }}
          >
            <Link href="/products/xx99-mark-ii-headphones">
              <button className="bg-primary font-bold text-[13px] py-3 px-8 hover:bg-primary-light hover:scale-105 active:scale-95 transition">
                SEE PRODUCT
              </button>
            </Link>
          </div>
        </div>

        {/* Right Image (Cropped + Taller Section) */}
        <div className="relative w-[560px] h-[680px] overflow-hidden flex items-center justify-center">
          <Image
            src="/images/hero-image.png"
            alt="Hero Image"
            width={540}
            height={588}
            fetchPriority="high"
            className="object-cover object-center scale-[1.18]"
          />
        </div>
      </div>
    </div>
  );
}
