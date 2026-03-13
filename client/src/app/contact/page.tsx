"use client";

import { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { Send, Phone, MapPin, Clock, CheckCircle, Bug, Leaf, ArrowRight } from "lucide-react";

interface FormData {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
  serviceType: string;
  plan: string;
  urgency: string;
  description: string;
  preferredDate: string;
  preferredTime: string;
  howHeard: string;
}

export default function Contact() {
  const searchParams = useSearchParams();
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState<FormData>({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    address: "",
    serviceType: "pest",
    plan: "",
    urgency: "routine",
    description: "",
    preferredDate: "",
    preferredTime: "morning",
    howHeard: "",
  });

  // Pre-fill plan from Services page
  useEffect(() => {
    const planParam = searchParams.get("plan");
    const priceParam = searchParams.get("price");
    if (planParam) {
      setForm((prev) => ({
        ...prev,
        plan: priceParam ? `${planParam} (${priceParam}/mo)` : planParam,
        serviceType: planParam.toLowerCase().includes("lawn") || planParam.toLowerCase().includes("landscape")
          ? "lawn"
          : "pest",
      }));
    }
  }, [searchParams]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // In production this would POST to an API
    console.log("Service request submitted:", form);
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div style={{ backgroundColor: "#FFFFFF", minHeight: "100vh" }}>
        <section className="py-32 px-4 sm:px-6 lg:px-8 text-center">
          <div className="max-w-2xl mx-auto">
            <div
              className="w-24 h-24 rounded-full mx-auto mb-8 flex items-center justify-center"
              style={{ backgroundColor: "#58CC02" }}
            >
              <CheckCircle className="w-12 h-12 text-white" />
            </div>
            <h1 className="text-5xl font-bold mb-6" style={{ color: "#4B4B4B" }}>
              Request Received!
            </h1>
            <p className="text-xl mb-4" style={{ color: "#4B4B4B" }}>
              Thanks, {form.firstName}! Our team will reach out within 24 hours to schedule your service.
            </p>
            <p className="text-lg mb-10" style={{ color: "#4B4B4B", opacity: 0.7 }}>
              We sent a confirmation to {form.email}
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <a
                href="/"
                className="inline-flex items-center justify-center px-8 py-4 rounded-3xl font-bold text-white transition-all hover:shadow-lg"
                style={{ backgroundColor: "#58CC02" }}
              >
                Back to Home
              </a>
              <a
                href="/forecasting"
                className="inline-flex items-center justify-center px-8 py-4 rounded-3xl font-bold transition-all"
                style={{ backgroundColor: "#F7F7F7", color: "#4B4B4B" }}
              >
                Check Pest Forecast
              </a>
            </div>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div style={{ backgroundColor: "#FFFFFF", minHeight: "100vh" }}>
      {/* Hero */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 text-center" style={{ backgroundColor: "#F7F7F7" }}>
        <div className="max-w-4xl mx-auto">
          <h1 className="text-5xl lg:text-6xl font-bold mb-4" style={{ color: "#4B4B4B" }}>
            Get <span style={{ color: "#58CC02" }}>Protected</span>
          </h1>
          <p className="text-xl" style={{ color: "#4B4B4B" }}>
            Tell us about your pest or lawn issue and we&apos;ll get you scheduled fast
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid lg:grid-cols-3 gap-12">

          {/* ─── Form (Left 2/3) ─── */}
          <div className="lg:col-span-2">
            <form onSubmit={handleSubmit} className="space-y-8">

              {/* Name Row */}
              <div className="grid sm:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-bold mb-2" style={{ color: "#4B4B4B" }}>
                    First Name *
                  </label>
                  <input
                    type="text"
                    name="firstName"
                    required
                    value={form.firstName}
                    onChange={handleChange}
                    className="w-full px-5 py-4 rounded-2xl text-base outline-none transition-all focus:ring-2"
                    style={{ backgroundColor: "#F7F7F7", color: "#4B4B4B", border: "2px solid transparent" }}
                    onFocus={(e) => (e.target.style.borderColor = "#58CC02")}
                    onBlur={(e) => (e.target.style.borderColor = "transparent")}
                    placeholder="Jane"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold mb-2" style={{ color: "#4B4B4B" }}>
                    Last Name *
                  </label>
                  <input
                    type="text"
                    name="lastName"
                    required
                    value={form.lastName}
                    onChange={handleChange}
                    className="w-full px-5 py-4 rounded-2xl text-base outline-none transition-all"
                    style={{ backgroundColor: "#F7F7F7", color: "#4B4B4B", border: "2px solid transparent" }}
                    onFocus={(e) => (e.target.style.borderColor = "#58CC02")}
                    onBlur={(e) => (e.target.style.borderColor = "transparent")}
                    placeholder="Smith"
                  />
                </div>
              </div>

              {/* Contact Row */}
              <div className="grid sm:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-bold mb-2" style={{ color: "#4B4B4B" }}>
                    Email *
                  </label>
                  <input
                    type="email"
                    name="email"
                    required
                    value={form.email}
                    onChange={handleChange}
                    className="w-full px-5 py-4 rounded-2xl text-base outline-none transition-all"
                    style={{ backgroundColor: "#F7F7F7", color: "#4B4B4B", border: "2px solid transparent" }}
                    onFocus={(e) => (e.target.style.borderColor = "#58CC02")}
                    onBlur={(e) => (e.target.style.borderColor = "transparent")}
                    placeholder="jane@email.com"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold mb-2" style={{ color: "#4B4B4B" }}>
                    Phone *
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    required
                    value={form.phone}
                    onChange={handleChange}
                    className="w-full px-5 py-4 rounded-2xl text-base outline-none transition-all"
                    style={{ backgroundColor: "#F7F7F7", color: "#4B4B4B", border: "2px solid transparent" }}
                    onFocus={(e) => (e.target.style.borderColor = "#58CC02")}
                    onBlur={(e) => (e.target.style.borderColor = "transparent")}
                    placeholder="(405) 555-1234"
                  />
                </div>
              </div>

              {/* Address */}
              <div>
                <label className="block text-sm font-bold mb-2" style={{ color: "#4B4B4B" }}>
                  Service Address *
                </label>
                <input
                  type="text"
                  name="address"
                  required
                  value={form.address}
                  onChange={handleChange}
                  className="w-full px-5 py-4 rounded-2xl text-base outline-none transition-all"
                  style={{ backgroundColor: "#F7F7F7", color: "#4B4B4B", border: "2px solid transparent" }}
                  onFocus={(e) => (e.target.style.borderColor = "#58CC02")}
                  onBlur={(e) => (e.target.style.borderColor = "transparent")}
                  placeholder="123 Main St, Norman, OK 73069"
                />
              </div>

              {/* Service Type + Plan */}
              <div className="grid sm:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-bold mb-2" style={{ color: "#4B4B4B" }}>
                    Service Type
                  </label>
                  <div className="flex gap-3">
                    {[
                      { value: "pest", label: "Pest Control", icon: <Bug className="w-4 h-4" /> },
                      { value: "lawn", label: "Lawn Care", icon: <Leaf className="w-4 h-4" /> },
                    ].map((opt) => (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setForm({ ...form, serviceType: opt.value })}
                        className="flex-1 flex items-center justify-center gap-2 px-4 py-4 rounded-2xl font-bold transition-all"
                        style={{
                          backgroundColor: form.serviceType === opt.value ? "#58CC02" : "#F7F7F7",
                          color: form.serviceType === opt.value ? "#FFFFFF" : "#4B4B4B",
                        }}
                      >
                        {opt.icon} {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-bold mb-2" style={{ color: "#4B4B4B" }}>
                    Plan (optional)
                  </label>
                  <input
                    type="text"
                    name="plan"
                    value={form.plan}
                    onChange={handleChange}
                    className="w-full px-5 py-4 rounded-2xl text-base outline-none transition-all"
                    style={{ backgroundColor: "#F7F7F7", color: "#4B4B4B", border: "2px solid transparent" }}
                    onFocus={(e) => (e.target.style.borderColor = "#58CC02")}
                    onBlur={(e) => (e.target.style.borderColor = "transparent")}
                    placeholder="e.g. Termite Shield, Lawn Master"
                  />
                </div>
              </div>

              {/* Urgency */}
              <div>
                <label className="block text-sm font-bold mb-2" style={{ color: "#4B4B4B" }}>
                  How urgent is this?
                </label>
                <div className="flex flex-wrap gap-3">
                  {[
                    { value: "emergency", label: "Emergency — ASAP!", color: "#ef4444" },
                    { value: "soon", label: "This week", color: "#FF9600" },
                    { value: "routine", label: "Routine / No rush", color: "#58CC02" },
                    { value: "quote", label: "Just need a quote", color: "#FFC800" },
                  ].map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setForm({ ...form, urgency: opt.value })}
                      className="px-5 py-3 rounded-2xl font-bold transition-all hover:scale-105"
                      style={{
                        backgroundColor: form.urgency === opt.value ? opt.color : "#F7F7F7",
                        color: form.urgency === opt.value ? "#FFFFFF" : "#4B4B4B",
                      }}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Scheduling Row */}
              <div className="grid sm:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-bold mb-2" style={{ color: "#4B4B4B" }}>
                    Preferred Date
                  </label>
                  <input
                    type="date"
                    name="preferredDate"
                    value={form.preferredDate}
                    onChange={handleChange}
                    className="w-full px-5 py-4 rounded-2xl text-base outline-none transition-all"
                    style={{ backgroundColor: "#F7F7F7", color: "#4B4B4B", border: "2px solid transparent" }}
                    onFocus={(e) => (e.target.style.borderColor = "#58CC02")}
                    onBlur={(e) => (e.target.style.borderColor = "transparent")}
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold mb-2" style={{ color: "#4B4B4B" }}>
                    Preferred Time
                  </label>
                  <select
                    name="preferredTime"
                    value={form.preferredTime}
                    onChange={handleChange}
                    className="w-full px-5 py-4 rounded-2xl text-base outline-none transition-all appearance-none"
                    style={{ backgroundColor: "#F7F7F7", color: "#4B4B4B", border: "2px solid transparent" }}
                    onFocus={(e) => (e.target.style.borderColor = "#58CC02")}
                    onBlur={(e) => (e.target.style.borderColor = "transparent")}
                  >
                    <option value="morning">Morning (8am - 12pm)</option>
                    <option value="afternoon">Afternoon (12pm - 4pm)</option>
                    <option value="evening">Late Afternoon (4pm - 6pm)</option>
                    <option value="flexible">Flexible — Any time</option>
                  </select>
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-bold mb-2" style={{ color: "#4B4B4B" }}>
                  Tell us about the issue *
                </label>
                <textarea
                  name="description"
                  required
                  rows={4}
                  value={form.description}
                  onChange={handleChange}
                  className="w-full px-5 py-4 rounded-2xl text-base outline-none transition-all resize-none"
                  style={{ backgroundColor: "#F7F7F7", color: "#4B4B4B", border: "2px solid transparent" }}
                  onFocus={(e) => (e.target.style.borderColor = "#58CC02")}
                  onBlur={(e) => (e.target.style.borderColor = "transparent")}
                  placeholder="Describe what you're seeing — e.g. 'Seeing ants in the kitchen near the sink, getting worse over the past week' or 'Lawn has brown patches that are spreading'"
                />
              </div>

              {/* How'd you hear about us */}
              <div>
                <label className="block text-sm font-bold mb-2" style={{ color: "#4B4B4B" }}>
                  How did you hear about us?
                </label>
                <select
                  name="howHeard"
                  value={form.howHeard}
                  onChange={handleChange}
                  className="w-full px-5 py-4 rounded-2xl text-base outline-none transition-all appearance-none"
                  style={{ backgroundColor: "#F7F7F7", color: "#4B4B4B", border: "2px solid transparent" }}
                  onFocus={(e) => (e.target.style.borderColor = "#58CC02")}
                  onBlur={(e) => (e.target.style.borderColor = "transparent")}
                >
                  <option value="">Select one...</option>
                  <option value="google">Google Search</option>
                  <option value="facebook">Facebook / Instagram</option>
                  <option value="referral">Friend or Neighbor</option>
                  <option value="yard-sign">Saw a Yard Sign</option>
                  <option value="truck">Saw Our Truck</option>
                  <option value="mailer">Direct Mail</option>
                  <option value="other">Other</option>
                </select>
              </div>

              {/* Submit */}
              <button
                type="submit"
                className="w-full py-5 rounded-3xl font-bold text-white text-lg transition-all hover:shadow-xl hover:scale-[1.02] flex items-center justify-center gap-3"
                style={{ backgroundColor: "#58CC02" }}
              >
                <Send className="w-5 h-5" />
                Submit Service Request
                <ArrowRight className="w-5 h-5" />
              </button>
            </form>
          </div>

          {/* ─── Sidebar (Right 1/3) ─── */}
          <div className="space-y-6">

            {/* Quick Contact */}
            <div className="rounded-3xl p-8 shadow-lg" style={{ backgroundColor: "#58CC02" }}>
              <h3 className="text-xl font-bold text-white mb-6">Need Help Now?</h3>
              <div className="space-y-4">
                <a
                  href="tel:+14055551959"
                  className="flex items-center gap-3 p-4 rounded-2xl transition-all hover:scale-105 text-white"
                  style={{ backgroundColor: "rgba(255,255,255,0.15)" }}
                >
                  <Phone className="w-5 h-5" />
                  <div>
                    <div className="text-xs opacity-80">Call us</div>
                    <div className="font-bold">(405) 555-1959</div>
                  </div>
                </a>
                <div
                  className="flex items-center gap-3 p-4 rounded-2xl text-white"
                  style={{ backgroundColor: "rgba(255,255,255,0.15)" }}
                >
                  <MapPin className="w-5 h-5" />
                  <div>
                    <div className="text-xs opacity-80">Service area</div>
                    <div className="font-bold">OKC Metro & Norman</div>
                  </div>
                </div>
                <div
                  className="flex items-center gap-3 p-4 rounded-2xl text-white"
                  style={{ backgroundColor: "rgba(255,255,255,0.15)" }}
                >
                  <Clock className="w-5 h-5" />
                  <div>
                    <div className="text-xs opacity-80">Response time</div>
                    <div className="font-bold">Within 24 hours</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Why Choose Us */}
            <div className="rounded-3xl p-8 shadow-lg" style={{ backgroundColor: "#F7F7F7" }}>
              <h3 className="text-lg font-bold mb-4" style={{ color: "#4B4B4B" }}>
                Why GreenShield?
              </h3>
              <div className="space-y-4">
                {[
                  { emoji: "🏆", text: "60+ years serving Norman & OKC" },
                  { emoji: "⭐", text: "5-star Google reviews" },
                  { emoji: "✅", text: "100% satisfaction guarantee" },
                  { emoji: "🐾", text: "Pet & family safe products" },
                  { emoji: "🔬", text: "Licensed & certified technicians" },
                  { emoji: "💰", text: "Free estimates, no contracts" },
                ].map((item, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <span className="text-xl">{item.emoji}</span>
                    <span className="text-sm font-bold" style={{ color: "#4B4B4B" }}>
                      {item.text}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Service Areas */}
            <div className="rounded-3xl p-8 shadow-lg" style={{ backgroundColor: "#F7F7F7" }}>
              <h3 className="text-lg font-bold mb-4" style={{ color: "#4B4B4B" }}>
                We Serve
              </h3>
              <div className="flex flex-wrap gap-2">
                {["Norman", "Moore", "South OKC", "Edmond", "Midwest City", "Del City", "Noble", "Yukon", "Mustang", "Newcastle"].map((city) => (
                  <span
                    key={city}
                    className="px-3 py-1.5 rounded-full text-xs font-bold"
                    style={{ backgroundColor: "#FFFFFF", color: "#4B4B4B" }}
                  >
                    {city}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
