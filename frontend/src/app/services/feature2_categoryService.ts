import { apiRequest } from "./apiClient";
import { CategoryItem } from "../types/waterwatch";

export const categoryService = {
  async getAllCategories(): Promise<CategoryItem[]> {
    return apiRequest<CategoryItem[]>("/api/categories");
  },

  async createCategory(name: string, description: string): Promise<CategoryItem> {
    return apiRequest<CategoryItem>("/api/categories", {
      method: "POST",
      body: JSON.stringify({ name, description }),
    });
  },

  async updateCategory(id: number, name: string, description: string): Promise<CategoryItem> {
    return apiRequest<CategoryItem>(`/api/categories/${id}`, {
      method: "PUT",
      body: JSON.stringify({ name, description }),
    });
  },

  async deleteCategory(id: number): Promise<void> {
    await apiRequest(`/api/categories/${id}`, { method: "DELETE" });
  },
};
