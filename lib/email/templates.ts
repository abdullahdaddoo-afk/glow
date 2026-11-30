import type { SafeRegistration } from "@/lib/types";

export type EmailMessage = {
  subject: string;
  html: string;
  text: string;
};

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

const COLORS = {
  background: "#0B0B0D",
  card: "#171719",
  elevated: "#242428",
  text: "#F5F5F2",
  muted: "#A4A4AA",
  gold: "#F5D547",
  border: "#303034",
};

function button(url: string, label: string): string {
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:24px 0">
    <tr>
      <td style="border-radius:999px;background:${COLORS.gold}">
        <a href="${escapeHtml(url)}" style="display:inline-block;padding:14px 26px;font-family:Arial,sans-serif;font-size:13px;font-weight:700;letter-spacing:0.06em;color:#0B0B0D;text-decoration:none;border-radius:999px">${escapeHtml(label)}</a>
      </td>
    </tr>
  </table>`;
}

function shell(options: {
  preheader: string;
  heading: string;
  body: string;
}): string {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>${escapeHtml(options.heading)}</title>
</head>
<body style="margin:0;padding:0;background:${COLORS.background};">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0">${escapeHtml(options.preheader)}</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${COLORS.background};padding:28px 14px">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:560px">
          <tr>
            <td style="padding:0 0 18px 4px;font-family:Arial,sans-serif;font-size:20px;font-weight:800;letter-spacing:0.14em;color:${COLORS.text}">
              GLOW<span style="color:${COLORS.gold}">RATIO</span>
            </td>
          </tr>
          <tr>
            <td style="background:${COLORS.card};border:1px solid ${COLORS.border};border-radius:20px;padding:34px 28px;font-family:Arial,sans-serif;color:${COLORS.text}">
              <div style="height:3px;width:44px;background:${COLORS.gold};border-radius:999px;margin-bottom:22px"></div>
              <h1 style="margin:0 0 18px;font-size:25px;line-height:1.25;font-weight:800;color:${COLORS.text}">${escapeHtml(options.heading)}</h1>
              <div style="font-size:15px;line-height:1.7;color:${COLORS.muted}">${options.body}</div>
            </td>
          </tr>
          <tr>
            <td style="padding:22px 8px 0;font-family:Arial,sans-serif;font-size:11px;line-height:1.7;color:${COLORS.muted};text-align:center">
              GLOWRATIO · Your Features. Your Potential.<br />
              You received this email because you joined the GLOWRATIO early-access list.
              Reply to this email with “unsubscribe” to stop launch updates.
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

function detailRow(label: string, value: string): string {
  return `<tr>
    <td style="padding:10px 0;border-bottom:1px solid ${COLORS.border};font-size:12px;color:${COLORS.muted};text-transform:uppercase;letter-spacing:0.08em">${escapeHtml(label)}</td>
    <td style="padding:10px 0;border-bottom:1px solid ${COLORS.border};font-size:14px;color:${COLORS.text};text-align:right;font-weight:700">${escapeHtml(value)}</td>
  </tr>`;
}

function detailsTable(rows: Array<[string, string]>): string {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:8px 0 18px;border-top:1px solid ${COLORS.border}">
    ${rows.map(([label, value]) => detailRow(label, value)).join("")}
  </table>`;
}

export function verificationEmail(options: {
  name?: string | null;
  verifyUrl: string;
  expiresMinutes?: number;
}): EmailMessage {
  const greeting = options.name ? `Hi ${options.name},` : "Hi there,";
  const minutes = options.expiresMinutes ?? 30;

  return {
    subject: "Confirm your GLOWRATIO waitlist details",
    html: shell({
      preheader: "Secure link to view your GLOWRATIO registration status.",
      heading: "Confirm your registration",
      body: `
        <p style="margin:0 0 14px">${escapeHtml(greeting)}</p>
        <p style="margin:0 0 8px">Use the secure link below to view the registration linked to this email address. The link expires in ${minutes} minutes and can only be used once.</p>
        ${button(options.verifyUrl, "VIEW MY REGISTRATION")}
        <p style="margin:0;font-size:12px;color:${COLORS.muted}">If you did not request this, you can safely ignore the email.</p>
      `,
    }),
    text: `${greeting}\n\nUse this secure link to view your GLOWRATIO registration status:\n${options.verifyUrl}\n\nThe link expires in ${minutes} minutes and can be used once.\n\nIf you did not request this, ignore this email.`,
  };
}

