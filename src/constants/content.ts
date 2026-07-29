/** Static marketing/legal copy shared by the About, FAQ and Contact pages. */

export const FAQS = [
  {
    q: "How does ApnaMart work as a multi-vendor marketplace?",
    a: "ApnaMart hosts thousands of independent, verified sellers. You browse products from every seller in one catalogue, add items from different sellers to a single cart, and pay once at checkout. We split the order and route each item to the right seller for fulfilment.",
  },
  {
    q: "How do I sign in? I never set a password.",
    a: "ApnaMart uses passwordless sign-in. Enter your email address and we send a one-time password (OTP) valid for a few minutes. Enter the OTP and you're in — nothing to remember, nothing to leak.",
  },
  {
    q: "Didn't receive my OTP — what should I do?",
    a: "Check your spam or promotions folder first. If it still hasn't arrived after 60 seconds, use the Resend OTP link on the sign-in screen. Repeated failures usually mean the email address has a typo.",
  },
  {
    q: "How long does delivery take?",
    a: "Most metro orders arrive in 2–4 business days, and the rest of India in 4–7 business days. Each product page shows the seller's dispatch window, and you can track every order live from your account.",
  },
  {
    q: "What is the return and refund policy?",
    a: "Most categories carry a 7-day return window from delivery. Open the order in My Orders, choose Return, and pick a reason. Once the seller receives the item, refunds land back on the original payment method within 5–7 business days.",
  },
  {
    q: "Are the sellers verified?",
    a: "Yes. Every seller submits business, bank and tax details, which our team reviews before the account is activated. Only approved sellers can publish products.",
  },
  {
    q: "How do I start selling on ApnaMart?",
    a: "Register a seller account with your business and bank details. Once our team approves it, you get a dashboard with products, inventory, orders, payouts and analytics — no listing fee to get started.",
  },
  {
    q: "Which payment methods are supported?",
    a: "Cards, UPI, net banking and popular wallets through our payment partner, plus cash on delivery on eligible orders. Payment details never touch ApnaMart servers.",
  },
] as const;

export const COMPANY_VALUES = [
  {
    title: "Sellers first",
    body: "Small businesses power this marketplace. Fair fees, fast payouts and tools that used to be enterprise-only.",
  },
  {
    title: "Radical transparency",
    body: "Real prices, real ratings, real delivery dates. No dark patterns, no fake countdown timers.",
  },
  {
    title: "Obsessive quality",
    body: "Every seller is verified before going live, and listings are monitored continuously after that.",
  },
  {
    title: "Built for India",
    body: "Regional logistics, UPI-first payments and support that understands local realities.",
  },
] as const;

export const WHY_CHOOSE_US = [
  { title: "Verified sellers only", body: "Manual KYC review before a single product goes live." },
  {
    title: "One cart, many sellers",
    body: "Combine items from different vendors in a single secure checkout.",
  },
  {
    title: "Fast, tracked delivery",
    body: "Live status from dispatch to doorstep on every order.",
  },
  {
    title: "Easy 7-day returns",
    body: "Self-serve returns with refunds to the original payment method.",
  },
  { title: "Passwordless security", body: "OTP sign-in means no password to steal or reuse." },
  { title: "Human support", body: "Real people, seven days a week, in your time zone." },
] as const;

export const SOCIAL_LINKS = [
  { label: "X (Twitter)", href: "https://x.com" },
  { label: "Instagram", href: "https://instagram.com" },
  { label: "LinkedIn", href: "https://linkedin.com" },
  { label: "YouTube", href: "https://youtube.com" },
] as const;

export const CONTACT_DETAILS = {
  supportEmail: "support@apnamart.example",
  sellerEmail: "sellers@apnamart.example",
  phone: "+91 80 4718 0000",
  hours: "Mon–Sun, 9:00 – 21:00 IST",
  address: "4th Floor, Prestige Atrium, Residency Road, Bengaluru 560025, India",
};
