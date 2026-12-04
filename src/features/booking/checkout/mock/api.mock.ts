import { API_ERROR_CODES, ApiError } from "@shared/api/ErrorClient";
import type { CheckoutOrderConfirmation, CheckoutQuote, ConfirmOrderVariables } from "../types/checkout.types";
import type { CartLineItem } from "@features/booking/cart/types/cart.types";
import { cartApiMock } from "@features/booking/cart/mock/api.mock";
import { mockAddresses } from "@features/profile/mock/data";
import { mockPayments } from "@features/orders/payments/mock/data";
import type { Payment } from "@features/orders/payments/types/payment.types";
import { mockCheckoutQuote } from "./data";

const delay = <T>(value: T): Promise<T> =>
  new Promise((resolve) => globalThis.setTimeout(() => resolve(value), 150));

const quotes = new Map<string, CheckoutQuote>();
const confirmations = new Map<string, {
  quoteId: string;
  paymentMethod: ConfirmOrderVariables["payload"]["paymentMethod"];
  result: CheckoutOrderConfirmation;
}>();

function createQuoteItem(lineId: string, item: CartLineItem) {
  const variantId = item.unit?.variant?.id;
  if (!variantId) return invalidCart("Cart item is missing its product variant.");
  const address = mockAddresses.find((entry) => entry.id === item.addressId);
  const rentalAmount = item.unit?.rentalPrices?.[0]?.amount ?? "0.00";
  const numericAmount = Number(rentalAmount);
  const platformCommission = (numericAmount * 0.15).toFixed(2);
  return {
    id: crypto.randomUUID(),
    cartLineId: lineId,
    unitId: item.unitId,
    variantId,
    ownerUserId: item.unit?.providerId ?? null,
    rentalStart: item.startAt ?? null,
    rentalEnd: item.endAt ?? null,
    deliveryAddress: address ? {
      id: address.id,
      label: address.label,
      recipientName: address.recipientName,
      recipientPhone: address.recipientPhone,
      country: address.country,
      city: address.city,
      area: address.area,
      street: address.street,
      building: address.building,
      floor: address.floor,
      apartment: address.apartment,
      latitude: address.latitude,
      longitude: address.longitude,
      additionalDirections: address.additionalDirections,
    } : null,
    rentalAmount,
    insuranceAmount: item.unit?.variant?.insuranceAmount ?? "0.00",
    commissionRate: "0.15",
    platformCommission,
    ownerAmount: (numericAmount - Number(platformCommission)).toFixed(2),
  };
}

function invalidCart(message: string): never {
  throw new ApiError({
    kind: "http",
    status: 400,
    code: API_ERROR_CODES.VALIDATION_ERROR,
    message,
  });
}

export const checkoutApiMock = {
  createQuote: async (): Promise<CheckoutQuote> => {
    const cart = await cartApiMock.get();
    const id = crypto.randomUUID();
    const quote: CheckoutQuote = {
      ...mockCheckoutQuote,
      id,
      cartId: cart.id ?? mockCheckoutQuote.cartId,
      status: "PENDING",
      expiresAt: new Date(Date.now() + 30 * 60_000).toISOString(),
      items: (cart.lines ?? []).flatMap((line) => {
        if (!line.id) return invalidCart("Cart line is missing an ID.");
        const lineId = line.id;
        return (line.items ?? []).map((item) => createQuoteItem(lineId, item));
      }),
    };
    quotes.set(id, quote);
    return delay({ ...quote });
  },

  confirmOrder: async ({
    quoteId,
    payload,
    idempotencyKey = crypto.randomUUID(),
  }: ConfirmOrderVariables): Promise<CheckoutOrderConfirmation> => {
    const replay = confirmations.get(idempotencyKey);
    if (replay) {
      if (replay.quoteId !== quoteId || replay.paymentMethod !== payload.paymentMethod) {
        throw new ApiError({
          kind: "http",
          status: 409,
          code: API_ERROR_CODES.IDEMPOTENCY_KEY_REUSED,
          message: "Idempotency key was already used with a different request.",
        });
      }
      return delay({ ...replay.result });
    }

    const quote = quotes.get(quoteId);
    if (!quote || quote.status !== "PENDING") {
      throw new ApiError({
        kind: "http",
        status: 404,
        code: API_ERROR_CODES.NOT_FOUND,
        message: "Quote not found.",
      });
    }
    if (!quote.expiresAt || new Date(quote.expiresAt).getTime() <= Date.now()) {
      throw new ApiError({
        kind: "http",
        status: 409,
        code: API_ERROR_CODES.QUOTE_EXPIRED,
        message: "Quote expired.",
      });
    }
    if (!quote.totalAmount || !quote.currency) {
      return invalidCart("Quote is missing its total amount or currency.");
    }

    const cart = await cartApiMock.get();
    const orderId = crypto.randomUUID();
    const orderNumber = `KZ-${2042 + mockPayments.length}`;
    const paymentId = crypto.randomUUID();
    const payment: Payment = {
      id: paymentId,
      orderId,
      amount: quote.totalAmount,
      currency: quote.currency,
      paymentMethod: payload.paymentMethod,
      status: "PENDING",
      transactionReference: null,
      paidAt: null,
    };
    const result: CheckoutOrderConfirmation = {
      orderId,
      orderNumber,
      status: "PENDING",
      quoteId,
      payment: {
        id: paymentId,
        method: payload.paymentMethod,
        amount: quote.totalAmount,
        currency: quote.currency,
        status: "PENDING",
      },
    };

    mockPayments.unshift(payment);
    quotes.set(quoteId, { ...quote, status: "CONFIRMED" });
    confirmations.set(idempotencyKey, { quoteId, paymentMethod: payload.paymentMethod, result });

    await Promise.all((cart.lines ?? []).flatMap((line) =>
      (line.items ?? []).flatMap((item) => item.id ? [cartApiMock.removeItem(item.id)] : []),
    ));
    return delay({ ...result });
  },
};
