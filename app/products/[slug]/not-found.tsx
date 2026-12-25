import Link from "next/link";

export default function ProductNotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-2xl font-bold mb-4">Product Not Found</h1>
        <Link
          href="/"
          className="inline-block bg-primary text-white px-6 py-3 rounded font-medium"
        >
          Go Home
        </Link>
      </div>
    </div>
  );
}
