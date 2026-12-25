import type { Metadata } from "next";
import Link from "next/link";
import { products } from "@/lib/products";

export const metadata: Metadata = {
  title: "Jayoti Ecosystem",
  description: "Explore the Jayoti ecosystem — events, tools, calculators, travel, and more.",
};

export default function ProductsPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <h1 className="text-[34px] font-[700]" style={{ letterSpacing: "-1.5px", color: "var(--ink)" }}>
        Jayoti ecosystem
      </h1>
      <p className="mt-2 text-[16px]" style={{ color: "var(--muted)" }}>
        All the platforms and tools that make up Jayoti.
      </p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {products.map((p) => (
          <Link
            key={p.id}
            href={`/products/${p.id}`}
            className="group rounded-[18px] border p-5 transition-all hover:shadow-lg"
            style={{ borderColor: "var(--line)", background: "var(--surface)" }}
          >
            <h2 className="text-[18px] font-[650]" style={{ letterSpacing: "-0.5px" }}>{p.name}</h2>
            <p className="mt-1 text-[14px] font-[500]" style={{ color: "var(--primary)" }}>{p.tagline}</p>
            <p className="mt-2 text-[13px] line-clamp-2" style={{ color: "var(--muted)" }}>{p.description}</p>
            {p.badge && (
              <span className="mt-3 inline-block rounded-full px-2 py-0.5 text-[10px] font-[700]"
                style={{ background: "var(--tint)", color: "var(--primary)" }}>{p.badge}</span>
            )}
          </Link>
        ))}
      </div>
    </div>
  );
}
