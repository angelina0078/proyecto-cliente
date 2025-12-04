export interface Reseña {
    ID_review?: number;
    ID_user: number;
    ID_product: number;
    rating: number; // Por ejemplo, de 1 a 5
    comment: string;
    date: string;
  }