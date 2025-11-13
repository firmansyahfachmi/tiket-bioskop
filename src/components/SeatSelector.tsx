import { useEffect, useMemo, useState } from "react";

type Props = {
  studioId: number;
  selected: number[];
  onChange: (seats: number[]) => void;
  refreshKey?: number;
};

export default function SeatSelector({
  studioId,
  selected,
  onChange,
  refreshKey,
}: Props) {
  const [locked, setLocked] = useState<number[]>([]);
  const [seatsData, setSeatsData] = useState<
    { id: number; seat_number: string; is_available: boolean }[]
  >([]);
  const API_BASE: string =
    import.meta.env.PUBLIC_API_BASE_URL ?? "http://localhost:3000";

  useEffect(() => {
    let cancelled = false;
    async function fetchSeats() {
      try {
        const res = await fetch(
          `${API_BASE}/api/cinema/studios/${studioId}/seats`,
          {
            headers: { "Content-Type": "application/json" },
          }
        );
        if (!res.ok) throw new Error();
        const data = await res.json();
        if (!cancelled && Array.isArray(data)) {
          setSeatsData(data);
          const lockedApi = data
            .filter((s: any) => s && s.is_available === false)
            .map((s: any) => Number(s.id))
            .filter((n: number) => Number.isFinite(n));

          const merged = Array.from(new Set([...lockedApi])).sort(
            (a, b) => a - b
          );
          setLocked(merged);
        }
      } catch {
        setSeatsData([]);
      }
    }
    fetchSeats();
    return () => {
      cancelled = true;
    };
  }, [studioId, refreshKey]);

  const items = useMemo(
    () =>
      seatsData
        .slice()
        .sort((a, b) =>
          a.seat_number.localeCompare(b.seat_number, undefined, {
            numeric: true,
          })
        ),
    [seatsData]
  );

  function toggleSeat(id: number) {
    if (locked.includes(id)) return;
    const exists = selected.includes(id);
    const next = exists ? selected.filter((s) => s !== id) : [...selected, id];
    onChange(next);
  }

  return (
    <div className="grid grid-cols-5 gap-2">
      {items.map((s) => {
        const id = Number(s.id);
        const isLocked = locked.includes(id);
        const isSelected = selected.includes(id);
        return (
          <button
            key={id}
            disabled={isLocked}
            onClick={() => toggleSeat(id)}
            className={`h-15 rounded text-sm font-medium ${
              isLocked
                ? "bg-gray-600 cursor-not-allowed text-white"
                : isSelected
                  ? "bg-green-500 text-white"
                  : "border border-gray-300 text-white"
            }`}
          >
            {s.seat_number}
          </button>
        );
      })}
    </div>
  );
}
