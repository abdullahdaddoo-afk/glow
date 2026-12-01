import type {
  CampaignDisplaySettings,
  EmailSettings,
  SiteContent,
  SiteSeoSettings,
  SocialLinks,
} from "@/lib/types";

export const DEFAULT_SITE_CONTENT: SiteContent = {
  heroBadge: "FOUNDING 1000 · EARLY ACCESS",
  heroHeading: "Discover Your Features.",
  heroHeadingAccent: "Unlock Your Potential.",
  heroDescription:
    "Understand your facial features, discover styles that suit you, follow personalized routines and track your progress.",
  primaryCta: "CLAIM YOUR EARLY ACCESS",
  secondaryCta: "EXPLORE FEATURES",
  foundingHeading: "BE ONE OF THE FIRST 1000.",
  foundingDescription:
    "Join GLOWRATIO before launch and secure an exclusive founding-member reward.",
  finalCtaHeading: "YOUR TRANSFORMATION STARTS WITH ONE STEP.",
  finalCtaDescription:
    "Join the GLOWRATIO community before launch and secure your founding-member opportunity.",
  finalCtaButton: "JOIN THE FOUNDING 1000",
  announcement: "",
  features: [
    {
      key: "facial-analysis",
      icon: "scan-face",
      title: "Facial Analysis",
      description:
        "Understand your facial features with detailed measurements and visual insights.",
      points: ["Facial symmetry", "Jawline", "Chin", "Cheekbones", "Facial proportions"],
    },
    {
      key: "eye-analysis",
      icon: "eye",
      title: "Eye Analysis",
      description: "Explore the characteristics of your eye area with clear visual guidance.",
      points: [
        "Eye shape",
        "Canthal tilt",
        "Eye spacing",
        "Eyebrow position",
        "Hunter-eye characteristics",
      ],
    },
    {
      key: "hair",
      icon: "scissors",
      title: "Hairstyle Recommendations",
      description: "Discover hairstyles chosen to complement your face shape and features.",
      points: ["Face-shape matching", "Length guidance", "Styling references"],
    },
    {
      key: "exercises",
      icon: "dumbbell",
      title: "Personalized Exercises",
      description:
        "Explore guided 2D and 3D demonstrations with routines you can follow at home.",
      points: ["2D animations", "3D demonstrations", "Routine reminders"],
    },
    {
      key: "plan",
      icon: "target",
      title: "Personal Improvement Plan",
      description:
        "Receive recommendations based on your analysis, goals and personal preferences.",
      points: ["Weekly focus areas", "Grooming guidance", "Habit building"],
    },
    {
      key: "progress",
      icon: "trending-up",
      title: "Progress Tracking",
      description:
        "Compare weekly analyses and keep an eye on how consistently you follow your routine.",
      points: ["Weekly comparisons", "Consistency score", "Progress timeline"],
    },
    {
      key: "community",
      icon: "users",
      title: "Community",
      description:
        "Share progress, connect with other members and take part in community challenges.",
      points: ["Transformation sharing", "Challenges", "Member discussions"],
    },
    {
      key: "skincare",
      icon: "book-open",
      title: "Skincare Academy",
      description:
        "Discover skincare education, grooming advice and simple daily routines.",
      points: ["AM / PM routines", "Ingredient basics", "Grooming guides"],
    },
  ],
  faqs: [
    {
      question: "What is GLOWRATIO?",
      answer:
        "GLOWRATIO is an upcoming AI-powered facial analysis and personal improvement app. It is designed to help you understand your facial features, explore styling recommendations and follow personalized routines.",
    },
    {
      question: "When will GLOWRATIO launch?",
      answer:
        "GLOWRATIO is currently in development. We do not have a public launch date yet. Everyone on the waitlist will be emailed before launch, and founding members will be the first to know.",
    },
    {
      question: "Is GLOWRATIO free?",
      answer:
        "Joining the waitlist is completely free and no payment is required. A free tier is planned, with an optional premium subscription for advanced features. Founding-member rewards are described in the live campaign section above.",
    },
    {
      question: "How does the founding-member offer work?",
      answer:
        "The active founding campaign rewards the first eligible registrations, in order. The live counter shows exactly how many rewarded positions have been claimed. The reward type, duration and remaining positions are displayed on this page and are set by the GLOWRATIO team in the campaign configuration.",
    },
    {
      question: "Who qualifies for the first 1000 rewards?",
      answer:
        "Rewarded positions are allocated in registration order, one per person and email address, while the campaign is live and positions remain. Your position is confirmed on your success page immediately after registering.",
    },
    {
      question: "How do I receive my reward?",
      answer:
        "If you qualify, your success page shows a unique claim code and the exact reward terms. Keep that code safe. We will email you instructions for redeeming it when the app launches.",
    },
    {
      question: "Will GLOWRATIO be available on Android?",
      answer:
        "Yes. Android is planned as one of our launch platforms. Waitlist members will receive availability updates by email.",
    },
    {
      question: "Will GLOWRATIO be available on iOS?",
      answer:
        "Yes. iOS is planned alongside Android. Exact release timing will be announced to the waitlist first.",
    },
    {
      question: "Do I need to upload my face photographs on the website?",
      answer:
        "No. The pre-launch website only asks for your email and a few optional details. Facial photographs will only be requested inside the mobile app, with clear consent and privacy controls, once it is available.",
    },
    {
      question: "How can I unsubscribe from launch updates?",
      answer:
        "Every email we send includes an unsubscribe option. You can also contact us using the email address in the footer and we will remove you from launch updates.",
    },
  ],
  footerAbout:
    "GLOWRATIO is an upcoming facial analysis and personal improvement app. Understand your features, discover what suits you and track your progress.",
  footerLinks: [
    { label: "Features", href: "/#features" },
    { label: "How It Works", href: "/#how-it-works" },
    { label: "FAQ", href: "/#faq" },
    { label: "Privacy Policy", href: "/privacy" },
    { label: "Terms & Conditions", href: "/terms" },
  ],
};

