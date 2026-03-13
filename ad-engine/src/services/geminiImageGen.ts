/**
 * Ad Image Generation Service
 * Generates professional pest control ad images using HTML Canvas.
 * Falls back from Gemini API → local canvas generation.
 * Returns base64 PNG data that can be uploaded to Meta as an ad image.
 */

class GeminiImageService {
  private baseUrl = "/api/gemini";
  private apiKey = import.meta.env.VITE_GEMINI_API_KEY || "";

  get isConfigured(): boolean {
    // Always true — we can generate locally even without an API key
    return true;
  }

  async generateAdImage(config: {
    pestType: string;
    zone: string;
    headline: string;
    description: string;
  }): Promise<{ base64Data: string; mimeType: string }> {
    // Try Gemini API first if key is available
    if (this.apiKey) {
      try {
        console.log("🎨 Trying Gemini API for image generation...");
        return await this.tryGeminiFlash(config);
      } catch (e: any) {
        console.warn("Gemini API failed, using local canvas:", e.message);
      }
    }

    // Fallback: generate locally with Canvas
    console.log("🎨 Generating ad image locally with Canvas...");
    return this.generateCanvasImage(config);
  }

  /**
   * Generate a professional ad image using HTML Canvas (no API needed)
   */
  private async generateCanvasImage(config: {
    pestType: string;
    zone: string;
    headline: string;
    description: string;
  }): Promise<{ base64Data: string; mimeType: string }> {
    const canvas = document.createElement("canvas");
    canvas.width = 1200;
    canvas.height = 628;
    const ctx = canvas.getContext("2d")!;

    // Color palette
    const colors = {
      green: "#58CC02",
      darkGreen: "#2D8C00",
      lightGreen: "#E8F5E9",
      yellow: "#FFC800",
      orange: "#FF9600",
      dark: "#1a1a2e",
      white: "#ffffff",
      gray: "#f5f5f5",
    };

    // Pest-specific themes
    const pestThemes: Record<string, { emoji: string; gradient1: string; gradient2: string; icon: string }> = {
      Termites: { emoji: "🏠🛡️", gradient1: "#1B5E20", gradient2: "#2E7D32", icon: "🪵" },
      Mosquitoes: { emoji: "🦟🚫", gradient1: "#0D47A1", gradient2: "#1565C0", icon: "💨" },
      Ants: { emoji: "🐜🚫", gradient1: "#BF360C", gradient2: "#E64A19", icon: "🏠" },
      Roaches: { emoji: "🪳🚫", gradient1: "#4E342E", gradient2: "#6D4C41", icon: "✨" },
      Spiders: { emoji: "🕷️🚫", gradient1: "#311B92", gradient2: "#4527A0", icon: "🏡" },
      Ticks: { emoji: "🐕🛡️", gradient1: "#1B5E20", gradient2: "#388E3C", icon: "🌿" },
      Crabgrass: { emoji: "🌱✨", gradient1: "#33691E", gradient2: "#558B2F", icon: "🌾" },
      "Brown Patch": { emoji: "🌿💚", gradient1: "#2E7D32", gradient2: "#43A047", icon: "🏡" },
      "Grub Damage": { emoji: "🌱🛡️", gradient1: "#1B5E20", gradient2: "#2E7D32", icon: "🪴" },
    };

    const theme = pestThemes[config.pestType] || pestThemes.Termites;

    // ── Background gradient ──
    const bgGrad = ctx.createLinearGradient(0, 0, 1200, 628);
    bgGrad.addColorStop(0, theme.gradient1);
    bgGrad.addColorStop(0.6, theme.gradient2);
    bgGrad.addColorStop(1, colors.green);
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, 1200, 628);

