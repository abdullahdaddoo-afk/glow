import { config } from "dotenv";

config({ path: ".env.local" });
config();

async function upgradeLegacyFoundingDefaults() {
  const { Campaign } = await import("../lib/models/Campaign");
  const { SiteSettings } = await import("../lib/models/SiteSettings");
  const { WaitlistUser } = await import("../lib/models/WaitlistUser");

  const legacy = await Campaign.findOne({
    slug: "founding-500",
    name: "Founding 500",
    maximumRewards: 500,
    rewardTiers: {
      $elemMatch: {
        startPosition: 1,
        endPosition: 500,
        rewardType: "FREE_PREMIUM",
        freeAccessDuration: "3 months",
      },
    },
  })
    .select("_id")
    .lean();

  if (legacy) {
    const slugTaken = await Campaign.exists({
      slug: "founding-1000",
      _id: { $ne: legacy._id },
    });
    await Campaign.updateOne(
      { _id: legacy._id },
      {
        $set: {
          name: "Founding 1000",
          ...(slugTaken ? {} : { slug: "founding-1000" }),
          maximumRewards: 1000,
          "rewardTiers.$[tier].endPosition": 1000,
          "rewardTiers.$[tier].freeAccessDuration": null,
          "rewardTiers.$[tier].rewardDescription": "100% Free Premium access",
        },
      },
      {
        arrayFilters: [
          {
            "tier.startPosition": 1,
            "tier.endPosition": 500,
            "tier.freeAccessDuration": "3 months",
          },
        ],
      },
    );
    await Campaign.updateOne(
      {
        _id: legacy._id,
        description:
          "The first 500 eligible registrations receive a founding-member reward. Join before launch and secure your place.",
      },
      {
        $set: {
          description:
            "The first 1000 eligible registrations receive a founding-member reward. Join before launch and secure your place.",
        },
      },
    );
    console.log("✓ Upgraded legacy Founding 500 campaign to Founding 1000");
  }

  const contentReplacements: Array<[string, string, string]> = [
    ["content.heroBadge", "FOUNDING 500 · EARLY ACCESS", "FOUNDING 1000 · EARLY ACCESS"],
    ["content.foundingHeading", "BE ONE OF THE FIRST 500.", "BE ONE OF THE FIRST 1000."],
    ["content.finalCtaButton", "JOIN THE FOUNDING 500", "JOIN THE FOUNDING 1000"],
  ];

  let contentChanged = false;
  for (const [field, from, to] of contentReplacements) {
    const result = await SiteSettings.updateOne({ key: "site", [field]: from }, { $set: { [field]: to } });
    contentChanged = contentChanged || result.modifiedCount > 0;
  }

  const settings = await SiteSettings.findOne({ key: "site" }).select("content.faqs").lean();
  const faqs = settings?.content?.faqs;
  if (Array.isArray(faqs)) {
    let faqChanged = false;
    const nextFaqs = faqs.map((faq) => {
      if (faq.question === "Who qualifies for the first 500 rewards?") {
        faqChanged = true;
        return { ...faq, question: "Who qualifies for the first 1000 rewards?" };
      }
      return faq;
    });
    if (faqChanged) {
      await SiteSettings.updateOne({ key: "site" }, { $set: { "content.faqs": nextFaqs } });
      contentChanged = true;
    }
  }

  if (contentChanged) {
    console.log("✓ Updated legacy founding copy in site content");
  }

  const registrations = await WaitlistUser.updateMany(
    {
      rewardType: "FREE_PREMIUM",
      freeAccessDuration: "3 months",
      rewardDescription: "3 months of premium access, free.",
    },
    {
      $set: {
        freeAccessDuration: null,
        rewardValue: "100% free",
        rewardDescription: "100% Free Premium access",
      },
    },
  );
  if (registrations.modifiedCount > 0) {
    console.log(
      `✓ Updated reward copy on ${registrations.modifiedCount} existing registration(s)`,
    );
  }
}

async function main() {
  const { connectDB } = await import("../lib/db/connect");
  const { ensureSiteSettings } = await import("../lib/settings/service");
  const { ensureDefaultCampaign } = await import("../lib/campaign/service");
  const { AdminUser } = await import("../lib/models/AdminUser");
  const { hashPassword, passwordProblems } = await import("../lib/auth/password");
  const mongoose = (await import("mongoose")).default;

  console.log("Connecting to MongoDB…");
  await connectDB();

  const settings = await ensureSiteSettings();
  console.log(`✓ Site settings ready (${settings.brandName})`);

  await ensureDefaultCampaign();
  console.log("✓ Default campaign checked (only created when no campaigns exist)");

  await upgradeLegacyFoundingDefaults();

  const email = (process.env.ADMIN_EMAIL || "").trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD || "";
  const name = process.env.ADMIN_NAME || "GLOWRATIO Admin";

  if (!email || !password) {
    console.warn(
      "! ADMIN_EMAIL / ADMIN_PASSWORD are not set. No admin account was created.",
    );
  } else {
    const problems = passwordProblems(password);
    if (problems.length > 0) {
      console.warn(`! Admin password is weak: ${problems.join(" ")}`);
    }

    const existing = await AdminUser.findOne({ email });
    if (existing) {
      await AdminUser.updateOne(
        { _id: existing._id },
        { $set: { name, isActive: true } },
      );
      console.log(`✓ Admin already exists: ${email} (password left unchanged)`);
    } else {
      const passwordHash = await hashPassword(password);
      await AdminUser.create({
        name,
        email,
        passwordHash,
        role: "SUPERADMIN",
        isActive: true,
      });
      console.log(`✓ Created SUPERADMIN account: ${email}`);
    }
  }

  const counts = await Promise.all([
    (await import("../lib/models/WaitlistUser")).WaitlistUser.countDocuments(),
    (await import("../lib/models/Campaign")).Campaign.countDocuments(),
  ]);
  console.log(`✓ Waitlist users: ${counts[0]} · Campaigns: ${counts[1]}`);

  await mongoose.disconnect();
  console.log("Done. Start the site with: npm run dev");
}

main().catch((error) => {
  console.error("Seed failed:", error);
  process.exitCode = 1;
});
