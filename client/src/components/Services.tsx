"use client";
import Link from "next/link";
import { Check, ArrowRight } from "lucide-react";
import { useState } from "react";

export function Services() {
  const [activeCategory, setActiveCategory] = useState<"pest" | "lawn">("pest");

  const services = {
    pest: [
      {
        name: "Pest Control Pro",
        description: "Monthly protection against common household pests",
        price: "$89",
        frequency: "per month",
        color: "#FF9600",
        features: [
          "Monthly inspections",
          "Treatment of common pests",
          "Free emergency visits",
          "Warranty on results",
          "Pet-safe products",
        ],
      },
      {
        name: "Termite Shield",
        description: "Comprehensive termite protection for your entire home",
        price: "$199",
        frequency: "per month",
        color: "#58CC02",
        featured: true,
        features: [
          "Full termite inspection",
          "Baiting stations included",
          "Quarterly monitoring",
          "Damage guarantee up to $10k",
          "Lifetime protection plan",
        ],
      },
      {
        name: "Mosquito Defense",
        description: "Seasonal mosquito treatment for outdoor spaces",
        price: "$129",
        frequency: "per month",
        color: "#FFC800",
        features: [
          "Bi-weekly treatments",
          "Yard inspection",
          "Larva control",
          "Safe for pets",
          "Summer coverage",
        ],
      },
    ],
    lawn: [
      {
        name: "Lawn Starter",
        description: "Basic lawn maintenance and care",
        price: "$99",
        frequency: "per month",
        color: "#FF9600",
        features: [
          "Bi-weekly mowing",
          "Edging included",
          "Basic weed control",
          "Debris cleanup",
        ],
      },
      {
        name: "Lawn Master",
        description: "Complete lawn care with fertilization",
        price: "$199",
        frequency: "per month",
        color: "#58CC02",
        featured: true,
        features: [
          "Weekly mowing",
          "Premium edging",
          "Monthly fertilization",
          "Weed prevention program",
          "Seasonal treatments",
          "Soil testing included",
        ],
      },
      {
        name: "Landscape Elite",
        description: "Full-service landscaping transformation",
        price: "$349",
        frequency: "per month",
        color: "#FFC800",
        features: [
          "Everything in Lawn Master",
          "Landscape design",
          "Tree trimming",
          "Mulch refresh",
          "Pest monitoring",
          "Priority scheduling",
        ],
      },
    ],
  };

  const activeServices = services[activeCategory];

  return (
    <div style={{ backgroundColor: "#FFFFFF" }}>
      {/* Hero Section */}
      <section
        className="py-24 px-4 sm:px-6 lg:px-8"
        style={{ backgroundColor: "#F7F7F7" }}
      >
        <div className="max-w-4xl mx-auto text-center">
          <h1
            className="text-5xl lg:text-6xl font-black mb-6"
            style={{ color: "#4B4B4B" }}
          >
            Service Plans Built For You
          </h1>
          <p
            className="text-xl max-w-2xl mx-auto"
            style={{ color: "#4B4B4B" }}
          >
            Whether you&apos;re battling pests or growing a beautiful lawn, we have the perfect plan
          </p>
        </div>
      </section>

      {/* Category Selector */}
      <section className="py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex justify-center gap-6 mb-16">
            <button
              onClick={() => setActiveCategory("pest")}
              className={`px-8 py-4 rounded-3xl font-bold text-lg transition-all ${
                activeCategory === "pest"
                  ? "text-white shadow-lg scale-105"
                  : "bg-white"
              }`}
              style={{
                backgroundColor:
                  activeCategory === "pest" ? "#58CC02" : "#F7F7F7",
                color: activeCategory === "pest" ? "white" : "#4B4B4B",
              }}
            >
              Pest Control
            </button>
            <button
              onClick={() => setActiveCategory("lawn")}
              className={`px-8 py-4 rounded-3xl font-bold text-lg transition-all ${
                activeCategory === "lawn"
                  ? "text-white shadow-lg scale-105"
                  : "bg-white"
              }`}
              style={{
                backgroundColor:
                  activeCategory === "lawn" ? "#58CC02" : "#F7F7F7",
                color: activeCategory === "lawn" ? "white" : "#4B4B4B",
              }}
            >
              Lawn Care
            </button>
          </div>
        </div>
      </section>

      {/* Pricing Cards */}
      <section className="py-24 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-3 gap-8">
            {activeServices.map((plan, index) => (
              <div
                key={index}
                className={`rounded-3xl overflow-hidden transition-all transform hover:scale-105 ${
                  plan.featured ? "shadow-2xl" : "shadow-lg"
                } ${plan.featured ? "ring-4" : ""}`}
                style={{
                  backgroundColor: "#FFFFFF",
                  ringColor: plan.featured ? plan.color : "transparent",
                }}
              >
                {plan.featured && (
                  <div
                    className="py-2 text-center text-white font-bold text-sm"
                    style={{ backgroundColor: plan.color }}
                  >
                    MOST POPULAR
                  </div>
                )}
                <div className="p-8">
                  <div
                    className="w-16 h-16 rounded-2xl flex items-center justify-center font-bold text-2xl text-white mb-4"
                    style={{ backgroundColor: plan.color }}
                  >
                    {activeCategory === "pest"
                      ? "🛡️"
                      : "🌿"}
                  </div>
                  <h3
                    className="text-2xl font-black mb-2"
                    style={{ color: "#4B4B4B" }}
                  >
                    {plan.name}
                  </h3>
                  <p
                    className="text-sm mb-6"
                    style={{ color: "#4B4B4B" }}
                  >
                    {plan.description}
                  </p>

                  <div className="mb-8">
                    <span
                      className="text-5xl font-black"
                      style={{ color: plan.color }}
                    >
                      {plan.price}
                    </span>
                    <span
                      className="text-sm ml-2"
                      style={{ color: "#4B4B4B" }}
                    >
                      {plan.frequency}
                    </span>
                  </div>

                  <Link
                    href={`/contact?plan=${encodeURIComponent(plan.name)}&price=${encodeURIComponent(plan.price)}`}
                    className="block w-full py-4 rounded-2xl font-bold text-white transition-all hover:shadow-lg mb-8 text-center"
                    style={{ backgroundColor: plan.color }}
                  >
                    Get Started
                  </Link>

                  <div className="space-y-4">
                    {plan.features.map((feature, i) => (
                      <div key={i} className="flex items-start gap-3">
                        <Check
                          className="w-5 h-5 flex-shrink-0 mt-0.5"
                          style={{ color: plan.color }}
                        />
                        <span style={{ color: "#4B4B4B" }}>
                          {feature}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section
        className="py-24 px-4 sm:px-6 lg:px-8"
        style={{ backgroundColor: "#F7F7F7" }}
      >
        <div className="max-w-4xl mx-auto">
          <h2
            className="text-4xl font-black text-center mb-16"
            style={{ color: "#4B4B4B" }}
          >
            Common Questions
          </h2>

          <div className="space-y-6">
            {[
              {
                q: "How quickly can you get started?",
                a: "We can schedule your first service within 48 hours in most cases. Emergency pest issues get priority scheduling!",
              },
              {
                q: "Are your products safe for pets and kids?",
                a: "Absolutely! We use pet-safe, eco-friendly products. All our technicians are trained in safe application methods.",
              },
              {
                q: "What if the service doesn't work?",
                a: "We stand behind our work with a 100% satisfaction guarantee. We'll return free of charge until you're happy.",
              },
              {
                q: "Can I change my plan?",
                a: "Yes! You can upgrade, downgrade, or pause your service anytime. No long-term contracts required.",
              },
            ].map((item, i) => (
              <div
                key={i}
                className="p-6 rounded-2xl"
                style={{ backgroundColor: "#FFFFFF" }}
              >
                <h3
                  className="font-black text-lg mb-2"
                  style={{ color: "#4B4B4B" }}
                >
                  {item.q}
                </h3>
                <p style={{ color: "#4B4B4B" }}>{item.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center">
          <h2
            className="text-4xl font-black mb-6"
            style={{ color: "#4B4B4B" }}
          >
            Still Have Questions?
          </h2>
          <p
            className="text-lg mb-8"
            style={{ color: "#4B4B4B" }}
          >
            Our team is ready to help you find the perfect plan
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a
              href="tel:+15551234567"
              className="inline-flex items-center justify-center text-white px-8 py-4 rounded-3xl font-bold transition-all hover:shadow-lg"
              style={{ backgroundColor: "#58CC02" }}
            >
              Call for Free Consultation
              <ArrowRight className="ml-2 w-5 h-5" />
            </a>
            <Link
              href="/shop"
              className="inline-flex items-center justify-center px-8 py-4 rounded-3xl font-bold transition-all"
              style={{ backgroundColor: "#F7F7F7", color: "#4B4B4B" }}
            >
              Shop Products
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
