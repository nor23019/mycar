import React, { useEffect, useState } from "react";
import { auth, db } from "../firebase";
import {
  collection,
  getDocs,
  doc,
  updateDoc,
  deleteDoc,
} from "firebase/firestore";
import { Clock, Pencil, Trash2 } from "lucide-react";

function normalizeDate(value) {
  if (!value) return null;

  if (typeof value === "string") {
    const [year, month, day] = value.split("-").map(Number);
    return new Date(year, month - 1, day);
  }

  if (value.toDate) {
    return value.toDate();
  }

  if (value instanceof Date) return value;

  return null;
}

// For filling <input type="date" />
function formatDateForInput(value) {
  const d = normalizeDate(value);
  if (!d) return "";
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

function MaintenanceTimeline() {
  const [cars, setCars] = useState([]);
  const [selectedCarId, setSelectedCarId] = useState("");
  const [maintenance, setMaintenance] = useState([]);
  const [loadingCars, setLoadingCars] = useState(true);
  const [loadingMaint, setLoadingMaint] = useState(false);

  // modal state for editing
  const [open, setOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [service, setService] = useState("");
  const [date, setDate] = useState("");
  const [mileage, setMileage] = useState("");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);

  // Load cars for current user
  useEffect(() => {
    const fetchCars = async () => {
      try {
        const user = auth.currentUser;
        if (!user) {
          setLoadingCars(false);
          return;
        }

        const carsRef = collection(db, "Users", user.uid, "Cars");
        const snap = await getDocs(carsRef);
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        setCars(list);

        if (list.length > 0) {
          setSelectedCarId(list[0].id);
        }
      } catch (err) {
        console.error("Failed to fetch cars:", err);
      } finally {
        setLoadingCars(false);
      }
    };

    fetchCars();
  }, []);

  // Load Maintenance
  useEffect(() => {
    const fetchMaintenance = async () => {
      if (!selectedCarId) {
        setMaintenance([]);
        return;
      }

      try {
        setLoadingMaint(true);
        const user = auth.currentUser;
        if (!user) {
          setLoadingMaint(false);
          return;
        }

        const maintRef = collection(
          db,
          "Users",
          user.uid,
          "Cars",
          selectedCarId,
          "Maintenance"
        );
        const snap = await getDocs(maintRef);

        const items = snap.docs.map((d) => ({
          id: d.id,
          ...d.data(),
        }));

        // Sort by Date (oldest → newest)
        const sorted = items.sort((a, b) => {
          const da = normalizeDate(a.date);
          const db = normalizeDate(b.date);
          if (!da || !db) return 0;
          return da.getTime() - db.getTime();
        });

        setMaintenance(sorted);
      } catch (err) {
        console.error("Failed to fetch maintenance:", err);
      } finally {
        setLoadingMaint(false);
      }
    };

    fetchMaintenance();
  }, [selectedCarId]);

  const today = new Date();

  // --- Edit / Delete logic ---

  const openEditModal = (item) => {
    setEditingItem(item);
    setService(item.service || "");
    setDate(formatDateForInput(item.date));
    setMileage(
      item.mileage !== undefined && item.mileage !== null
        ? String(item.mileage)
        : ""
    );
    setNotes(item.notes || "");
    setOpen(true);
  };

  const resetForm = () => {
    setEditingItem(null);
    setService("");
    setDate("");
    setMileage("");
    setNotes("");
  };

  const handleSaveMaintenance = async (e) => {
    e.preventDefault();
    const user = auth.currentUser;
    if (!user || !editingItem || !selectedCarId || saving) return;

    setSaving(true);

    try {
      const maintDocRef = doc(
        db,
        "Users",
        user.uid,
        "Cars",
        selectedCarId,
        "Maintenance",
        editingItem.id
      );

      const payload = {
        service,
        date: date || null, // store as "YYYY-MM-DD" string
        mileage: mileage ? Number(mileage) : null,
        notes,
      };

      await updateDoc(maintDocRef, payload);

      // update local state so we don't have to refetch
      setMaintenance((prev) =>
        prev
          .map((m) =>
            m.id === editingItem.id
              ? { ...m, ...payload }
              : m
          )
          .sort((a, b) => {
            const da = normalizeDate(a.date);
            const db = normalizeDate(b.date);
            if (!da || !db) return 0;
            return da.getTime() - db.getTime();
          })
      );

      setOpen(false);
      resetForm();
    } catch (err) {
      console.error("Failed to update maintenance:", err);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteMaintenance = async (itemId) => {
    const user = auth.currentUser;
    if (!user || !selectedCarId) return;

    const confirmDelete = window.confirm(
      "Are you sure you want to delete this maintenance record?"
    );
    if (!confirmDelete) return;

    try {
      const maintDocRef = doc(
        db,
        "Users",
        user.uid,
        "Cars",
        selectedCarId,
        "Maintenance",
        itemId
      );
      await deleteDoc(maintDocRef);

      // update local state
      setMaintenance((prev) => prev.filter((m) => m.id !== itemId));
    } catch (err) {
      console.error("Failed to delete maintenance:", err);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-neutral-200 p-5 h-full">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-2xl font-semibold text-neutral-800 flex items-center gap-2">
          <Clock size={20} />
          Maintenance Timeline
        </h2>

        {/* Car Selector */}
        <div>
          {loadingCars ? (
            <span className="text-xs text-neutral-500">Loading cars…</span>
          ) : cars.length === 0 ? (
            <span className="text-xs text-neutral-500">
              No cars available. Add a car first.
            </span>
          ) : (
            <select
              className="border border-neutral-300 rounded-lg px-3 py-2 text-sm text-neutral-800"
              value={selectedCarId}
              onChange={(e) => setSelectedCarId(e.target.value)}
            >
              {cars.map((car) => (
                <option key={car.id} value={car.id}>
                  {car.make} {car.model} {car.year ? `(${car.year})` : ""}
                </option>
              ))}
            </select>
          )}
        </div>
      </div>

      {/* Timeline Content */}
      {loadingMaint ? (
        <p className="text-neutral-400 text-sm mt-3">Loading timeline...</p>
      ) : !selectedCarId ? (
        <p className="text-neutral-500 text-sm mt-3">
          Select a car to view its maintenance timeline.
        </p>
      ) : maintenance.length === 0 ? (
        <p className="text-neutral-500 text-sm mt-3">
          No maintenance records for this car yet.
        </p>
      ) : (
        <div className="mt-4 overflow-x-auto">
          <div className="flex items-start gap-10 min-w-max pb-4">
            {maintenance.map((item, index) => {
              const dateObj = normalizeDate(item.date);
              const isFuture = dateObj && dateObj.getTime() > today.getTime();

              return (
                <div
                  key={item.id}
                  className="flex flex-col items-center min-w-[220px]"
                >
                  {/* Date Label */}
                  <div className="mb-2 text-xs text-neutral-500">
                    {dateObj ? dateObj.toLocaleDateString() : "No date"}
                  </div>

                  {/* Dot + line */}
                  <div className="flex items-center w-full">
                    {/* Left line */}
                    {index !== 0 && (
                      <div className="flex-1 h-px bg-neutral-300" />
                    )}

                    {/* Dot */}
                    <div
                      className={`w-3 h-3 rounded-full border-2 ${
                        isFuture
                          ? "bg-emerald-100 border-emerald-500"
                          : "bg-neutral-100 border-neutral-600"
                      }`}
                    />

                    {/* Right line */}
                    {index !== maintenance.length - 1 && (
                      <div className="flex-1 h-px bg-neutral-300" />
                    )}
                  </div>

                  {/* Card */}
                  <div className="mt-3 bg-neutral-50 border border-neutral-200 rounded-lg px-3 py-2 w-full text-left">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1">
                        <p className="text-sm font-semibold text-neutral-800">
                          {item.service || "Service"}
                        </p>
                        {item.mileage !== undefined &&
                          item.mileage !== null && (
                            <p className="text-xs text-neutral-500">
                              Mileage: {item.mileage} mi
                            </p>
                          )}
                        {item.notes && (
                          <p className="text-xs text-neutral-500 mt-1 line-clamp-2">
                            {item.notes}
                          </p>
                        )}
                        <p
                          className={`mt-1 text-[11px] font-medium ${
                            isFuture ? "text-emerald-600" : "text-neutral-500"
                          }`}
                        >
                          {isFuture ? "Upcoming" : "Completed"}
                        </p>
                      </div>

                      {/* Edit / Delete buttons */}
                      <div className="flex flex-col gap-1">
                        <button
                          type="button"
                          className="p-1 rounded-md hover:bg-neutral-100"
                          onClick={() => openEditModal(item)}
                          title="Edit maintenance"
                        >
                          <Pencil size={14} className="text-neutral-700" />
                        </button>
                        <button
                          type="button"
                          className="p-1 rounded-md hover:bg-red-50"
                          onClick={() => handleDeleteMaintenance(item.id)}
                          title="Delete maintenance"
                        >
                          <Trash2 size={14} className="text-red-600" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* EDIT MODAL */}
      {open && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/40 z-40">
          <div className="bg-white rounded-xl p-6 w-full max-w-md shadow-lg border border-neutral-200">
            <h3 className="text-xl font-semibold mb-4">
              Edit Maintenance
            </h3>

            <form onSubmit={handleSaveMaintenance} className="space-y-4">
              <div>
                <label className="block text-sm text-neutral-600 mb-1">
                  Service
                </label>
                <input
                  type="text"
                  className="w-full border border-neutral-300 rounded-lg px-3 py-2"
                  value={service}
                  onChange={(e) => setService(e.target.value)}
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm text-neutral-600 mb-1">
                    Date
                  </label>
                  <input
                    type="date"
                    className="w-full border border-neutral-300 rounded-lg px-3 py-2"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                  />
                </div>

                <div>
                  <label className="block text-sm text-neutral-600 mb-1">
                    Mileage
                  </label>
                  <input
                    type="number"
                    className="w-full border border-neutral-300 rounded-lg px-3 py-2"
                    value={mileage}
                    onChange={(e) => setMileage(e.target.value)}
                    placeholder="e.g. 54000"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm text-neutral-600 mb-1">
                  Notes
                </label>
                <textarea
                  className="w-full border border-neutral-300 rounded-lg px-3 py-2 text-sm"
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Optional notes about the service"
                />
              </div>

              <div className="flex justify-end gap-3 mt-4">
                <button
                  type="button"
                  className="px-4 py-2 rounded-lg text-sm text-neutral-600 hover:bg-neutral-100"
                  onClick={() => {
                    setOpen(false);
                    resetForm();
                  }}
                  disabled={saving}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-neutral-900 text-white rounded-lg text-sm hover:bg-neutral-700 disabled:opacity-60"
                  disabled={saving}
                >
                  {saving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default MaintenanceTimeline;