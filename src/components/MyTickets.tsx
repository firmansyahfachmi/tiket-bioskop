import { useEffect, useState } from "react";
import { getCurrentUserId, getAuthToken } from "../lib/storage";

export default function MyTickets() {
  const currentUserId = getCurrentUserId();
  const [bookings, setBookings] = useState<any[]>([]);
  const [selected, setSelected] = useState<any | null>(null);
  const [selectedSeatNames, setSelectedSeatNames] = useState<string[]>([]);
  const API_BASE: string =
    import.meta.env.PUBLIC_API_BASE_URL ?? "http://localhost:3000";

  useEffect(() => {
    let cancelled = false;
    async function fetchBookings() {
      try {
        const token = getAuthToken();
        const res = await fetch(`${API_BASE}/api/booking/my-bookings`, {
          headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
        });
        if (!res.ok) throw new Error();
        const data = await res.json();
        if (!cancelled && Array.isArray(data)) setBookings(data);
      } catch {
        setBookings([]);
      }
    }
    fetchBookings();
    return () => {
      cancelled = true;
    };
  }, [currentUserId]);

  useEffect(() => {
    let cancelled = false;
    async function run() {
      if (
        !selected ||
        !Array.isArray(selected.seat_ids) ||
        !selected.studio_id
      ) {
        setSelectedSeatNames([]);
        return;
      }
      try {
        const token = getAuthToken();
        const res = await fetch(
          `${API_BASE}/api/cinema/studios/${selected.studio_id}/seats`,
          {
            headers: {
              "Content-Type": "application/json",
              ...(token ? { Authorization: `Bearer ${token}` } : {}),
            },
          }
        );
        if (!res.ok) throw new Error();
        const data = await res.json();
        if (!cancelled && Array.isArray(data)) {
          const idSet = new Set(
            (selected.seat_ids as any[]).map((v) => Number(v))
          );
          const names = data
            .filter((s: any) => idSet.has(Number(s.id)))
            .map((s: any) => String(s.seat_number))
            .sort((a: string, b: string) =>
              a.localeCompare(b, undefined, { numeric: true })
            );
          setSelectedSeatNames(names);
        }
      } catch {
        setSelectedSeatNames([]);
      }
    }
    run();
    return () => {
      cancelled = true;
    };
  }, [selected, API_BASE]);

  return (
    <div className="p-4 md:p-6 space-y-6">
      <div className="flex items-center gap-3">
        <span className="font-semibold text-white">Tiket Saya</span>
      </div>
      <div className="flex gap-4 items-start">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-1/2">
          {bookings.map((b) => (
            <div
              key={String(b.id)}
              className="bg-white/5 border border-white/10 rounded p-4 text-white"
            >
              <div className="text-xs text-gray-400">Studio {b.studio_id}</div>
              <span className="text-xs text-white/60">
                {Array.isArray(b.seat_ids) ? b.seat_ids.length : 0} kursi
              </span>
              <div className="mt-2 flex gap-2">
                <button
                  className="px-3 py-2 rounded bg-red-600 text-white"
                  onClick={() => setSelected(b)}
                >
                  Lihat QR
                </button>
              </div>
            </div>
          ))}
          {bookings.length === 0 && (
            <div className="text-white/60 text-sm">Belum ada tiket aktif</div>
          )}
        </div>
        {selected && (
          <div className="bg-white/5 border border-white/10 rounded p-4 text-white w-1/2 h-[480px]">
            <div className="font-semibold mb-2">Detail Tiket</div>
            <div className="text-sm">
              Kode: {String(selected.booking_code ?? selected.id)}
            </div>
            <div className="text-sm">Studio: {selected.studio_id}</div>
            <div className="text-sm">
              Kursi:{" "}
              {selectedSeatNames.length ? selectedSeatNames.join(", ") : "-"}
            </div>
            <div className="mt-4 flex items-center justify-center h-64 bg-black/20 border border-white/10 rounded">
              {selected.qr_code ? (
                <img src={selected.qr_code} className="h-56 w-56" />
              ) : (
                <div className="text-white/60 text-sm">QR belum tersedia</div>
              )}
            </div>
            <div className="mt-3">
              <button
                className="px-3 py-2 rounded bg-gray-600 text-white"
                onClick={() => setSelected(null)}
              >
                Tutup
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
