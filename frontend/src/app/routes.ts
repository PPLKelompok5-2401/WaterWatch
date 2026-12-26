import { createBrowserRouter } from "react-router";
import { Home } from "./pages/Home";
import { PublicReports } from "./pages/PublicReports";
import { ReportDetail } from "./pages/ReportDetail";
import { Dashboard } from "./pages/Dashboard";
import { PrivateReportDetail } from "./pages/PrivateReportDetail";
import { CreateReport } from "./pages/CreateReport";
import { Auth } from "./pages/Auth";
import { About } from "./pages/About";
import { Privacy } from "./pages/Privacy";
import { Terms } from "./pages/Terms";
import { AdminPanel } from "./pages/AdminPanel";
import { Articles } from "./pages/Articles";

export const router = createBrowserRouter([
  { path: "/", Component: Home },
  { path: "/laporan-publik", Component: PublicReports },
  { path: "/reports", Component: PublicReports },
  { path: "/laporan-publik/:id", Component: ReportDetail },
  { path: "/reports/:id", Component: ReportDetail },
  { path: "/dashboard", Component: Dashboard },
  { path: "/laporan-saya", Component: Dashboard },
  { path: "/dashboard/:id", Component: PrivateReportDetail },
  { path: "/laporan-saya/:id", Component: PrivateReportDetail },
  { path: "/buat-laporan", Component: CreateReport },
  { path: "/create", Component: CreateReport },
  { path: "/auth", Component: Auth },
  { path: "/login", Component: Auth },
  { path: "/artikel", Component: Articles },
  { path: "/articles", Component: Articles },
  { path: "/tentang", Component: About },
  { path: "/about", Component: About },
  { path: "/privasi", Component: Privacy },
  { path: "/privacy", Component: Privacy },
  { path: "/syarat-ketentuan", Component: Terms },
  { path: "/terms", Component: Terms },
  { path: "/admin", Component: AdminPanel },
]);
