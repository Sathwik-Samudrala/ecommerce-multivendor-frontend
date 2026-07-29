import { api } from "./client";
import type {
  Address,
  ApiMessage,
  Order,
  OrderItem,
  OrderStatus,
  PaymentMethod,
} from "@/types/api";

/** POST /api/orders?paymentMethod= — body is the shipping address. */
export const createOrder = async (shippingAddress: Address, paymentMethod: PaymentMethod) =>
  (
    await api.post<{ payment_link_url: string; getPayment_link_id: string }>(
      "/api/orders",
      shippingAddress,
      { params: { paymentMethod } },
    )
  ).data;

/** GET /api/orders/user */
export const getUserOrders = async () => (await api.get<Order[]>("/api/orders/user")).data;

/** GET /api/orders/{orderId} */
export const getOrderById = async (orderId: number | string) =>
  (await api.get<Order>(`/api/orders/${orderId}`)).data;

/** GET /api/orders/item/{orderItemId} */
export const getOrderItemById = async (orderItemId: number | string) =>
  (await api.get<OrderItem>(`/api/orders/item/${orderItemId}`)).data;

/** GET /api/orders/{orderId}/cancel */
export const cancelOrder = async (orderId: number) =>
  (await api.get<Order>(`/api/orders/${orderId}/cancel`)).data;

/** GET /api/payment/{paymentId}?paymentLinkId= */
export const confirmPayment = async (paymentId: string, paymentLinkId: string) =>
  (await api.get<ApiMessage>(`/api/payment/${paymentId}`, { params: { paymentLinkId } })).data;

// ---- Seller orders ----

/** GET /api/seller/order */
export const getSellerOrders = async () => (await api.get<Order[]>("/api/seller/order")).data;

/** PATCH /api/seller/order/{orderId}/status/{orderStatus} */
export const updateSellerOrderStatus = async (orderId: number, status: OrderStatus) =>
  (await api.patch<Order>(`/api/seller/order/${orderId}/status/${status}`)).data;
