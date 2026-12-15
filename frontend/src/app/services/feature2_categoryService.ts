/**
 * Base Read Kategori (Tahap 1).
 * [TODO - PR #4 Anggota 2]: Tambahkan createCategory, updateCategory, deleteCategory + Modal Master Kategori di AdminPanel.tsx.
 */
import { apiRequest } from "./apiClient";
import { CategoryItem } from "../types/waterwatch";

export const categoryService = {
  async getAllCategories(): Promise<CategoryItem[]> {
    return apiRequest<CategoryItem[]>("/api/categories");
  },
};
