import type { Metadata } from "next";
import { LegalPage, type LegalSection } from "@/components/marketing/LegalPage";
import { getCachedSiteSettings } from "@/lib/settings/cached";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description: "Terms for the GLOWRATIO pre-launch website, waitlist and founding-member rewards.",
  alternates: { canonical: "/terms" },
};

const SECTIONS: LegalSection[] = [
  {
    heading: "The service",
    paragraphs: [
      "This website is a pre-launch information and registration page for GLOWRATIO, an upcoming facial analysis and personal improvement application. The mobile app is not yet available. By using this website or joining the waitlist, you agree to these terms.",
    ],
  },
  {
    heading: "Eligibility",
    paragraphs: [
      "You must be at least 16 years old to join the waitlist. You agree to provide accurate information and to use the website lawfully.",
    ],
  },
  {
    heading: "Waitlist registration",
    bullets: [
      "Joining the waitlist is free and does not create a purchase, subscription or guarantee of access.",
      "Register only once. Duplicate registrations, automated submissions and referral manipulation may be removed.",
      "Registration positions are allocated in the order confirmed by the database while the relevant campaign is live.",
      "You are responsible for keeping access to your registered email address secure.",
    ],
  },
  {
    heading: "Founding-member rewards",
    paragraphs: [
      "Founding rewards are limited, campaign-specific and allocated only while positions remain. The live counter and reward details shown on the website come from the active campaign configuration.",
      "If you qualify, your success page displays the exact reward, position and a unique claim code. Reward terms are stored with your registration at the time it is created.",
    ],
    bullets: [
      "Rewards are personal, non-transferable and cannot be exchanged for cash.",
      "One reward per person and email address.",
      "A reward may require redeeming the claim code inside the app within a stated period.",
      "Free-access durations and discounts apply only to the GLOWRATIO premium subscription, not to third-party costs.",
      "If a campaign is amended or cancelled before launch, we will communicate the effect on affected registrations; rewards already confirmed will be handled in good faith.",
    ],
  },
  {
    heading: "No medical or professional advice",
    paragraphs: [
      "GLOWRATIO content is for general educational and personal styling purposes. It is not medical, dermatological, psychological or surgical advice. Facial exercises and grooming routines should be approached sensibly; consult a qualified professional before starting anything that may affect your health.",
    ],
  },
  {
    heading: "Acceptable use",
    bullets: [
      "Do not attempt to access the admin dashboard, APIs or data belonging to other people.",
      "Do not submit false information, spam, malware or abusive content.",
      "Do not scrape, overload or interfere with the website or its security measures.",
      "Do not use another person's email address without their permission.",
    ],
  },
  {
    heading: "Referrals",
    paragraphs: [
      "Registered members receive a personal referral link. Referral rewards are disabled by default and only apply if GLOWRATIO explicitly enables them. Self-referrals, fake registrations and incentivised abuse may result in disqualification.",
    ],
  },
  {
    heading: "Intellectual property",
    paragraphs: [
      "The GLOWRATIO name, visual identity, copy, interface previews and website design are owned by or licensed to GLOWRATIO. You may share your personal referral link and launch announcements, but you may not copy the website or brand assets for commercial use without permission.",
    ],
  },
  {
    heading: "Availability and changes",
    paragraphs: [
      "We may update, pause or close the waitlist, campaign or website at any time. Launch timing, features and platform availability are targets, not guarantees. We aim to communicate material changes to registered members.",
    ],
  },
  {
    heading: "Limitation of liability",
    paragraphs: [
      "To the fullest extent permitted by law, GLOWRATIO is not liable for indirect or consequential loss arising from use of this pre-launch website. Nothing in these terms excludes liability that cannot lawfully be excluded.",
    ],
  },
  {
    heading: "Contact",
    paragraphs: [
      "For questions about these terms, your registration or a founding reward, contact us using the email address in the footer.",
    ],
  },
];

export default async function TermsPage() {
  const settings = await getCachedSiteSettings();
  return (
    <LegalPage
      title="Terms & Conditions"
      intro="The rules for joining the GLOWRATIO waitlist and how founding-member rewards work."
      sections={SECTIONS}
      settings={settings}
    />
  );
}
