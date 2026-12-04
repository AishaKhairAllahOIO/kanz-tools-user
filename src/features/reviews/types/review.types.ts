export interface UnitReview {
  id: string;
  orderId: string;
  orderItemId: string | null;
  unitId: string | null;
  rating: number;
  comment: string | null;
  createdAt: string;
}

export interface UnitReviewsPage {
  averageRating: string | null;
  reviewCount: number;
  items: UnitReview[];
  nextCursor: string | null;
}

export interface MyReviewsPage {
  items: UnitReview[];
  nextCursor: string | null;
}

export interface CreateReviewInput {
  orderId: string;
  orderItemId: string;
  unitId: string;
  rating: number;
  comment?: string;
}

export interface RatingSummary {
  average: number;
  count: number;
}
