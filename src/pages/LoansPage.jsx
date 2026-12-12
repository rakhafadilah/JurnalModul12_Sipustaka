import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../api/client";

export default function LoansPage() {
  const [loans, setLoans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadLoans() {
    try {
      // GET /api/loans hanya mengembalikan peminjaman milik pengguna login
      const data = await apiRequest("/loans");
      setLoans(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadLoans();
  }, []);

  async function handleReturn(id) {
    setError("");
    try {
      await apiRequest(`/loans/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ status: "Dikembalikan" }),
      });
      await loadLoans();
    } catch (err) {
      setError(err.message); // contoh: 403, 404, 422 dari Laravel
    }
  }

  async function handleDelete(id) {
    if (!window.confirm("Hapus data peminjaman ini?")) return;

    setError("");
    try {
      await apiRequest(`/loans/${id}`, { method: "DELETE" });
      await loadLoans();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <section>
      <h1 className="text-3xl font-extrabold text-gray-900 mb-6">
        Peminjaman Saya
      </h1>

      {error && (
        <div className="p-4 mb-6 text-sm text-red-800 rounded-lg bg-red-50 border border-red-200">
          <b>Error:</b> {error}
        </div>
      )}

      {loading ? (
        <p className="text-gray-500">Memuat data peminjaman...</p>
      ) : loans.length === 0 ? (
        <p className="text-gray-500">
          Belum ada peminjaman.{" "}
          <Link to="/" className="text-primary-600 hover:underline">
            Cari buku
          </Link>
        </p>
      ) : (
        <div className="overflow-x-auto bg-white border border-gray-200 rounded-xl">
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-50 text-gray-700">
              <tr>
                <th className="px-4 py-3">Buku</th>
                <th className="px-4 py-3">Tanggal Pinjam</th>
                <th className="px-4 py-3">Tanggal Kembali</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {loans.map((loan) => (
                <tr key={loan.id} className="border-t border-gray-100">
                  <td className="px-4 py-3">
                    {loan.book?.judul || `Buku #${loan.book_id}`}
                  </td>
                  <td className="px-4 py-3">{loan.tanggal_pinjam}</td>
                  <td className="px-4 py-3">{loan.tanggal_kembali || "-"}</td>
                  <td className="px-4 py-3">{loan.status}</td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-2">
                      <Link
                        to={`/loans/${loan.id}`}
                        className="border border-gray-300 hover:bg-gray-100 rounded-lg px-3 py-1.5"
                      >
                        Detail
                      </Link>
                      {loan.status !== "Dikembalikan" && (
                        <button
                          onClick={() => handleReturn(loan.id)}
                          className="text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg px-3 py-1.5 cursor-pointer"
                        >
                          Dikembalikan
                        </button>
                      )}
                      <button
                        onClick={() => handleDelete(loan.id)}
                        className="text-white bg-red-600 hover:bg-red-700 rounded-lg px-3 py-1.5 cursor-pointer"
                      >
                        Hapus
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
