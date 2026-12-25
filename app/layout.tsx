import { Metadata } from "next";
import { Manrope } from "next/font/google";
import { Toaster } from "react-hot-toast";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import { CartProvider } from "@/context/CartContext";
import "./globals.css";

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Audiophile - Premium Audio Equipment",
  description: "Experience natural, life-like audio with our premium speakers, headphones, and earphones",
  keywords: ["speakers", "headphones", "earphones", "premium audio"],
  openGraph: {
    title: "Audiophile - Premium Audio Equipment",
    description: "Experience natural, life-like audio",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={`${manrope.variable} font-sans antialiased`}>
        <CartProvider>
          <Navbar />
          {children}
          <Footer />
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 3000,
              style: { background: "#363636", color: "#fff" },
              success: {
                duration: 3000,
                iconTheme: { primary: "#22c55e", secondary: "#fff" },
              },
              error: {
                duration: 4000,
                iconTheme: { primary: "#ef4444", secondary: "#fff" },
              },
            }}
          />
        </CartProvider>
      </body>
    </html>
  );
}
