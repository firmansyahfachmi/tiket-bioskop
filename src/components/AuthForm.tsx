import { useState } from "react";
import { setAuth } from "../lib/storage";

type Props = { initialMode?: "login" | "register" };

export default function AuthForm({ initialMode = "login" }: Props) {
  const API_BASE: string = import.meta.env.PUBLIC_API_BASE_URL ?? "http://localhost:3000";
  const [mode, setMode] = useState<"login" | "register">(initialMode);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [msg, setMsg] = useState("");

  const [fullName, setFullName] = useState("");

  async function register() {
    if (!email || !fullName || !password) {
      setMsg("Nama, email, dan password wajib diisi");
      return;
    }
    try {
      const res = await fetch(`${API_BASE}/api/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, name: fullName }),
      });
      if (!res.ok) {
        const text = await res.text();
        setMsg(`Gagal register: ${text || res.status}`);
        return;
      }
      let data: any = {};
      try { data = await res.json(); } catch {}
      setAuth(data.user, data.token)
      setMsg("Registrasi berhasil");
      if (typeof window !== 'undefined') window.location.href = '/'
    } catch (e: any) {
      setMsg("Gagal register: jaringan/endpoint tidak tersedia");
    }
  }

  async function login() {
    if (!email || !password) {
      setMsg("Email dan password wajib diisi");
      return;
    }
    try {
      const res = await fetch(`${API_BASE}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      if (!res.ok) {
        const text = await res.text();
        setMsg(`Gagal login: ${text || res.status}`);
        return;
      }
      let data: any = {};
      try { data = await res.json(); } catch {}
      setAuth(data.user, data.token)
      setMsg("Login berhasil");
      if (typeof window !== 'undefined') window.location.href = '/'
    } catch (e: any) {
      setMsg("Gagal login: jaringan/endpoint tidak tersedia");
    }
  }


  return (
    <div className="w-full">
      {mode === "login" ? (
        <div className="flex flex-col gap-4">
          <label className="text-sm">Email</label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
              ✉️
            </span>
            <input
              className="w-full bg-white/5 border border-white/10 text-white placeholder-gray-400 rounded pl-10 p-3"
              placeholder="nama@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <label className="text-sm">Password</label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
              🔒
            </span>
            <input
              className="w-full bg-white/5 border border-white/10 text-white placeholder-gray-400 rounded pl-10 pr-10 p-3"
              placeholder="••••••••"
              type={show ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <button
              type="button"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-300"
              onClick={() => setShow((s) => !s)}
            >
              {show ? "👁️" : "👁️‍🗨️"}
            </button>
          </div>
          <button
            className="px-4 py-3 rounded bg-red-600 text-white"
            onClick={login}
          >
            Masuk
          </button>

          <div className="text-sm">
            <span className="text-gray-400">Belum punya akun?</span>{" "}
            <a href="/register" className="text-red-500">
              Daftar sekarang
            </a>
          </div>

          {msg && <p className="text-sm text-white">{msg}</p>}
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          <label className="text-sm">Nama</label>
          <input
            className="w-full bg-white/5 border border-white/10 text-white placeholder-gray-400 rounded p-3"
            placeholder="Name"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
          />
          <label className="text-sm">Email</label>
          <input
            className="w-full bg-white/5 border border-white/10 text-white placeholder-gray-400 rounded p-3"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <label className="text-sm">Password</label>
          <div className="relative">
            <input
              className="w-full bg-white/5 border border-white/10 text-white placeholder-gray-400 rounded pr-10 p-3"
              placeholder="Minimal 8 karakter"
              type={show ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <button
              type="button"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-300"
              onClick={() => setShow((s) => !s)}
            >
              {show ? "👁️" : "👁️‍🗨️"}
            </button>
          </div>
          <div className="text-sm text-white/70">Role: customer</div>
          <button className="px-4 py-3 rounded bg-red-600 text-white" onClick={register}>Daftar</button>
          <div className="text-sm">
            <span className="text-gray-400">Sudah punya akun?</span>{" "}
            <a href="/login" className="text-red-500">Masuk sekarang</a>
          </div>
          {msg && <p className="text-sm text-white">{msg}</p>}
        </div>
      )}
    </div>
  );
}
