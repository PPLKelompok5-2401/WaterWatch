import { ChangeEvent, FormEvent, useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { useAuth } from "../context/AuthContext";
import { useReportData } from "../context/ReportDataContext";
import { regions } from "../data/reports";
import { reportCrudService } from "../services/feature3_reportCrudService";
import { Header } from "../components/Header";
import { AppIcon } from "../components/AppIcon";
import { Button } from "../components/Button";
import { FormField } from "../components/FormField";
import { LocationPickerMap } from "../components/LocationPickerMap";

export function CreateReport() {
  const { loggedIn, authReady } = useAuth();
  const { createReport, categories } = useReportData();
  const navigate = useNavigate();

  const [values, setValues] = useState({
    title: "",
    category: "",
    description: "",
    location: "",
    region: "",
    urgency: "",
  });
  const [latitude, setLatitude] = useState<number | null>(null);
  const [longitude, setLongitude] = useState<number | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [submittedId, setSubmittedId] = useState("");

  useEffect(() => {
    if (authReady && !loggedIn) {
      navigate("/auth", { state: { redirectTo: "/buat-laporan" } });
    }
  }, [authReady, loggedIn, navigate]);

  if (!authReady || !loggedIn) return null;

  const update = (key: string, value: string) => setValues({ ...values, [key]: value });

  const handleFile = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const errMsg = reportCrudService.validatePhotoFile(file);
    if (errMsg) {
      setErrors({ ...errors, photo: errMsg });
      return;
    }
    setSelectedFile(file);
    setPreview(URL.createObjectURL(file));
    setErrors((current) => ({ ...current, photo: "" }));
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const next: Record<string, string> = {};
    Object.entries(values).forEach(([key, value]) => {
      if (!value.trim()) next[key] = "Field ini wajib diisi.";
    });
    if (!selectedFile) next.photo = "Pilih satu foto pendukung untuk laporan.";
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setSubmitting(true);
    setSubmitError("");
    try {
      const uploadedPhotoUrl = await reportCrudService.uploadStandalonePhoto(selectedFile!);
      const created = await createReport({ ...values, photo: uploadedPhotoUrl, latitude, longitude });
      setSubmittedId(created.id);
      setSubmitted(true);
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : "Gagal mengirim laporan. Silakan coba lagi.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="app">
      <Header />
      {submitted ? (
        <main className="success-page">
          <div className="success-card">
            <span>
              <AppIcon name="lucide:send" size={32} />
            </span>
            <h1>Laporan berhasil dikirim</h1>
            <p>
              Laporan baru memiliki status <strong>Menunggu Verifikasi</strong> dan akan tampil pada halaman publik
              setelah diperiksa serta disetujui oleh Admin.
            </p>
            <div className="success-id">
              ID Laporan <strong>{submittedId}</strong>
            </div>
            <Button onClick={() => navigate("/dashboard")}>Lihat di Dashboard Saya</Button>
          </div>
        </main>
      ) : (
        <main className="create-page section">
          <button className="back-button" onClick={() => navigate("/dashboard")}>
            <AppIcon name="lucide:arrow-left" />
            Batal dan kembali
          </button>
          <div className="create-heading">
            <div>
              <span className="eyebrow">Pelaporan warga</span>
              <h1>Buat Laporan Baru</h1>
              <p>
                Lengkapi informasi berikut dengan jelas agar tim verifikasi dapat meninjau dan menindaklanjuti laporan
                dengan tepat.
              </p>
            </div>
            <span className="create-icon">
              <AppIcon name="lucide:file-plus-2" size={28} />
            </span>
          </div>
          <form className="create-form" onSubmit={submit} noValidate>
            <section className="form-section">
              <div className="form-section-title">
                <span>1</span>
                <div>
                  <h2>Informasi laporan</h2>
                  <p>Berikan ringkasan masalah yang mudah dipahami.</p>
                </div>
              </div>
              <FormField
                label="Judul laporan"
                value={values.title}
                onChange={(v) => update("title", v)}
                placeholder="Contoh: Kebocoran pipa di jalan utama"
                error={errors.title}
              />
              <label className="form-field">
                <span>Kategori</span>
                <select
                  className={errors.category ? "select-error" : ""}
                  value={values.category}
                  onChange={(e) => update("category", e.target.value)}
                >
                  <option value="">Pilih kategori</option>
                  {categories.slice(1).map((item) => (
                    <option key={item}>{item}</option>
                  ))}
                </select>
                {errors.category && (
                  <small>
                    <AppIcon name="lucide:circle-alert" size={14} />
                    {errors.category}
                  </small>
                )}
              </label>
              <label className="form-field">
                <span>Deskripsi</span>
                <textarea
                  className={errors.description ? "select-error" : ""}
                  value={values.description}
                  onChange={(e) => update("description", e.target.value)}
                  placeholder="Jelaskan kondisi, dampak, dan waktu kejadian..."
                />
                {errors.description && (
                  <small>
                    <AppIcon name="lucide:circle-alert" size={14} />
                    {errors.description}
                  </small>
                )}
              </label>
            </section>
            <section className="form-section">
              <div className="form-section-title">
                <span>2</span>
                <div>
                  <h2>Lokasi dan urgensi</h2>
                  <p>Cantumkan lokasi kejadian dan pilih wilayah Jabodetabek terkait.</p>
                </div>
              </div>
              <FormField
                label="Lokasi kejadian"
                value={values.location}
                onChange={(value) => update("location", value)}
                placeholder="Contoh: Dekat taman lingkungan RT 04"
                error={errors.location}
                icon="lucide:map-pin"
              />
              <label className="form-field">
                <span>Wilayah</span>
                <select
                  className={errors.region ? "select-error" : ""}
                  value={values.region}
                  onChange={(e) => update("region", e.target.value)}
                >
                  <option value="">Pilih wilayah</option>
                  {regions.slice(1).map((item) => (
                    <option key={item}>{item}</option>
                  ))}
                </select>
                {errors.region && (
                  <small>
                    <AppIcon name="lucide:circle-alert" size={14} />
                    {errors.region}
                  </small>
                )}
              </label>
              <LocationPickerMap
                region={values.region}
                latitude={latitude}
                longitude={longitude}
                onChange={(lat, lng) => {
                  setLatitude(lat);
                  setLongitude(lng);
                }}
              />
              <div className="form-field">
                <span>Tingkat urgensi</span>
                <div className="urgency-options">
                  {["Rendah", "Sedang", "Tinggi"].map((item) => (
                    <button
                      type="button"
                      className={values.urgency === item ? "active" : ""}
                      onClick={() => update("urgency", item)}
                      key={item}
                    >
                      {item}
                    </button>
                  ))}
                </div>
                {errors.urgency && (
                  <small>
                    <AppIcon name="lucide:circle-alert" size={14} />
                    {errors.urgency}
                  </small>
                )}
              </div>
            </section>
            <section className="form-section">
              <div className="form-section-title">
                <span>3</span>
                <div>
                  <h2>Foto pendukung</h2>
                  <p>Unggah foto kondisi di lapangan untuk membantu proses verifikasi.</p>
                </div>
              </div>
              <label className={`upload-area ${errors.photo ? "upload-error" : ""}`}>
                {preview ? (
                  <img src={preview} alt="Preview foto laporan yang dipilih" />
                ) : (
                  <>
                    <span>
                      <AppIcon name="lucide:image-plus" size={28} />
                    </span>
                    <strong>Pilih foto laporan</strong>
                    <p>JPG, PNG, atau WebP · Maksimal 5 MB</p>
                  </>
                )}
                <input type="file" accept=".jpg,.jpeg,.png,.webp" onChange={handleFile} />
              </label>
              {errors.photo && (
                <small className="upload-message">
                  <AppIcon name="lucide:circle-alert" size={14} />
                  {errors.photo}
                </small>
              )}
            </section>
            {submitError && (
              <div className="credential-error">
                <AppIcon name="lucide:circle-alert" />
                {submitError}
              </div>
            )}
            <div className="create-actions">
              <Button variant="outline" onClick={() => navigate("/dashboard")} disabled={submitting}>
                Batal
              </Button>
              <Button type="submit" icon="lucide:send" disabled={submitting}>
                {submitting ? "Mengirim Laporan..." : "Kirim Laporan"}
              </Button>
            </div>
          </form>
        </main>
      )}
    </div>
  );
}
