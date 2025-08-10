import React, { useEffect, useMemo, useState } from "react";
import {
  getWarehouses,
  createWarehouse,
  updateWarehouse,
  deleteWarehouse,
  type Warehouse,
} from "../api/warehouse";
import {
  getZones,
  createZone,
  updateZone,
  deleteZone,
  type Zone,
} from "../api/zone";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "../store/authStore";
import { useAppStore } from "../store/appStore";
import { FiPlus, FiEdit2, FiTrash2, FiSearch } from "react-icons/fi";

export default function WarehouseList() {
  const token = useAuthStore((s) => s.token);
  const navigate = useNavigate();

  // Global selection store
  const selectedWarehouseId = useAppStore((s) => s.selectedWarehouseId);
  const setSelectedWarehouseId = useAppStore((s) => s.setSelectedWarehouseId);
  const selectedZoneId = useAppStore((s) => s.selectedZoneId);
  const setSelectedZoneId = useAppStore((s) => s.setSelectedZoneId);

  // Local state
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [zones, setZones] = useState<Zone[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [q, setQ] = useState("");

  // Modal controls
  const [whModalOpen, setWhModalOpen] = useState(false);
  const [whEdit, setWhEdit] = useState<Warehouse | null>(null);
  const [whName, setWhName] = useState("");
  const [whCountry, setWhCountry] = useState("");

  const [znModalOpen, setZnModalOpen] = useState(false);
  const [znEdit, setZnEdit] = useState<Zone | null>(null);
  const [znName, setZnName] = useState("");
  const [znDesc, setZnDesc] = useState("");

  // Load data
  useEffect(() => {
    if (!token) navigate("/login");
  }, [token, navigate]);

  useEffect(() => {
    if (token) refreshAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  async function refreshAll() {
    try {
      setLoading(true);
      const [ws, zs] = await Promise.all([getWarehouses(), getZones()]);
      setWarehouses(ws);
      setZones(zs);
      if (ws.length > 0 && !selectedWarehouseId) {
        setSelectedWarehouseId(ws[0].id);
      }
      setError(null);
    } catch (e: any) {
      setError(e.message || "Failed to load");
    } finally {
      setLoading(false);
    }
  }

  // Warehouse CRUD
  function openNewWh() {
    setWhEdit(null);
    setWhName("");
    setWhCountry("");
    setWhModalOpen(true);
  }
  function openEditWh(w: Warehouse) {
    setWhEdit(w);
    setWhName(w.name);
    setWhCountry(w.country);
    setWhModalOpen(true);
  }
  function closeWh() {
    setWhModalOpen(false);
    setWhEdit(null);
  }
  async function saveWh() {
    const payload = { name: whName, country: whCountry };
    if (whEdit) await updateWarehouse(whEdit.id, payload);
    else await createWarehouse(payload);
    closeWh();
    refreshAll();
  }

  // Zone CRUD
  function openNewZn() {
    setZnEdit(null);
    setZnName("");
    setZnDesc("");
    setZnModalOpen(true);
  }
  function openEditZn(z: Zone) {
    setZnEdit(z);
    setZnName(z.name);
    setZnDesc(z.description || "");
    setZnModalOpen(true);
  }
  function closeZn() {
    setZnModalOpen(false);
    setZnEdit(null);
  }
  async function saveZn() {
    if (!selectedWarehouseId) return;
    const payload = {
      name: znName,
      description: znDesc,
      warehouseId: selectedWarehouseId,
    };
    if (znEdit) await updateZone(znEdit.id, payload);
    else await createZone(payload);
    closeZn();
    refreshAll();
  }

  // Toast helper
  function toast(msg: string) {
    const el = document.createElement("div");
    el.textContent = msg;
    el.className =
      "fixed bottom-4 right-4 rounded-lg bg-zinc-900 px-4 py-2 text-sm text-white shadow-lg transition-opacity duration-500";
    document.body.appendChild(el);
    setTimeout(() => {
      el.style.opacity = "0";
      setTimeout(() => document.body.removeChild(el), 500);
    }, 1600);
  }

  // Derived
  const filteredWarehouses = useMemo(() => {
    const t = q.trim().toLowerCase();
    if (!t) return warehouses;
    return warehouses.filter(
      (w) =>
        w.name.toLowerCase().includes(t) ||
        (w.country || "").toLowerCase().includes(t)
    );
  }, [q, warehouses]);

  const filteredZones = useMemo(
    () => zones.filter((z) => z.warehouseId === selectedWarehouseId),
    [zones, selectedWarehouseId]
  );

  const handleSelectZone = () => {
    const z = filteredZones.find((z) => z.id === selectedZoneId);
    if (z) toast(`Zone "${z.name}" selected!`);
  };

  return (
    <div className="space-y-6">
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-red-700">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 md:grid-cols-[320px_1fr]">
        {/* LEFT: Warehouses */}
        <section className="rounded-xl border border-zinc-200 bg-white">
          <div className="flex items-center justify-between border-b border-zinc-200 px-4 py-3">
            <h2 className="text-base font-semibold">Warehouses</h2>
            <button
              onClick={openNewWh}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-3 py-2 text-sm text-white hover:bg-blue-700"
            >
              <FiPlus /> New
            </button>
          </div>

          {/* Search */}
          <div className="px-4 pb-3 pt-3">
            <div className="relative">
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search warehouses…"
                className="w-full rounded-lg border border-zinc-300 bg-white px-9 py-2 text-sm outline-none placeholder:text-zinc-400 focus:border-zinc-400"
              />
              <FiSearch className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            </div>
          </div>

          {/* List */}
          <div className="max-h-[60vh] overflow-y-auto px-2 pb-3">
            {loading && (
              <div className="px-2 py-6 text-center text-sm text-zinc-500">
                Loading…
              </div>
            )}

            {!loading && filteredWarehouses.length === 0 && (
              <div className="px-2 py-6 text-center text-sm text-zinc-500">
                No warehouses found.
              </div>
            )}

            <ul className="space-y-2">
              {filteredWarehouses.map((w) => {
                const active = selectedWarehouseId === w.id;
                return (
                  <li key={w.id}>
                    <button
                      onClick={() => {
                        setSelectedWarehouseId(w.id);
                        setSelectedZoneId(null);
                      }}
                      className={[
                        "flex w-full items-start justify-between rounded-lg border px-3 py-2 text-left",
                        active
                          ? "border-blue-600 bg-blue-50"
                          : "border-zinc-200 bg-white hover:bg-zinc-50",
                      ].join(" ")}
                    >
                      <div>
                        <div className="font-medium">{w.name}</div>
                        <div className="text-xs text-zinc-500">
                          {w.country || "—"}
                        </div>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            openEditWh(w);
                          }}
                          className="rounded p-1 text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900"
                          title="Edit"
                        >
                          <FiEdit2 />
                        </button>
                        <button
                          onClick={async (e) => {
                            e.stopPropagation();
                            if (confirm("Delete this warehouse?")) {
                              await deleteWarehouse(w.id);
                              await refreshAll();
                            }
                          }}
                          className="rounded p-1 text-red-600 hover:bg-red-50"
                          title="Delete"
                        >
                          <FiTrash2 />
                        </button>
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>

        {/* RIGHT: Zones of selected warehouse */}
        <section className="rounded-xl border border-zinc-200 bg-white">
          <div className="flex items-center justify-between border-b border-zinc-200 px-4 py-3">
            <h2 className="text-base font-semibold">
              {selectedWarehouseId
                ? `Zones — ${
                    warehouses.find((w) => w.id === selectedWarehouseId)?.name ||
                    ""
                  }`
                : "Zones"}
            </h2>
            <div className="flex items-center gap-2">
              <button
                onClick={openNewZn}
                disabled={!selectedWarehouseId}
                className="inline-flex items-center gap-2 rounded-lg bg-green-600 px-3 py-2 text-sm text-white disabled:opacity-50 hover:enabled:bg-green-700"
              >
                <FiPlus /> New Zone
              </button>
            </div>
          </div>

          <div className="p-4">
            {!selectedWarehouseId && (
              <div className="rounded-lg border border-zinc-200 bg-zinc-50 p-4 text-sm text-zinc-600">
                Select a warehouse to view its zones.
              </div>
            )}

            {selectedWarehouseId && (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {filteredZones.map((z) => {
                  const active = selectedZoneId === z.id;
                  return (
                    <div
                      key={z.id}
                      onClick={() => setSelectedZoneId(z.id)}
                      className={[
                        "flex cursor-pointer items-center justify-between rounded-lg border px-3 py-3",
                        active
                          ? "border-green-600 bg-green-50"
                          : "border-zinc-200 bg-white hover:bg-zinc-50",
                      ].join(" ")}
                    >
                      <div className="font-medium">{z.name}</div>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            openEditZn(z);
                          }}
                          className="rounded p-1 text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900"
                          title="Edit"
                        >
                          <FiEdit2 />
                        </button>
                        <button
                          onClick={async (e) => {
                            e.stopPropagation();
                            if (confirm("Delete this zone?")) {
                              await deleteZone(z.id);
                              await refreshAll();
                            }
                          }}
                          className="rounded p-1 text-red-600 hover:bg-red-50"
                          title="Delete"
                        >
                          <FiTrash2 />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Select Zone */}
            {selectedWarehouseId && selectedZoneId && (
              <div className="mt-4 text-right">
                <button
                  onClick={handleSelectZone}
                  className="inline-flex items-center rounded-lg bg-purple-600 px-4 py-2 text-sm text-white hover:bg-purple-700"
                >
                  Select Zone
                </button>
              </div>
            )}
          </div>
        </section>
      </div>

      {/* Warehouse Modal */}
      {whModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-3">
          <div className="w-full max-w-md rounded-xl border border-zinc-200 bg-white p-6 shadow-xl">
            <h3 className="text-lg font-semibold">
              {whEdit ? "Edit Warehouse" : "New Warehouse"}
            </h3>
            <div className="mt-4 space-y-3">
              <div>
                <label className="block text-sm font-medium text-zinc-700">
                  Name
                </label>
                <input
                  className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm"
                  value={whName}
                  onChange={(e) => setWhName(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-zinc-700">
                  Country
                </label>
                <input
                  className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm"
                  value={whCountry}
                  onChange={(e) => setWhCountry(e.target.value)}
                />
              </div>
            </div>
            <div className="mt-6 flex justify-end gap-2">
              <button
                onClick={closeWh}
                className="rounded-lg border border-zinc-300 px-4 py-2 text-sm hover:bg-zinc-50"
              >
                Cancel
              </button>
              <button
                onClick={saveWh}
                className="rounded-lg bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Zone Modal */}
      {znModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-3">
          <div className="w-full max-w-md rounded-xl border border-zinc-200 bg-white p-6 shadow-xl">
            <h3 className="text-lg font-semibold">
              {znEdit ? "Edit Zone" : "New Zone"}
            </h3>
            <div className="mt-4 space-y-3">
              <div>
                <label className="block text-sm font-medium text-zinc-700">
                  Name
                </label>
                <input
                  className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm"
                  value={znName}
                  onChange={(e) => setZnName(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-zinc-700">
                  Description
                </label>
                <textarea
                  className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm"
                  rows={3}
                  value={znDesc}
                  onChange={(e) => setZnDesc(e.target.value)}
                />
              </div>
            </div>
            <div className="mt-6 flex justify-end gap-2">
              <button
                onClick={closeZn}
                className="rounded-lg border border-zinc-300 px-4 py-2 text-sm hover:bg-zinc-50"
              >
                Cancel
              </button>
              <button
                onClick={saveZn}
                className="rounded-lg bg-green-600 px-4 py-2 text-sm text-white hover:bg-green-700"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
