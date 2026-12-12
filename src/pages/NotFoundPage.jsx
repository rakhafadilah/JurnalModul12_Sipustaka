import { Link } from "react-router-dom";

export default function NotFoundPage() {
  return (
    <section className="max-w-screen-md mx-auto my-12 p-8 text-center bg-white border border-gray-100 rounded-xl shadow-xs">
      <h1 className="mb-4 text-7xl font-extrabold text-primary-600">404</h1>
      <p className="mb-4 text-3xl font-bold text-gray-900">
        Halaman Tidak Ditemukan
      </p>
      <p className="mb-8 text-gray-500">
        Maaf, rute frontend yang Anda tuju tidak tersedia.
      </p>
      <Link
        to="/"
        className="text-white bg-primary-700 hover:bg-primary-800 rounded-lg text-sm font-medium px-5 py-2.5"
      >
        Kembali ke Beranda
      </Link>
    </section>
  );
}
