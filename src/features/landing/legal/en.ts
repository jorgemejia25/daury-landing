import { addressLine, site } from "@/lib/site";
import type { LegalDocs } from "./types";

const contact = `${site.email}, ${site.phone.display}`;

/** English version. The Spanish version prevails if the two differ. */
const en: LegalDocs = {
  privacy: {
    updated: "2026-12-06",
    intro: [
      `This policy explains what data Daury collects, what it is used for, who it is shared with and how you can exercise your rights. It applies to the Daury app for Android and iOS and to this website (${site.url.replace(/^https?:\/\//, "")}).`,
      "Daury handles health and care information. We treat that data as sensitive: we only use it to provide the service, we do not sell it and we do not use it for advertising.",
    ],
    sections: [
      {
        id: "controller",
        title: "1. Who is responsible for your data",
        body: [
          `Daury ("Daury", "we") is responsible for processing the data described in this policy. We are based in ${addressLine}.`,
          [`Email: ${site.email}`, `Phone: ${site.phone.display}`, `Address: ${addressLine}`],
        ],
      },
      {
        id: "data",
        title: "2. What data we collect",
        body: [
          "In the app, depending on how you use it:",
          [
            "Guest mode: data is stored only on your phone, encrypted. We do not receive it until you create an account.",
            "Account data: phone number (verified by SMS), name and, if you use them, email or sign-in with Google or Apple.",
            "Care data: name and basic details of the person cared for, routines, activities, medications and schedules, records of what was done, mood, symptoms, incidents, text and voice notes, and emergency contacts.",
            "Photos of prescriptions you choose to scan and the result you confirm.",
            "Care circle: the people you invite, their role and their permissions.",
            "Technical data: installation ID, phone model and operating system, notification token and error logs.",
          ],
          "On this website:",
          [
            "Early access form: your email or WhatsApp number, the profile you choose (family, center or professional) and the language.",
            "Website assistant, when enabled: the messages you write.",
            "Aggregated visit and performance metrics, without tracking cookies.",
            "One preference cookie (NEXT_LOCALE) that remembers the language you chose.",
          ],
        ],
      },
      {
        id: "use",
        title: "3. What we use the data for",
        body: [
          [
            "Providing the service: showing the routine, sending reminders and alerts, and syncing information across the phones in the care circle.",
            "Reading prescriptions with artificial intelligence when you ask. You always review and confirm each item before it is saved.",
            "Preparing reports for the doctor, which are only sent or exported when you decide.",
            "Protecting accounts: verifying the phone, limiting attempts and preventing abuse.",
            "Answering your messages and letting you know when you have early access.",
            "Improving the app with aggregated metrics and error logs.",
          ],
          "We do not sell personal data, we do not show ads and we do not use health data for commercial profiling.",
        ],
      },
      {
        id: "consent",
        title: "4. Consent and other people's data",
        body: [
          "We process data with your consent, which you give when you create an account and record health information, and to do what you ask of us when you use the service.",
          "When you record data about someone else, such as a relative in your care, you confirm that you have their permission or that you are their legal representative or responsible for their care. If someone in the care circle should no longer see the information, you can remove them at any time.",
        ],
      },
      {
        id: "sharing",
        title: "5. Who we share data with",
        body: [
          "We only share data with:",
          [
            "The people in your care circle, according to the role and permissions you assign.",
            "The doctor or other people you send a report to.",
            "Providers that help us run the service and may only use the data for that purpose: cloud hosting and database (Amazon Web Services), SMS and notification delivery, AI prescription reading (Anthropic), website hosting and metrics (Vercel) and email delivery (Resend).",
            "Authorities, when a valid law or court order requires it.",
          ],
        ],
      },
      {
        id: "transfers",
        title: "6. Where data is stored",
        body: [
          "Some of our providers store data on servers outside Guatemala, mainly in the United States. We choose providers that apply security and confidentiality measures equivalent to those in this policy.",
        ],
      },
      {
        id: "security",
        title: "7. How we protect data",
        body: [
          [
            "Encryption in transit (HTTPS) and at rest, including the database on the phone.",
            "Role-based permissions: each person in the circle only sees what their role allows.",
            "Keys and sessions kept in the phone's secure storage.",
            "Change logs and attempt limits to protect accounts.",
          ],
          "No system is infallible. If we detect an incident affecting your data, we will tell you without undue delay and explain what to do.",
        ],
      },
      {
        id: "retention",
        title: "8. How long we keep data",
        body: [
          "We keep data while your account is active. If you delete your account, we delete your personal and care data within 30 days, except what a law requires us to keep. Backups are deleted in their normal cycles of up to 90 days.",
          "Early access requests are kept until we give you access or you ask us to delete them.",
        ],
      },
      {
        id: "rights",
        title: "9. Your rights",
        body: [
          "At any time you can:",
          [
            "Access your data and request a copy.",
            "Correct inaccurate data.",
            "Delete your account and data from the app settings or by writing to us.",
            "Object to a specific use or withdraw your consent. Withdrawing it does not affect what was done before.",
          ],
          `Write to ${site.email} or call ${site.phone.display}. We reply within 30 days at most.`,
        ],
      },
      {
        id: "minors",
        title: "10. Minors",
        body: [
          "You must be over 18 to create an account. If you care for a minor, only their parent or guardian may record their data.",
        ],
      },
      {
        id: "changes",
        title: "11. Changes to this policy",
        body: [
          "If we make important changes, we will tell you in the app or by email before they apply. The date of the last update is shown at the top of this page.",
        ],
      },
      {
        id: "contact",
        title: "12. Contact",
        body: [`For any privacy question: ${contact}. ${addressLine}.`],
      },
    ],
  },
  terms: {
    updated: "2026-12-06",
    intro: [
      "These terms govern the use of the Daury app and this website. By creating an account or using the service, you accept these terms and the privacy policy. If you do not agree, do not use the service.",
    ],
    sections: [
      {
        id: "service",
        title: "1. What Daury is",
        body: [
          `Daury is an app for organizing the care of a person as a family or in a care center: routines, medication reminders, daily logs, shift handoffs between caregivers and reports for the doctor. It is offered by Daury, based in ${addressLine}.`,
        ],
      },
      {
        id: "medical",
        title: "2. Daury does not replace medical care",
        body: [
          "Daury helps organize information and follow a routine. It is not a medical device, it does not diagnose, it does not prescribe treatment and it does not replace the judgment of a health professional.",
          [
            "Always follow the doctor's instructions and check doses against the prescription or with whoever issued it.",
            "Review and confirm any data read by artificial intelligence before saving it. It may contain errors.",
            "Reminders depend on the phone, battery, permissions and connection. Do not use Daury as the only means for critical tasks.",
            "In an emergency, call your country's emergency services.",
          ],
        ],
      },
      {
        id: "account",
        title: "3. Your account",
        body: [
          [
            "You must be over 18 and provide accurate information.",
            "You are responsible for protecting access to your phone and account, and for what is done with it.",
            "Only record someone else's data if you have their permission or are their legal representative or responsible for their care.",
            "You decide who joins your care circle and with what permissions. Remove anyone who should no longer see the information.",
          ],
        ],
      },
      {
        id: "plans",
        title: "4. Plans and payments",
        body: [
          "Daury has a free plan and paid plans. Prices and what each plan includes are published on the plans page.",
          [
            "In-app subscriptions are charged and renewed through the App Store or Google Play, under their rules for payment, auto-renewal, cancellation and refunds.",
            "You can cancel at any time from the store. Cancellation takes effect at the end of the paid period.",
            "Plans for care centers are agreed in writing with each center.",
            "If we change a price, we will tell you before it applies to your next period.",
          ],
        ],
      },
      {
        id: "use",
        title: "5. Acceptable use",
        body: [
          "You may not use Daury to:",
          [
            "Record people's data without permission or for purposes other than care.",
            "Access accounts, data or systems without permission, or try to bypass security measures.",
            "Copy, resell, decompile or reverse engineer the app, except as the law allows.",
            "Send illegal, offensive or harmful content, or use the service in a way that harms others.",
          ],
        ],
      },
      {
        id: "content",
        title: "6. Your information",
        body: [
          "The information you record belongs to you or to the person you care for. You allow us to store it, process it and show it to your care circle only to provide the service, as described in the privacy policy.",
        ],
      },
      {
        id: "ip",
        title: "7. Intellectual property",
        body: [
          "The app, its design, the Daury brand, logos and the text of this website belong to Daury or its licensors. We grant you a personal, non-exclusive and non-transferable license to use the app while you have an account.",
        ],
      },
      {
        id: "availability",
        title: "8. Availability and early access",
        body: [
          "Daury is in early access. Some features may change, fail or be withdrawn. We work to keep the service available, but we do not guarantee that it will run without interruptions or errors.",
        ],
      },
      {
        id: "liability",
        title: "9. Limitation of liability",
        body: [
          "To the extent the law allows, Daury is not liable for indirect damages or for health decisions made based on the app, for reminders not received because of the phone or network, or for how the people you invite or send a report to use the information. Nothing in these terms limits liability that the law does not allow to be limited.",
        ],
      },
      {
        id: "termination",
        title: "10. Suspension and termination",
        body: [
          "You can stop using Daury and delete your account whenever you want. We may suspend or close an account that breaches these terms or puts others at risk, and we will tell you when possible.",
        ],
      },
      {
        id: "law",
        title: "11. Governing law",
        body: [
          "These terms are governed by the laws of the Republic of Guatemala. Any dispute will be submitted to the competent courts of Guatemala City, unless the law gives you the right to another venue.",
        ],
      },
      {
        id: "changes",
        title: "12. Changes to these terms",
        body: [
          "We may update these terms. If a change is important, we will tell you in the app or by email before it applies. If you keep using Daury afterwards, you accept the new version.",
        ],
      },
      {
        id: "contact",
        title: "13. Contact",
        body: [`${contact}. ${addressLine}.`],
      },
    ],
  },
};

export default en;
