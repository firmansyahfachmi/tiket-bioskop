import { useEffect, useState } from "react";
import {
  getCurrentUserId,
  clearAuth,
  getAuthToken,
} from "../lib/storage";
import SeatSelector from "./SeatSelector";

export default function HomeDashboard() {
  const [studioId, setStudioId] = useState(1);
  const [seats, setSeats] = useState<number[]>([]);
  const [qrUrl, setQrUrl] = useState("");
  const [msg, setMsg] = useState("");
  const [studios, setStudios] = useState<{ id: number; name: string; total_seats: number }[]>([]);
  const [refreshSeatsKey, setRefreshSeatsKey] = useState(0);

  const currentUserId = getCurrentUserId();
  const isAuthed = !!currentUserId;
  const API_BASE: string = import.meta.env.PUBLIC_API_BASE_URL ?? "http://localhost:3000";


  useEffect(() => {
    let cancelled = false;
    async function fetchStudios() {
      try {
        const res = await fetch(`${API_BASE}/api/cinema/studios`, {
          headers: { "Content-Type": "application/json" },
        });
        if (!res.ok) return;
        const data = await res.json();
        if (!cancelled && Array.isArray(data)) {
          setStudios(data);
          if (data.length && studioId === undefined) setStudioId(data[0].id);
        }
      } catch {}
    }
    fetchStudios();
    return () => {
      cancelled = true;
    };
  }, []);

  async function confirmBooking() {
    if (!currentUserId) {
      setMsg("Silakan login/daftar untuk memesan");
      if (typeof window !== "undefined") window.location.href = "/login";
      return;
    }
    if (seats.length === 0) {
      setMsg("Pilih kursi terlebih dahulu");
      return;
    }
    try {
      const token = getAuthToken();
      const res = await fetch(`${API_BASE}/api/booking/online`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ studioId, seatIds: seats }),
      });
      if (!res.ok) {
        const text = await res.text();
        setMsg(`Gagal booking: ${text || res.status}`);
        return;
      }
      let data: any = {};
      try { data = await res.json(); } catch {}
      
     
      
      const qr = data?.qrCode || data?.booking?.qr_code;
      if (qr) setQrUrl(qr);
      setMsg("Booking berhasil");
      setSeats([]);
      setRefreshSeatsKey((k) => k + 1);
    } catch (e: any) {
      setMsg("Gagal booking: jaringan/endpoint tidak tersedia");
    }
  }


  return (
    <div className="p-4 md:p-6 space-y-6">
      

      <div className="bg-gradient-to-r from-red-600 to-red-700 text-white rounded p-6">
        <h2 className="text-2xl font-bold mb-2">Selamat Datang di CineBook</h2>
        <p className="mb-4">
          Pesan tiket bioskop favoritmu dengan mudah dan dapatkan QR Code instan
        </p>
        <a
          href="#booking"
          className="inline-block bg-white text-red-700 font-medium px-4 py-2 rounded"
        >
          Booking Sekarang
        </a>
      </div>

      {!isAuthed && (
        <div className="bg-yellow-500/10 border border-yellow-500/30 text-yellow-200 rounded p-4">
          Anda belum login. Silakan{" "}
          <a href="/login" className="text-yellow-300 underline">
            masuk
          </a>{" "}
          atau{" "}
          <a href="/register" className="text-yellow-300 underline">
            daftar
          </a>{" "}
          untuk melakukan booking.
        </div>
      )}

      <div id="booking" className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 bg-white/5 border border-white/10 rounded p-4">
          <div className="text-white mb-4">Booking Tiket Baru</div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="text-sm text-white/80">Studio</label>
              <select
                className="w-full bg-white/5 border border-white/10 text-black rounded p-2"
                style={{ color: "#fff" }}
                value={studioId}
                onChange={(e) => setStudioId(parseInt(e.target.value))}
              >
                {(studios.length ? studios : [
                  { id: 1, name: "Studio 1", total_seats: 20 },
                  { id: 2, name: "Studio 2", total_seats: 20 },
                  { id: 3, name: "Studio 3", total_seats: 20 },
                  { id: 4, name: "Studio 4", total_seats: 20 },
                  { id: 5, name: "Studio 5", total_seats: 20 },
                ]).map((s) => (
                  <option key={s.id} value={s.id} style={{ color: "#000" }}>
                    {s.name} • {s.total_seats} Kursi
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="mt-4">
            <div className="text-white mb-2">Pilih Kursi (maks 10 kursi)</div>
            <SeatSelector
              studioId={studioId}
              selected={seats}
              onChange={setSeats}
              refreshKey={refreshSeatsKey}
            />
            <div className="text-xs text-white/70 flex gap-4 mt-4">
              <div className="flex items-center">
                <span className="inline-block w-3 h-3 border border-gray-300 rounded mr-1"></span>
                Tersedia
              </div>
              <div className="flex items-center">
                <span className="inline-block w-3 h-3 bg-green-500 rounded ml-1 mr-1"></span>
                Terpilih
              </div>
              <div className="flex items-center">
                <span className="inline-block w-3 h-3 bg-gray-600 rounded ml-1 mr-1"></span>
                Terkunci
              </div>
            </div>
          </div>
          <button
            className="mt-4 w-full bg-red-600 text-white rounded p-3 disabled:opacity-50 disabled:cursor-not-allowed"
            onClick={confirmBooking}
            disabled={!isAuthed}
          >
            Konfirmasi Booking
          </button>
          {msg && <div className="mt-2 text-white text-sm">{msg}</div>}
        </div>
        <div className="bg-white/5 border border-white/10 rounded p-4">
          <div className="text-white mb-4">Ringkasan Booking</div>
          <div className="text-white/80 text-sm space-y-2">
            <div>Studio: {studioId}</div>
            <div>Total Kursi: {seats.length}</div>
          </div>
          <div className="mt-4 border border-white/10 rounded p-4 flex items-center justify-center h-64 bg-black/20">
            {qrUrl ? (
              <img src={qrUrl} className="h-56 w-56" />
            ) : (
              <div className="text-white/60 text-sm">
                QR Code akan muncul setelah booking dikonfirmasi
              </div>
            )}
          </div>
        </div>
      </div>

      
    </div>
  );
}
  function handleLogout() {
    clearAuth();
    if (typeof window !== "undefined") window.location.href = "/";
  }
