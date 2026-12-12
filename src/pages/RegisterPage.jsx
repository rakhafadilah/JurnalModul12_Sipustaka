import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiRequest } from "../api/client";

const input =
  "bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5";

export default function RegisterPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function handleChange(event) {
    setForm((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      await apiRequest("/auth/register", {
        method: "POST",
        body: JSON.stringify(form),
      });
      navigate("/login", {
        state: {
          message: "Registrasi berhasil. Silakan login dengan akun Anda.",
        },
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="max-w-md mx-auto my-10 p-8 bg-white border border-gray-200 rounded-xl shadow-xs">
      <h1 className="text-2xl font-bold text-center mb-6">Buat Akun Baru</h1>

      {error && (
        <div className="p-4 mb-4 text-sm text-red-800 rounded-lg bg-red-50 border border-red-200">
          <b>Error:</b> {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="name" className="block mb-2 text-sm font-medium">
            Nama Lengkap
          </label>
          <input
            id="name"
            name="name"
            value={form.name}
            onChange={handleChange}
            maxLength={100}
            className={input}
            required
          />
        </div>
        <div>
          <label htmlFor="email" className="block mb-2 text-sm font-medium">
            Alamat Email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            value={form.email}
            onChange={handleChange}
            className={input}
            required
          />
        </div>
        <div>
          <label htmlFor="password" className="block mb-2 text-sm font-medium">
            Kata Sandi (Min. 8 Karakter)
          </label>
          <input
            id="password"
            name="password"
            type="password"
            minLength={8}
            value={form.password}
            onChange={handleChange}
            className={input}
            required
          />
        </div>
        <button
          type="submit"
          disabled={submitting}
          className="w-full text-white bg-primary-700 hover:bg-primary-800 font-medium rounded-lg text-sm px-5 py-2.5 disabled:opacity-50 cursor-pointer"
        >
          {submitting ? "Mendaftarkan akun..." : "Daftar sekarang"}
        </button>
      </form>

      <p className="mt-6 text-sm text-center text-gray-500">
        Sudah punya akun?{" "}
        <Link
          to="/login"
          className="font-medium text-primary-600 hover:underline"
        >
          Login di sini
        </Link>
      </p>
    </section>
  );
}
