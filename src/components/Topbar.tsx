import { useEffect, useState } from "react";
import { getAuthToken, getCurrentUser, clearAuth } from "../lib/storage";

export default function Topbar() {
  const [token, setToken] = useState<string | undefined>(undefined);
  const [user, setUser] = useState<any | undefined>(undefined);

  useEffect(() => {
    setToken(getAuthToken());
    setUser(getCurrentUser());
  }, []);

  const isAuthed = !!token && !!user;
  const name = user?.name || "Pengguna";
  const role = user?.role || "customer";
  const avatar = "https://i.pravatar.cc/40?u=" + encodeURIComponent(user?.email || user?.id || "user");

  function logout() {
    clearAuth();
    if (typeof window !== "undefined") window.location.href = "/";
  }

  return (
    <header id="topbar" className="w-full bg-[#0f0f10] border-b border-white/10 text-white">
      <div className="flex items-center gap-3 p-4">
        <div className="w-8 h-8 rounded bg-red-600 flex items-center justify-center">🎟️</div>
        <span className="font-semibold">CineBook</span>
        <div id="profile" className={(isAuthed ? "flex" : "hidden") + " ml-auto items-center gap-2"}>
          <img id="profile-avatar" className="w-8 h-8 rounded-full" src={avatar} />
          <div className="leading-tight">
            <div id="profile-name" className="text-white font-semibold text-sm">{name}</div>
            <div id="profile-role" className="text-white/60 text-xs">{role}</div>
          </div>
          <button id="logout-btn" className="ml-2 px-3 py-1 rounded bg-red-600 text-white" onClick={logout}>Logout</button>
        </div>
      </div>
    </header>
  );
}