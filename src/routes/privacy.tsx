import { createFileRoute } from "@tanstack/react-router";
import { ShopLayout } from "@/components/layout/ShopLayout";
import { LegalDocument } from "@/components/common/LegalDocument";
import { CONTACT_DETAILS } from "@/constants/content";

export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: [
      { title: "Privacy Policy — ApnaMart" },
      {
        name: "description",
        content:
          "How ApnaMart collects, uses, stores and protects your personal data, and the choices and rights you have over it.",
      },
      { property: "og:title", content: "Privacy Policy — ApnaMart" },
      { property: "og:description", content: "How we handle and protect your personal data." },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "/privacy" },
    ],
    links: [{ rel: "canonical", href: "/privacy" }],
  }),
  component: PrivacyPage,
});

const SECTIONS = [
  {
    heading: "1. Information we collect",
    body: [
      "Account details you give us: name, email address and, for sellers, business, tax and bank information required to pay you.",
      "Transaction data: orders, delivery addresses, order status and support conversations. Card and UPI credentials are handled by our payment partner and never stored on ApnaMart servers.",
      "Technical data: device type, browser, IP address and pages viewed, used to keep the service secure and to diagnose faults.",
    ],
  },
  {
    heading: "2. How we use your information",
    body: [
      "To create and secure your account, including sending one-time passwords for sign-in.",
      "To process orders, arrange delivery with the relevant seller and handle returns or refunds.",
      "To provide customer support and respond to your enquiries.",
      "To detect fraud, abuse and security incidents, and to meet our legal obligations.",
      "To improve the marketplace — always using aggregated or de-identified data where possible.",
    ],
  },
  {
    heading: "3. Sharing with sellers and partners",
    body: [
      "When you place an order, we share the delivery name, address, phone number and item details with the seller and logistics partner fulfilling it. Nothing more.",
      "We use processors for payments, email delivery, hosting and analytics. They may only use your data to perform the service we contracted them for.",
      "We do not sell your personal data, and we do not share it for third-party advertising.",
    ],
  },
  {
    heading: "4. Cookies and local storage",
    body: [
      "We store your session token and theme preference in your browser's local storage so you stay signed in and the interface looks the way you left it.",
      "Essential cookies keep the cart and checkout working. You can clear them at any time from your browser settings, which will sign you out.",
    ],
  },
  {
    heading: "5. Data retention",
    body: [
      "Account data is retained while your account is active and for as long as tax and accounting law requires afterwards.",
      "Support conversations are kept for 24 months. Security logs are kept for 12 months.",
    ],
  },
  {
    heading: "6. Your rights",
    body: [
      "You can access, correct, export or delete your personal data by writing to our support team.",
      "You can object to processing, or withdraw consent where processing is based on consent, without affecting anything done beforehand.",
      "You can ask us to restrict processing while a complaint is investigated.",
    ],
  },
  {
    heading: "7. Security",
    body: [
      "Passwordless one-time-password sign-in means there is no reusable password to steal.",
      "Data is encrypted in transit, access to production systems is restricted and logged, and we review our controls regularly.",
      "No system is perfectly secure. If a breach affects you, we will notify you and the relevant authority as required by law.",
    ],
  },
  {
    heading: "8. Children",
    body: [
      "ApnaMart is not directed at children under 18. We do not knowingly collect data from them, and will delete such data if we discover it.",
    ],
  },
  {
    heading: "9. Changes to this policy",
    body: [
      "We will post any material change on this page and update the effective date. Continuing to use ApnaMart after a change means you accept the updated policy.",
    ],
  },
  {
    heading: "10. Contact us",
    body: [
      `Privacy questions and data requests: ${CONTACT_DETAILS.supportEmail}.`,
      `Registered office: ${CONTACT_DETAILS.address}.`,
    ],
  },
];

function PrivacyPage() {
  return (
    <ShopLayout>
      <LegalDocument
        title="Privacy policy"
        intro="This policy explains what personal data ApnaMart collects, why we collect it, who we share it with and what control you have over it. It applies to shoppers and sellers alike."
        updated="Last updated: 1 January 2026"
        sections={SECTIONS}
      />
    </ShopLayout>
  );
}
