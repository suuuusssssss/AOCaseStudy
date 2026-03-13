"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Phone, Menu, X, ShoppingCart } from "lucide-react";
import { useState } from "react";
import { useCart } from "@/lib/cart-context";

export function Header() {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { itemCount } = useCart();

  const navItems = [
    { path: "/", label: "Home" },
    { path: "/services", label: "Services" },
    { path: "/shop", label: "Shop" },
    { path: "/forecasting", label: "Pest Forecast" },
    { path: "/contact", label: "Contact" },
  ];

  const isActive = (path: string) => {
    if (path === "/") {
      return pathname === "/";
    }
    return pathname.startsWith(path);
  };

  return (
    <header className="bg-white shadow-sm sticky top-0 z-50 border-b-4" style={{ borderColor: "#58CC02" }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center py-4">
          <Link href="/" className="flex items-center space-x-3 group">
            <div
              className="w-12 h-12 rounded-2xl flex items-center justify-center font-bold text-2xl text-white transition-transform group-hover:scale-110"
              style={{ backgroundColor: "#58CC02" }}
            >
              GS
            </div>
            <div>
              <h1 className="font-black text-2xl" style={{ color: "#4B4B4B" }}>GreenShield</h1>
              <p className="text-xs font-semibold" style={{ color: "#FF9600" }}>Pest & Lawn Care</p>
            </div>
          </Link>

          <nav className="hidden md:flex items-center space-x-8">
            {navItems.map((item) => (
              <Link
                key={item.path}
                href={item.path}
                className="font-semibold transition-all relative group"
                style={{ color: isActive(item.path) ? "#58CC02" : "#4B4B4B" }}
              >
                {item.label}
                <span
                  className="absolute bottom-0 left-0 w-0 h-1 group-hover:w-full transition-all duration-300 rounded-full"
                  style={{ backgroundColor: "#58CC02" }}
                />
              </Link>
            ))}
          </nav>

          <div className="hidden md:flex items-center space-x-4">
            <button
              className="relative transition-transform hover:scale-110"
              onClick={() => document.getElementById('cart-drawer')?.click()}
            >
              <ShoppingCart
                className="w-6 h-6"
                style={{ color: "#58CC02" }}
              />
              {itemCount > 0 && (
                <span
                  className="absolute -top-2 -right-2 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center"
                  style={{ backgroundColor: "#FF9600" }}
                >
                  {itemCount}
                </span>
              )}
            </button>
            <a
              href="tel:+15551234567"
              className="flex items-center space-x-2 text-white px-6 py-2 rounded-2xl hover:shadow-lg transition-all font-bold"
              style={{ backgroundColor: "#58CC02" }}
            >
              <Phone className="w-4 h-4" />
              <span>(555) 123-4567</span>
            </a>
          </div>

          <button
            className="md:hidden p-2"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? (
              <X className="w-6 h-6" style={{ color: "#4B4B4B" }} />
            ) : (
              <Menu className="w-6 h-6" style={{ color: "#4B4B4B" }} />
            )}
          </button>
        </div>

        {mobileMenuOpen && (
          <nav className="md:hidden py-4 border-t">
            {navItems.map((item) => (
              <Link
                key={item.path}
                href={item.path}
                className={`block py-3 font-semibold transition-colors`}
                style={{ color: isActive(item.path) ? "#58CC02" : "#4B4B4B" }}
                onClick={() => setMobileMenuOpen(false)}
              >
                {item.label}
              </Link>
            ))}
            <a
              href="tel:+15551234567"
              className="flex items-center space-x-2 text-white px-6 py-3 rounded-2xl font-bold mt-4 inline-flex"
              style={{ backgroundColor: "#58CC02" }}
            >
              <Phone className="w-4 h-4" />
              <span>(555) 123-4567</span>
            </a>
          </nav>
        )}
      </div>
    </header>
  );
}
