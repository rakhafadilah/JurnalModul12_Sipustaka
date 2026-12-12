import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest, coverSrc } from "../api/client";

export default function BooksPage() {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadBooks() {
      try {
        // GET /api/books bersifat publik, mengembalikan array buku
        const data = await apiRequest("/books");
        setBooks(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadBooks();
  }, []);

  return (
    <section>
      <h1 className="text-3xl font-extrabold text-gray-900 mb-6">
        Daftar Buku
      </h1>

      {error && (
        <div className="p-4 mb-6 text-sm text-red-800 rounded-lg bg-red-50 border border-red-200">
          <b>Error:</b> {error}
        </div>
      )}

      {loading ? (
        <p className="text-gray-500">Memuat buku...</p>
      ) : books.length === 0 && !error ? (
        <p className="text-gray-500">Belum ada buku.</p>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {books.map((book) => (
            <Link
              key={book.id}
              to={`/books/${book.id}`}
              className="bg-white border border-gray-200 rounded-lg overflow-hidden shadow-xs hover:shadow-md transition-shadow"
            >
              <div className="h-48 bg-gray-100 flex items-center justify-center text-sm text-gray-400">
                {book.cover_url ? (
                  <img
                    src={coverSrc(book)}
                    alt={book.judul}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  "Tanpa sampul"
                )}
              </div>
              <div className="p-4">
                <h2 className="font-bold text-gray-900 line-clamp-2">
                  {book.judul}
                </h2>
                <p className="text-sm text-gray-500 mt-1">{book.penulis}</p>
                <p className="text-xs text-gray-400 mt-1">
                  Stok: {book.stok}
                </p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
