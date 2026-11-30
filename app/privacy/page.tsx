import type { Metadata } from "next";
import { LegalPage, type LegalSection } from "@/components/marketing/LegalPage";
import { getCachedSiteSettings } from "@/lib/settings/cached";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How GLOWRATIO handles personal information collected on the pre-launch website.",
  alternates: { canonical: "/privacy" },
};

const SECTIONS: LegalSection[] = [
  {
    heading: "About this policy",
    paragraphs: [
      "GLOWRATIO is an upcoming facial analysis and personal improvement application. This policy explains how information is handled on the pre-launch website and early-access waitlist. The mobile application is not yet available.",
    ],
  },
  {
    heading: "Information we collect",
    paragraphs: [
      "When you join the waitlist we collect your email address and, if you choose to provide them, your first name, country, gender and how you discovered GLOWRATIO. We also record your marketing consent choice, registration position, referral code and campaign attribution.",
    ],
    bullets: [
      "Technical attribution: UTM parameters, referring URL, referral code and landing page.",
      "Abuse protection: a one-way hash of your IP address. We do not store the raw IP with your registration.",
      "A record of any verification links you request, stored as a hash with an expiry time.",
      "Administrator audit logs for actions performed in the private dashboard.",
    ],
  },
  {
    heading: "Facial photographs and biometric data",
    paragraphs: [
      "We do not ask for facial photographs or biometric data on this pre-launch website. A small number of optional profile questions are the only personal details requested here.",
      "When the mobile app becomes available, any photo-based analysis will be presented with its own clear consent flow and privacy controls before photos are requested.",
    ],
  },
  {
    heading: "How we use information",
    bullets: [
      "To reserve and confirm your place on the waitlist.",
      "To allocate founding-member positions and rewards fairly.",
      "To send confirmation and launch updates you have agreed to receive.",
      "To authenticate you when you retrieve your registration details.",
      "To prevent duplicate registrations, referral abuse and fraudulent activity.",
      "To understand which channels are helping people discover GLOWRATIO.",
    ],
  },
  {
    heading: "Legal basis and consent",
    paragraphs: [
      "We rely on your consent when you submit the waitlist form and when you opt in to marketing updates. You can withdraw marketing consent at any time by using the unsubscribe option in an email or by contacting us. Service-related messages about your registration may still be sent where necessary.",
    ],
  },
  {
    heading: "Sharing",
    paragraphs: [
      "We do not sell your personal information. Information may be processed by service providers that host the website, operate the database or deliver email on our behalf, under appropriate confidentiality and security arrangements. We may also disclose information where required by law.",
    ],
  },
  {
    heading: "Cookies and local storage",
    paragraphs: [
      "The website uses an HTTP-only session cookie so you can retrieve your own registration securely, and a separate HTTP-only cookie for administrators. A referral code may be saved in your browser's local storage so an invitation is not lost between visits. We do not use advertising trackers on this site.",
    ],
  },
  {
    heading: "Retention and deletion",
    paragraphs: [
      "Waitlist information is kept while the early-access programme and launch communication are active. You may ask us to delete your registration at any time by contacting us. Verification links expire automatically and used links cannot be reused.",
    ],
  },
  {
    heading: "Your rights",
    paragraphs: [
      "Depending on where you live, you may have the right to access, correct, export or delete your personal information, or to object to certain processing. Contact us to make a request. We may need to verify your email before disclosing registration details.",
    ],
  },
  {
    heading: "Security",
    paragraphs: [
      "Passwords for the private dashboard are hashed, admin sessions use signed HTTP-only cookies, public form submissions are validated and rate-limited, and registration positions are allocated atomically in the database. No online service can guarantee absolute security, but we work to protect your information with reasonable technical and organisational measures.",
    ],
  },
  {
    heading: "Children",
    paragraphs: [
      "The waitlist is intended for people aged 16 or older. If you believe a younger person has registered, contact us and we will remove the registration.",
    ],
  },
  {
    heading: "Changes and contact",
    paragraphs: [
      "We may update this policy as the product develops. Material changes will be reflected on this page. For privacy questions or requests, use the contact email in the footer.",
    ],
  },
];

export default async function PrivacyPage() {
  const settings = await getCachedSiteSettings();
  return (
    <LegalPage
      title="Privacy Policy"
      intro="We collect the minimum needed to run a fair early-access waitlist. No facial photographs are requested on this website."
      sections={SECTIONS}
      settings={settings}
    />
  );
}
