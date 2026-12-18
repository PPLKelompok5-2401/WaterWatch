import { FormEvent, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import { useAuth } from "../context/AuthContext";
import { authService } from "../services/feature1_authService";
import { Header } from "../components/Header";
import { Logo } from "../components/Logo";
import { Button } from "../components/Button";
import { FormField } from "../components/FormField";
import { AppIcon } from "../components/AppIcon";

export function Auth() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = (location.state as { redirectTo?: string } | null)?.redirectTo || "/dashboard";

  const [mode, setMode] = useState<"login" | "register">("login");
  const [values, setValues] = useState({ name: "", email: "", password: "", confirm: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [credentialError, setCredentialError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const update = (key: string, value: string) => setValues({ ...values, [key]: value });

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const next: Record<string, string> = {};
    if (mode === "register" && !values.name.trim()) next.name = "Nama wajib diisi.";
    if (!/^\S+@\S+\.\S+$/.test(values.email)) next.email = "Masukkan format email yang valid.";
    if (values.password.length < 8) next.password = "Kata sandi minimal 8 karakter.";
    if (mode === "register" && values.confirm !== values.password) next.confirm = "Konfirmasi kata sandi belum sama.";
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setSubmitting(true);
    setCredentialError("");
    try {
      const user =
        mode === "login"
          ? await authService.login(values.email.trim(), values.password)
          : await authService.register(values.name.trim(), values.email.trim(), values.password);
      login(user);
      navigate(user.role === "admin" ? "/admin" : redirectTo);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      setCredentialError(
        err instanceof Error ? err.message : "Email atau kata sandi tidak sesuai. Silakan periksa kembali."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="app">
      <Header />
      <main className="auth-page">
        <button className="back-button" onClick={() => navigate("/")}>
          <AppIcon name="lucide:arrow-left" />
          Kembali ke halaman publik
        </button>
        <div className="auth-card">
          <div className="auth-aside">
            <Logo inverse />
            <div>
              <span className="eyebrow inverse">WaterWatch Jabodetabek</span>
              <h1>{mode === "login" ? "Selamat datang kembali" : "Mulai berkontribusi bersama"}</h1>
              <p>
                Masuk atau buat akun untuk melaporkan permasalahan air bersih dan sanitasi serta memantau status
                penanganannya secara transparan.
              </p>
            </div>
            <div className="demo-note">
              <AppIcon name="lucide:shield-check" />
              <span>Data akun Anda disimpan secara terenkripsi dan tidak ditampilkan kepada pengunjung publik.</span>
            </div>
          </div>
          <form className="auth-form" onSubmit={submit} noValidate>
            <div>
              <span className="form-kicker">{mode === "login" ? "Akses akun WaterWatch" : "Registrasi pelapor baru"}</span>
              <h2>{mode === "login" ? "Masuk" : "Buat Akun"}</h2>
            </div>
            {mode === "register" && (
              <FormField
                label="Nama lengkap"
                icon="lucide:user"
                value={values.name}
                onChange={(v) => update("name", v)}
                placeholder="Masukkan nama lengkap"
                error={errors.name}
              />
            )}
            <FormField
              label="Email"
              type="email"
              icon="lucide:mail"
              value={values.email}
              onChange={(v) => update("email", v)}
              placeholder="nama@email.com"
              error={errors.email}
            />
            <FormField
              label="Password"
              type="password"
              icon="lucide:lock"
              value={values.password}
              onChange={(v) => update("password", v)}
              placeholder="Minimal 8 karakter"
              error={errors.password}
            />
            {mode === "register" && (
              <FormField
                label="Konfirmasi password"
                type="password"
                icon="lucide:lock-keyhole"
                value={values.confirm}
                onChange={(v) => update("confirm", v)}
                placeholder="Ulangi password"
                error={errors.confirm}
              />
            )}
            {credentialError && (
              <div className="credential-error">
                <AppIcon name="lucide:circle-alert" />
                {credentialError}
              </div>
            )}
            <Button type="submit" full disabled={submitting}>
              {submitting ? "Memproses..." : mode === "login" ? "Masuk" : "Daftar Akun"}
            </Button>
            <p className="auth-switch">
              {mode === "login" ? "Belum punya akun?" : "Sudah punya akun?"}
              <button
                type="button"
                onClick={() => {
                  setMode(mode === "login" ? "register" : "login");
                  setErrors({});
                  setCredentialError("");
                }}
              >
                {mode === "login" ? "Daftar" : "Masuk"}
              </button>
            </p>
          </form>
        </div>
      </main>
    </div>
  );
}
