import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { QK } from "@/constants";
import { useAuth } from "@/context/AuthContext";
import {
  addToCart,
  applyCoupon,
  getCart,
  getWishlist,
  removeCartItem,
  toggleWishlistProduct,
  updateCartItem,
} from "@/services/api/cart.service";
import { toErrorMessage } from "@/services/api/client";

export function useCart() {
  const { isAuthenticated, role } = useAuth();
  const enabled = isAuthenticated && role !== "ROLE_SELLER";
  return useQuery({ queryKey: QK.cart, queryFn: getCart, enabled, retry: 1 });
}

export function useCartMutations() {
  const qc = useQueryClient();
  const invalidate = () => qc.invalidateQueries({ queryKey: QK.cart });
  const onError = (error: unknown) => toast.error(toErrorMessage(error));

  const add = useMutation({
    mutationFn: addToCart,
    onSuccess: () => {
      invalidate();
      toast.success("Added to cart");
    },
    onError,
  });

  const update = useMutation({
    mutationFn: ({ id, quantity }: { id: number; quantity: number }) =>
      updateCartItem(id, quantity),
    onSuccess: invalidate,
    onError,
  });

  const remove = useMutation({
    mutationFn: removeCartItem,
    onSuccess: () => {
      invalidate();
      toast.success("Removed from cart");
    },
    onError,
  });

  const coupon = useMutation({
    mutationFn: applyCoupon,
    onSuccess: (_data, variables) => {
      invalidate();
      toast.success(variables.apply === "true" ? "Coupon applied" : "Coupon removed");
    },
    onError,
  });

  return { add, update, remove, coupon };
}

export function useWishlist() {
  const { isAuthenticated, role } = useAuth();
  return useQuery({
    queryKey: QK.wishlist,
    queryFn: getWishlist,
    enabled: isAuthenticated && role !== "ROLE_SELLER",
    retry: 1,
  });
}

export function useWishlistToggle() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: toggleWishlistProduct,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QK.wishlist });
      toast.success("Wishlist updated");
    },
    onError: (error) => toast.error(toErrorMessage(error)),
  });
}
