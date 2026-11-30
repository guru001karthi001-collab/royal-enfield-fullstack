import { Routes, Route, Navigate, Outlet } from "react-router-dom";

import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";

import Compare from "./pages/Compare";
import Home from "./pages/Home";
import AuthPage from "./pages/AuthPage";
import BikeDetails from "./pages/BikeDetails";
import Admin from "./pages/Admin";
import Dashboard from "./pages/Dashboard";
import Profile from "./pages/Profile";

import { useAuth } from "./context/AuthContext";

// CUSTOMER ROUTE PROTECTION
function CustomerRoute() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="font-semibold text-neutral-600">Loading...</p>
      </div>
    );
  }

  // Admin cannot access customer pages
  if (user?.role === "admin") {
    return <Navigate to="/admin" replace />;
  }

  return <Outlet />;
}

export default function App() {
  return (
    <div className="min-h-screen bg-stone-50">
      <Navbar />

      <Routes>
        {/* CUSTOMER PAGES */}
        <Route element={<CustomerRoute />}>
          <Route path="/" element={<Home />} />
          <Route path="/home" element={<Home />} />
          <Route path="/compare" element={<Compare />} />
          <Route path="/bikes/:id" element={<BikeDetails />} />

          <Route element={<ProtectedRoute />}>
            <Route path="/dashboard" element={<Dashboard />} />
          </Route>
        </Route>

        {/* Profile - Both User and Admin */}
        <Route element={<ProtectedRoute />}>
          <Route path="/profile" element={<Profile />} />
        </Route>

        {/* LOGIN */}
        <Route path="/login" element={<AuthPage mode="login" />} />

        {/* SIGNUP */}
        <Route path="/signup" element={<AuthPage mode="signup" />} />

        {/* ADMIN PAGE */}
        <Route element={<ProtectedRoute adminOnly />}>
          <Route path="/admin" element={<Admin />} />
        </Route>

        {/* 404 PAGE */}
        <Route
          path="*"
          element={
            <main className="mx-auto max-w-7xl px-5 py-20 sm:px-8">
              <h1 className="text-3xl font-black">404 — Page not found</h1>
            </main>
          }
        />
      </Routes>
    </div>
  );
}
