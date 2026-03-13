/**
 * Ad Copy Generation Engine
 * Generates dynamic ad copy based on pest type, risk level, zone, and season
 */

export type PestType = "Termites" | "Mosquitoes" | "Ants" | "Roaches" | "Spiders" | "Ticks";

interface AdCopyConfig {
  pestType: PestType;
  riskScore: number;
  zone: string;
  season: "Spring" | "Summer" | "Fall" | "Winter";
}

interface AdCopy {
  headlines: string[];
  descriptions: string[];
  keywords: string[];
}

/**
 * Generate all ad copy variations for a campaign
 */
export function generateAdCopy(config: AdCopyConfig): AdCopy {
  return {
    headlines: generateHeadlines(config),
    descriptions: generateDescriptions(config),
    keywords: generateKeywords(config),
  };
}

/**
 * Generate headline variations based on pest type and risk level
 */
function generateHeadlines(config: AdCopyConfig): string[] {
  const { pestType, riskScore, zone, season } = config;
  const isHighRisk = riskScore > 70;
  const urgency = isHighRisk ? "Alert" : "Notice";

  const templates = {
    Termites: [
      `${urgency}: ${pestType} Season in ${zone}`,
      `Protect Your ${zone} Home from ${pestType}`,
      `${zone} ${pestType} Inspection Available`,
      `Don't Wait: ${pestType} Damage Prevention`,
      `${zone} Homeowners: ${pestType} Protection`,
    ],
    Mosquitoes: [
      `Bite-Free ${zone}: ${pestType} Control`,
      `${urgency}: Peak ${pestType} Season in ${zone}`,
      `${zone} Yard Treatment for ${pestType}`,
      `Family Safety: ${pestType} Protection in ${zone}`,
      `${zone}'s Best ${pestType} Solution`,
    ],
    Ants: [
      `${urgency}: ${pestType} Invasion in ${zone}`,
      `${zone} Ant Control Specialists`,
      `Stop ${pestType} Before They Spread`,
      `Protect Your ${zone} Home from ${pestType}`,
      `Professional ${pestType} Elimination in ${zone}`,
    ],
    Roaches: [
      `${urgency}: ${pestType} Problem in ${zone}?`,
      `${zone} ${pestType} Removal Experts`,
      `Fast ${pestType} Control for ${zone}`,
      `Eliminate ${pestType} in ${zone} Today`,
      `${zone}'s Trusted ${pestType} Service`,
    ],
    Spiders: [
      `${zone} Spider Control Specialists`,
      `Safe ${pestType} Removal in ${zone}`,
      `${urgency}: ${pestType} Season in ${zone}`,
      `Keep ${pestType} Out of Your ${zone} Home`,
      `Professional ${pestType} Control Services`,
    ],
    Ticks: [
      `${urgency}: ${pestType} Season in ${zone}`,
      `${zone} Tick Prevention & Control`,
      `Protect Your ${zone} Family from ${pestType}`,
      `Professional ${pestType} Removal in ${zone}`,
      `${zone}'s Tick Experts`,
    ],
  };

  return templates[pestType] || templates.Termites;
}

/**
 * Generate description variations
 */
