import { createFileRoute } from "@tanstack/react-router";
import { ShopLayout } from "@/components/layout/ShopLayout";
import { LegalDocument } from "@/components/common/LegalDocument";
import { CONTACT_DETAILS } from "@/constants/content";

export const Route = createFileRoute("/terms")({
  head: () => ({
    meta: [
      { title: "Terms & Conditions — ApnaMart" },
      {
        name: "description",
        content:
          "The terms governing use of the ApnaMart marketplace: accounts, orders, pricing, delivery, returns, seller obligations and liability.",
      },
      { property: "og:title", content: "Terms & Conditions — ApnaMart" },
      { property: "og:description", content: "The rules for buying and selling on ApnaMart." },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "/terms" },
    ],
    links: [{ rel: "canonical", href: "/terms" }],
  }),
  component: TermsPage,
});

const SECTIONS = [
  {
    heading: "1. About these terms",
    body: [
      "These terms form a binding agreement between you and ApnaMart. By creating an account, browsing the catalogue or placing an order you accept them.",
      "ApnaMart operates a marketplace. Contracts of sale are formed directly between you and the seller of each item; we facilitate discovery, checkout, payment and support.",
    ],
  },
  {
    heading: "2. Your account",
    body: [
      "You must be 18 or older to hold an account, and the details you give us must be accurate and current.",
      "Sign-in uses a one-time password sent to your email address. Keep access to that inbox secure — anyone who controls it can access your account.",
      "You are responsible for activity carried out under your account. Tell us immediately if you suspect unauthorised use.",
    ],
  },
  {
    heading: "3. Orders and pricing",
    body: [
      "Prices, taxes and delivery charges are shown before you confirm an order. Sellers set their own prices and may change them at any time before an order is placed.",
      "An order is an offer to buy. The contract is formed when the seller confirms it. If an item is mispriced or out of stock, the seller may decline and we will refund you in full.",
      "Product images and descriptions are supplied by sellers. Minor variations in colour or packaging are normal.",
    ],
  },
  {
    heading: "4. Payments",
    body: [
      "Payments are processed by our payment partner. ApnaMart does not store card or UPI credentials.",
      "Where cash on delivery is available, it is shown at checkout and may be restricted by value, category or location.",
    ],
  },
  {
    heading: "5. Delivery",
    body: [
      "Delivery windows shown at checkout are good-faith estimates provided by the seller and logistics partner.",
      "Risk in the goods passes to you on delivery to the address you provided. Please inspect parcels before accepting where possible.",
    ],
  },
  {
    heading: "6. Returns, cancellations and refunds",
    body: [
      "Most items may be returned within 7 days of delivery, unless the product page states the item is non-returnable (for example perishables, personal-care items or made-to-order goods).",
      "Orders may be cancelled free of charge until the seller dispatches them.",
      "Approved refunds are issued to the original payment method, normally within 5–7 business days of the seller receiving the returned item.",
    ],
  },
  {
    heading: "7. Seller obligations",
    body: [
      "Sellers must be legally able to sell the goods they list, hold the necessary registrations, and provide accurate titles, descriptions, pricing and stock levels.",
      "Sellers must dispatch within the stated window, honour the published return policy and respond to buyer messages promptly.",
      "ApnaMart may suspend or remove listings, or deactivate a seller account, for breaches of these terms, counterfeit goods or repeated fulfilment failures.",
    ],
  },
  {
    heading: "8. Prohibited use",
    body: [
      "Do not use ApnaMart to sell illegal, counterfeit, hazardous or restricted goods.",
      "Do not scrape, reverse engineer, overload or attempt to gain unauthorised access to the platform.",
      "Do not post reviews you did not earn, manipulate ratings, or misrepresent your identity.",
    ],
  },
  {
    heading: "9. Intellectual property",
    body: [
      "The ApnaMart name, logo, interface and software belong to us. Seller content belongs to the seller, who grants us a licence to display and promote it on the marketplace.",
      "Report suspected infringement to our support team with evidence of ownership.",
    ],
  },
  {
    heading: "10. Liability",
    body: [
      "To the extent permitted by law, ApnaMart's aggregate liability arising from an order is limited to the amount you paid for that order.",
      "We do not exclude liability for death, personal injury or fraud caused by our negligence, or any liability that cannot lawfully be excluded.",
    ],
  },
  {
    heading: "11. Changes and termination",
    body: [
      "We may update these terms; material changes will be posted on this page with a new effective date.",
      "You may close your account at any time. We may suspend or close accounts that breach these terms or present a risk to other users.",
    ],
  },
  {
    heading: "12. Governing law and contact",
    body: [
      "These terms are governed by the laws of India, and the courts of Bengaluru have exclusive jurisdiction.",
      `Questions about these terms: ${CONTACT_DETAILS.supportEmail}.`,
    ],
  },
];

function TermsPage() {
  return (
    <ShopLayout>
      <LegalDocument
        title="Terms & conditions"
        intro="These terms govern your use of the ApnaMart marketplace, whether you are shopping, selling, or both. Please read them carefully."
        updated="Last updated: 1 January 2026"
        sections={SECTIONS}
      />
    </ShopLayout>
  );
}
