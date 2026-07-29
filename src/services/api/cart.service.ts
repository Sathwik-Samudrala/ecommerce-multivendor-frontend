import { api } from "./client";
import type { ApiMessage, Cart, CartItem, Wishlist } from "@/types/api";

/** GET /api/cart */
export const getCart = async () => (await api.get<Cart>("/api/cart")).data;

/** PUT /api/cart/add */
export const addToCart = async (payload: { productId: number; size: string; quantity: number }) =>
  (await api.put<CartItem>("/api/cart/add", payload)).data;

/** PUT /api/cart/item/{cartItemId} */
export const updateCartItem = async (cartItemId: number, quantity: number) =>
  (await api.put<CartItem>(`/api/cart/item/${cartItemId}`, { quantity })).data;

/** DELETE /api/cart/item/{cartItemId} */
export const removeCartItem = async (cartItemId: number) =>
  (await api.delete<ApiMessage>(`/api/cart/item/${cartItemId}`)).data;

/** POST /api/coupons/apply */
export const applyCoupon = async (params: {
  apply: "true" | "false";
  code: string;
  orderValue: number;
}) => (await api.post<Cart>("/api/coupons/apply", null, { params })).data;

/** GET /api/wishlist */
export const getWishlist = async () => (await api.get<Wishlist>("/api/wishlist")).data;

/** POST /api/wishlist/add-producr/{productId} (backend spelling) */
export const toggleWishlistProduct = async (productId: number) =>
  (await api.post<Wishlist>(`/api/wishlist/add-producr/${productId}`)).data;
