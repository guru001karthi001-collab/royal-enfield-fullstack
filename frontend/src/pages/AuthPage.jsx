import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { LockKeyhole, Mail, UserRound } from "lucide-react";

export default function AuthPage({ mode }) {
  const isSignup = mode === "signup";
  const { login, signup } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const change = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);

    try {
      let result;

      if (isSignup) {
        result = await signup(form);
      } else {
        result = await login({
          email: form.email,
          password: form.password,
        });
      }

      const loggedInUser = result.user;

      // ADMIN LOGIN
      if (loggedInUser.role === "admin") {
        navigate("/admin", { replace: true });
      }

      // NORMAL USER LOGIN
      else {
        navigate(location.state?.from || "/", {
          replace: true,
        });
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Something went wrong",
      );
    } finally {
      setBusy(false);
    }
  };

  const inputClass =
    "mt-2 w-full rounded-xl border border-neutral-200 bg-white px-4 py-3.5 text-sm text-neutral-900 outline-none transition placeholder:text-neutral-400 focus:border-red-700 focus:ring-4 focus:ring-red-700/10";

  return (
    <main className="flex min-h-[calc(100vh-73px)] items-center justify-center bg-stone-100 px-5 py-14">
      <form
        className="w-full max-w-md rounded-3xl border border-black/5 bg-white p-7 shadow-soft sm:p-10"
        onSubmit={submit}
      >
        <p className="mb-3 text-xs font-black uppercase tracking-[0.25em] text-red-700">
          Ride Royal
        </p>

        <h1 className="text-3xl font-black tracking-tight text-neutral-950">
          {isSignup ? "Create your account" : "Welcome back"}
        </h1>

        <p className="mt-2 text-sm text-neutral-500">
          {isSignup
            ? "Join the riding community."
            : "Sign in to continue your journey."}
        </p>

        {isSignup && (
          <label className="mt-7 block text-sm font-bold text-neutral-700">
            Full name
            <span className="relative mt-1 block">
              <UserRound
                className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400"
                size={17}
              />

              <input
                className={`${inputClass} pl-11`}
                name="name"
                value={form.name}
                onChange={change}
                required
                minLength="2"
                placeholder="Your name"
              />
            </span>
          </label>
        )}

        <label className="mt-6 block text-sm font-bold text-neutral-700">
          Email address

          <span className="relative mt-1 block">
            <Mail
              className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400"
              size={17}
            />

            <input
              className={`${inputClass} pl-11`}
              name="email"
              type="email"
              value={form.email}
              onChange={change}
              required
              placeholder="you@example.com"
            />
          </span>
        </label>

        <label className="mt-6 block text-sm font-bold text-neutral-700">
          Password

          <span className="relative mt-1 block">
            <LockKeyhole
              className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400"
              size={17}
            />

            <input
              className={`${inputClass} pl-11`}
              name="password"
              type="password"
              value={form.password}
              onChange={change}
              required
              minLength="8"
              placeholder="At least 8 characters"
            />
          </span>
        </label>

        {error && (
          <p className="mt-5 rounded-xl bg-red-50 p-3 text-sm font-medium text-red-700">
            {error}
          </p>
        )}

        <button
          className="mt-7 w-full rounded-xl bg-red-700 px-5 py-4 text-sm font-extrabold text-white transition hover:bg-red-800"
          disabled={busy}
        >
          {busy
            ? "Please wait..."
            : isSignup
              ? "Create account"
              : "Login"}
        </button>

        <p className="mt-6 text-center text-sm text-neutral-500">
          {isSignup ? "Already registered?" : "New to Ride Royal?"}{" "}

          <Link
            className="font-bold text-red-700 hover:underline"
            to={isSignup ? "/login" : "/signup"}
          >
            {isSignup ? "Login" : "Create an account"}
          </Link>
        </p>
      </form>
    </main>
  );
}