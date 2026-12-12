import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { apiRequest } from "../api/client";

export default function LoanDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loan, setLoan] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadLoan() {
      try {
        // 403 jika peminjaman milik pengguna lain, 404 jika tidak ada
        const data = await apiRequest(`/loans/${id}`);
        setLoan(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadLoan();
  }, [id]);

  async function handleReturn() {
    setError("");
    try {
      const updated = await apiRequest(`/loans/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ status: "Dikembalikan" }),
      });
      setLoan(updated);
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete() {
    if (!window.confirm("Hapus data peminjaman ini?")) return;

    setError("");
    try {
      await apiRequest(`/loans/${id}`, { method: "DELETE" });
      navigate("/loans");
    } catch (err) {
      setError(err.message);
    }
  }

  if (loading) return <p className="text-gray-500">Memuat peminjaman...</p>;

  if (!loan) {
    return (
      <div className="max-w-xl mx-auto p-8 bg-white border border-gray-200 rounded-xl text-center">
        <div className="p-4 mb-4 text-sm text-red-800 rounded-lg bg-red-50">
          <b>Error:</b> {error || "Peminjaman tidak ditemukan"}
        </div>
        <Link to="/loans" className="text-primary-600 hover:underline">
          ← Kembali ke peminjaman saya
        </Link>
      </div>
    );
  }

  const rows = [
    ["Buku", loan.book?.judul || `Buku #${loan.book_id}`],
    ["Tanggal Pinjam", loan.tanggal_pinjam],
    ["Tanggal Kembali", loan.tanggal_kembali || "-"],
    ["Status", loan.status],
  ];

  return (
    <article className="max-w-xl mx-auto p-8 bg-white border border-gray-200 rounded-xl shadow-xs">
      <Link
        to="/loans"
        className="text-sm text-gray-500 hover:text-primary-600"
      >
        ← Kembali
      </Link>
      <h1 className="mt-3 mb-6 text-2xl font-bold">Detail Peminjaman</h1>

      {error && (
        <div className="p-4 mb-4 text-sm text-red-800 rounded-lg bg-red-50 border border-red-200">
          <b>Error:</b> {error}
        </div>
      )}

      <dl className="space-y-2 text-gray-700">
        {rows.map(([label, value]) => (
          <div key={label} className="flex gap-2">
            <dt className="w-40 font-medium">{label}</dt>
            <dd>: {value}</dd>
          </div>
        ))}
      </dl>

      <div className="flex gap-3 mt-6">
        {loan.status !== "Dikembalikan" && (
          <button
            onClick={handleReturn}
            className="text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg text-sm font-medium px-4 py-2 cursor-pointer"
          >
            Tandai Dikembalikan
          </button>
        )}
        <button
          onClick={handleDelete}
          className="text-white bg-red-600 hover:bg-red-700 rounded-lg text-sm font-medium px-4 py-2 cursor-pointer"
        >
          Hapus
        </button>
      </div>
    </article>
  );
}
