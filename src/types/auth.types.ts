export interface SendOtpBody {
  phone: string;
}

export interface SendOtpData {
  reqId: string;
}

export interface VerifyOtpBody {
  otp: string;
  reqId: string;
}

export interface AuthUser {
  id: string;
  phone: string;
  name: string | null;
  profileImageUrl?: string | null;
  city: string | null;
  schoolName: string | null;
  targetYear: number | null;
  profileComplete: boolean;
  isPremium?: boolean;
}

export interface VerifyOtpData {
  accessToken: string;
  refreshToken: string;
  user: AuthUser;
}

export interface RegisterBody {
  name: string;
  city?: string;
  schoolName?: string;
  targetYear?: number;
}
