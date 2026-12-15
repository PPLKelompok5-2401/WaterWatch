import { apiRequest } from "./apiClient";
import { AdminUserRecord, AuthUser } from "../types/waterwatch";

export const authService = {
  async login(email: string, password: string): Promise<AuthUser> {
    const data = await apiRequest<{ user: AuthUser; access_token: string }>("/api/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
    localStorage.setItem("waterwatch_token", data.access_token);
    return data.user;
  },

  async register(name: string, email: string, password: string): Promise<AuthUser> {
    const data = await apiRequest<{ user: AuthUser; access_token: string }>("/api/register", {
      method: "POST",
      body: JSON.stringify({ name, email, password }),
    });
    localStorage.setItem("waterwatch_token", data.access_token);
    return data.user;
  },

  async getMe(): Promise<AuthUser> {
    return apiRequest<AuthUser>("/api/me");
  },

  async logout(): Promise<void> {
    await apiRequest("/api/logout", { method: "POST" }).catch(() => {});
    localStorage.removeItem("waterwatch_token");
    localStorage.removeItem("waterwatch_user");
  },

  async getAllUsers(): Promise<AdminUserRecord[]> {
    return apiRequest<AdminUserRecord[]>("/api/users");
  },

  async createUser(payload: {
    name: string;
    email: string;
    password: string;
    role: string;
    account_status?: string;
  }): Promise<AdminUserRecord> {
    return apiRequest<AdminUserRecord>("/api/users", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  async updateUser(
    userId: string,
    payload: { name?: string; role?: string; account_status?: string }
  ): Promise<AdminUserRecord> {
    return apiRequest<AdminUserRecord>(`/api/users/${encodeURIComponent(userId)}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    });
  },

  async deleteUser(userId: string): Promise<void> {
    await apiRequest(`/api/users/${encodeURIComponent(userId)}`, { method: "DELETE" });
  },
};
