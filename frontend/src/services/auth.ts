
import { apiRequest } from "./api";

export interface TokenRequest {
  diet: "veg" | "jain" | "eggetarian" | "nonveg";
  allergens: string[];
  city: string;
  budget: number;
}

export interface TokenResponse {
  token: string;
}

export interface UserProfile {
  user_id: string;
  email: string;
  city: string;
  diet: string;
  allergens: string[];
  budget: number;
  delivery_address: string | null;
}

export async function generateToken(
  payload: TokenRequest
): Promise<TokenResponse> {
  const response = await apiRequest<TokenResponse>(
    "/api/eval/token",
    {
      method: "POST",
      body: JSON.stringify(payload),
    }
  );

  localStorage.setItem("twiggy_token", response.token);

  return response;
}

export async function getCurrentUser(): Promise<UserProfile> {
  const token = localStorage.getItem("twiggy_token");

  if (!token) {
    throw new Error("Authentication token not found");
  }

  return apiRequest<UserProfile>("/api/eval/me", {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
}


export async function updateProfile(data: {
  diet?: "veg" | "jain" | "eggetarian" | "nonveg";
  allergens?: string[];
  budget?: number;
  delivery_address?: string;
}) {
  const token = localStorage.getItem("twiggy_token");

  if (!token) {
    throw new Error("Authentication token not found");
  }

  return apiRequest("/api/eval/profile", {
    method: "PATCH",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(data),
  });
}