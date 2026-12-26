import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router";
import { useAuth } from "../context/AuthContext";
import { useReportData } from "../context/ReportDataContext";
import {
  AdminArticleRecord,
  AdminTicketRecord,
  AdminUserRecord,
  CategoryItem,
  HandlingStatus,
  Report,
} from "../types/waterwatch";
import { authService } from "../services/feature1_authService";
import { categoryService } from "../services/feature2_categoryService";
import { publicReportService } from "../services/feature5_publicReportService";
import { adminVerificationService } from "../services/feature7_adminVerificationService";
import { timelineResponseService } from "../services/feature8_timelineResponseService";

type IconName =
  | "drop"
  | "report"
  | "users"
  | "article"
  | "ticket"
  | "search"
  | "bell"
  | "chevron"
  | "plus"
  | "download"
  | "trend"
  | "filter"
  | "dots"
  | "edit"
  | "trash"
  | "send"
  | "calendar"
  | "arrow"
  | "check"
  | "clock"
  | "logout"
  | "settings"
  | "help"
  | "tag"
  | "message";

function Icon({
  name,
  size = 20,
  className = "",
}: {
  name: IconName;
  size?: number;
  className?: string;
}) {
  const paths: Record<IconName, React.ReactNode> = {
    drop: (
      <>
        <path d="M12 2.5S5.5 9.2 5.5 14.3a6.5 6.5 0 0 0 13 0C18.5 9.2 12 2.5 12 2.5Z" />
        <path d="M9 15.2a3.2 3.2 0 0 0 3.2 2.8" />
      </>
    ),
    report: (
      <>
        <path d="M7 3.5h8l4 4V20a1 1 0 0 1-1 1H7a2 2 0 0 1-2-2V5.5a2 2 0 0 1 2-2Z" />
        <path d="M14 3.5V8h4.5M9 12h6M9 16h4" />
      </>
    ),
    users: (
      <>
        <path d="M16 20v-1.8a4.2 4.2 0 0 0-4.2-4.2H6.2A4.2 4.2 0 0 0 2 18.2V20" />
        <circle cx="9" cy="7" r="4" />
        <path d="M22 20v-1.8a4.2 4.2 0 0 0-3.2-4.1M16 3.2a4 4 0 0 1 0 7.7" />
      </>
    ),
    article: (
      <>
        <rect x="4" y="3" width="16" height="18" rx="2" />
        <path d="M8 8h8M8 12h8M8 16h5" />
      </>
    ),
    ticket: (
      <>
        <path d="M3 7a2 2 0 0 0 2-2h14a2 2 0 0 0 2 2v3a2 2 0 0 0 0 4v3a2 2 0 0 0-2 2H5a2 2 0 0 0-2-2v-3a2 2 0 0 0 0-4V7Z" />
        <path d="M13 6v2M13 11v2M13 16v2" />
      </>
    ),
    search: (
      <>
        <circle cx="11" cy="11" r="7" />
        <path d="m20 20-4-4" />
      </>
    ),
    bell: (
      <>
        <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" />
      </>
    ),
    chevron: <path d="m9 18 6-6-6-6" />,
    plus: <path d="M12 5v14M5 12h14" />,
    download: (
      <>
        <path d="M12 3v12M7 10l5 5 5-5M5 21h14" />
      </>
    ),
    trend: (
      <>
        <path d="m3 17 6-6 4 4 8-8" />
        <path d="M15 7h6v6" />
      </>
    ),
    filter: (
      <>
        <path d="M4 5h16M7 12h10M10 19h4" />
      </>
    ),
    dots: (
      <>
        <circle cx="5" cy="12" r="1" />
        <circle cx="12" cy="12" r="1" />
        <circle cx="19" cy="12" r="1" />
      </>
    ),
    edit: (
      <>
        <path d="M12 20h9" />
        <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z" />
      </>
    ),
    trash: (
      <>
        <path d="M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14M10 11v6M14 11v6" />
      </>
    ),
    send: (
      <>
        <path d="m22 2-7 20-4-9-9-4Z" />
        <path d="M22 2 11 13" />
      </>
    ),
    calendar: (
      <>
        <rect x="3" y="5" width="18" height="16" rx="2" />
        <path d="M16 3v4M8 3v4M3 10h18" />
      </>
    ),
    arrow: (
      <>
        <path d="M5 12h14M13 6l6 6-6 6" />
      </>
    ),
    check: <path d="m5 12 4 4L19 6" />,
    clock: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </>
    ),
    logout: (
      <>
        <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" />
      </>
    ),
    settings: (
      <>
        <circle cx="12" cy="12" r="3" />
        <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1-2.8 2.8-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.6v.2h-4V21a1.7 1.7 0 0 0-1-1.6 1.7 1.7 0 0 0-1.9.3l-.1.1L4.2 17l.1-.1a1.7 1.7 0 0 0 .3-1.9A1.7 1.7 0 0 0 3 14H2.8v-4H3a1.7 1.7 0 0 0 1.6-1 1.7 1.7 0 0 0-.3-1.9L4.2 7 7 4.2l.1.1a1.7 1.7 0 0 0 1.9.3A1.7 1.7 0 0 0 10 3V2.8h4V3a1.7 1.7 0 0 0 1 1.6 1.7 1.7 0 0 0 1.9-.3l.1-.1L19.8 7l-.1.1a1.7 1.7 0 0 0-.3 1.9 1.7 1.7 0 0 0 1.6 1h.2v4H21a1.7 1.7 0 0 0-1.6 1Z" />
      </>
    ),
    help: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M9.7 9a2.5 2.5 0 1 1 3.4 2.3c-.9.4-1.1 1-1.1 1.7M12 17h.01" />
      </>
    ),
    tag: (
      <>
        <path d="M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42Z" />
        <circle cx="7.5" cy="7.5" r="1" />
      </>
    ),
    message: (
      <>
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
      </>
    ),
  };
  return (
    <svg
      aria-hidden="true"
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {paths[name]}
    </svg>
  );
}

type Section = "reports" | "users" | "articles" | "tickets";

const statusStyles: Record<string, string> = {
  Menunggu: "bg-amber-50 text-amber-700 ring-amber-200",
  Diproses: "bg-blue-50 text-blue-700 ring-blue-200",
  Selesai: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  Ditolak: "bg-red-50 text-red-700 ring-red-200",
  Aktif: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  Ditangguhkan: "bg-slate-100 text-slate-600 ring-slate-200",
  Published: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  Draft: "bg-slate-100 text-slate-600 ring-slate-200",
  Terbuka: "bg-blue-50 text-blue-700 ring-blue-200",
  Dijawab: "bg-emerald-50 text-emerald-700 ring-emerald-200",
};

const avatarColors = [
  "bg-blue-100 text-blue-700",
  "bg-violet-100 text-violet-700",
  "bg-emerald-100 text-emerald-700",
  "bg-rose-100 text-rose-700",
  "bg-amber-100 text-amber-700",
];

