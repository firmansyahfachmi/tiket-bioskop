import { useEffect, useState } from "react";
import SeatSelector from "./SeatSelector";
import { getAuthToken } from "../lib/storage";

export default function BookingForm() {
  const [studioId, setStudioId] = useState(1);
  const [seats, setSeats] = useState<number[]>([]);
  const [qrUrl, setQrUrl] = useState<string>("");
  const [msg, setMsg] = useState("");
  const [refreshSeatsKey, setRefreshSeatsKey] = useState(0);
  const [studios, setStudios] = useState<
    { id: number; name: string; total_seats: number }[]
  >([]);
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const API_BASE: string =
    (import.meta as any).env?.PUBLIC_API_BASE_URL ?? "http://localhost:3000";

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

  async function book() {
    if (!customerName.trim()) {
      setMsg("Nama pelanggan wajib diisi");
      return;
    }
    if (!customerEmail.trim()) {
      setMsg("Email pelanggan wajib diisi");
      return;
    }
    if (seats.length === 0) {
      setMsg("Pilih kursi terlebih dahulu");
      return;
    }

    try {
      const token = getAuthToken();
      const res = await fetch(`${API_BASE}/api/booking/offline`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          studioId,
          seatIds: seats,
          customerName,
          customerEmail,
        }),
      });
      if (!res.ok) {
        const txt = await res.text();
        throw new Error(txt || String(res.status));
      }
      let data: any = {};
      try {
        data = await res.json();
      } catch {}

      const qr = data?.qrCode || data?.booking?.qr_code;
      if (qr) setQrUrl(qr);
      setMsg("Booking offline berhasil");
      setSeats([]);
      setRefreshSeatsKey((k) => k + 1);
      return;
    } catch (e: any) {
      setSeats([]);
      setRefreshSeatsKey((k) => k + 1);
    }
  }

  return (
    <div className="w-full p-4 md:p-6 space-y-4">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="bg-white/5 border border-white/10 rounded p-4 space-y-3">
          <div className="text-white font-semibold mb-2">
            Informasi Pelanggan
          </div>
          <div className="grid grid-cols-1 md:grid-cols-1 gap-3">
            <div>
              <label className="text-sm text-white/80">Nama Pelanggan</label>
              <input
                className="w-full bg-white/5 border border-white/10 text-white rounded p-2"
                placeholder="Masukkan nama pelanggan"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="text-sm text-white/80">Email</label>
              <input
                className="w-full bg-white/5 border border-white/10 text-white rounded p-2"
                placeholder="email@example.com"
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
                required
              />
            </div>
          </div>
        </div>

        <div className="bg-white/5 border border-white/10 rounded p-4 space-y-3">
          <div className="text-white font-semibold mb-2">Studio</div>
          <label className="text-sm text-white/80">Studio</label>
          <select
            className="w-full bg-white/5 border border-white/10 text-black rounded p-2"
            style={{ color: "#fff" }}
            value={studioId}
            onChange={(e) => setStudioId(parseInt(e.target.value))}
          >
            {studios.map((s) => (
              <option key={s.id} value={s.id} style={{ color: "#000" }}>
                {s.name} • {s.total_seats} Kursi
              </option>
            ))}
          </select>
        </div>

        <div className="bg-white/5 border border-white/10 rounded p-4 space-y-3">
          <div className="text-white font-semibold mb-2">Ringkasan Booking</div>
          <div className="text-white/80 text-sm space-y-1">
            <div>Pelanggan: {customerName || "-"}</div>
            <div>Studio: {studioId}</div>
            <div>Total Kursi: {seats.length}</div>
          </div>
          <button
            className="mt-3 w-full bg-red-600 text-white rounded p-3"
            onClick={book}
          >
            Generate Tiket & QR
          </button>
          {msg && <div className="mt-2 text-white text-sm">{msg}</div>}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white/5 border border-white/10 rounded p-4">
          <div className="text-white font-semibold mb-2">
            Pilih Kursi - Studio {studioId}
          </div>
          <div className="mb-3">
            <SeatSelector
              studioId={studioId}
              selected={seats}
              onChange={setSeats}
              refreshKey={refreshSeatsKey}
            />
          </div>
          <div className="text-xs text-white/70 flex gap-4">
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

        <div className="bg-white/5 border border-white/10 rounded p-4">
          <div className="text-white font-semibold mb-2">QR Code Tiket</div>
          <div className="mt-2 border border-white/10 rounded p-4 flex items-center justify-center h-64 bg-black/20">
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
