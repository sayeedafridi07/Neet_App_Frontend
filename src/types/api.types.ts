// Checking `success` narrows `data`: true → T, false → null.
export type ApiResponse<T> =
  | { success: true; data: T; error: null; message: string }
  | { success: false; data: null; error: string | null; message: string };

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}
