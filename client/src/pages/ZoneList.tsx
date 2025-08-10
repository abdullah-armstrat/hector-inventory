import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getZones, deleteZone, type Zone } from "../api/zone";
import { useAppStore } from "../store/appStore";
import { FiPlus, FiEdit2, FiTrash2, FiSearch } from "react-icons/fi";

export default function ZoneList() {
  const navigate = useNavigate();
  const selectedWarehouseId = useAppStore((s) => s.selectedWarehouseId);
  const setSelectedZoneId = useAppStore((s) => s.setSelectedZoneId);

  const [zones, setZones] = useState<Zone[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [q, setQ] = useState("");

  useEffect(() => {
    if (!selectedWarehouseId) return;
    (async () => {
      try {
        setLoading(true);
        const all = await getZones();
        setZones(all.filter((z) => z.warehouseId === selectedWarehouseId));
        setError(null);
      } catch (err: any) {
        setError(err?.response?.data?.error || err?.message || "Failed to load zones");
      } finally {
        setLoading(false);
      }
    })();
  }, [selectedWarehouseId]);

  const filtered = useMemo(() => {
    const t = q.trim().toLowerCase();
    if (!t) return zones;
    return zones.filter(
      (z) =>
        z.name.toLowerCase().includes(t) ||
        (z.description || "").toLowerCase().includes(t)
    );
  }, [q, zones]);

  if (!selectedWarehouseId) {
    return (
      <div className="space-y-3">
        <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-amber-800">
          No warehouse selected. Please pick one first.
        </div>
        <button
          onClick={() => navigate("/warehouses")}
          className="inline-flex items-center rounded-lg border border-zinc-300 px-4 py-2 text-sm hover:bg-zinc-50"
        >
          Go to Warehouses
        </button>
      </div>
    );
  }

  async function handleDeleteZone(id: number) {
    if (!confirm("Delete this zone?")) return;
    await deleteZone(id);
    // refresh
    const all = await getZones();
    setZones(all.filter((z) => z.warehouseId === selectedWarehouseId));
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="rounded-xl border border-zinc-200 bg-white">
        <div className="flex items-center justify-between gap-3 border-b border-zinc-200 px-4 py-3">
          <h1 className="text-base font-semibold">Zones</h1>
          <div className="flex items-center gap-2">
            <button
              onClick={() => navigate("/zones/new")}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-3 py-2 text-sm text-white hover:bg-blue-700"
            >
              <FiPlus /> New Zone
            </button>
          </div>
        </div>

        {/* Search */}
        <div className="px-4 pb-4 pt-3">
          <div className="relative">
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search zones…"
              className="w-full rounded-lg border border-zinc-300 bg-white px-9 py-2 text-sm outline-none placeholder:text-zinc-400 focus:border-zinc-400"
            />
            <FiSearch className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          </div>
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-red-700">
          {error}
        </div>
      )}

      {/* Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
        {loading && (
          <div className="col-span-full rounded-lg border border-zinc-200 bg-white px-4 py-6 text-center text-sm text-zinc-500">
            Loading…
          </div>
        )}

        {!loading && filtered.length === 0 && (
          <div className="col-span-full rounded-lg border border-zinc-200 bg-zinc-50 px-4 py-6 text-center text-sm text-zinc-600">
            No zones found.
          </div>
        )}

        {filtered.map((z) => (
          <div
            key={z.id}
            onClick={() => {
              setSelectedZoneId(z.id);
              navigate(`/zones/${z.id}`);
            }}
            className="group relative cursor-pointer rounded-xl border border-zinc-200 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
          >
            {/* Actions */}
            <div className="absolute right-2 top-2 hidden gap-1 group-hover:flex">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  navigate(`/zones/${z.id}/edit`);
                }}
                className="rounded p-1 text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900"
                title="Edit"
              >
                <FiEdit2 />
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleDeleteZone(z.id);
                }}
                className="rounded p-1 text-red-600 hover:bg-red-50"
                title="Delete"
              >
                <FiTrash2 />
              </button>
            </div>

            <h2 className="truncate text-base font-semibold">{z.name}</h2>
            {z.description && (
              <p className="mt-1 line-clamp-3 text-sm text-zinc-600">
                {z.description}
              </p>
            )}

            <div className="mt-3 text-sm text-blue-600">View details →</div>
          </div>
        ))}
      </div>
    </div>
  );
}