function Badge({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-bold ring-1 ring-inset ${className}`}
    >
      {children}
    </span>
  );
}

function Avatar({
  initials,
  color = "bg-blue-100 text-blue-700",
  size = "md",
}: {
  initials: string;
  color?: string;
  size?: "sm" | "md" | "lg";
}) {
  const sizes = { sm: "h-8 w-8 text-[10px]", md: "h-9 w-9 text-xs", lg: "h-10 w-10 text-xs" };
  return (
    <div
      className={`${sizes[size]} ${color} grid shrink-0 place-items-center rounded-full font-extrabold ring-2 ring-white`}
    >
      {initials}
    </div>
  );
}

function mapReportToUiStatus(r: Report): "Menunggu" | "Diproses" | "Selesai" | "Ditolak" {
  if (r.verificationStatus === "Menunggu Verifikasi") return "Menunggu";
  if (r.verificationStatus === "Ditolak") return "Ditolak";
  if (r.handlingStatus === "Selesai") return "Selesai";
  return "Diproses";
}

function getInitials(name: string): string {
  return (
    name
      .split(" ")
      .filter(Boolean)
      .map((p) => p[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "WW"
  );
}

export function AdminPanel() {
  const navigate = useNavigate();
  const { user, loggedIn, isAdmin, authReady, logout } = useAuth();
  const { refreshPublicReports, refreshCategories } = useReportData();

  const [section, setSection] = useState<Section>("reports");
  const [reportFilter, setReportFilter] = useState("Semua");
  const [query, setQuery] = useState("");
  const [noticeOpen, setNoticeOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [toast, setToast] = useState("");
  const [loading, setLoading] = useState(true);

  const [reports, setReports] = useState<Report[]>([]);
  const [users, setUsers] = useState<AdminUserRecord[]>([]);
  const [articles, setArticles] = useState<AdminArticleRecord[]>([]);
  const [tickets, setTickets] = useState<AdminTicketRecord[]>([]);

  // Modal state for creating article / adding user (Base v2)
  const [articleModalOpen, setArticleModalOpen] = useState(false);
  const [articleForm, setArticleForm] = useState({ title: "", category: "Edukasi Air", content: "", status: "Published", image: "" });
  const [userModalOpen, setUserModalOpen] = useState(false);
  const [userForm, setUserForm] = useState({ name: "", email: "", password: "", role: "user" });

  // === LANJUTAN CRUD ANGGOTA 1 (Users Edit & Delete) ===
  const [editingUser, setEditingUser] = useState<AdminUserRecord | null>(null);
  const [editUserForm, setEditUserForm] = useState({ name: "", role: "user", account_status: "Aktif" });

  // === LANJUTAN CRUD ANGGOTA 2 (Master Kategori C-R-U-D) ===
  const [categoriesModalOpen, setCategoriesModalOpen] = useState(false);
  const [categoriesList, setCategoriesList] = useState<CategoryItem[]>([]);
  const [loadingCategories, setLoadingCategories] = useState(false);
  const [editingCategoryId, setEditingCategoryId] = useState<number | null>(null);
  const [categoryForm, setCategoryForm] = useState({ name: "", description: "" });

  // === LANJUTAN CRUD ANGGOTA 5 (Tanggapan Admin C-R-U-D per Laporan) ===
  const [activeReportForResponses, setActiveReportForResponses] = useState<Report | null>(null);
  const [newResponseText, setNewResponseText] = useState("");
  const [editingResponseId, setEditingResponseId] = useState<number | null>(null);
  const [editingResponseText, setEditingResponseText] = useState("");

  // === LANJUTAN CRUD ANGGOTA 6 (Full Edit Artikel Modal) ===
  const [editingArticle, setEditingArticle] = useState<AdminArticleRecord | null>(null);
  const [editArticleForm, setEditArticleForm] = useState({ title: "", category: "Edukasi Air", content: "", status: "Published", image: "" });

  // === LANJUTAN CRUD ANGGOTA 7 (Full Edit & Delete Tiket Bantuan) ===
  const [editingTicket, setEditingTicket] = useState<AdminTicketRecord | null>(null);
  const [editTicketForm, setEditTicketForm] = useState({ subject: "", priority: "Sedang", status: "Terbuka" });
  const [crudBusy, setCrudBusy] = useState(false);

  const showToast = (message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(""), 2800);
  };

  useEffect(() => {
    if (!authReady) return;
    if (!loggedIn || !isAdmin) {
      navigate("/auth", { state: { redirectTo: "/admin" } });
    }
  }, [authReady, loggedIn, isAdmin, navigate]);

  const loadWorkspaceData = useCallback(async () => {
    if (!loggedIn || !isAdmin) return;
    setLoading(true);
    try {
      const [repData, userData, artData, tickData] = await Promise.all([
        adminVerificationService.fetchAllAdminReports(),
        authService.getAllUsers(),
        publicReportService.fetchArticles(),
        timelineResponseService.getTickets(),
      ]);
      setReports(Array.isArray(repData) ? repData : []);
      setUsers(Array.isArray(userData) ? userData : []);
      setArticles(Array.isArray(artData) ? artData : []);
      setTickets(Array.isArray(tickData) ? tickData : []);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Gagal memuat data dari server");
    } finally {
      setLoading(false);
    }
  }, [loggedIn, isAdmin]);

  useEffect(() => {
    if (authReady && loggedIn && isAdmin) {
      loadWorkspaceData();
    }
  }, [authReady, loggedIn, isAdmin, loadWorkspaceData]);

  const waitingCount = useMemo(
    () => reports.filter((r) => r.verificationStatus === "Menunggu Verifikasi").length,
    [reports]
  );
  const openTicketsCount = useMemo(
    () => tickets.filter((t) => t.status === "Terbuka").length,
    [tickets]
  );

  const navItems: { id: Section; label: string; icon: IconName; badge?: number }[] = [
    { id: "reports", label: "Kelola Laporan", icon: "report", badge: waitingCount || undefined },
    { id: "users", label: "Data Pengguna", icon: "users" },
    { id: "articles", label: "Kelola Artikel", icon: "article" },
    { id: "tickets", label: "Tiket Bantuan", icon: "ticket", badge: openTicketsCount || undefined },
  ];

  const mappedReports = useMemo(
    () =>
      reports.map((r, idx) => {
        const uiStatus = mapReportToUiStatus(r);
        const person = r.reporterName || r.userId;
        return {
          raw: r,
          id: r.id,
          title: r.title,
          person,
          initials: getInitials(person),
          color: avatarColors[idx % avatarColors.length],
          location: r.location,
          date: r.date,
          status: uiStatus,
          responseCount: r.adminResponseItems?.length ?? r.adminResponses.length,
        };
      }),
    [reports]
  );

  const filteredReports = useMemo(
    () =>
      mappedReports
        .filter((r) => reportFilter === "Semua" || r.status === reportFilter)
        .filter((r) =>
          `${r.id} ${r.title} ${r.person} ${r.location}`.toLowerCase().includes(query.toLowerCase())
        ),
    [mappedReports, reportFilter, query]
  );

  const handleApprove = async (reportId: string) => {
    try {
      const updated = await adminVerificationService.approveReport(reportId);
      setReports((prev) => prev.map((r) => (r.id === reportId ? updated : r)));
      refreshPublicReports();
      showToast(`${reportId} berhasil disetujui & dipublikasikan`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Gagal menyetujui laporan");
    }
  };

  const handleReject = async (reportId: string) => {
    const reason = window.prompt("Masukkan alasan penolakan laporan:");
    if (!reason || !reason.trim()) return;
    try {
      const updated = await adminVerificationService.rejectReport(reportId, reason.trim());
      setReports((prev) => prev.map((r) => (r.id === reportId ? updated : r)));
      refreshPublicReports();
      showToast(`${reportId} ditolak dengan alasan tercatat`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Gagal menolak laporan");
    }
  };

  const handleCycleHandlingStatus = async (report: Report) => {
    const nextStatus: HandlingStatus =
      report.handlingStatus === "Sedang Ditangani" ? "Selesai" : "Sedang Ditangani";
    try {
      const updated = await adminVerificationService.updateHandlingStatus(report.id, nextStatus);
      setReports((prev) => prev.map((r) => (r.id === report.id ? updated : r)));
      refreshPublicReports();
      showToast(`Status ${report.id} diperbarui menjadi ${nextStatus}`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Gagal memperbarui status penanganan");
    }
  };

  const handleToggleUserStatus = async (u: AdminUserRecord) => {
    const nextStatus = u.status === "Aktif" ? "Ditangguhkan" : "Aktif";
    try {
      await authService.updateUser(u.id, { account_status: nextStatus });
      setUsers((prev) => prev.map((item) => (item.id === u.id ? { ...item, status: nextStatus } : item)));
      showToast(`Status akun ${u.name} diubah menjadi ${nextStatus}`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Gagal mengubah status pengguna");
    }
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userForm.name.trim() || !userForm.email.trim() || userForm.password.length < 8) {
      showToast("Lengkapi nama, email valid, dan password minimal 8 karakter");
      return;
    }
    try {
      await authService.createUser({
        name: userForm.name.trim(),
        email: userForm.email.trim(),
        password: userForm.password,
        role: userForm.role,
      });
      setUserModalOpen(false);
      setUserForm({ name: "", email: "", password: "", role: "user" });
      await loadWorkspaceData();
      showToast("Pengguna baru berhasil ditambahkan");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Gagal menambah pengguna");
    }
  };

  const handleCreateArticle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!articleForm.title.trim()) {
      showToast("Judul artikel wajib diisi");
      return;
    }
    try {
      const created = await publicReportService.createArticle({
        title: articleForm.title.trim(),
        category: articleForm.category.trim() || "Edukasi Air",
        content: articleForm.content.trim(),
        status: articleForm.status,
        image:
          articleForm.image.trim() ||
          "https://images.unsplash.com/photo-1643216629413-a33aece1d915?auto=format&fit=crop&w=480&q=80",
      });
      setArticles((prev) => [created, ...prev]);
      setArticleModalOpen(false);
      setArticleForm({ title: "", category: "Edukasi Air", content: "", status: "Published", image: "" });
      showToast("Artikel baru berhasil disimpan");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Gagal menyimpan artikel");
    }
  };

  const handleToggleArticleStatus = async (art: AdminArticleRecord) => {
    const nextStatus = art.status === "Published" ? "Draft" : "Published";
    try {
      const updated = await publicReportService.updateArticle(art.id, { status: nextStatus });
      setArticles((prev) => prev.map((a) => (a.id === art.id ? updated : a)));
      showToast(`Status artikel diubah ke ${nextStatus}`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Gagal mengubah artikel");
    }
  };

  const handleDeleteArticle = async (art: AdminArticleRecord) => {
    if (!window.confirm(`Hapus artikel "${art.title}"?`)) return;
    try {
      await publicReportService.deleteArticle(art.id);
      setArticles((prev) => prev.filter((a) => a.id !== art.id));
      showToast("Artikel berhasil dihapus");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Gagal menghapus artikel");
    }
  };

  const handleResolveTicket = async (ticket: AdminTicketRecord) => {
    const nextStatus = ticket.status === "Dijawab" ? "Terbuka" : "Dijawab";
    try {
      const updated = await timelineResponseService.updateTicket(ticket.id, { status: nextStatus });
      setTickets((prev) => prev.map((t) => (t.id === ticket.id ? updated : t)));
      showToast(`Tiket ${ticket.id} diperbarui menjadi ${nextStatus}`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Gagal memperbarui tiket");
    }
  };

  // =========================================================================
  // LANJUTAN HANDLER CRUD ANGGOTA 1: Edit Penuh & Hapus Pengguna
  // =========================================================================
  const openEditUserModal = (u: AdminUserRecord) => {
    setEditingUser(u);
    setEditUserForm({ name: u.name, role: u.role, account_status: u.status });
  };

  const handleSaveEditUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser || !editUserForm.name.trim()) {
      showToast("Nama pengguna wajib diisi");
      return;
    }
    setCrudBusy(true);
    try {
      await authService.updateUser(editingUser.id, {
        name: editUserForm.name.trim(),
        role: editUserForm.role,
        account_status: editUserForm.account_status,
      });
      setEditingUser(null);
      await loadWorkspaceData();
      showToast("Data pengguna berhasil diperbarui");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Gagal memperbarui pengguna");
    } finally {
      setCrudBusy(false);
    }
  };

  const handleDeleteUser = async (u: AdminUserRecord) => {
    if (u.id === user?.id) {
      showToast("Tidak dapat menghapus akun admin yang sedang login");
      return;
    }
    if (!window.confirm(`Hapus pengguna "${u.name}" (${u.email})? Seluruh laporannya juga akan terhapus.`)) {
      return;
    }
    setCrudBusy(true);
    try {
      await authService.deleteUser(u.id);
      await loadWorkspaceData();
      showToast(`Pengguna ${u.name} berhasil dihapus`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Gagal menghapus pengguna");
    } finally {
      setCrudBusy(false);
    }
  };

  // =========================================================================
  // LANJUTAN HANDLER CRUD ANGGOTA 2: Master Kategori (C-R-U-D)
  // =========================================================================
  const loadCategoriesModalData = async () => {
    setLoadingCategories(true);
    try {
      const data = await categoryService.getAllCategories();
      setCategoriesList(Array.isArray(data) ? data : []);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Gagal memuat daftar kategori");
    } finally {
      setLoadingCategories(false);
    }
  };

  const openCategoriesModal = () => {
    setCategoriesModalOpen(true);
    setEditingCategoryId(null);
    setCategoryForm({ name: "", description: "" });
    loadCategoriesModalData();
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!categoryForm.name.trim() || !categoryForm.description.trim()) {
      showToast("Nama dan deskripsi kategori wajib diisi");
      return;
    }
    setCrudBusy(true);
    try {
      if (editingCategoryId !== null) {
        await categoryService.updateCategory(
          editingCategoryId,
          categoryForm.name.trim(),
          categoryForm.description.trim()
        );
        showToast("Kategori berhasil diperbarui");
      } else {
        await categoryService.createCategory(
          categoryForm.name.trim(),
          categoryForm.description.trim()
        );
        showToast("Kategori baru berhasil ditambahkan");
      }
      setEditingCategoryId(null);
      setCategoryForm({ name: "", description: "" });
      await loadCategoriesModalData();
      refreshCategories();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Gagal menyimpan kategori");
    } finally {
      setCrudBusy(false);
    }
  };

  const handleDeleteCategory = async (cat: CategoryItem) => {
    if (!window.confirm(`Hapus kategori "${cat.name}"?`)) return;
    setCrudBusy(true);
    try {
      await categoryService.deleteCategory(cat.id);
      await loadCategoriesModalData();
      refreshCategories();
      showToast(`Kategori "${cat.name}" berhasil dihapus`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Kategori masih dipakai laporan aktif");
    } finally {
      setCrudBusy(false);
    }
  };

  // =========================================================================
  // LANJUTAN HANDLER CRUD ANGGOTA 5 (Fadil): Tanggapan Admin (C-R-U-D)
  // =========================================================================
  const syncSingleReport = (updated: Report) => {
    setReports((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
    setActiveReportForResponses((cur) => (cur && cur.id === updated.id ? updated : cur));
  };

  const handleAddReportResponse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeReportForResponses || !newResponseText.trim()) return;
    setCrudBusy(true);
    try {
      const updated = await timelineResponseService.addAdminResponse(
        activeReportForResponses.id,
        newResponseText.trim()
      );
      syncSingleReport(updated);
      setNewResponseText("");
      showToast("Tanggapan admin berhasil ditambahkan");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Gagal menambahkan tanggapan");
    } finally {
      setCrudBusy(false);
    }
  };

  const handleSaveEditReportResponse = async (responseId: number) => {
    if (!activeReportForResponses || !editingResponseText.trim()) return;
    setCrudBusy(true);
    try {
      const updated = await timelineResponseService.updateAdminResponse(
        activeReportForResponses.id,
        responseId,
        editingResponseText.trim()
      );
      syncSingleReport(updated);
      setEditingResponseId(null);
      setEditingResponseText("");
      showToast("Tanggapan admin berhasil diperbarui");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Gagal memperbarui tanggapan");
    } finally {
      setCrudBusy(false);
    }
  };

  const handleDeleteReportResponse = async (responseId: number) => {
    if (!activeReportForResponses) return;
    if (!window.confirm("Hapus tanggapan admin ini?")) return;
    setCrudBusy(true);
    try {
      const updated = await timelineResponseService.deleteAdminResponse(
        activeReportForResponses.id,
        responseId
      );
      syncSingleReport(updated);
      showToast("Tanggapan admin berhasil dihapus");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Gagal menghapus tanggapan");
    } finally {
      setCrudBusy(false);
    }
  };

  // =========================================================================
  // LANJUTAN HANDLER CRUD ANGGOTA 6: Full Edit Artikel Edukasi
  // =========================================================================
  const openEditArticleModal = (art: AdminArticleRecord) => {
    setEditingArticle(art);
    setEditArticleForm({
      title: art.title,
      category: art.category,
      content: art.content || "",
      status: art.status,
      image: art.image,
    });
  };

  const handleSaveEditArticle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingArticle || !editArticleForm.title.trim()) {
      showToast("Judul artikel wajib diisi");
      return;
    }
    setCrudBusy(true);
    try {
      const updated = await publicReportService.updateArticle(editingArticle.id, {
        title: editArticleForm.title.trim(),
        category: editArticleForm.category.trim() || "Edukasi Air",
        content: editArticleForm.content.trim(),
        status: editArticleForm.status,
        image: editArticleForm.image.trim() || editingArticle.image,
      });
      setArticles((prev) => prev.map((a) => (a.id === updated.id ? updated : a)));
      setEditingArticle(null);
      showToast("Artikel berhasil diperbarui");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Gagal memperbarui artikel");
    } finally {
      setCrudBusy(false);
    }
  };

  // =========================================================================
  // LANJUTAN HANDLER CRUD ANGGOTA 7: Full Edit & Hapus Tiket Bantuan
  // =========================================================================
  const openEditTicketModal = (ticket: AdminTicketRecord) => {
    setEditingTicket(ticket);
    setEditTicketForm({
      subject: ticket.subject,
      priority: ticket.priority,
      status: ticket.status,
    });
  };

  const handleSaveEditTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTicket || !editTicketForm.subject.trim()) {
      showToast("Subjek tiket wajib diisi");
      return;
    }
    setCrudBusy(true);
    try {
      const updated = await timelineResponseService.updateTicket(editingTicket.id, {
        subject: editTicketForm.subject.trim(),
        priority: editTicketForm.priority,
        status: editTicketForm.status,
      });
      setTickets((prev) => prev.map((t) => (t.id === editingTicket.id ? updated : t)));
      setEditingTicket(null);
      showToast(`Tiket ${editingTicket.id} berhasil diperbarui`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Gagal memperbarui tiket");
    } finally {
      setCrudBusy(false);
    }
  };

  const handleDeleteTicket = async (ticket: AdminTicketRecord) => {
    if (!window.confirm(`Hapus tiket bantuan ${ticket.id}?`)) return;
    setCrudBusy(true);
    try {
      await timelineResponseService.deleteTicket(ticket.id);
      setTickets((prev) => prev.filter((t) => t.id !== ticket.id));
      showToast(`Tiket ${ticket.id} berhasil dihapus`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Gagal menghapus tiket");
    } finally {
      setCrudBusy(false);
    }
  };

  const exportData = () => {
    const rows = [
      "ID,Judul,Pelapor,Lokasi,Tanggal,Status",
      ...mappedReports.map((r) =>
        [r.id, r.title, r.person, r.location, r.date, r.status].map((v) => `"${v}"`).join(",")
      ),
    ];
    const url = URL.createObjectURL(new Blob([rows.join("\n")], { type: "text/csv" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "waterwatch-laporan.csv";
    a.click();
    URL.revokeObjectURL(url);
    showToast("Data laporan berhasil diekspor");
  };

  if (!authReady || !loggedIn || !isAdmin) return null;

  const adminInitials = getInitials(user?.name || "Admin Pusat");

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900">
      <aside className="fixed inset-y-0 left-0 z-30 flex w-[252px] flex-col border-r border-slate-200 bg-white px-4 py-5">
        <div className="flex items-center gap-3 px-2">
          <div className="grid h-10 w-10 place-items-center rounded-[14px] bg-blue-600 text-white shadow-lg shadow-blue-200">
            <Icon name="drop" size={23} />
          </div>
          <div>
            <div className="text-[18px] font-extrabold tracking-[-0.035em] text-slate-900">
              Water<span className="text-blue-600">Watch</span>
            </div>
            <span className="mt-0.5 inline-flex rounded-md bg-blue-50 px-1.5 py-0.5 text-[8px] font-extrabold uppercase tracking-[.12em] text-blue-700">
              Admin Workspace
            </span>
          </div>
        </div>

        <div className="mt-9 px-3 text-[10px] font-extrabold uppercase tracking-[.16em] text-slate-400">
          Menu Utama
        </div>
        <nav className="mt-3 space-y-1.5">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setSection(item.id)}
              className={`group flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-[13px] font-semibold transition ${
                section === item.id
                  ? "bg-blue-600 text-white shadow-md shadow-blue-200"
                  : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
              }`}
            >
              <Icon
                name={item.icon}
                size={19}
                className={
                  section === item.id ? "text-white" : "text-slate-400 group-hover:text-blue-600"
                }
              />
              <span className="flex-1">{item.label}</span>
              {item.badge !== undefined && (
                <span
                  className={`grid min-w-6 place-items-center rounded-full px-1.5 py-0.5 text-[10px] font-extrabold ${
                    section === item.id ? "bg-white/20 text-white" : "bg-blue-50 text-blue-700"
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          ))}
        </nav>

        <div className="mt-auto rounded-2xl border border-blue-100 bg-blue-50/70 p-3.5">
          <div className="mb-2 grid h-8 w-8 place-items-center rounded-lg bg-white text-blue-600 shadow-sm">
            <Icon name="help" size={17} />
          </div>
          <div className="text-xs font-bold text-slate-800">Halaman Publik</div>
          <p className="mt-1 text-[10px] leading-relaxed text-slate-500">
            Lihat tampilan laporan terverifikasi untuk masyarakat.
          </p>
          <button
            onClick={() => navigate("/")}
            className="mt-3 text-[10px] font-extrabold text-blue-700 hover:text-blue-800"
          >
            Buka Beranda Publik <span className="ml-1">→</span>
          </button>
        </div>
        <div className="mt-4 flex items-center gap-3 border-t border-slate-100 px-2 pt-4">
          <Avatar initials={adminInitials} color="bg-slate-900 text-white" />
          <div className="min-w-0 flex-1">
            <div className="truncate text-xs font-bold">{user?.name}</div>
            <div className="truncate text-[10px] text-slate-400">{user?.email}</div>
          </div>
          <Icon name="dots" size={17} className="text-slate-400" />
        </div>
      </aside>

      <div className="ml-[252px] min-w-[960px]">
        <header className="sticky top-0 z-20 flex h-[72px] items-center justify-between border-b border-slate-200 bg-white/95 px-8 backdrop-blur">
          <div className="relative w-[470px]">
            <Icon
              name="search"
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onFocus={() => section !== "reports" && setSection("reports")}
              className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 pl-11 pr-16 text-xs outline-none transition placeholder:text-slate-400 focus:border-blue-300 focus:bg-white focus:ring-4 focus:ring-blue-50"
              placeholder="Cari laporan, pengguna, artikel, atau tiket..."
            />
            <span className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md border border-slate-200 bg-white px-1.5 py-0.5 text-[9px] font-bold text-slate-400">
              ⌘ K
            </span>
          </div>
          <div className="flex items-center gap-3">
            <div className="relative">
              <button
                aria-label="Notifikasi"
                onClick={() => {
                  setNoticeOpen(!noticeOpen);
                  setProfileOpen(false);
                }}
                className="relative grid h-10 w-10 place-items-center rounded-xl border border-slate-200 bg-white text-slate-500 hover:bg-slate-50"
              >
                <Icon name="bell" size={18} />
                {(waitingCount > 0 || openTicketsCount > 0) && (
                  <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-red-500 ring-2 ring-white" />
                )}
              </button>
              {noticeOpen && (
                <div className="absolute right-0 top-12 w-80 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xl">
                  <div className="mb-3 flex items-center justify-between">
                    <b className="text-sm">Notifikasi</b>
                    <button
                      onClick={() => loadWorkspaceData()}
                      className="text-[10px] font-bold text-blue-600"
                    >
                      Muat ulang
                    </button>
                  </div>
                  <div className="rounded-xl bg-blue-50 p-3 text-xs leading-relaxed text-slate-600">
                    <b className="text-slate-800">Antrean verifikasi</b>
                    <br />
                    {waitingCount} laporan sedang menunggu proses verifikasi.
                  </div>
                  <div className="mt-2 rounded-xl p-3 text-xs leading-relaxed text-slate-600">
                    <b className="text-slate-800">Tiket bantuan aktif</b>
                    <br />
                    {openTicketsCount} tiket berstatus terbuka.
                  </div>
                </div>
              )}
            </div>
            <div className="h-7 w-px bg-slate-200" />
            <div className="relative">
              <button
                onClick={() => {
                  setProfileOpen(!profileOpen);
                  setNoticeOpen(false);
                }}
                className="flex items-center gap-3 rounded-xl p-1.5 pr-3 hover:bg-slate-50"
              >
                <Avatar initials={adminInitials} color="bg-blue-600 text-white" />
                <div className="text-left">
                  <div className="text-xs font-bold text-slate-800">{user?.name}</div>
                  <div className="text-[9px] text-slate-400">Administrator</div>
                </div>
                <Icon name="chevron" size={14} className="rotate-90 text-slate-400" />
              </button>
              {profileOpen && (
                <div className="absolute right-0 top-13 w-52 rounded-xl border border-slate-200 bg-white p-2 shadow-xl">
                  <button
                    onClick={() => {
                      setProfileOpen(false);
                      navigate("/");
                    }}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs text-slate-600 hover:bg-slate-50"
                  >
                    <Icon name="settings" size={15} /> Halaman Publik
                  </button>
                  <button
                    onClick={() => {
                      logout();
                      navigate("/");
                    }}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs text-red-600 hover:bg-red-50"
                  >
                    <Icon name="logout" size={15} /> Keluar
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-[1440px] p-8">
          <section className="relative overflow-hidden rounded-[22px] border border-blue-100 bg-[#F0F7FF] px-7 py-6">
            <div className="absolute -right-10 -top-16 h-48 w-48 rounded-full border-[24px] border-blue-100/60" />
            <div className="absolute right-36 top-12 h-16 w-16 rounded-full border-[12px] border-sky-100/80" />
            <div className="relative flex items-center justify-between">
              <div>
                <div className="mb-2 flex items-center gap-2 text-[10px] font-extrabold uppercase tracking-[.15em] text-blue-600">
                  <span className="h-1.5 w-1.5 rounded-full bg-blue-600" /> Pusat Kendali
                  Administrasi
                </div>
                <h1 className="text-[25px] font-extrabold tracking-[-0.035em] text-slate-900">
                  Dashboard Administrasi WaterWatch
                </h1>
                <p className="mt-1.5 text-xs text-slate-500">
                  Pantau laporan, kelola pengguna, dan tanggapi kebutuhan komunitas dari satu
                  tempat.
                </p>
              </div>
              <div className="flex items-center gap-2.5">
                <button
                  onClick={openCategoriesModal}
                  className="flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-xs font-bold text-slate-700 shadow-sm transition hover:border-blue-200 hover:text-blue-700"
                >
                  <Icon name="tag" size={15} /> Kategori
                </button>
                <button
                  onClick={exportData}
                  className="flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-xs font-bold text-slate-700 shadow-sm transition hover:border-blue-200 hover:text-blue-700"
                >
                  <Icon name="download" size={16} /> Export Data
                </button>
                <button
                  onClick={() => {
                    setSection("articles");
                    setArticleModalOpen(true);
                  }}
                  className="flex h-10 items-center gap-2 rounded-xl bg-blue-600 px-4 text-xs font-bold text-white shadow-md shadow-blue-200 transition hover:bg-blue-700"
                >
                  <Icon name="plus" size={16} /> Buat Artikel Baru
                </button>
              </div>
            </div>
          </section>

          <section className="mt-5 grid grid-cols-4 gap-4">
            {[
              {
                label: "Total Laporan",
                value: String(reports.length),
                note: `${waitingCount} menunggu verifikasi`,
                icon: "report" as IconName,
                bg: "bg-blue-50 text-blue-600",
                trend: "text-emerald-600",
              },
              {
                label: "Pengguna Terdaftar",
                value: String(users.length),
                note: `${users.filter((u) => u.status === "Aktif").length} akun aktif`,
                icon: "users" as IconName,
                bg: "bg-sky-50 text-sky-600",
                trend: "text-emerald-600",
              },
              {
                label: "Artikel Terbit",
                value: String(articles.filter((a) => a.status === "Published").length),
                note: `${articles.filter((a) => a.status === "Draft").length} dalam draf`,
                icon: "article" as IconName,
                bg: "bg-emerald-50 text-emerald-600",
                trend: "text-slate-400",
              },
              {
                label: "Tiket Bantuan Aktif",
                value: String(openTicketsCount),
                note: `${tickets.length} total tiket`,
                icon: "ticket" as IconName,
                bg: "bg-amber-50 text-amber-600",
                trend: "text-amber-600",
              },
            ].map((kpi) => (
              <div
                key={kpi.label}
                className="rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_2px_10px_rgba(15,23,42,.025)]"
              >
                <div className="flex items-start justify-between">
                  <div className={`grid h-10 w-10 place-items-center rounded-xl ${kpi.bg}`}>
                    <Icon name={kpi.icon} size={19} />
                  </div>
                  <span className="flex items-center gap-1 rounded-lg bg-slate-50 px-2 py-1 text-[9px] font-bold text-slate-400">
                    <Icon name="trend" size={11} /> Live DB
                  </span>
                </div>
                <div className="mt-4 text-[26px] font-extrabold tracking-[-.04em] text-slate-900">
                  {kpi.value}
                </div>
                <div className="mt-0.5 flex items-center justify-between">
                  <span className="text-[11px] font-semibold text-slate-500">{kpi.label}</span>
                  <span className={`text-[9px] font-bold ${kpi.trend}`}>{kpi.note}</span>
                </div>
              </div>
            ))}
          </section>

          <div className="mt-6 rounded-[22px] border border-slate-200 bg-white shadow-[0_4px_18px_rgba(15,23,42,.035)]">
            <div className="flex items-center gap-1 border-b border-slate-200 px-5 pt-2">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => setSection(item.id)}
                  className={`relative flex items-center gap-2 px-4 py-4 text-xs font-bold transition ${
                    section === item.id ? "text-blue-700" : "text-slate-400 hover:text-slate-700"
                  }`}
                >
                  <Icon name={item.icon} size={16} />
                  {item.label}
                  {section === item.id && (
                    <span className="absolute inset-x-3 bottom-0 h-0.5 rounded-full bg-blue-600" />
                  )}
                </button>
              ))}
            </div>
            {loading ? (
              <div className="py-16 text-center text-xs text-slate-400">
                Memuat data dari database WaterWatch...
              </div>
            ) : (
              <>
                {section === "reports" && (
                  <ReportsSection
                    allCount={mappedReports.length}
                    counts={{
                      Semua: mappedReports.length,
                      Menunggu: mappedReports.filter((r) => r.status === "Menunggu").length,
                      Diproses: mappedReports.filter((r) => r.status === "Diproses").length,
                      Selesai: mappedReports.filter((r) => r.status === "Selesai").length,
                      Ditolak: mappedReports.filter((r) => r.status === "Ditolak").length,
                    }}
                    reports={filteredReports}
                    filter={reportFilter}
                    setFilter={setReportFilter}
                    onApprove={handleApprove}
                    onReject={handleReject}
                    onUpdateStatus={handleCycleHandlingStatus}
                    onOpenResponses={(rep) => {
                      setActiveReportForResponses(rep);
                      setEditingResponseId(null);
                      setNewResponseText("");
                    }}
                    onOpenCategories={openCategoriesModal}
                  />
                )}
                {section === "users" && (
                  <UsersSection
                    users={users}
                    currentAdminId={user?.id}
                    onAddClick={() => setUserModalOpen(true)}
                    onToggleStatus={handleToggleUserStatus}
                    onEdit={openEditUserModal}
                    onDelete={handleDeleteUser}
                  />
                )}
                {section === "articles" && (
                  <ArticlesSection
                    articles={articles}
                    onAddClick={() => setArticleModalOpen(true)}
                    onToggleStatus={handleToggleArticleStatus}
                    onEdit={openEditArticleModal}
                    onDelete={handleDeleteArticle}
                  />
                )}
                {section === "tickets" && (
                  <TicketsSection
                    tickets={tickets}
                    onResolve={handleResolveTicket}
                    onEdit={openEditTicketModal}
                    onDelete={handleDeleteTicket}
                  />
                )}
              </>
            )}
          </div>
          <footer className="flex items-center justify-between px-1 py-6 text-[10px] text-slate-400">
            <span>© 2026 WaterWatch Indonesia · Admin Console</span>
            <span>
              Terhubung ke Backend Microservices{" "}
              <span className="ml-1 inline-block h-1.5 w-1.5 rounded-full bg-emerald-500" />
            </span>
          </footer>
        </main>
      </div>

      {/* Modal Tambah Artikel */}
      {articleModalOpen && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-slate-900/40 p-4">
          <form
            onSubmit={handleCreateArticle}
            className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl"
          >
            <h3 className="text-base font-extrabold text-slate-900">Buat Artikel Baru</h3>
            <div className="mt-4 space-y-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-600">Judul Artikel</label>
                <input
                  value={articleForm.title}
                  onChange={(e) => setArticleForm({ ...articleForm, title: e.target.value })}
                  className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3 text-xs outline-none focus:border-blue-400"
                  placeholder="Contoh: Cara Menjaga Kebersihan Saluran Air"
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600">Kategori</label>
                  <input
                    value={articleForm.category}
                    onChange={(e) => setArticleForm({ ...articleForm, category: e.target.value })}
                    className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3 text-xs outline-none focus:border-blue-400"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600">Status</label>
                  <select
                    value={articleForm.status}
                    onChange={(e) => setArticleForm({ ...articleForm, status: e.target.value })}
                    className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3 text-xs outline-none focus:border-blue-400"
                  >
                    <option value="Published">Published</option>
                    <option value="Draft">Draft</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-600">URL Gambar (Opsional)</label>
                <input
                  value={articleForm.image}
                  onChange={(e) => setArticleForm({ ...articleForm, image: e.target.value })}
                  className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3 text-xs outline-none focus:border-blue-400"
                  placeholder="https://..."
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-600">Isi / Ringkasan Artikel</label>
                <textarea
                  rows={4}
                  value={articleForm.content}
                  onChange={(e) => setArticleForm({ ...articleForm, content: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-200 p-3 text-xs outline-none focus:border-blue-400"
                  placeholder="Tulis isi artikel edukasi yang akan dibaca pengguna di Dashboard & halaman Artikel..."
                />
              </div>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setArticleModalOpen(false)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600"
              >
                Batal
              </button>
              <button
                type="submit"
                className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white hover:bg-blue-700"
              >
                Simpan Artikel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Modal Tambah Pengguna */}
      {userModalOpen && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-slate-900/40 p-4">
          <form
            onSubmit={handleCreateUser}
            className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl"
          >
            <h3 className="text-base font-extrabold text-slate-900">Tambah Pengguna Baru</h3>
            <div className="mt-4 space-y-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-600">Nama Lengkap</label>
                <input
                  value={userForm.name}
                  onChange={(e) => setUserForm({ ...userForm, name: e.target.value })}
                  className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3 text-xs outline-none focus:border-blue-400"
                  required
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-600">Email</label>
                <input
                  type="email"
                  value={userForm.email}
                  onChange={(e) => setUserForm({ ...userForm, email: e.target.value })}
                  className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3 text-xs outline-none focus:border-blue-400"
                  required
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-600">Password (min. 8 karakter)</label>
                <input
                  type="password"
                  value={userForm.password}
                  onChange={(e) => setUserForm({ ...userForm, password: e.target.value })}
                  className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3 text-xs outline-none focus:border-blue-400"
                  required
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-600">Peran / Role</label>
                <select
                  value={userForm.role}
                  onChange={(e) => setUserForm({ ...userForm, role: e.target.value })}
                  className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3 text-xs outline-none focus:border-blue-400"
                >
                  <option value="user">Pelapor (User)</option>
                  <option value="admin">Administrator (Admin)</option>
                </select>
              </div>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setUserModalOpen(false)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600"
              >
                Batal
              </button>
              <button
                type="submit"
                className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white hover:bg-blue-700"
              >
                Simpan Pengguna
              </button>
            </div>
          </form>
        </div>
      )}

      {/* === MODAL EDIT PENGGUNA (CRUD Anggota 1) === */}
      {editingUser && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-slate-900/40 p-4">
          <form
            onSubmit={handleSaveEditUser}
            className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl"
          >
            <h3 className="text-base font-extrabold text-slate-900">Edit Data Pengguna</h3>
            <p className="mt-0.5 text-[11px] text-slate-400">{editingUser.email}</p>
            <div className="mt-4 space-y-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-600">Nama Lengkap</label>
                <input
                  value={editUserForm.name}
                  onChange={(e) => setEditUserForm({ ...editUserForm, name: e.target.value })}
                  className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3 text-xs outline-none focus:border-blue-400"
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600">Peran / Role</label>
                  <select
                    value={editUserForm.role}
                    onChange={(e) => setEditUserForm({ ...editUserForm, role: e.target.value })}
                    className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3 text-xs outline-none focus:border-blue-400"
                  >
                    <option value="user">Pelapor (User)</option>
                    <option value="admin">Administrator (Admin)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600">Status Akun</label>
                  <select
                    value={editUserForm.account_status}
                    onChange={(e) => setEditUserForm({ ...editUserForm, account_status: e.target.value })}
                    className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3 text-xs outline-none focus:border-blue-400"
                  >
                    <option value="Aktif">Aktif</option>
                    <option value="Ditangguhkan">Ditangguhkan</option>
                  </select>
                </div>
              </div>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingUser(null)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={crudBusy}
                className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white hover:bg-blue-700"
              >
                Simpan Perubahan
              </button>
            </div>
          </form>
        </div>
      )}

      {/* === MODAL KELOLA MASTER KATEGORI (CRUD Anggota 2) === */}
      {categoriesModalOpen && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-slate-900/40 p-4">
          <div className="w-full max-w-2xl rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-base font-extrabold text-slate-900">Kelola Master Kategori Laporan</h3>
                <p className="mt-0.5 text-[11px] text-slate-400">
                  Tambah, ubah, atau hapus kategori masalah air & sanitasi untuk formulir pelaporan.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCategoriesModalOpen(false)}
                className="rounded-lg px-2.5 py-1 text-xs font-bold text-slate-400 hover:bg-slate-100"
              >
                Tutup
              </button>
            </div>

            <form
              onSubmit={handleSaveCategory}
              className="mt-4 rounded-xl border border-blue-100 bg-blue-50/40 p-4"
            >
              <div className="text-[11px] font-extrabold text-blue-700">
                {editingCategoryId !== null ? `Edit Kategori #${editingCategoryId}` : "Tambah Kategori Baru"}
              </div>
              <div className="mt-2 grid grid-cols-[1fr_1.6fr] gap-2.5">
                <input
                  value={categoryForm.name}
                  onChange={(e) => setCategoryForm({ ...categoryForm, name: e.target.value })}
                  placeholder="Nama kategori (mis. Sumur Warga)"
                  className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-xs outline-none focus:border-blue-400"
                  required
                />
                <input
                  value={categoryForm.description}
                  onChange={(e) => setCategoryForm({ ...categoryForm, description: e.target.value })}
                  placeholder="Deskripsi singkat kategori..."
                  className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-xs outline-none focus:border-blue-400"
                  required
                />
              </div>
              <div className="mt-2.5 flex justify-end gap-2">
                {editingCategoryId !== null && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingCategoryId(null);
                      setCategoryForm({ name: "", description: "" });
                    }}
                    className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-[11px] font-bold text-slate-600"
                  >
                    Batal Edit
                  </button>
                )}
                <button
                  type="submit"
                  disabled={crudBusy}
                  className="flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-1.5 text-[11px] font-bold text-white hover:bg-blue-700"
                >
                  <Icon name={editingCategoryId !== null ? "check" : "plus"} size={13} />
                  {editingCategoryId !== null ? "Simpan Perubahan" : "Tambah Kategori"}
                </button>
              </div>
            </form>

            <div className="mt-4 max-h-64 overflow-y-auto rounded-xl border border-slate-200">
              {loadingCategories ? (
                <div className="py-10 text-center text-xs text-slate-400">Memuat kategori...</div>
              ) : (
                <table className="w-full">
                  <thead className="bg-slate-50 text-left text-[9px] font-extrabold uppercase tracking-wider text-slate-400">
                    <tr>
                      <th className="px-4 py-2.5">Nama Kategori</th>
                      <th className="px-3 py-2.5">Deskripsi</th>
                      <th className="w-[120px] px-4 py-2.5 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {categoriesList.map((cat) => (
                      <tr key={cat.id} className="hover:bg-slate-50/70">
                        <td className="px-4 py-3 text-xs font-bold text-slate-800">{cat.name}</td>
                        <td className="px-3 py-3 text-[11px] text-slate-500">{cat.description}</td>
                        <td className="px-4 py-3 text-right">
                          <div className="inline-flex gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingCategoryId(cat.id);
                                setCategoryForm({ name: cat.name, description: cat.description });
                              }}
                              className="rounded-lg border border-slate-200 px-2 py-1 text-[10px] font-bold text-slate-600 hover:text-blue-700"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              disabled={crudBusy}
                              onClick={() => handleDeleteCategory(cat)}
                              className="rounded-lg border border-red-200 px-2 py-1 text-[10px] font-bold text-red-600 hover:bg-red-50"
                            >
                              Hapus
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                    {!categoriesList.length && (
                      <tr>
                        <td colSpan={3} className="py-8 text-center text-xs text-slate-400">
                          Belum ada kategori.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
      )}

      {/* === MODAL TANGGAPAN ADMIN (CRUD Anggota 5 - Fadil) === */}
      {activeReportForResponses && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-slate-900/40 p-4">
          <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between">
              <div>
                <div className="text-[10px] font-extrabold text-blue-600">
                  {activeReportForResponses.id}
                </div>
                <h3 className="text-base font-extrabold text-slate-900">
                  Tanggapan Admin — {activeReportForResponses.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveReportForResponses(null)}
                className="rounded-lg px-2 py-1 text-xs font-bold text-slate-400 hover:bg-slate-100"
              >
                Tutup
              </button>
            </div>

            <div className="mt-4 max-h-60 space-y-2.5 overflow-y-auto pr-1">
              {(activeReportForResponses.adminResponseItems || []).length === 0 ? (
                <p className="rounded-xl bg-slate-50 p-4 text-center text-xs text-slate-400">
                  Belum ada tanggapan resmi Admin pada laporan ini.
                </p>
              ) : (
                (activeReportForResponses.adminResponseItems || []).map((item) => (
                  <div
                    key={item.id}
                    className="rounded-xl border border-slate-200 bg-slate-50/70 p-3"
                  >
                    {editingResponseId === item.id ? (
                      <div className="space-y-2">
                        <textarea
                          value={editingResponseText}
                          onChange={(e) => setEditingResponseText(e.target.value)}
                          rows={2}
                          className="w-full rounded-lg border border-blue-300 bg-white p-2 text-xs outline-none"
                        />
                        <div className="flex justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => setEditingResponseId(null)}
                            className="rounded-lg border border-slate-200 px-2.5 py-1 text-[10px] font-bold text-slate-600"
                          >
                            Batal
                          </button>
                          <button
                            type="button"
                            disabled={crudBusy}
                            onClick={() => handleSaveEditReportResponse(item.id)}
                            className="rounded-lg bg-blue-600 px-2.5 py-1 text-[10px] font-bold text-white"
                          >
                            Simpan
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <p className="text-xs leading-relaxed text-slate-700">{item.text}</p>
                        <div className="mt-2 flex items-center justify-between">
                          <span className="text-[10px] text-slate-400">{item.createdAt}</span>
                          <div className="flex gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingResponseId(item.id);
                                setEditingResponseText(item.text);
                              }}
                              className="rounded-md bg-white px-2 py-1 text-[10px] font-bold text-blue-600 ring-1 ring-slate-200 hover:bg-blue-50"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              disabled={crudBusy}
                              onClick={() => handleDeleteReportResponse(item.id)}
                              className="rounded-md bg-white px-2 py-1 text-[10px] font-bold text-red-600 ring-1 ring-slate-200 hover:bg-red-50"
                            >
                              Hapus
                            </button>
                          </div>
                        </div>
                      </>
                    )}
                  </div>
                ))
              )}
            </div>

            <form
              onSubmit={handleAddReportResponse}
              className="mt-4 space-y-2 border-t border-slate-100 pt-4"
            >
              <label className="block text-[11px] font-bold text-slate-600">
                Tambah Tanggapan Baru
              </label>
              <textarea
                value={newResponseText}
                onChange={(e) => setNewResponseText(e.target.value)}
                rows={2}
                placeholder="Tulis tanggapan atau tindak lanjut resmi untuk pelapor..."
                className="w-full rounded-xl border border-slate-200 p-2.5 text-xs outline-none focus:border-blue-400"
                required
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setActiveReportForResponses(null)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600"
                >
                  Tutup
                </button>
                <button
                  type="submit"
                  disabled={crudBusy}
                  className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white hover:bg-blue-700"
                >
                  Kirim Tanggapan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* === MODAL EDIT PENUH ARTIKEL (CRUD Anggota 6) === */}
      {editingArticle && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-slate-900/40 p-4">
          <form
            onSubmit={handleSaveEditArticle}
            className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl"
          >
            <h3 className="text-base font-extrabold text-slate-900">Edit Artikel Edukasi</h3>
            <div className="mt-4 space-y-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-600">Judul Artikel</label>
                <input
                  value={editArticleForm.title}
                  onChange={(e) => setEditArticleForm({ ...editArticleForm, title: e.target.value })}
                  className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3 text-xs outline-none focus:border-blue-400"
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600">Kategori</label>
                  <input
                    value={editArticleForm.category}
                    onChange={(e) =>
                      setEditArticleForm({ ...editArticleForm, category: e.target.value })
                    }
                    className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3 text-xs outline-none focus:border-blue-400"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600">Status</label>
                  <select
                    value={editArticleForm.status}
                    onChange={(e) =>
                      setEditArticleForm({ ...editArticleForm, status: e.target.value })
                    }
                    className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3 text-xs outline-none focus:border-blue-400"
                  >
                    <option value="Published">Published</option>
                    <option value="Draft">Draft</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-600">URL Gambar</label>
                <input
                  value={editArticleForm.image}
                  onChange={(e) =>
                    setEditArticleForm({ ...editArticleForm, image: e.target.value })
                  }
                  className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3 text-xs outline-none focus:border-blue-400"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-600">Isi / Ringkasan Artikel</label>
                <textarea
                  rows={4}
                  value={editArticleForm.content}
                  onChange={(e) =>
                    setEditArticleForm({ ...editArticleForm, content: e.target.value })
                  }
                  className="mt-1 w-full rounded-xl border border-slate-200 p-3 text-xs outline-none focus:border-blue-400"
                  placeholder="Tulis isi artikel edukasi..."
                />
              </div>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingArticle(null)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={crudBusy}
                className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white hover:bg-blue-700"
              >
                Simpan Perubahan
              </button>
            </div>
          </form>
        </div>
      )}

      {/* === MODAL EDIT TIKET BANTUAN (CRUD Anggota 7) === */}
      {editingTicket && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-slate-900/40 p-4">
          <form
            onSubmit={handleSaveEditTicket}
            className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl"
          >
            <h3 className="text-base font-extrabold text-slate-900">
              Edit Tiket Bantuan {editingTicket.id}
            </h3>
            <div className="mt-4 space-y-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-600">Subjek Kendala</label>
                <input
                  value={editTicketForm.subject}
                  onChange={(e) =>
                    setEditTicketForm({ ...editTicketForm, subject: e.target.value })
                  }
                  className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3 text-xs outline-none focus:border-blue-400"
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600">Prioritas</label>
                  <select
                    value={editTicketForm.priority}
                    onChange={(e) =>
                      setEditTicketForm({ ...editTicketForm, priority: e.target.value })
                    }
                    className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3 text-xs outline-none focus:border-blue-400"
                  >
                    <option value="Rendah">Rendah</option>
                    <option value="Sedang">Sedang</option>
                    <option value="Tinggi">Tinggi</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600">Status</label>
                  <select
                    value={editTicketForm.status}
                    onChange={(e) =>
                      setEditTicketForm({ ...editTicketForm, status: e.target.value })
                    }
                    className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3 text-xs outline-none focus:border-blue-400"
                  >
                    <option value="Terbuka">Terbuka</option>
                    <option value="Dijawab">Dijawab</option>
                  </select>
                </div>
              </div>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingTicket(null)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={crudBusy}
                className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white hover:bg-blue-700"
              >
                Simpan Perubahan
              </button>
            </div>
          </form>
        </div>
      )}

      {toast && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3 rounded-xl bg-slate-900 px-4 py-3 text-xs font-semibold text-white shadow-2xl">
          <span className="grid h-5 w-5 place-items-center rounded-full bg-emerald-500">
            <Icon name="check" size={12} />
          </span>
          {toast}
        </div>
      )}
    </div>
  );
}

