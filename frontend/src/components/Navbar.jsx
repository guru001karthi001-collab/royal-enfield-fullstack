import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { LogOut, Menu, ShieldCheck } from "lucide-react";
import { useState } from "react";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  const handleLogout = () => {
    logout();
    closeMenu();
    navigate("/", { replace: true });
  };

  const linkClass =
    "text-sm font-semibold text-neutral-700 transition hover:text-red-700";

  return (
    <header className="sticky top-0 z-50 border-b border-black/10 bg-white/95 backdrop-blur">
      <div className="flex max-w-8xl items-center justify-between px-5 py-4 sm:px-6">
        <Link
          className="text-xl font-black tracking-[0.18em] text-neutral-950"
          to={user?.role === "admin" ? "/admin" : "/"}
          onClick={closeMenu}
        >
          <h1 className="logo-font text-5xl tracking-wider">
            RIDE<span className="text-red-700">ROYAL</span>
          </h1>
        </Link>

        <button
          className="rounded-lg p-2 text-neutral-800 lg:hidden"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle navigation"
        >
          <Menu size={23} />
        </button>

        <nav
          className={`${
            menuOpen ? "flex" : "hidden"
          } absolute left-0 right-0 top-full flex-col gap-5 border-b border-black/10 bg-white px-5 py-5 shadow-lg
            lg:static lg:flex lg:flex-row lg:items-center lg:justify-end lg:gap-7 lg:border-0 lg:bg-transparent lg:p-0 lg:shadow-none`}
        >
          {/* Motorcycles - Normal User Only */}
          {(!user || user.role !== "admin") && (
            <Link className={linkClass} to="/home" onClick={closeMenu}>
              Motorcycles
            </Link>
          )}

          {user ? (
            <>
              {/* My Dashboard - Normal User Only */}
              {user.role !== "admin" && (
                <Link className={linkClass} to="/dashboard" onClick={closeMenu}>
                  My Dashboard
                </Link>
              )}

              {/* Greeting - Show Only Once */}
              {user.role === "admin" ? (
                <Link
                  to="/profile"
                  onClick={closeMenu}
                  className="inline-flex items-center justify-center rounded-full border border-neutral-300 bg-white px-5 py-2.5 text-sm font-bold text-neutral-800 transition hover:border-red-700 hover:bg-red-50 hover:text-red-700"
                >
                  Hi, Admin
                </Link>
              ) : (
                <Link
                  to="/profile"
                  onClick={closeMenu}
                  className="inline-flex items-center justify-center rounded-full border border-neutral-300 bg-white px-5 py-2.5 text-sm font-bold text-neutral-800 transition hover:border-red-700 hover:bg-red-50 hover:text-red-700"
                >
                  Hi, {user.name}
                </Link>
              )}

              {/* Admin Dashboard - Admin Only */}
              {user.role === "admin" && (
                <Link
                  to="/admin"
                  onClick={closeMenu}
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-red-700 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-red-800"
                >
                  <ShieldCheck size={16} />
                  Admin Dashboard
                </Link>
              )}

              {/* Only ONE Logout Button */}
              <button
                className="inline-flex items-center justify-center gap-2 rounded-full bg-neutral-950 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-red-700"
                onClick={handleLogout}
              >
                <LogOut size={15} />
                Logout
              </button>
            </>
          ) : (
            <>
              <Link className={linkClass} to="/login" onClick={closeMenu}>
                Login
              </Link>

              <Link
                className="rounded-full bg-red-700 px-5 py-2.5 text-center text-sm font-bold text-white transition hover:bg-red-800"
                to="/signup"
                onClick={closeMenu}
              >
                Sign up
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
