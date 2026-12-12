import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { apiRequest, coverSrc, todayLocal } from "../api/client";
import { useAuth } from "../auth/AuthContext";

const DETAIL_FIELDS = [
  ["penulis", "Penulis"],
  ["penerbit", "Penerbit"],
  ["tahun_terbit", "Tahun Terbit"],
  ["stok", "Stok"],
];

const input =
  "bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2";

export default function BookDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { token } = useAuth();

  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [loan, setLoan] = useState({
    tanggal_pinjam: todayLocal(),
    tanggal_kembali: "",
  });

  useEffect(() => {
    async function loadBook() {
      try {
        const data = await apiRequest(`/books/${id}`);
        setBook(data);
      } catch (err) {
        setError(err.message); // contoh: 404 "Buku tidak ditemukan"
      } finally {
        setLoading(false);
      }
    }

    loadBook();
  }, [id]);

  async function handleDelete() {
    const confirmed = window.confirm(
      "Hapus buku ini beserta sampulnya? Tindakan ini tidak dapat dibatalkan.",
    );
    if (!confirmed) return;

    setError("");
    setBusy(true);
    try {
      await apiRequest(`/books/${id}`, { method: "DELETE" });
      navigate("/");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function handleBorrow(event) {
    event.preventDefault();
    setError("");
    setBusy(true);

    const body = {
      book_id: Number(id),
      tanggal_pinjam: loan.tanggal_pinjam,
    };
    if (loan.tanggal_kembali) body.tanggal_kembali = loan.tanggal_kembali;

    try {
      await apiRequest("/loans", {
        method: "POST",
        body: JSON.stringify(body),
      });
      navigate("/loans");
    } catch (err) {
      setError(err.message); // contoh: 409 "Stok buku habis", 422 validasi
    } finally {
      setBusy(false);
    }
  }

  if (loading) return <p className="text-gray-500">Memuat buku...</p>;

  if (!book) {
    return (
      <div className="max-w-xl mx-auto p-8 bg-white border border-gray-200 rounded-xl text-center">
        <div className="p-4 mb-4 text-sm text-red-800 rounded-lg bg-red-50">
          {error || "Buku tidak ditemukan"}
        </div>
        <Link to="/" className="text-primary-600 hover:underline">
          ← Kembali ke daftar buku
        </Link>
      </div>
    );
  }

  return (
    <article className="max-w-3xl mx-auto bg-white border border-gray-200 rounded-xl shadow-xs p-6">
      <Link to="/" className="text-sm text-gray-500 hover:text-primary-600">
        ← Kembali
      </Link>

      {error && (
        <div className="p-4 my-4 text-sm text-red-800 rounded-lg bg-red-50 border border-red-200">
          <b>Error:</b> {error}
        </div>
      )}

      <div className="mt-4 flex flex-col sm:flex-row gap-6">
        <div className="w-48 h-64 shrink-0 rounded-lg border border-gray-200 bg-gray-100 flex items-center justify-center text-sm text-gray-400 overflow-hidden">
          {book.cover_url ? (
            <img
              src={coverSrc(book)}
              alt={book.judul}
              className="w-full h-full object-cover"
            />
          ) : (
            "Tanpa sampul"
          )}
        </div>

        <div className="flex-1">
          <h1 className="text-3xl font-extrabold text-gray-900 mb-4">
            {book.judul}
          </h1>

          <dl className="space-y-1 text-gray-700">
            {DETAIL_FIELDS.map(([key, label]) => (
              <div key={key} className="flex gap-2">
                <dt className="w-32 font-medium">{label}</dt>
                <dd>: {book[key]}</dd>
              </div>
            ))}
          </dl>

          {token && (
            <>
              <form
                onSubmit={handleBorrow}
                className="mt-6 p-4 bg-gray-50 border border-gray-200 rounded-lg space-y-3"
              >
                <h2 className="font-semibold text-gray-900">Pinjam buku ini</h2>
                <div className="grid sm:grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="tanggal_pinjam"
                      className="block mb-1 text-sm font-medium"
                    >
                      Tanggal pinjam
                    </label>
                    <input
                      id="tanggal_pinjam"
                      type="date"
                      value={loan.tanggal_pinjam}
                      onChange={(e) =>
                        setLoan((c) => ({
                          ...c,
                          tanggal_pinjam: e.target.value,
                        }))
                      }
                      className={input}
                      required
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="tanggal_kembali"
                      className="block mb-1 text-sm font-medium"
                    >
                      Tanggal kembali (opsional)
                    </label>
                    <input
                      id="tanggal_kembali"
                      type="date"
                      min={loan.tanggal_pinjam}
                      value={loan.tanggal_kembali}
                      onChange={(e) =>
                        setLoan((c) => ({
                          ...c,
                          tanggal_kembali: e.target.value,
                        }))
                      }
                      className={input}
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={busy}
                  className="text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg text-sm font-medium px-4 py-2 disabled:opacity-50 cursor-pointer"
                >
                  Pinjam Buku
                </button>
              </form>

              <div className="flex flex-wrap gap-3 mt-4">
                <Link
                  to={`/books/${id}/edit`}
                  className="border border-gray-300 hover:bg-gray-100 rounded-lg text-sm font-medium px-4 py-2"
                >
                  Ubah Buku
                </Link>
                <button
                  onClick={handleDelete}
                  disabled={busy}
                  className="text-white bg-red-600 hover:bg-red-700 rounded-lg text-sm font-medium px-4 py-2 disabled:opacity-50 cursor-pointer"
                >
                  Hapus Buku
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </article>
  );
}
