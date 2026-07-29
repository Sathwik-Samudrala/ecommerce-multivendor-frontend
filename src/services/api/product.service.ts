import { api } from "./client";
import type { CreateProductRequest, Page, Product, ProductQuery, Review } from "@/types/api";

/** GET /products (paged + filtered + sorted) */
export const getProducts = async (query: ProductQuery = {}) => {
  const params: Record<string, string | number> = {};
  Object.entries(query).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "")
      params[key] = value as string | number;
  });
  return (await api.get<Page<Product>>("/products", { params })).data;
};

/** GET /products/{productId} */
export const getProductById = async (productId: number | string) =>
  (await api.get<Product>(`/products/${productId}`)).data;

/** GET /products/search?query= */
export const searchProducts = async (query: string) =>
  (await api.get<Product[]>("/products/search", { params: { query } })).data;

/** GET /api/products/{productId}/reviews */
export const getProductReviews = async (productId: number | string) =>
  (await api.get<Review[]>(`/api/products/${productId}/reviews`)).data;

/** POST /api/products/{productId}/reviews */
export const createReview = async (
  productId: number | string,
  payload: { reviewText: string; reviewRating: number; productImages: string[] },
) => (await api.post<Review>(`/api/products/${productId}/reviews`, payload)).data;

/** PATCH /api/reviews/{reviewId} */
export const updateReview = async (
  reviewId: number,
  payload: { reviewText: string; reviewRating: number; productImages: string[] },
) => (await api.patch<Review>(`/api/reviews/${reviewId}`, payload)).data;

/** DELETE /api/reviews/{reviewId} */
export const deleteReview = async (reviewId: number) =>
  (await api.delete(`/api/reviews/${reviewId}`)).data;

// ---- Seller product APIs ----

/** GET /api/sellers/products */
export const getSellerProducts = async () =>
  (await api.get<Product[]>("/api/sellers/products")).data;

/** POST /api/sellers/products */
export const createProduct = async (payload: CreateProductRequest) =>
  (await api.post<Product>("/api/sellers/products", payload)).data;

/** PUT /api/sellers/products/{productId} */
export const updateProduct = async (productId: number, payload: Partial<Product>) =>
  (await api.put<Product>(`/api/sellers/products/${productId}`, payload)).data;

/** DELETE /api/sellers/products/{productId} */
export const deleteProduct = async (productId: number) =>
  (await api.delete(`/api/sellers/products/${productId}`)).data;
