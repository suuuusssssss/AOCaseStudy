"use client";
import { useState } from "react";
import { Check, Zap, Sparkles } from "lucide-react";
import { useCart } from "@/lib/cart-context";
import Link from "next/link";

interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  displayPrice: string;
  color: string;
  emoji: string;
  bgGradient: string;
}

export function Shop() {
  const { addItem } = useCart();
  const [addedId, setAddedId] = useState<string | null>(null);

  const products: Product[] = [
    {
      id: "sentricon-1",
      name: "Sentricon Termite Protection",
      description: "Professional-grade bait system that eliminates termite colonies and provides continuous monitoring.",
      price: 279.95,
      displayPrice: "$279.95",
      color: "#FF9600",
      emoji: "🪵🛡️",
      bgGradient: "linear-gradient(135deg, #FFF3E0 0%, #FFE0B2 50%, #FFCC80 100%)",
    },
    {
      id: "outdoor-spray",
      name: "Outdoor Pest Defense Spray",
      description: "Weather-resistant formula creates a protective barrier around your home. 90 days of protection.",
      price: 38.49,
      displayPrice: "$38.49",
      color: "#58CC02",
      emoji: "🌿💦",
      bgGradient: "linear-gradient(135deg, #E8F5E9 0%, #C8E6C9 50%, #A5D6A7 100%)",
    },
    {
      id: "indoor-pesticide",
      name: "Professional Indoor Pesticide",
      description: "Fast-acting against ants, roaches, spiders, and household pests. Safe when used as directed.",
      price: 29.95,
      displayPrice: "$29.95",
      color: "#FFC800",
      emoji: "🏠🐜",
      bgGradient: "linear-gradient(135deg, #FFFDE7 0%, #FFF9C4 50%, #FFF176 100%)",
    },
    {
      id: "fertilizer",
      name: "Premium Lawn Fertilizer",
      description: "Professional-grade blend for thick, healthy grass. Covers up to 5,000 sq ft. Deep root development.",
      price: 54.95,
      displayPrice: "$54.95",
      color: "#58CC02",
      emoji: "🌱🧪",
      bgGradient: "linear-gradient(135deg, #E0F7FA 0%, #B2EBF2 50%, #80DEEA 100%)",
    },
  ];

  const handleAddToCart = (product: Product) => {
    addItem({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.emoji,
    });
    setAddedId(product.id);
    setTimeout(() => setAddedId(null), 1500);
  };

  return (
    <div style={{ backgroundColor: "#FFFFFF", minHeight: "100vh" }}>
      {/* Hero Section */}
      <section
        className="py-24 px-4 sm:px-6 lg:px-8 text-center"
        style={{ backgroundColor: "#F7F7F7" }}
      >
        <div className="max-w-4xl mx-auto">
          <h1
            className="text-5xl lg:text-6xl font-black mb-6"
            style={{ color: "#4B4B4B" }}
          >
            Professional <span style={{ color: "#58CC02" }}>Products</span>
          </h1>
          <p
            className="text-xl max-w-2xl mx-auto"
            style={{ color: "#4B4B4B" }}
          >
            Same quality products our certified technicians use, now available for your home
          </p>
        </div>
      </section>

      {/* Products Grid */}
      <section className="py-24 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {products.map((product) => (
              <div
                key={product.id}
                className="rounded-3xl overflow-hidden shadow-lg hover:shadow-2xl transition-all transform hover:scale-105 flex flex-col"
                style={{ backgroundColor: "#FFFFFF", borderTop: `6px solid ${product.color}` }}
              >
                <div
                  className="relative h-56 flex items-center justify-center overflow-hidden"
                  style={{ background: product.bgGradient }}
                >
                  <span className="text-7xl select-none" style={{ filter: "drop-shadow(0 4px 8px rgba(0,0,0,0.1))" }}>
                    {product.emoji}
                  </span>
                </div>
                <div className="p-6 flex flex-col flex-1">
                  <h3
                    className="text-lg font-black mb-2"
                    style={{ color: "#4B4B4B" }}
                  >
                    {product.name}
                  </h3>
                  <p
                    className="text-sm mb-6 leading-relaxed flex-1"
                    style={{ color: "#4B4B4B" }}
                  >
                    {product.description}
                  </p>
                  <div className="mb-6">
                    <span
                      className="text-3xl font-black"
                      style={{ color: product.color }}
                    >
                      {product.displayPrice}
                    </span>
                  </div>
                  <button
                    onClick={() => handleAddToCart(product)}
                    className={`w-full py-3 rounded-2xl transition-all font-bold flex items-center justify-center text-white ${
                      addedId === product.id
                        ? "shadow-lg"
                        : "hover:shadow-lg"
                    }`}
                    style={{
                      backgroundColor:
                        addedId === product.id ? product.color : product.color,
                      opacity: addedId === product.id ? 0.9 : 1,
                    }}
                  >
                    {addedId === product.id ? (
                      <>
                        <Check className="w-5 h-5 mr-2" /> Added!
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-5 h-5 mr-2" /> Add to Cart
                      </>
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section
        className="py-24 px-4 sm:px-6 lg:px-8"
        style={{ backgroundColor: "#F7F7F7" }}
      >
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-3 gap-12 text-center">
            {[
              {
                emoji: "⭐",
                title: "Professional Grade",
                desc: "Same products used by our certified technicians",
              },
              {
                emoji: "💬",
                title: "Expert Support",
                desc: "Our team helps you choose the right products",
              },
              {
                emoji: "🚚",
                title: "Fast Shipping",
                desc: "Free shipping on orders over $75",
              },
            ].map((item, i) => (
              <div key={i}>
                <div className="text-6xl mb-4">{item.emoji}</div>
                <h3
                  className="text-2xl font-black mb-3"
                  style={{ color: "#4B4B4B" }}
                >
                  {item.title}
                </h3>
                <p style={{ color: "#4B4B4B" }}>{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section
        className="py-24 px-4 sm:px-6 lg:px-8 text-center"
        style={{ backgroundColor: "#58CC02" }}
      >
        <div className="max-w-4xl mx-auto">
          <h2 className="text-4xl font-black text-white mb-6">
            Want Professional Application?
          </h2>
          <p className="text-xl text-white opacity-90 mb-8">
            Let our experts handle it for you with our complete service plans
          </p>
          <Link
            href="/services"
            className="inline-flex items-center justify-center text-white px-10 py-5 rounded-3xl font-bold transition-all hover:shadow-lg"
            style={{ backgroundColor: "rgba(255,255,255,0.2)" }}
          >
            <Zap className="mr-2 w-5 h-5" />
            Explore Service Plans
          </Link>
        </div>
      </section>
    </div>
  );
}
