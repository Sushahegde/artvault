// These mirror the backend DTOs in com.artvault.dto. Keep them in sync.

export type Artwork = {
  id: number;
  title: string;
  description: string | null;
  medium: string | null;
  imageUrl: string;
  featured: boolean;
  createdAt: string;
  tags: string[];
};

export type Page<T> = {
  items: T[];
  page: number;
  size: number;
  totalItems: number;
  totalPages: number;
};

export type CommissionStatus =
  | "REQUESTED"
  | "ACCEPTED"
  | "IN_PROGRESS"
  | "COMPLETED"
  | "DELIVERED"
  | "DECLINED";

export type CommissionRequest = {
  clientName: string;
  clientEmail: string;
  commissionType: string;
  description: string;
  budget?: number | null;
  deadline?: string | null;
  referenceUrl?: string | null;
};

export type CommissionCreated = {
  trackingCode: string;
  status: CommissionStatus;
  createdAt: string;
};

export type CommissionTracking = {
  trackingCode: string;
  commissionType: string;
  status: CommissionStatus;
  quotedPrice: number | null;
  artistNote: string | null;
  createdAt: string;
  updatedAt: string;
};

export type CommissionAdmin = CommissionTracking & {
  id: number;
  clientName: string;
  clientEmail: string;
  description: string;
  budget: number | null;
  deadline: string | null;
  referenceUrl: string | null;
};

export type AdminStats = {
  artworks: number;
  featuredArtworks: number;
  commissions: number;
  commissionsByStatus: Record<CommissionStatus, number>;
};

export type LoginResponse = {
  accessToken: string;
  tokenType: string;
  expiresAt: string;
};

export type ArtworkDetails = {
  title: string;
  description: string;
  medium: string;
  featured: boolean;
  tags: string[];
};