    // ── Decorative circles ──
    ctx.globalAlpha = 0.08;
    ctx.fillStyle = colors.white;
    ctx.beginPath();
    ctx.arc(1050, 100, 200, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(150, 500, 150, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(900, 550, 120, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    // ── Shield shape (center-right) ──
    ctx.save();
    ctx.globalAlpha = 0.15;
    ctx.fillStyle = colors.white;
    const shieldX = 850;
    const shieldY = 180;
    ctx.beginPath();
    ctx.moveTo(shieldX, shieldY);
    ctx.quadraticCurveTo(shieldX + 180, shieldY + 20, shieldX + 180, shieldY + 120);
    ctx.quadraticCurveTo(shieldX + 180, shieldY + 280, shieldX, shieldY + 340);
    ctx.quadraticCurveTo(shieldX - 180, shieldY + 280, shieldX - 180, shieldY + 120);
    ctx.quadraticCurveTo(shieldX - 180, shieldY + 20, shieldX, shieldY);
    ctx.fill();
    ctx.restore();

    // ── Big emoji icon ──
    ctx.font = "120px serif";
    ctx.textAlign = "center";
    ctx.fillText(theme.emoji, 850, 370);

    // ── Left side content area ──
    // Semi-transparent backdrop
    ctx.fillStyle = "rgba(0,0,0,0.3)";
    const rx = 40, ry = 50, rw = 560, rh = 520, rr = 20;
    ctx.beginPath();
    ctx.moveTo(rx + rr, ry);
    ctx.lineTo(rx + rw - rr, ry);
    ctx.quadraticCurveTo(rx + rw, ry, rx + rw, ry + rr);
    ctx.lineTo(rx + rw, ry + rh - rr);
    ctx.quadraticCurveTo(rx + rw, ry + rh, rx + rw - rr, ry + rh);
    ctx.lineTo(rx + rr, ry + rh);
    ctx.quadraticCurveTo(rx, ry + rh, rx, ry + rh - rr);
    ctx.lineTo(rx, ry + rr);
    ctx.quadraticCurveTo(rx, ry, rx + rr, ry);
    ctx.fill();

    // ── Company name ──
    ctx.fillStyle = colors.yellow;
    ctx.font = "bold 28px Arial, sans-serif";
    ctx.textAlign = "left";
    ctx.fillText("GREENSHIELD PEST & LAWN", 70, 110);

    // ── Green accent line ──
    ctx.fillStyle = colors.green;
    ctx.fillRect(70, 125, 200, 4);

    // ── Pest type badge ──
    ctx.fillStyle = colors.orange;
    const badgeText = `${config.pestType.toUpperCase()} ALERT`;
    ctx.font = "bold 22px Arial, sans-serif";
    const badgeWidth = ctx.measureText(badgeText).width + 30;
    ctx.beginPath();
    ctx.roundRect(70, 150, badgeWidth, 38, 19);
    ctx.fill();
    ctx.fillStyle = colors.white;
    ctx.fillText(badgeText, 85, 176);

    // ── Headline ──
    ctx.fillStyle = colors.white;
    ctx.font = "bold 46px Arial, sans-serif";
    const words = config.headline.split(" ");
    let line = "";
    let y = 250;
    for (const word of words) {
      const test = line + (line ? " " : "") + word;
      if (ctx.measureText(test).width > 480) {
        ctx.fillText(line, 70, y);
        line = word;
        y += 55;
      } else {
        line = test;
      }
    }
    ctx.fillText(line, 70, y);

    // ── Description ──
    ctx.fillStyle = "rgba(255,255,255,0.85)";
    ctx.font = "20px Arial, sans-serif";
    const descWords = config.description.substring(0, 120).split(" ");
    line = "";
    y += 50;
    for (const word of descWords) {
      const test = line + (line ? " " : "") + word;
      if (ctx.measureText(test).width > 480) {
        ctx.fillText(line, 70, y);
        line = word;
        y += 28;
      } else {
        line = test;
      }
    }
    ctx.fillText(line, 70, y);

    // ── Zone badge ──
    ctx.fillStyle = colors.green;
    ctx.font = "bold 20px Arial, sans-serif";
    const zoneText = `📍 ${config.zone}, Oklahoma`;
    ctx.fillText(zoneText, 70, y + 50);

    // ── CTA Button ──
    const btnY = 490;
    ctx.fillStyle = colors.yellow;
    ctx.beginPath();
    ctx.roundRect(70, btnY, 240, 55, 28);
    ctx.fill();
    ctx.fillStyle = colors.dark;
    ctx.font = "bold 22px Arial, sans-serif";
    ctx.fillText("Get Free Quote →", 100, btnY + 36);

    // ── Bottom bar ──
    ctx.fillStyle = "rgba(0,0,0,0.4)";
    ctx.fillRect(0, 590, 1200, 38);
    ctx.fillStyle = "rgba(255,255,255,0.6)";
    ctx.font = "14px Arial, sans-serif";
    ctx.fillText("Licensed • Bonded • Insured • 60+ Years Serving Oklahoma", 70, 614);
    ctx.textAlign = "right";
    ctx.fillText("greenshieldpest.com", 1130, 614);

    // Convert to base64
    const dataUrl = canvas.toDataURL("image/png");
    const base64Data = dataUrl.split(",")[1];

    console.log("✅ Canvas ad image generated (1200x628)");
    return { base64Data, mimeType: "image/png" };
  }

  /**
   * Try Gemini 2.0 Flash with image generation
   */
  private async tryGeminiFlash(config: {
    pestType: string;
    zone: string;
    headline: string;
    description: string;
  }): Promise<{ base64Data: string; mimeType: string }> {
    const prompt = `Create a professional Facebook ad image for "${config.zone} ${config.pestType} Control" by GreenShield Pest & Lawn. Photorealistic, green accent, no text, 16:9 landscape.`;
    const url = `${this.baseUrl}/v1beta/models/gemini-2.0-flash-preview-image-generation:generateContent?key=${this.apiKey}`;

    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { responseModalities: ["TEXT", "IMAGE"] },
      }),
    });

    const data = await res.json();
    if (data.error) throw new Error(data.error.message);

    const parts = data.candidates?.[0]?.content?.parts || [];
    const imagePart = parts.find((p: any) => p.inlineData?.mimeType?.startsWith("image/"));
    if (!imagePart) throw new Error("No image in response");

    return { base64Data: imagePart.inlineData.data, mimeType: imagePart.inlineData.mimeType };
  }
}

export const geminiImageService = new GeminiImageService();
