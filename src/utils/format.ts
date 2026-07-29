export const formatINR = (value: number | undefined | null) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value ?? 0));

export const formatDate = (value?: string | null) => {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
};

export const discountOf = (mrp: number, selling: number) =>
  mrp > 0 ? Math.round(((mrp - selling) * 100) / mrp) : 0;

export const averageRating = (ratings: { rating: number }[]) =>
  ratings.length
    ? Math.round((ratings.reduce((sum, r) => sum + r.rating, 0) / ratings.length) * 10) / 10
    : 0;

export const productImage = (images: string[] | undefined, index = 0) =>
  images?.[index] ??
  "data:image/svg+xml;utf8," +
    encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600"><rect width="600" height="600" fill="#eee"/><text x="50%" y="50%" text-anchor="middle" fill="#999" font-family="sans-serif" font-size="28">No image</text></svg>`,
    );
