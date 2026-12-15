import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { homeFor } from "../roles.js";
import Icon from "../components/Icon.jsx";
import { BrandMark } from "../components/Layout.jsx";

const demos = [
  { role: "Hospital", icon: "building", email: "hospital@demo.com", password: "Hospital123!" },
  { role: "Interpreter", icon: "language", email: "translator@demo.com", password: "Translator123!" },
  { role: "Platform admin", icon: "shield", email: "admin@demo.com", password: "Admin123!" },
];

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("hospital@demo.com");
  const [password, setPassword] = useState("Hospital123!");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const user = await login(email, password);
      navigate(homeFor(user));
    } catch (err) {
      setError(err.response?.data?.error || "Could not sign in");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid min-h-screen min-h-[100dvh] lg:grid-cols-2">
      <section className="relative hidden overflow-hidden bg-ink lg:block">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(118,165,122,0.45),transparent_52%),radial-gradient(circle_at_80%_80%,rgba(255,205,30,0.22),transparent_46%)]" />
        <div className="relative flex h-full min-h-screen flex-col items-center justify-center p-12">
          <BrandMark tone="dark" size="hero" />
        </div>
      </section>

      <section className="flex items-center justify-center bg-paper px-4 py-10">
        <form onSubmit={submit} className="card w-full max-w-md animate-fade-up p-5 sm:p-8">
          <div className="mb-6 lg:hidden">
            <BrandMark size="hero" />
          </div>
          <h2 className="font-display text-2xl">Sign in</h2>
          <p className="mt-1 text-sm text-slate-500">
            Staff access only.{" "}
            <Link to="/" className="font-semibold text-brand-700 hover:underline">
              About Lisan
            </Link>
          </p>

          <label className="mt-7 block">
            <span className="label">Email</span>
            <input
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="field mt-2"
              autoComplete="username"
            />
          </label>

          <label className="mt-4 block">
            <span className="label">Password</span>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="field mt-2"
              autoComplete="current-password"
            />
          </label>

          <p className="mt-3 text-right text-sm">
            <Link to="/forgot-password" className="font-semibold text-brand-700 hover:underline">
              Forgot password?
            </Link>
          </p>

          {error ? (
            <p className="mt-4 flex items-center gap-2 rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-600">
              <Icon name="x" className="h-4 w-4" />
              {error}
            </p>
          ) : null}

          <button disabled={busy} className="btn-brand mt-6 w-full py-3">
            {busy ? "Signing in…" : "Sign in"}
          </button>

          <div className="mt-7">
            <p className="label">Demo accounts</p>
            <div className="mt-3 space-y-2">
              {demos.map((d) => (
                <button
                  type="button"
                  key={d.email}
                  onClick={() => {
                    setEmail(d.email);
                    setPassword(d.password);
                  }}
                  className="flex w-full items-center gap-3 rounded-2xl border border-slate-200 bg-white/60 px-4 py-3 text-left transition hover:border-brand-300 hover:shadow-soft"
                >
                  <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand-50 text-brand-600">
                    <Icon name={d.icon} className="h-4 w-4" />
                  </span>
                  <span className="leading-tight">
                    <span className="block text-sm font-semibold">{d.role}</span>
                    <span className="block text-xs text-slate-500">{d.email}</span>
                  </span>
                </button>
              ))}
            </div>
          </div>
        </form>
      </section>
    </div>
  );
}
