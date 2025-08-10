import { create } from "zustand";
import {
  login as loginApi,
  register as registerApi,
  type LoginData,
  type RegisterData,
  type User,
  type AuthResponse,
} from "../api"; // <- NOTE: no '/src/api/auth.js'

type AuthState = {
  user: User | null;
  token: string | null;
  loading: boolean;
  error: string | null;
  login: (data: LoginData) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  logout: () => void;
  hydrate: () => void;
};

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: null,
  loading: false,
  error: null,

  async login(data) {
    set({ loading: true, error: null });
    try {
      const res: AuthResponse = await loginApi(data);
      localStorage.setItem("token", res.token);
      localStorage.setItem("user", JSON.stringify(res.user));
      set({ token: res.token, user: res.user, loading: false });
    } catch (e: any) {
      set({
        error: e?.response?.data?.message || e?.message || "Login failed",
        loading: false,
      });
      throw e;
    }
  },

  async register(data) {
    set({ loading: true, error: null });
    try {
      const res: AuthResponse = await registerApi(data);
      localStorage.setItem("token", res.token);
      localStorage.setItem("user", JSON.stringify(res.user));
      set({ token: res.token, user: res.user, loading: false });
    } catch (e: any) {
      set({
        error: e?.response?.data?.message || e?.message || "Registration failed",
        loading: false,
      });
      throw e;
    }
  },

  logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    set({ token: null, user: null });
  },

  hydrate() {
    const token = localStorage.getItem("token");
    const userStr = localStorage.getItem("user");
    const user = userStr ? (JSON.parse(userStr) as User) : null;
    if (token && user) set({ token, user });
  },
}));
