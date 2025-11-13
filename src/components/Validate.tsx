import { useState } from "react";
import { getAuthToken } from "../lib/storage";

type Result = {
  code?: string;
  status?: "valid" | "invalid";
  movie?: string;
  studio?: number;
  time?: string;
  seats?: number;
  at?: number;
};

export default function ValidateDashboard() {
  const [manualCode, setManualCode] = useState("");
  const [result, setResult] = useState<Result>({});

  const API_BASE: string =
    (import.meta as any).env?.PUBLIC_API_BASE_URL ?? "http://localhost:3000";

  async function validate(code: string) {
    if (!code) return;
    try {
      const token = getAuthToken();
      const res = await fetch(`${API_BASE}/api/booking/validate`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ bookingCode: code }),
      });
      if (!res.ok) throw new Error("bad status");
      const data = await res.json();
      const b = data?.booking || {};
      const r: Result = {
        code,
        status: data?.valid ? "valid" : "invalid",
        studio: b.studioId,
        seats: Array.isArray(b.seatIds) ? b.seatIds.length : undefined,
        at: Date.now(),
      };
      setResult(r);
      return;
    } catch {}
  }

  return (
    <div className="p-4 md:p-6 space-y-4">
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2 text-white">
          <span className="font-semibold">Validasi QR Code Tiket</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="space-y-4">
          <div className="bg-white/5 border border-white/10 rounded p-4">
            <label className="text-sm text-white/80">Kode Ticket Manual</label>
            <div className="mt-2 flex gap-2">
              <input
                className="flex-1 bg-white/5 border border-white/10 rounded p-2 text-white placeholder-gray-400"
                placeholder="Masukkan kode tiket"
                value={manualCode}
                onChange={(e) => setManualCode(e.target.value)}
              />
              <button
                className="px-4 py-2 rounded bg-green-600 text-white"
                onClick={() => validate(manualCode)}
              >
                Cek
              </button>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="bg-white/5 border border-white/10 rounded p-4 h-[300px] flex items-center justify-center">
            {!result.status ? (
              <div className="text-white/60">
                input kode tiket untuk memulai validasi
              </div>
            ) : result.status === "valid" ? (
              <div className="text-white text-center">
                <div className="text-5xl mb-2">✅</div>
                <div className="font-semibold">Tiket Valid</div>
                <div className="text-white/70 text-sm mt-1">
                  {result.movie} • Studio {result.studio} • {result.time}
                </div>
                <div className="text-white/70 text-xs mt-1">
                  {result.seats} kursi
                </div>
              </div>
            ) : (
              <div className="text-white text-center">
                <div className="text-5xl mb-2">❌</div>
                <div className="font-semibold">Tiket Invalid</div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
