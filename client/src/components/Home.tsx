import Link from "next/link";
import { Bug, Shield, Leaf, Droplets, Star, ArrowRight, Zap } from "lucide-react";

export function Home() {
  const services = [
    {
      icon: Bug,
      title: "Pest Control",
      description: "Say goodbye to uninvited guests! Our expert technicians eliminate pests with precision.",
      color: "#FF9600",
      image: "🐜",
    },
    {
      icon: Shield,
      title: "Termite Protection",
      description: "Protect your castle from underground invaders with our termite defense systems.",
      color: "#58CC02",
      image: "🛡️",
    },
    {
      icon: Leaf,
      title: "Lawn Care",
      description: "A lush, green lawn that makes your neighbors jealous? We've got you covered!",
      color: "#FFC800",
      image: "🌱",
    },
    {
      icon: Droplets,
      title: "Mosquito Control",
      description: "Enjoy your backyard without the buzzing. Summer just got a whole lot better.",
      color: "#FF9600",
      image: "🦟",
    },
  ];

  const testimonials = [
    {
      name: "Sarah Johnson",
      text: "GreenShield transformed our lawn! The team is friendly, professional, and the results are amazing.",
      rating: 5,
      emoji: "😊",
    },
    {
      name: "Mike Rodriguez",
      text: "Finally got rid of our pest problem. They're thorough and use safe products. Highly recommend!",
      rating: 5,
      emoji: "👍",
    },
    {
      name: "Emily Chen",
      text: "Best lawn service in town! Responsive, affordable, and they actually care about their work.",
      rating: 5,
      emoji: "🌟",
    },
  ];

  const features = [
    { icon: "✓", title: "Licensed & Insured", desc: "Full credentials you can trust" },
    { icon: "✓", title: "Expert Team", desc: "Years of pest prevention knowledge" },
    { icon: "✓", title: "Eco-Friendly", desc: "Safe for your family and pets" },
  ];

  return (
    <div style={{ backgroundColor: "#FFFFFF" }}>
      {/* Hero Section */}
      <section className="relative overflow-hidden py-24 lg:py-32" style={{ backgroundColor: "#F7F7F7" }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <h1
                className="text-5xl lg:text-6xl font-black mb-6 leading-tight"
                style={{ color: "#4B4B4B" }}
              >
                Pests Can&apos;t Bug <span style={{ color: "#58CC02" }}>You</span> Here
              </h1>
              <p
                className="text-xl mb-8 leading-relaxed"
                style={{ color: "#4B4B4B" }}
              >
                Welcome to GreenShield, where pest control meets fun. We protect your home with expert care and a playful spirit.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Link
                  href="/services"
                  className="inline-flex items-center justify-center text-white px-8 py-4 rounded-3xl hover:shadow-lg transition-all font-bold text-lg"
                  style={{ backgroundColor: "#58CC02" }}
                >
                  Explore Services
                  <ArrowRight className="ml-2 w-5 h-5" />
                </Link>
                <a
                  href="tel:+15551234567"
                  className="inline-flex items-center justify-center px-8 py-4 rounded-3xl font-bold text-lg transition-all"
                  style={{ backgroundColor: "#FFC800", color: "#4B4B4B" }}
                >
                  <Zap className="mr-2 w-5 h-5" />
                  Call Now
                </a>
              </div>
            </div>
            <div className="relative">
              <div
                className="text-9xl font-black opacity-20 absolute -top-12 -right-12"
                style={{ color: "#58CC02" }}
              >
                🌿
              </div>
              <svg
                viewBox="0 0 200 200"
                className="w-full h-auto max-w-sm mx-auto relative z-10"
              >
                {/* House illustration */}
                <rect x="40" y="80" width="120" height="100" fill="#58CC02" rx="8" />
                <polygon points="40,80 100,20 160,80" fill="#FFC800" />
                {/* Door */}
                <rect x="85" y="130" width="30" height="50" fill="#FF9600" rx="4" />
                <circle cx="110" cy="155" r="2" fill="#F7F7F7" />
                {/* Window 1 */}
                <rect x="55" y="100" width="25" height="25" fill="#FFC800" rx="3" />
                <line x1="67.5" y1="100" x2="67.5" y2="125" stroke="#58CC02" strokeWidth="1" />
                <line x1="55" y1="112.5" x2="80" y2="112.5" stroke="#58CC02" strokeWidth="1" />
                {/* Window 2 */}
                <rect x="120" y="100" width="25" height="25" fill="#FFC800" rx="3" />
                <line x1="132.5" y1="100" x2="132.5" y2="125" stroke="#58CC02" strokeWidth="1" />
                <line x1="120" y1="112.5" x2="145" y2="112.5" stroke="#58CC02" strokeWidth="1" />
                {/* Protected checkmark */}
                <circle cx="170" cy="45" r="20" fill="#58CC02" />
                <text x="170" y="52" textAnchor="middle" fontSize="24" fill="white">
                  ✓
                </text>
              </svg>
            </div>
          </div>
        </div>
      </section>

      {/* Service Cards Section */}
      <section className="py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-20">
            <h2
              className="text-5xl font-black mb-4"
              style={{ color: "#4B4B4B" }}
            >
              Our Services
            </h2>
            <p
              className="text-xl max-w-2xl mx-auto"
              style={{ color: "#4B4B4B" }}
            >
              Pick your pest problem and we'll make it disappear
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {services.map((service, index) => {
              const Icon = service.icon;
              return (
                <div
                  key={index}
                  className="rounded-3xl p-8 text-center transform hover:scale-105 transition-all duration-300 cursor-pointer group shadow-sm hover:shadow-xl"
                  style={{
                    backgroundColor: "#F7F7F7",
                    borderTop: `6px solid ${service.color}`,
                  }}
                >
                  <div className="text-6xl mb-4">{service.image}</div>
                  <h3
                    className="text-2xl font-black mb-3"
                    style={{ color: "#4B4B4B" }}
                  >
                    {service.title}
                  </h3>
                  <p
                    className="text-base mb-6 leading-relaxed"
                    style={{ color: "#4B4B4B" }}
                  >
                    {service.description}
                  </p>
                  <Link
                    href="/services"
                    className="inline-flex items-center text-white px-6 py-3 rounded-2xl font-bold transition-all hover:shadow-lg text-sm"
                    style={{ backgroundColor: service.color }}
                  >
                    Learn More
                    <ArrowRight className="ml-2 w-4 h-4" />
                  </Link>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="py-24" style={{ backgroundColor: "#F7F7F7" }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div>
              <h2
                className="text-5xl font-black mb-8"
                style={{ color: "#4B4B4B" }}
              >
                Why Choose GreenShield?
              </h2>
              <div className="space-y-6">
                {features.map((feature, i) => (
                  <div key={i} className="flex items-start gap-4">
                    <div
                      className="text-3xl font-black w-12 h-12 rounded-full flex items-center justify-center text-white flex-shrink-0"
                      style={{ backgroundColor: "#58CC02" }}
                    >
                      {feature.icon}
                    </div>
                    <div>
                      <h3
                        className="text-xl font-bold mb-1"
                        style={{ color: "#4B4B4B" }}
                      >
                        {feature.title}
                      </h3>
                      <p style={{ color: "#4B4B4B" }}>
                        {feature.desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="text-center">
              <svg
                viewBox="0 0 200 200"
                className="w-full h-auto max-w-sm mx-auto"
              >
                {/* Shield with checkmark */}
                <path
                  d="M100,30 L160,60 L160,110 Q160,160 100,180 Q40,160 40,110 L40,60 Z"
                  fill="#58CC02"
                  opacity="0.1"
                />
                <path
                  d="M100,30 L160,60 L160,110 Q160,160 100,180 Q40,160 40,110 L40,60 Z"
                  fill="none"
                  stroke="#58CC02"
                  strokeWidth="3"
                />
                <path
                  d="M75,115 L95,135 L135,85"
                  fill="none"
                  stroke="#58CC02"
                  strokeWidth="6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-20">
            <h2
              className="text-5xl font-black mb-4"
              style={{ color: "#4B4B4B" }}
            >
              Real Stories From Happy Customers
            </h2>
            <p
              className="text-xl"
              style={{ color: "#4B4B4B" }}
            >
              Don&apos;t just take our word for it
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <div
                key={index}
                className="rounded-3xl p-8 shadow-sm hover:shadow-lg transition-all"
                style={{ backgroundColor: "#F7F7F7" }}
              >
                <div className="flex items-center gap-3 mb-4">
                  <div className="text-4xl">{testimonial.emoji}</div>
                  <div>
                    <div className="flex gap-1">
                      {[...Array(testimonial.rating)].map((_, i) => (
                        <Star
                          key={i}
                          className="w-5 h-5 fill-current"
                          style={{ color: "#FFC800" }}
                        />
                      ))}
                    </div>
                    <p
                      className="font-bold text-sm mt-1"
                      style={{ color: "#4B4B4B" }}
                    >
                      {testimonial.name}
                    </p>
                  </div>
                </div>
                <p
                  className="text-base leading-relaxed italic"
                  style={{ color: "#4B4B4B" }}
                >
                  "{testimonial.text}"
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section
        className="py-24 px-4 sm:px-6 lg:px-8"
        style={{ backgroundColor: "#58CC02" }}
      >
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-5xl font-black text-white mb-6">
            Ready to Protect Your Home?
          </h2>
          <p className="text-xl text-white mb-12 opacity-90">
            Get started with GreenShield today and enjoy a pest-free, beautiful yard
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/services"
              className="inline-flex items-center justify-center text-white px-8 py-4 rounded-3xl font-bold transition-all hover:shadow-lg"
              style={{ backgroundColor: "rgba(255,255,255,0.3)" }}
            >
              View Our Plans
              <ArrowRight className="ml-2 w-5 h-5" />
            </Link>
            <a
              href="tel:+15551234567"
              className="inline-flex items-center justify-center text-white px-8 py-4 rounded-3xl font-bold transition-all hover:shadow-lg"
              style={{ backgroundColor: "#FFC800", color: "#4B4B4B" }}
            >
              Call (555) 123-4567
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