function generateDescriptions(config: AdCopyConfig): string[] {
  const { pestType, riskScore, zone, season } = config;
  const isHighRisk = riskScore > 70;

  const templates = {
    Termites: [
      `Prevent costly termite damage with GreenShield's free inspection. Licensed, bonded & fully insured. Same-day service available in ${zone}.`,
      `Termites are active now. Protect your home with our proven treatment methods. Free quote in ${zone}.`,
      `Don't let termites damage your investment. Expert termite control since 1959. Call ${zone} today!`,
      `${isHighRisk ? "URGENT: " : ""}Termite damage costs thousands. Our specialists will protect your ${zone} home. Free inspection.`,
      `From detection to elimination, we handle it all. GreenShield: ${zone}'s trusted pest experts.`,
    ],
    Mosquitoes: [
      `Enjoy your ${zone} yard bite-free all summer. Our yard treatments eliminate mosquitoes at the source.`,
      `${isHighRisk ? "Peak mosquito season alert! " : ""}Professional mosquito control for ${zone} families. Guaranteed results.`,
      `Disease-carrying mosquitoes are active. Protect your family with GreenShield's proven treatments in ${zone}.`,
      `Tired of mosquito bites? Our barrier treatments work. ${zone}'s #1 mosquito control solution.`,
      `Mosquito-free entertaining starts here. Professional treatment by licensed technicians in ${zone}.`,
    ],
    Ants: [
      `Ant colonies can damage your ${zone} home's foundation. Expert elimination available now.`,
      `From sugar ants to carpenter ants, we eliminate them all in ${zone}. Free inspection included.`,
      `Stop ants before they invade. Our targeted treatments work fast in ${zone}.`,
      `${isHighRisk ? "Alert: " : ""}Ant infestation? We solve it. Guaranteed pest-free for ${zone} homes.`,
      `Professional ant control in ${zone}. Licensed technicians, same-day appointments available.`,
    ],
    Roaches: [
      `Roach problems? We solve them fast in ${zone}. 100% satisfaction guaranteed.`,
      `${isHighRisk ? "URGENT: " : ""}Roach infestation detected in ${zone}? Emergency service available.`,
      `Eliminate roaches completely with our comprehensive treatment plans. Licensed & bonded in ${zone}.`,
      `One roach means many more. Act fast with GreenShield's proven methods in ${zone}.`,
      `Professional roach control with follow-up treatments. ${zone}'s trusted specialists since 1959.`,
    ],
    Spiders: [
      `Spiders taking over your ${zone} home? Professional removal available now.`,
      `Safe, effective spider control for ${zone} homes. Our methods are family and pet-safe.`,
      `${isHighRisk ? "Spider season alert! " : ""}Comprehensive web removal and prevention in ${zone}.`,
      `Keep spiders out with our preventative treatments. Expert service in ${zone}.`,
      `Professional spider control and exclusion services for ${zone} properties.`,
    ],
    Ticks: [
      `${zone} tick problem? We eliminate them before they bite. Professional treatment available.`,
      `Protect your family from tick-borne illness. Proven tick control for ${zone} yards.`,
      `${isHighRisk ? "ALERT: " : ""}Tick season in ${zone}. Professional prevention and removal.`,
      `Licensed technicians provide complete tick elimination for ${zone} homes and yards.`,
      `From prevention to removal, we protect ${zone} families from ticks. Free consultation.`,
    ],
  };

  return templates[pestType] || templates.Termites;
}

/**
 * Generate relevant keywords for the pest type and zone
 */
function generateKeywords(config: AdCopyConfig): string[] {
  const { pestType, zone } = config;

  const baseKeywords = {
    Termites: [
      "termite inspection",
      "termite control",
      "termite treatment",
      "termite removal",
      "termites",
      "pest control",
    ],
    Mosquitoes: [
      "mosquito control",
      "mosquito treatment",
      "mosquito removal",
      "mosquitoes",
      "yard spray",
      "pest control",
    ],
    Ants: [
      "ant control",
      "ant removal",
      "ant exterminator",
      "carpenter ants",
      "ants",
      "pest control",
    ],
    Roaches: [
      "roach control",
      "cockroach removal",
      "roach exterminator",
      "roaches",
      "pest control",
      "pest removal",
    ],
    Spiders: [
      "spider removal",
      "spider control",
      "spiders",
      "pest control",
      "web removal",
      "spider exterminator",
    ],
    Ticks: [
      "tick removal",
      "tick control",
      "ticks",
      "tick prevention",
      "yard treatment",
      "pest control",
    ],
  };

  const keywords = baseKeywords[pestType] || baseKeywords.Termites;

  // Add zone-specific keywords
  const zoneKeywords = [
    `${pestType.toLowerCase()} ${zone.toLowerCase()}`,
    `${pestType.toLowerCase()} control ${zone}`,
    `pest control ${zone}`,
    `${zone} pest control`,
    `near ${zone}`,
  ];

  return [...keywords, ...zoneKeywords];
}

/**
 * Generate a single primary headline
 */
export function generatePrimaryHeadline(config: AdCopyConfig): string {
  const headlines = generateHeadlines(config);
  return headlines[0];
}

/**
 * Generate a single primary description
 */
export function generatePrimaryDescription(config: AdCopyConfig): string {
  const descriptions = generateDescriptions(config);
  return descriptions[0];
}

/**
 * Generate a complete ad campaign with all variations
 */
export function generateCompleteCampaign(config: AdCopyConfig) {
  return {
    ...generateAdCopy(config),
    primaryHeadline: generatePrimaryHeadline(config),
    primaryDescription: generatePrimaryDescription(config),
  };
}
