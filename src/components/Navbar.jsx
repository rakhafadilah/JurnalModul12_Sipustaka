import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

export default function Navbar() {
  const { token, user, logout } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate("/login");
  }

  const btn = "rounded-lg text-sm font-medium px-3 py-2 transition-colors";

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-gray-200 shadow-xs">
      <nav className="flex justify-between items-center mx-auto max-w-screen-xl px-4 py-3">
        <Link to="/" className="text-2xl font-bold text-gray-900">
          Si<span className="text-primary-600">Pustaka</span>
        </Link>

        <div className="flex items-center gap-2">
          {token ? (
            <>
              {user?.name && (
                <span className="hidden md:inline text-sm text-gray-700 mr-1">
                  Halo, <b>{user.name}</b>
                </span>
              )}
              <Link
                to="/loans"
                className={`${btn} text-gray-700 hover:bg-gray-100`}
              >
                Peminjaman Saya
              </Link>
              <Link
                to="/books/new"
                className={`${btn} text-white bg-primary-700 hover:bg-primary-800`}
              >
                + Tambah Buku
              </Link>
              <button
                onClick={handleLogout}
                className={`${btn} text-gray-700 hover:text-red-600 hover:bg-red-50 cursor-pointer`}
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className={`${btn} text-gray-800 hover:bg-gray-100`}
              >
                Log in
              </Link>
              <Link
                to="/register"
                className={`${btn} text-white bg-primary-700 hover:bg-primary-800`}
              >
                Register
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
