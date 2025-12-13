import React, { useEffect, useState } from "react";
import { auth, db } from "../firebase";
import {
  collection,
  getDocs,
  addDoc,
  doc,
  updateDoc,
  deleteDoc,
} from "firebase/firestore";
import { Plus, Pencil, Trash2, Wrench } from "lucide-react";

function CarsOverview() {
  const [cars, setCars] = useState([]);
  const [loading, setLoading] = useState(true);

  // Car Modal State
  const [open, setOpen] = useState(false);
  const [make, setMake] = useState("");
  const [model, setModel] = useState("");
  const [year, setYear] = useState("");
  const [plate, setPlate] = useState("");
  const [mileage, setMileage] = useState("");
  const [saving, setSaving] = useState(false);
  const [editingCar, setEditingCar] = useState(null);

  // Maintenance Modal State
  const [maintenanceOpen, setMaintenanceOpen] = useState(false);
  const [selectedCar, setSelectedCar] = useState(null);
  const [service, setService] = useState("");
  const [maintenanceMileage, setMaintenanceMileage] = useState("");
  const [date, setDate] = useState("");
  const [notes, setNotes] = useState("");
  const [savingMaintenance, setSavingMaintenance] = useState(false);

  // Fetch Cars Function
  const fetchCars = async () => {
    try {
      const user = auth.currentUser;
      if (!user) {
        setLoading(false);
        return;
      }

      const carsRef = collection(db, "Users", user.uid, "Cars");
      const snap = await getDocs(carsRef);
      const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));

      setCars(list);
    } catch (err) {
      console.error("Failed to fetch cars:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCars();
  }, []);

  // Car Modal Reset
  const resetForm = () => {
    setMake("");
    setModel("");
    setYear("");
    setPlate("");
    setMileage("");
    setEditingCar(null);
  };

  const openAddModal = () => {
    resetForm();
    setOpen(true);
  };

  const openEditModal = (car) => {
    setEditingCar(car);
    setMake(car.make || "");
    setModel(car.model || "");
    setYear(car.year ? String(car.year) : "");
    setPlate(car.plate || "");
    setMileage(
      car.mileage !== undefined && car.mileage !== null
        ? String(car.mileage)
        : ""
    );
    setOpen(true);
  };

  const handleAddOrUpdateCar = async (e) => {
    e.preventDefault();
    const user = auth.currentUser;
    if (!user || saving) return;

    setSaving(true);

    try {
      const carsRef = collection(db, "Users", user.uid, "Cars");

      const payload = {
        make,
        model,
        year: year ? Number(year) : null,
        plate,
        mileage: mileage ? Number(mileage) : null,
      };

      if (editingCar) {
        const carDocRef = doc(db, "Users", user.uid, "Cars", editingCar.id);
        await updateDoc(carDocRef, payload);
      } else {
        await addDoc(carsRef, payload);
      }

      resetForm();
      setOpen(false);
      fetchCars();
    } catch (err) {
      console.error("Failed to save car:", err);
    } finally {
      setSaving(false);
    }
  };

  // Deleting a Car
  const handleDeleteCar = async (carId) => {
    const user = auth.currentUser;
    if (!user) return;

    const confirmDelete = window.confirm(
      "Are you sure you want to delete this car?"
    );
    if (!confirmDelete) return;

    try {
      const carDocRef = doc(db, "Users", user.uid, "Cars", carId);
      await deleteDoc(carDocRef);
      fetchCars();
    } catch (err) {
      console.error("Failed to delete car:", err);
    }
  };

  // Maitenance Modal Handlers
  const openMaintenanceModal = (car) => {
    setSelectedCar(car);
    setService("");

    // Pre-fill mileage with current car mileage
    setMaintenanceMileage(
      car.mileage !== undefined && car.mileage !== null
        ? String(car.mileage)
        : ""
    );
    setDate("");
    setNotes("");
    setMaintenanceOpen(true);
  };

  const handleAddMaintenance = async (e) => {
    e.preventDefault();
    const user = auth.currentUser;
    if (!user || !selectedCar || savingMaintenance) return;

    setSavingMaintenance(true);

    try {
      const maintRef = collection(
        db,
        "Users",
        user.uid,
        "Cars",
        selectedCar.id,
        "Maintenance"
      );

      await addDoc(maintRef, {
        service,
        mileage: maintenanceMileage ? Number(maintenanceMileage) : null,
        date,
        notes,
      });

      setMaintenanceOpen(false);
      setSelectedCar(null);
      setService("");
      setMaintenanceMileage("");
      setDate("");
      setNotes("");

      fetchCars();
    } catch (err) {
      console.error("Failed to add maintenance:", err);
    } finally {
      setSavingMaintenance(false);
    }
  };

  return (
    <div
      id="cars"
      className="bg-white rounded-xl shadow-sm border border-neutral-200 p-5 h-full"
    >
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-2xl font-semibold text-neutral-800">My Cars</h2>

        <button
          type="button"
          className="flex items-center gap-2 bg-neutral-900 text-white px-3 py-2 rounded-lg text-sm hover:bg-neutral-700 transition"
          onClick={openAddModal}
        >
          <Plus size={18} /> Add Car
        </button>
      </div>

      <span className="text-xs bg-neutral-100 text-neutral-500 px-2 py-1 rounded-full">
        {cars.length} total
      </span>

      {/* Display Cars */}
      {loading ? (
        <p className="text-neutral-400 text-sm mt-3">Loading cars...</p>
      ) : cars.length === 0 ? (
        <p className="text-neutral-500 text-sm mt-3">
          You don’t have any cars yet. Click “Add Car” to create one.
        </p>
      ) : (
        <div className="grid md:grid-cols-1 gap-4 mt-4">
          {cars.map((car) => (
            <div
              key={car.id}
              className="rounded-lg p-4 border border-transparent hover:border-neutral-300 transition"
            >
              <div className="flex items-start justify-between gap-2 mb-2">
                <div>
                  <p className="text-sm uppercase tracking-wide text-neutral-400">
                    {car.plate || "No plate"}
                  </p>
                  <h3 className="text-base font-semibold text-neutral-800">
                    {car.make} {car.model}
                  </h3>
                  <p className="text-neutral-500 text-sm">
                    {car.year || "Year not set"}
                  </p>
                  <p className="text-neutral-500 text-sm">
                    Mileage:{" "}
                    {car.mileage !== undefined && car.mileage !== null
                      ? `${car.mileage} mi`
                      : "0 mi"}
                  </p>
                </div>
                <div className="flex flex-col gap-1">
                  <button
                    type="button"
                    className="p-1 rounded-md hover:bg-neutral-100"
                    onClick={() => openEditModal(car)}
                    title="Edit car"
                  >
                    <Pencil size={16} className="text-neutral-700" />
                  </button>
                  <button
                    type="button"
                    className="p-1 rounded-md hover:bg-neutral-100"
                    onClick={() => openMaintenanceModal(car)}
                    title="Add maintenance"
                  >
                    <Wrench size={16} className="text-neutral-700" />
                  </button>
                  <button
                    type="button"
                    className="p-1 rounded-md hover:bg-red-50"
                    onClick={() => handleDeleteCar(car.id)}
                    title="Delete car"
                  >
                    <Trash2 size={16} className="text-red-600" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Car Modal */}
      {open && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/40 z-40">
          <div className="bg-white rounded-xl p-6 w-full max-w-md shadow-lg border border-neutral-200">
            <h3 className="text-xl font-semibold mb-4">
              {editingCar ? "Edit Car" : "Add a Car"}
            </h3>

            <form onSubmit={handleAddOrUpdateCar} className="space-y-4">
              <div>
                <label className="block text-sm text-neutral-600 mb-1">
                  Make
                </label>
                <input
                  type="text"
                  className="w-full border border-neutral-300 rounded-lg px-3 py-2"
                  value={make}
                  onChange={(e) => setMake(e.target.value)}
                  required
                />
              </div>

              <div>
                <label className="block text-sm text-neutral-600 mb-1">
                  Model
                </label>
                <input
                  type="text"
                  className="w-full border border-neutral-300 rounded-lg px-3 py-2"
                  value={model}
                  onChange={(e) => setModel(e.target.value)}
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm text-slate-600 mb-1">
                    Year
                  </label>
                  <input
                    type="number"
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-slate-500"
                    value={year}
                    onChange={(e) => setYear(e.target.value)}
                    placeholder="e.g. 2019"
                  />
                </div>

                <div>
                  <label className="block text-sm text-slate-600 mb-1">
                    Plate
                  </label>
                  <input
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-slate-500"
                    value={plate}
                    onChange={(e) => setPlate(e.target.value)}
                    placeholder="ABC-123"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm text-slate-600 mb-1">
                  Mileage
                </label>
                <input
                  type="number"
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-slate-500"
                  value={mileage}
                  onChange={(e) => setMileage(e.target.value)}
                  placeholder="e.g. 54000"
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
                  {saving
                    ? "Saving..."
                    : editingCar
                    ? "Save Changes"
                    : "Add Car"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Maintenance Modal */}
      {maintenanceOpen && selectedCar && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/40 z-40">
          <div className="bg-white rounded-xl p-6 w-full max-w-md shadow-lg border border-neutral-200">
            <h3 className="text-xl font-semibold mb-4">
              Add Maintenance – {selectedCar.make} {selectedCar.model}
            </h3>

            <form onSubmit={handleAddMaintenance} className="space-y-4">
              <div>
                <label className="block text-sm text-neutral-600 mb-1">
                  Service
                </label>
                <input
                  type="text"
                  className="w-full border border-neutral-300 rounded-lg px-3 py-2"
                  value={service}
                  onChange={(e) => setService(e.target.value)}
                  placeholder="e.g. Oil change"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm text-slate-600 mb-1">
                    Mileage
                  </label>
                  <input
                    type="number"
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-slate-500"
                    value={maintenanceMileage}
                    onChange={(e) => setMaintenanceMileage(e.target.value)}
                    placeholder="e.g. 54000"
                  />
                </div>
                <div>
                  <label className="block text-sm text-slate-600 mb-1">
                    Date
                  </label>
                  <input
                    type="date"
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-slate-500"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm text-slate-600 mb-1">
                  Notes
                </label>
                <textarea
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-slate-500 text-sm"
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Optional notes about this service"
                />
              </div>

              <div className="flex justify-end gap-3 mt-4">
                <button
                  type="button"
                  className="px-4 py-2 rounded-lg text-sm text-neutral-600 hover:bg-neutral-100"
                  onClick={() => {
                    setMaintenanceOpen(false);
                    setSelectedCar(null);
                  }}
                  disabled={savingMaintenance}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-neutral-900 text-white rounded-lg text-sm hover:bg-neutral-700 disabled:opacity-60"
                  disabled={savingMaintenance}
                >
                  {savingMaintenance ? "Saving..." : "Add Maintenance"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default CarsOverview;
