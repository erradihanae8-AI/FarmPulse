
import { apiRequest } from "./api";

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  name: string;
  email: string;
  password: string;
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: "ADMIN" | "AGRONOMIST" | "GROWER";
}

export interface LoginResponse {
  token: string;
  user: AuthUser;
}

export interface RegisterResponse {
  message: string;
  user: AuthUser;
}

// LOGIN
export async function login(
  credentials: LoginCredentials
): Promise<LoginResponse> {
  const data = (await apiRequest("/auth/login", {
    method: "POST",
    body: JSON.stringify(credentials),
  })) as LoginResponse;

  if (!data.token) {
    throw new Error("Authentication token was not returned.");
  }

  localStorage.setItem("farmPulseToken", data.token);

  if (data.user) {
    localStorage.setItem("farmPulseUser", JSON.stringify(data.user));
  }

  return data;
}

// REGISTER
export async function register(
  userData: RegisterData
): Promise<RegisterResponse> {
  const data = (await apiRequest("/auth/register", {
    method: "POST",
    body: JSON.stringify(userData),
  })) as RegisterResponse;

  return data;
}

// LOGOUT
export function logout() {
  localStorage.removeItem("farmPulseToken");
  localStorage.removeItem("farmPulseUser");
}
