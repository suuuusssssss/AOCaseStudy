import Link from "next/link";
import { Phone, Mail, MapPin, Facebook, Instagram, Twitter } from "lucide-react";

export function Footer() {
  return (
    <footer className="py-16" style={{ backgroundColor: "#F7F7F7" }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
          <div>
            <div className="flex items-center space-x-3 mb-4">
              <div
                className="w-12 h-12 rounded-2xl flex items-center justify-center font-bold text-2xl text-white"
                style={{ backgroundColor: "#58CC02" }}
              >
                GS
              </div>
              <div>
                <h3 className="font-black text-xl" style={{ color: "#4B4B4B" }}>
                  GreenShield
                </h3>
                <p className="text-xs font-semibold" style={{ color: "#FF9600" }}>
                  Pest & Lawn Care
                </p>
              </div>
            </div>
            <p className="text-sm" style={{ color: "#4B4B4B" }}>
              Professional pest control and lawn care with a playful twist. We make pest prevention fun!
            </p>
          </div>

          <div>
            <h4 className="font-black text-lg mb-4" style={{ color: "#4B4B4B" }}>
              Quick Links
            </h4>
            <ul className="space-y-2">
              <li>
                <Link
                  href="/"
                  className="text-sm transition-colors hover:font-semibold"
                  style={{ color: "#4B4B4B" }}
                >
                  Home
                </Link>
              </li>
              <li>
                <Link
                  href="/services"
                  className="text-sm transition-colors hover:font-semibold"
                  style={{ color: "#4B4B4B" }}
                >
                  Services
                </Link>
              </li>
              <li>
                <Link
                  href="/shop"
                  className="text-sm transition-colors hover:font-semibold"
                  style={{ color: "#4B4B4B" }}
                >
                  Shop
                </Link>
              </li>
              <li>
                <Link
                  href="/forecasting"
                  className="text-sm transition-colors hover:font-semibold"
                  style={{ color: "#4B4B4B" }}
                >
                  Pest Forecast
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-black text-lg mb-4" style={{ color: "#4B4B4B" }}>
              Our Services
            </h4>
            <ul className="space-y-2 text-sm" style={{ color: "#4B4B4B" }}>
              <li>Pest Control</li>
              <li>Lawn Care & Fertilization</li>
              <li>Termite Protection</li>
              <li>Mosquito Control</li>
              <li>Weed Control</li>
              <li>Tree & Shrub Care</li>
            </ul>
          </div>

          <div>
            <h4 className="font-black text-lg mb-4" style={{ color: "#4B4B4B" }}>
              Contact Us
            </h4>
            <ul className="space-y-3">
              <li className="flex items-start space-x-2 text-sm" style={{ color: "#4B4B4B" }}>
                <MapPin className="w-4 h-4 mt-0.5 flex-shrink-0" style={{ color: "#58CC02" }} />
                <span>Norman, OK 73069</span>
              </li>
              <li className="flex items-center space-x-2 text-sm">
                <Phone className="w-4 h-4 flex-shrink-0" style={{ color: "#58CC02" }} />
                <a
                  href="tel:+15551234567"
                  className="transition-colors hover:font-semibold"
                  style={{ color: "#4B4B4B" }}
                >
                  (555) 123-4567
                </a>
              </li>
              <li className="flex items-center space-x-2 text-sm">
                <Mail className="w-4 h-4 flex-shrink-0" style={{ color: "#58CC02" }} />
                <a
                  href="mailto:hello@greenshield.com"
                  className="transition-colors hover:font-semibold"
                  style={{ color: "#4B4B4B" }}
                >
                  hello@greenshield.com
                </a>
              </li>
            </ul>
            <div className="flex space-x-4 mt-6">
              <a
                href="#"
                className="transition-transform hover:scale-125"
                style={{ color: "#58CC02" }}
              >
                <Facebook className="w-5 h-5" />
              </a>
              <a
                href="#"
                className="transition-transform hover:scale-125"
                style={{ color: "#FFC800" }}
              >
                <Instagram className="w-5 h-5" />
              </a>
              <a
                href="#"
                className="transition-transform hover:scale-125"
                style={{ color: "#FF9600" }}
              >
                <Twitter className="w-5 h-5" />
              </a>
            </div>
          </div>
        </div>

        <div
          className="border-t pt-8 text-sm text-center"
          style={{ borderColor: "#DDD", color: "#4B4B4B" }}
        >
          <p>&copy; 2026 GreenShield Pest & Lawn Care. All rights reserved. Made with care for your home.</p>
        </div>
      </div>
    </footer>
  );
}
