import { RouterProvider } from "react-router";
import { router } from "./routes";
import { AuthProvider } from "./context/AuthContext";
import { ReportDataProvider } from "./context/ReportDataContext";

export default function App() {
  return (
    <AuthProvider>
      <ReportDataProvider>
        <RouterProvider router={router} />
      </ReportDataProvider>
    </AuthProvider>
  );
}
