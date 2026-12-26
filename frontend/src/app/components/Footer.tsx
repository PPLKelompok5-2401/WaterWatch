import { useState } from "react";
import { useNavigate } from "react-router";
import { Logo } from "./Logo";
import { SupportTicketModal } from "./SupportTicketModal";

export function Footer() {
  const navigate = useNavigate();
  const [ticketOpen, setTicketOpen] = useState(false);

  const go = (path: string) => {
    navigate(path);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  return (
    <>
      <footer className="footer">
        <div className="footer-inner">
          <div className="footer-brand">
            <Logo inverse />
            <p>Lapor. Pantau. Jaga Air.</p>
            <small>Platform informasi air dan sanitasi berbasis partisipasi masyarakat Jabodetabek.</small>
          </div>
          <div className="footer-links">
            <div>
              <h3>Navigasi</h3>
              <button onClick={() => go("/")}>Beranda</button>
              <button onClick={() => go("/laporan-publik")}>Laporan Publik</button>
              <button onClick={() => go("/artikel")}>Artikel Edukasi</button>
              <button onClick={() => go("/tentang")}>Tentang WaterWatch</button>
            </div>
            <div>
              <h3>Bantuan</h3>
              <button onClick={() => setTicketOpen(true)}>Kirim Tiket Bantuan</button>
              <span>bantuan@waterwatch.id</span>
            </div>
            <div>
              <h3>Informasi</h3>
              <button onClick={() => go("/privasi")}>Kebijakan Privasi</button>
              <button onClick={() => go("/syarat-ketentuan")}>Syarat Penggunaan</button>
            </div>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© 2026 WaterWatch. Hak cipta dilindungi.</span>
          <span>Dibuat untuk mendukung kepedulian terhadap air bersih dan sanitasi (SDG 6).</span>
        </div>
      </footer>
      <SupportTicketModal open={ticketOpen} onClose={() => setTicketOpen(false)} />
    </>
  );
}