export function foundingMemberEmail(options: {
  registration: SafeRegistration;
  referralUrl: string;
}): EmailMessage {
  const { registration } = options;
  const name = registration.firstName || "there";
  const claim = registration.claimCode ?? "—";

  return {
    subject: `You secured a GLOWRATIO founding-member place (#${registration.rewardPosition})`,
    html: shell({
      preheader: "Your founding-member reward is confirmed.",
      heading: "Your founding place is confirmed.",
      body: `
        <p style="margin:0 0 14px">Hi ${escapeHtml(name)},</p>
        <p style="margin:0 0 10px">You are registered for GLOWRATIO early access and you secured founding-member position <strong style="color:${COLORS.gold}">#${registration.rewardPosition}</strong>.</p>
        ${detailsTable([
          ["Registration", `#${registration.registrationNumber}`],
          ["Founding position", `#${registration.rewardPosition}`],
          ["Reward", registration.rewardDescription || registration.rewardValue || "Founding reward"],
          ["Claim code", claim],
        ])}
        <div style="background:${COLORS.elevated};border:1px solid ${COLORS.border};border-radius:12px;padding:14px;margin:0 0 16px">
          <div style="font-size:11px;letter-spacing:0.1em;color:${COLORS.gold};margin-bottom:6px">REWARD TERMS</div>
          <div style="font-size:12px;line-height:1.7;color:${COLORS.muted}">${escapeHtml(registration.rewardTerms || "Reward terms are shown on your GLOWRATIO success page.")}</div>
        </div>
        <p style="margin:0 0 6px">Keep your claim code safe. We will email you when the app launches and explain how to redeem it.</p>
        ${button(options.referralUrl, "INVITE A FRIEND")}
        <p style="margin:0;font-size:12px;color:${COLORS.muted}">Your referral link: ${escapeHtml(options.referralUrl)}</p>
      `,
    }),
    text: `Hi ${name},\n\nYou secured GLOWRATIO founding-member position #${registration.rewardPosition}.\n\nRegistration: #${registration.registrationNumber}\nReward: ${registration.rewardDescription || registration.rewardValue || "Founding reward"}\nClaim code: ${claim}\n\nReward terms: ${registration.rewardTerms || "See your success page."}\n\nKeep your claim code safe. We will email you when the app launches.\n\nInvite friends: ${options.referralUrl}`,
  };
}

export function generalWaitlistEmail(options: {
  registration: SafeRegistration;
  referralUrl: string;
}): EmailMessage {
  const { registration } = options;
  const name = registration.firstName || "there";

  return {
    subject: "You are on the GLOWRATIO early-access list",
    html: shell({
      preheader: "Your GLOWRATIO waitlist registration is confirmed.",
      heading: "You are on the list.",
      body: `
        <p style="margin:0 0 14px">Hi ${escapeHtml(name)},</p>
        <p style="margin:0 0 10px">Your place on the GLOWRATIO pre-launch waitlist is confirmed${registration.campaignName ? ` for ${escapeHtml(registration.campaignName)}` : ""}. You will be among the first to hear when the app is available.</p>
        ${detailsTable([
          ["Registration", `#${registration.registrationNumber}`],
          ["Status", "General waitlist"],
        ])}
        <p style="margin:0 0 6px">Know someone who would find GLOWRATIO useful? Share your referral link:</p>
        ${button(options.referralUrl, "SHARE GLOWRATIO")}
        <p style="margin:0;font-size:12px;color:${COLORS.muted}">${escapeHtml(options.referralUrl)}</p>
      `,
    }),
    text: `Hi ${name},\n\nYour GLOWRATIO waitlist registration is confirmed.\nRegistration: #${registration.registrationNumber}\nStatus: General waitlist\n\nShare GLOWRATIO: ${options.referralUrl}`,
  };
}

export function launchAnnouncementEmail(options: {
  name?: string | null;
  launchUrl: string;
  message?: string;
}): EmailMessage {
  const greeting = options.name ? `Hi ${options.name},` : "Hi there,";
  const message =
    options.message ||
    "The GLOWRATIO app is launching. Your early-access invitation is ready.";

  return {
    subject: "GLOWRATIO is launching",
    html: shell({
      preheader: "Your early-access invitation is ready.",
      heading: "The wait is almost over.",
      body: `
        <p style="margin:0 0 14px">${escapeHtml(greeting)}</p>
        <p style="margin:0 0 8px">${escapeHtml(message)}</p>
        ${button(options.launchUrl, "OPEN GLOWRATIO")}
      `,
    }),
    text: `${greeting}\n\n${message}\n\n${options.launchUrl}`,
  };
}

export function appAvailabilityEmail(options: {
  name?: string | null;
  iosUrl?: string;
  androidUrl?: string;
}): EmailMessage {
  const greeting = options.name ? `Hi ${options.name},` : "Hi there,";
  const buttons = [
    options.iosUrl ? button(options.iosUrl, "DOWNLOAD FOR iOS") : "",
    options.androidUrl ? button(options.androidUrl, "DOWNLOAD FOR ANDROID") : "",
  ].join("");

  return {
    subject: "GLOWRATIO is now available",
    html: shell({
      preheader: "Download GLOWRATIO on iOS and Android.",
      heading: "GLOWRATIO is here.",
      body: `
        <p style="margin:0 0 14px">${escapeHtml(greeting)}</p>
        <p style="margin:0 0 8px">The app is now available. Your founding-member claim code can be redeemed in the app.</p>
        ${buttons}
      `,
    }),
    text: `${greeting}\n\nGLOWRATIO is now available.\niOS: ${options.iosUrl || "coming soon"}\nAndroid: ${options.androidUrl || "coming soon"}`,
  };
}
