import { FormEvent, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import { useAuth } from "../context/AuthContext";
import { AppIcon } from "./AppIcon";
import { Logo } from "./Logo";
import { Button } from "./Button";

export function Header() {
  const { user, loggedIn, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [query, setQuery] = useState("");

  const path = location.pathname;
  const isHome = path === "/";
  const isReports = path.startsWith("/laporan-publik") || path.startsWith("/reports");
  const isDashboard = path.startsWith("/dashboard") || path.startsWith("/laporan-saya");
  const isArticles = path.startsWith("/artikel") || path.startsWith("/articles");
  const isAbout = path === "/tentang" || path === "/about";

  const go = (target: string) => {
    setMenuOpen(false);
    setAccountOpen(false);
    if (!loggedIn && (target === "/buat-laporan" || target === "/dashboard")) {
      navigate("/auth", { state: { redirectTo: target } });
    } else {
      navigate(target);
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const submitSearch = (event: FormEvent) => {
    event.preventDefault();
    setMenuOpen(false);
    navigate(`/laporan-publik${query.trim() ? `?q=${encodeURIComponent(query.trim())}` : ""}`);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleLogout = () => {
    logout();
    setAccountOpen(false);
    setMenuOpen(false);
    navigate("/");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const initials = (user?.name || "U")
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
  const shortName = (user?.name || "Akun").split(" ")[0];

  return (
    <header className="site-header">
      <div className="header-inner">
        <button className="logo-button" onClick={() => go("/")} aria-label="Ke Beranda">
          <Logo />
        </button>
        <nav className="desktop-nav" aria-label="Navigasi utama">
          <button className={isHome ? "active" : ""} onClick={() => go("/")}>
            Beranda
          </button>
          <button className={isReports ? "active" : ""} onClick={() => go("/laporan-publik")}>
            Laporan Publik
          </button>
          {loggedIn && (
            <button className={isDashboard ? "active" : ""} onClick={() => go("/dashboard")}>
              Dashboard Saya
            </button>
          )}
          <button className={isArticles ? "active" : ""} onClick={() => go("/artikel")}>
            Artikel
          </button>
          <button className={isAbout ? "active" : ""} onClick={() => go("/tentang")}>
            Tentang WaterWatch
          </button>
        </nav>
        <form className="header-search" onSubmit={submitSearch}>
          <AppIcon name="lucide:search" size={18} />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Cari laporan..."
            aria-label="Cari laporan, lokasi, atau kategori"
          />
        </form>
        <div className="header-actions">
          {loggedIn && user ? (
            <div className="account-menu-wrap">
              <button className="account-chip" onClick={() => setAccountOpen(!accountOpen)}>
                <span>{initials}</span>
                <span>{shortName}</span>
                <AppIcon name="lucide:chevron-down" size={16} />
              </button>
              {accountOpen && (
                <div className="account-menu">
                  <div>
                    <strong>{user.name}</strong>
                    <small>{isAdmin ? "Administrator" : user.email}</small>
                  </div>
                  <button onClick={() => go("/dashboard")}>
                    <AppIcon name="lucide:layout-dashboard" />
                    Dashboard Saya
                  </button>
                  {isAdmin && (
                    <button onClick={() => go("/admin")}>
                      <AppIcon name="lucide:shield" />
                      Dashboard Admin
                    </button>
                  )}
                  <button onClick={handleLogout}>
                    <AppIcon name="lucide:log-out" />
                    Keluar
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Button variant="text" icon="lucide:user" onClick={() => go("/auth")}>
              Masuk
            </Button>
          )}
          <Button icon="lucide:plus" onClick={() => go("/buat-laporan")}>
            Buat Laporan
          </Button>
        </div>
        <button
          className="menu-button"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label={menuOpen ? "Tutup menu" : "Buka menu"}
        >
          <AppIcon name={menuOpen ? "lucide:x" : "lucide:menu"} size={24} />
        </button>
      </div>
      {menuOpen && (
        <div className="mobile-menu">
          <nav>
            <button onClick={() => go("/")}>Beranda</button>
            <button onClick={() => go("/laporan-publik")}>Laporan Publik</button>
            {loggedIn && <button onClick={() => go("/dashboard")}>Dashboard Saya</button>}
            {isAdmin && <button onClick={() => go("/admin")}>Dashboard Admin</button>}
            <button onClick={() => go("/artikel")}>Artikel</button>
            <button onClick={() => go("/tentang")}>Tentang WaterWatch</button>
          </nav>
          <form className="mobile-search" onSubmit={submitSearch}>
            <AppIcon name="lucide:search" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Cari laporan atau lokasi..."
            />
            <button type="submit" aria-label="Cari">
              <AppIcon name="lucide:arrow-right" />
            </button>
          </form>
          <div className="mobile-menu-actions">
            {loggedIn ? (
              <Button variant="outline" icon="lucide:log-out" onClick={handleLogout}>
                Keluar
              </Button>
            ) : (
              <Button variant="outline" onClick={() => go("/auth")}>
                Masuk
              </Button>
            )}
            <Button onClick={() => go("/buat-laporan")}>Buat Laporan</Button>
          </div>
        </div>
      )}
    </header>
  );
}
