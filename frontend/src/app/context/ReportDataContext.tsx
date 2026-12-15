import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from "react";
import { CreateReportPayload, Report, UpdateReportPayload } from "../types/waterwatch";
import { defaultCategories } from "../data/reports";
import { useAuth } from "./AuthContext";
import { categoryService } from "../services/feature2_categoryService";
import { reportCrudService } from "../services/feature3_reportCrudService";
import { myReportService } from "../services/feature4_myReportService";
import { publicReportService } from "../services/feature5_publicReportService";

interface ReportDataContextType {
  publicReports: Report[];
  myReports: Report[];
  categories: string[];
  loadingPublic: boolean;
  loadingMy: boolean;
  error: string | null;
  refreshPublicReports: () => Promise<void>;
  refreshMyReports: () => Promise<void>;
  refreshCategories: () => Promise<void>;
  createReport: (values: CreateReportPayload) => Promise<Report>;
  updateReport: (reportId: string, values: UpdateReportPayload) => Promise<Report>;
  deleteReport: (reportId: string) => Promise<void>;
}

const ReportDataContext = createContext<ReportDataContextType>({
  publicReports: [],
  myReports: [],
  categories: defaultCategories,
  loadingPublic: false,
  loadingMy: false,
  error: null,
  refreshPublicReports: async () => {},
  refreshMyReports: async () => {},
  refreshCategories: async () => {},
  createReport: async () => {
    throw new Error("Context belum siap");
  },
  updateReport: async () => {
    throw new Error("Context belum siap");
  },
  deleteReport: async () => {},
});

export function ReportDataProvider({ children }: { children: ReactNode }) {
  const { loggedIn, user } = useAuth();
  const [publicReports, setPublicReports] = useState<Report[]>([]);
  const [myReports, setMyReports] = useState<Report[]>([]);
  const [categories, setCategories] = useState<string[]>(defaultCategories);
  const [loadingPublic, setLoadingPublic] = useState(true);
  const [loadingMy, setLoadingMy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refreshPublicReports = useCallback(async () => {
    setLoadingPublic(true);
    try {
      const data = await publicReportService.fetchApprovedReports();
      setPublicReports(Array.isArray(data) ? data : []);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memuat laporan publik.");
    } finally {
      setLoadingPublic(false);
    }
  }, []);

  const refreshCategories = useCallback(async () => {
    try {
      const list = await categoryService.getAllCategories();
      if (Array.isArray(list) && list.length > 0) {
        setCategories(["Semua Kategori", ...list.map((c) => c.name)]);
      }
    } catch {
      // Gunakan defaultCategories jika request gagal
    }
  }, []);

  const refreshMyReports = useCallback(async () => {
    if (!loggedIn) {
      setMyReports([]);
      return;
    }
    setLoadingMy(true);
    try {
      const data = await myReportService.fetchMyReports();
      setMyReports(Array.isArray(data) ? data : []);
    } catch {
      setMyReports([]);
    } finally {
      setLoadingMy(false);
    }
  }, [loggedIn]);

  useEffect(() => {
    refreshPublicReports();
    refreshCategories();
  }, [refreshPublicReports, refreshCategories]);

  useEffect(() => {
    if (loggedIn && user) {
      refreshMyReports();
    } else {
      setMyReports([]);
    }
  }, [loggedIn, user, refreshMyReports]);

  const createReport = async (values: CreateReportPayload): Promise<Report> => {
    const created = await reportCrudService.createReport(values);
    setMyReports((current) => [created, ...current]);
    return created;
  };

  const updateReport = async (reportId: string, values: UpdateReportPayload): Promise<Report> => {
    const updated = await reportCrudService.updateReport(reportId, values);
    setMyReports((current) => current.map((r) => (r.id === reportId ? updated : r)));
    return updated;
  };

  const deleteReport = async (reportId: string): Promise<void> => {
    await reportCrudService.deleteReport(reportId);
    setMyReports((current) => current.filter((r) => r.id !== reportId));
  };

  return (
    <ReportDataContext.Provider
      value={{
        publicReports,
        myReports,
        categories,
        loadingPublic,
        loadingMy,
        error,
        refreshPublicReports,
        refreshMyReports,
        refreshCategories,
        createReport,
        updateReport,
        deleteReport,
      }}
    >
      {children}
    </ReportDataContext.Provider>
  );
}

export const useReportData = () => useContext(ReportDataContext);