function SectionHeading({
  title,
  description,
  actions,
}: {
  title: string;
  description: string;
  actions?: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between px-6 pb-4 pt-5">
      <div>
        <h2 className="text-base font-extrabold tracking-tight text-slate-900">{title}</h2>
        <p className="mt-1 text-[11px] text-slate-400">{description}</p>
      </div>
      {actions}
    </div>
  );
}

function ReportsSection({
  allCount,
  counts,
  reports,
  filter,
  setFilter,
  onApprove,
  onReject,
  onUpdateStatus,
  onOpenResponses,
  onOpenCategories,
}: {
  allCount: number;
  counts: Record<string, number>;
  reports: {
    raw: Report;
    id: string;
    title: string;
    person: string;
    initials: string;
    color: string;
    location: string;
    date: string;
    status: string;
    responseCount: number;
  }[];
  filter: string;
  setFilter: (v: string) => void;
  onApprove: (id: string) => void;
  onReject: (id: string) => void;
  onUpdateStatus: (r: Report) => void;
  onOpenResponses: (r: Report) => void;
  onOpenCategories: () => void;
}) {
  return (
    <div>
      <SectionHeading
        title="Kelola Laporan Lingkungan"
        description="Verifikasi laporan masuk, perbarui status penanganan, dan kelola tanggapan resmi Admin."
        actions={
          <button
            onClick={onOpenCategories}
            className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-[11px] font-bold text-slate-700 hover:border-blue-200 hover:text-blue-700"
          >
            <Icon name="tag" size={14} /> Kelola Master Kategori
          </button>
        }
      />
      <div className="mx-6 mb-4 flex gap-1 rounded-xl bg-slate-50 p-1">
        {["Semua", "Menunggu", "Diproses", "Selesai", "Ditolak"].map((item) => (
          <button
            key={item}
            onClick={() => setFilter(item)}
            className={`flex items-center gap-2 rounded-lg px-3.5 py-2 text-[10px] font-bold transition ${
              filter === item
                ? "bg-white text-blue-700 shadow-sm ring-1 ring-slate-200"
                : "text-slate-500 hover:text-slate-800"
            }`}
          >
            {item}
            <span
              className={`rounded-md px-1.5 py-0.5 text-[9px] ${
                filter === item ? "bg-blue-50" : "bg-slate-200/60"
              }`}
            >
              {counts[item] ?? 0}
            </span>
          </button>
        ))}
      </div>
      <div className="overflow-hidden border-y border-slate-100">
        <table className="w-full table-fixed">
          <thead className="bg-slate-50/80 text-left text-[9px] font-extrabold uppercase tracking-[.08em] text-slate-400">
            <tr>
              <th className="w-[29%] px-6 py-3">ID & Judul Laporan</th>
              <th className="w-[16%] px-3">Pelapor</th>
              <th className="w-[17%] px-3">Lokasi</th>
              <th className="w-[11%] px-3">Tanggal</th>
              <th className="w-[10%] px-3">Status</th>
              <th className="px-3 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {reports.map((report) => (
              <tr key={report.id} className="group hover:bg-blue-50/30">
                <td className="px-6 py-3.5">
                  <div className="text-[10px] font-extrabold text-blue-600">{report.id}</div>
                  <div className="mt-1 truncate text-xs font-bold text-slate-800">
                    {report.title}
                  </div>
                </td>
                <td className="px-3">
                  <div className="flex items-center gap-2">
                    <Avatar initials={report.initials} color={report.color} size="sm" />
                    <span className="truncate text-[11px] font-semibold text-slate-600">
                      {report.person}
                    </span>
                  </div>
                </td>
                <td className="px-3 text-[10px] leading-relaxed text-slate-500">
                  {report.location}
                </td>
                <td className="px-3 text-[10px] text-slate-500">{report.date}</td>
                <td className="px-3">
                  <Badge className={statusStyles[report.status] || "bg-slate-100 text-slate-600"}>
                    {report.status}
                  </Badge>
                </td>
                <td className="px-3 text-right">
                  <div className="inline-flex items-center gap-1.5">
                    {report.status === "Menunggu" ? (
                      <>
                        <button
                          onClick={() => onApprove(report.id)}
                          className="rounded-lg bg-blue-600 px-2.5 py-1.5 text-[10px] font-bold text-white hover:bg-blue-700"
                        >
                          Setujui
                        </button>
                        <button
                          onClick={() => onReject(report.id)}
                          className="rounded-lg border border-red-200 px-2.5 py-1.5 text-[10px] font-bold text-red-600 hover:bg-red-50"
                        >
                          Tolak
                        </button>
                      </>
                    ) : report.status !== "Ditolak" ? (
                      <button
                        onClick={() => onUpdateStatus(report.raw)}
                        className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-[10px] font-bold text-slate-600 hover:border-blue-200 hover:text-blue-700"
                      >
                        Update Status
                      </button>
                    ) : null}
                    <button
                      onClick={() => onOpenResponses(report.raw)}
                      className="inline-flex items-center gap-1 rounded-lg border border-blue-200 bg-blue-50/70 px-2.5 py-1.5 text-[10px] font-bold text-blue-700 hover:bg-blue-100"
                      title="Kelola Tanggapan Admin (CRUD)"
                    >
                      <Icon name="message" size={12} />
                      Tanggapan ({report.responseCount})
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {!reports.length && (
              <tr>
                <td colSpan={6} className="py-14 text-center text-xs text-slate-400">
                  Belum ada laporan pada filter ini.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <div className="flex items-center justify-between px-6 py-4">
        <span className="text-[10px] text-slate-400">
          Menampilkan {reports.length} dari {allCount} laporan
        </span>
      </div>
    </div>
  );
}

function UsersSection({
  users,
  currentAdminId,
  onAddClick,
  onToggleStatus,
  onEdit,
  onDelete,
}: {
  users: AdminUserRecord[];
  currentAdminId?: string;
  onAddClick: () => void;
  onToggleStatus: (u: AdminUserRecord) => void;
  onEdit: (u: AdminUserRecord) => void;
  onDelete: (u: AdminUserRecord) => void;
}) {
  return (
    <div>
      <SectionHeading
        title="Data Pengguna"
        description="Kelola akun, peran, dan status akses pengguna WaterWatch."
        actions={
          <button
            onClick={onAddClick}
            className="flex items-center gap-2 rounded-xl bg-blue-600 px-3.5 py-2.5 text-[10px] font-bold text-white"
          >
            <Icon name="plus" size={14} /> Tambah Pengguna
          </button>
        }
      />
      <table className="w-full table-fixed border-y border-slate-100">
        <thead className="bg-slate-50/80 text-left text-[9px] font-extrabold uppercase tracking-[.08em] text-slate-400">
          <tr>
            <th className="w-[24%] px-6 py-3">Nama Pengguna</th>
            <th className="w-[22%] px-3">Email</th>
            <th className="w-[18%] px-3">Peran / Role</th>
            <th className="w-[12%] px-3">Total Laporan</th>
            <th className="w-[12%] px-3">Status Akun</th>
            <th className="px-3 text-right">Aksi</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {users.map((u) => (
            <tr key={u.id || u.email} className="hover:bg-blue-50/30">
              <td className="px-6 py-4">
                <div className="flex items-center gap-3">
                  <Avatar initials={u.initials} color={u.color} />
                  <span className="truncate text-xs font-bold">{u.name}</span>
                </div>
              </td>
              <td className="truncate px-3 text-[11px] text-slate-500">{u.email}</td>
              <td className="px-3">
                <Badge className="bg-indigo-50 text-indigo-700 ring-indigo-100">
                  {u.role === "admin" ? "Administrator" : u.role === "user" ? "Pelapor" : u.role}
                </Badge>
              </td>
              <td className="px-3 text-[11px] font-bold text-slate-700">{u.total}</td>
              <td className="px-3">
                <Badge className={statusStyles[u.status] || "bg-slate-100 text-slate-600"}>
                  {u.status}
                </Badge>
              </td>
              <td className="px-3 text-right">
                <div className="inline-flex items-center gap-1.5">
                  <button
                    onClick={() => onToggleStatus(u)}
                    className="rounded-lg border border-slate-200 px-2 py-1.5 text-[10px] font-bold text-slate-600 hover:text-blue-700"
                  >
                    {u.status === "Aktif" ? "Tangguhkan" : "Aktifkan"}
                  </button>
                  <button
                    onClick={() => onEdit(u)}
                    className="rounded-lg border border-blue-200 bg-blue-50/60 px-2 py-1.5 text-[10px] font-bold text-blue-700 hover:bg-blue-100"
                  >
                    Edit
                  </button>
                  {u.id !== currentAdminId && (
                    <button
                      onClick={() => onDelete(u)}
                      className="rounded-lg border border-red-200 px-2 py-1.5 text-[10px] font-bold text-red-600 hover:bg-red-50"
                    >
                      Hapus
                    </button>
                  )}
                </div>
              </td>
            </tr>
          ))}
          {!users.length && (
            <tr>
              <td colSpan={6} className="py-12 text-center text-xs text-slate-400">
                Belum ada data pengguna terdaftar.
              </td>
            </tr>
          )}
        </tbody>
      </table>
      <div className="flex items-center justify-between px-6 py-4">
        <span className="text-[10px] text-slate-400">Total {users.length} pengguna terdaftar</span>
      </div>
    </div>
  );
}

function ArticlesSection({
  articles,
  onAddClick,
  onToggleStatus,
  onEdit,
  onDelete,
}: {
  articles: AdminArticleRecord[];
  onAddClick: () => void;
  onToggleStatus: (a: AdminArticleRecord) => void;
  onEdit: (a: AdminArticleRecord) => void;
  onDelete: (a: AdminArticleRecord) => void;
}) {
  return (
    <div>
      <SectionHeading
        title="Kelola Artikel Edukasi"
        description="Publikasikan pengetahuan seputar air bersih, sanitasi, dan lingkungan."
        actions={
          <button
            onClick={onAddClick}
            className="flex items-center gap-2 rounded-xl bg-blue-600 px-3.5 py-2.5 text-[10px] font-bold text-white"
          >
            <Icon name="plus" size={14} /> Artikel Baru
          </button>
        }
      />
      {!articles.length ? (
        <div className="px-6 py-12 text-center text-xs text-slate-400">
          Belum ada artikel edukasi. Klik "Artikel Baru" untuk menambahkan.
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 px-6 pb-6">
          {articles.map((article) => (
            <article
              key={article.id}
              className="group flex overflow-hidden rounded-2xl border border-slate-200 bg-white transition hover:-translate-y-0.5 hover:shadow-lg"
            >
              <img
                className="h-[126px] w-[145px] object-cover"
                src={article.image}
                alt={article.title}
              />
              <div className="flex min-w-0 flex-1 flex-col p-4">
                <div className="flex items-center justify-between">
                  <span className="text-[9px] font-extrabold uppercase tracking-wider text-blue-600">
                    {article.category}
                  </span>
                  <Badge className={statusStyles[article.status] || "bg-slate-100 text-slate-600"}>
                    {article.status}
                  </Badge>
                </div>
                <h3 className="mt-2 line-clamp-2 text-[13px] font-extrabold leading-snug text-slate-800">
                  {article.title}
                </h3>
                <div className="mt-auto flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-[9px] text-slate-400">
                    <Icon name="calendar" size={12} />
                    {article.date}
                  </span>
                  <div className="flex gap-1">
                    <button
                      aria-label="Toggle status publikasi"
                      title="Publish / Draft"
                      onClick={() => onToggleStatus(article)}
                      className="grid h-7 w-7 place-items-center rounded-lg bg-slate-50 text-slate-500 hover:bg-emerald-50 hover:text-emerald-600"
                    >
                      <Icon name="check" size={13} />
                    </button>
                    <button
                      aria-label="Edit artikel"
                      title="Edit artikel"
                      onClick={() => onEdit(article)}
                      className="grid h-7 w-7 place-items-center rounded-lg bg-slate-50 text-slate-500 hover:bg-blue-50 hover:text-blue-600"
                    >
                      <Icon name="edit" size={13} />
                    </button>
                    <button
                      aria-label="Hapus artikel"
                      onClick={() => onDelete(article)}
                      className="grid h-7 w-7 place-items-center rounded-lg bg-slate-50 text-slate-500 hover:bg-red-50 hover:text-red-600"
                    >
                      <Icon name="trash" size={13} />
                    </button>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

function TicketsSection({
  tickets,
  onResolve,
  onEdit,
  onDelete,
}: {
  tickets: AdminTicketRecord[];
  onResolve: (t: AdminTicketRecord) => void;
  onEdit: (t: AdminTicketRecord) => void;
  onDelete: (t: AdminTicketRecord) => void;
}) {
  return (
    <div>
      <SectionHeading
        title="Tiket Bantuan"
        description="Tanggapi kendala pengguna dan pastikan setiap isu terselesaikan."
      />
      <div className="divide-y divide-slate-100 border-y border-slate-100">
        {tickets.map((ticket) => (
          <div
            key={ticket.id}
            className="grid grid-cols-[1.5fr_.75fr_.48fr_.48fr_.85fr] items-center gap-3 px-6 py-4 hover:bg-blue-50/30"
          >
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-extrabold text-blue-600">{ticket.id}</span>
                <span className="text-[9px] text-slate-400">· {ticket.time}</span>
              </div>
              <div className="mt-1.5 text-xs font-bold text-slate-800">{ticket.subject}</div>
            </div>
            <div className="flex items-center gap-2">
              <Avatar initials={ticket.initials} size="sm" />
              <span className="text-[10px] font-semibold text-slate-600">{ticket.sender}</span>
            </div>
            <Badge
              className={
                ticket.priority === "Tinggi"
                  ? "bg-red-50 text-red-700 ring-red-200"
                  : "bg-amber-50 text-amber-700 ring-amber-200"
              }
            >
              {ticket.priority}
            </Badge>
            <Badge className={statusStyles[ticket.status] || "bg-slate-100 text-slate-600"}>
              {ticket.status}
            </Badge>
            <div className="flex items-center justify-end gap-1.5">
              <button
                onClick={() => onResolve(ticket)}
                className="flex items-center justify-center gap-1 rounded-lg bg-blue-600 px-2.5 py-2 text-[10px] font-bold text-white hover:bg-blue-700"
              >
                <Icon name="send" size={12} />
                {ticket.status === "Dijawab" ? "Buka" : "Jawab"}
              </button>
              <button
                aria-label="Edit tiket"
                onClick={() => onEdit(ticket)}
                className="grid h-8 w-8 place-items-center rounded-lg border border-slate-200 text-slate-500 hover:border-blue-200 hover:text-blue-600"
              >
                <Icon name="edit" size={13} />
              </button>
              <button
                aria-label="Hapus tiket"
                onClick={() => onDelete(ticket)}
                className="grid h-8 w-8 place-items-center rounded-lg border border-red-200 text-red-600 hover:bg-red-50"
              >
                <Icon name="trash" size={13} />
              </button>
            </div>
          </div>
        ))}
        {!tickets.length && (
          <div className="py-12 text-center text-xs text-slate-400">
            Belum ada tiket bantuan masuk.
          </div>
        )}
      </div>
      <div className="flex items-center justify-between px-6 py-4">
        <span className="text-[10px] text-slate-400">Total {tickets.length} tiket bantuan</span>
      </div>
    </div>
  );
}

export default AdminPanel;