export const DEFAULT_SOCIAL_LINKS: SocialLinks = {
  tiktok: "",
  instagram: "",
  youtube: "",
  x: "",
  facebook: "",
  whatsapp: "",
};

export const DEFAULT_SEO: SiteSeoSettings = {
  title: "GLOWRATIO - AI Face Analysis & Personal Improvement App",
  description:
    "Discover your facial features, explore personalized styling and exercise routines, track your progress and join the GLOWRATIO founding-member waitlist.",
  ogImage: "/opengraph-image",
};

export const DEFAULT_EMAIL_SETTINGS: EmailSettings = {
  fromName: process.env.EMAIL_FROM_NAME || "GLOWRATIO",
  fromAddress: process.env.EMAIL_FROM_ADDRESS || "hello@glow-ratio.vercel.app",
  replyTo: process.env.EMAIL_REPLY_TO || "",
};

export const DEFAULT_CAMPAIGN_DISPLAY: CampaignDisplaySettings = {
  showCounter: true,
  showFoundingSection: true,
  showFinalCta: true,
};

export function addMonths(date: Date, months: number): Date {
  const next = new Date(date);
  next.setMonth(next.getMonth() + months);
  return next;
}

export function defaultCampaignInput() {
  const start = new Date();
  return {
    name: "Founding 1000",
    slug: "founding-1000",
    description:
      "The first 1000 eligible registrations receive a founding-member reward. Join before launch and secure your place.",
    isActive: true,
    maximumRewards: 1000,
    startDate: start,
    endDate: addMonths(start, 6),
    allowGeneralWaitlist: true,
    terms:
      "Founding rewards are allocated in registration order, one per person and email address. The reward applies to the premium subscription shown above and cannot be exchanged for cash. Free access begins when the mobile app launches.",
    rewardTiers: [
      {
        startPosition: 1,
        endPosition: 1000,
        rewardType: "FREE_PREMIUM" as const,
        discountPercentage: null,
        freeAccessDuration: null,
        rewardDescription: "100% Free Premium access",
      },
    ],
  };
}
