import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { apiRequest, coverSrc } from "../api/client";

// Nama field sama dengan StoreBookRequest / UpdateBookRequest pada Laravel
const FIELDS = [
  { name: "judul", label: "Judul", type: "text", maxLength: 200 },
  { name: "penulis", label: "Penulis", type: "text", maxLength: 150 },
  { name: "penerbit", label: "Penerbit", type: "text", maxLength: 150 },
  {
    name: "tahun_terbit",
    label: "Tahun Terbit",
    type: "number",
    min: 1000,
    max: new Date().getFullYear(),
  },
  { name: "stok", label: "Stok", type: "number", min: 0 },
];

// Aturan sampul sama dengan Laravel: mimes:jpg,jpeg,png dan max:2048 (KB)
const ALLOWED_TYPES = ["image/jpeg", "image/png"];
const MAX_COVER_SIZE = 2 * 1024 * 1024;

const input =
  "bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5";

export default function BookFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const [form, setForm] = useState(
    Object.fromEntries(FIELDS.map((f) => [f.name, ""])),
  );
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [currentCover, setCurrentCover] = useState("");
  const [removeCover, setRemoveCover] = useState(false);
  const [loading, setLoading] = useState(isEdit);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  // Mode edit: ambil data buku terlebih dahulu
  useEffect(() => {
    if (!isEdit) return;

    async function loadBook() {
      try {
        const data = await apiRequest(`/books/${id}`);
        setForm(
          Object.fromEntries(FIELDS.map((f) => [f.name, data[f.name] ?? ""])),
        );
        setCurrentCover(coverSrc(data));
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadBook();
  }, [id, isEdit]);

  // Bebaskan memori URL pratinjau saat berganti file atau halaman ditutup
  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  function handleChange(event) {
    setForm((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
  }

  function resetFile(inputElement, message) {
    setError(message);
    inputElement.value = "";
    setFile(null);
    setPreview("");
  }

  function handleFileChange(event) {
    const selected = event.target.files[0] || null;

    if (selected && !ALLOWED_TYPES.includes(selected.type)) {
      resetFile(event.target, "Format sampul harus jpg, jpeg, atau png.");
      return;
    }
    if (selected && selected.size > MAX_COVER_SIZE) {
      resetFile(event.target, "Ukuran sampul maksimal 2 MB.");
      return;
    }

    setError("");
    setFile(selected);
    setPreview(selected ? URL.createObjectURL(selected) : "");
    if (selected) setRemoveCover(false);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    // Data dikirim sebagai multipart/form-data agar dapat membawa file
    const formData = new FormData();
    FIELDS.forEach((f) => formData.append(f.name, form[f.name]));
    if (file) formData.append("cover", file);

    if (isEdit) {
      // Method spoofing: PHP hanya membaca file pada request POST
      formData.append("_method", "PATCH");
      if (!file && removeCover) formData.append("remove_cover", "1");
    }

    try {
      const saved = await apiRequest(isEdit ? `/books/${id}` : "/books", {
        method: "POST",
        body: formData,
      });
      navigate(`/books/${saved?.id ?? id}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) return <p className="text-gray-500">Memuat form...</p>;

  const shownCover = preview || currentCover;

  return (
    <section className="max-w-2xl mx-auto p-8 bg-white border border-gray-200 rounded-xl shadow-xs">
      <Link
        to={isEdit ? `/books/${id}` : "/"}
        className="text-sm text-gray-500 hover:text-primary-600"
      >
        ← Batal & Kembali
      </Link>
      <h1 className="mt-3 mb-6 text-2xl font-bold">
        {isEdit ? "Ubah Buku" : "Tambah Buku"}
      </h1>

      {error && (
        <div className="p-4 mb-6 text-sm text-red-800 rounded-lg bg-red-50 border border-red-200">
          <b>Error:</b> {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        {FIELDS.map((f) => (
          <div key={f.name}>
            <label htmlFor={f.name} className="block mb-2 text-sm font-medium">
              {f.label}
            </label>
            <input
              id={f.name}
              name={f.name}
              type={f.type}
              value={form[f.name]}
              onChange={handleChange}
              maxLength={f.maxLength}
              min={f.min}
              max={f.max}
              className={input}
              required
            />
          </div>
        ))}

        <div>
          <label htmlFor="cover" className="block mb-2 text-sm font-medium">
            Sampul (opsional; jpg, jpeg, png; maks. 2 MB)
          </label>
          <input
            id="cover"
            type="file"
            accept=".jpg,.jpeg,.png"
            onChange={handleFileChange}
            className={input}
          />

          {shownCover && !removeCover && (
            <div className="mt-3">
              <p className="text-xs text-gray-500 mb-1">
                {preview ? "Pratinjau sampul baru:" : "Sampul saat ini:"}
              </p>
              <img
                src={shownCover}
                alt="Pratinjau sampul"
                className="h-48 rounded-lg border border-gray-200 object-cover"
              />
            </div>
          )}

          {isEdit && currentCover && !file && (
            <label className="mt-3 flex items-center gap-2 text-sm text-gray-700">
              <input
                type="checkbox"
                checked={removeCover}
                onChange={(e) => setRemoveCover(e.target.checked)}
              />
              Hapus sampul saat ini
            </label>
          )}
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full text-white bg-primary-700 hover:bg-primary-800 font-medium rounded-lg text-sm px-5 py-3 disabled:opacity-50 cursor-pointer"
        >
          {submitting
            ? "Menyimpan..."
            : isEdit
              ? "Simpan Perubahan"
              : "Simpan Buku"}
        </button>
      </form>
    </section>
  );
}
