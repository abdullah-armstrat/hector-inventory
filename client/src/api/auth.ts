import axios from "axios";

/** Central axios instance (no store imports). */
export const api = axios.create({
  baseURL:
    (typeof import.meta !== "undefined" &&
      import.meta.env &&
      import.meta.env.VITE_API_URL) ||
    "http://localhost:4000/api",
  headers: { "Content-Type": "application/json" },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export type Role = "ADMIN" | "INVENTORY_SUP" | "PICKING_SUP";

export interface RegisterData {
  email: string;
  password: string;
  name: string;
  role: Role;
  warehouseId: number;
}

export interface LoginData {
  email: string;
  password: string;
}

export interface User {
  id: number;
  email: string;
  name: string;
  role: string;
  warehouseId?: number;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export function login(data: LoginData): Promise<AuthResponse> {
  return api.post<AuthResponse>("/auth/login", data).then((r) => r.data);
}

export function register(data: RegisterData): Promise<AuthResponse> {
  return api.post<AuthResponse>("/auth/register", data).then((r) => r.data);
}

export default api;
