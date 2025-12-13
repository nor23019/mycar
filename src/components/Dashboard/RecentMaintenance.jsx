  import React, { useEffect, useState } from "react";
  import { auth, db } from "../firebase";
  import {
    collection,
    getDocs,
    onSnapshot,
    orderBy,
    query,
    limit,
  } from "firebase/firestore";

  // Normalizer Function
  function normalizeDate(d) {
    if (!d) return 0;
    if (typeof d === "string") return Number(d.replaceAll("-", "")); 
    if (d.toDate) return d.toDate().getTime();
    return 0;
  }

  export default function RecentMaintenance() {
    const [records, setRecords] = useState([]);
    const [loading, setLoading] = useState(true);

    // Fetch Cars and Subscribe to Maintenance
    useEffect(() => {
      let carUnsubscribes = [];
      let mounted = true;

      // Initialization Function
      const init = async () => {
        const user = auth.currentUser;
        if (!user) {
          if (mounted) setLoading(false);
          return;
        }

        // Load cars once
        const carsRef = collection(db, "Users", user.uid, "Cars");
        const carsSnap = await getDocs(carsRef);
        const cars = carsSnap.docs.map((d) => ({ id: d.id, ...d.data() }));

        // For each car subscribe to Maintenance
        const all = [];

        cars.forEach((car) => {
          const maintRef = collection(
            db,
            "Users",
            user.uid,
            "Cars",
            car.id,
            "Maintenance"
          );

          // Order by "date" descending with a 5 limit
          const q = query(maintRef, orderBy("date", "desc"), limit(5));

          const unsub = onSnapshot(q, (snap) => {
            // Remove any existing records for this car and then add fresh ones
            for (let i = all.length - 1; i >= 0; i--) {
              if (all[i].carId === car.id) all.splice(i, 1);
            }
            snap.forEach((m) => {
              all.push({
                id: m.id,
                carId: car.id,
                carMake: car.make,
                carModel: car.model,
                carYear: car.year,
                ...m.data(),
              });
            });

            // Merge, sort globally by date desc and keep top 5
            const sorted = [...all].sort(
              (a, b) => normalizeDate(b.date) - normalizeDate(a.date)
            );
            if (mounted) {
              setRecords(sorted.slice(0, 5));
              setLoading(false);
            }
          });

          carUnsubscribes.push(unsub);
        });

        if (cars.length === 0 && mounted) setLoading(false);
      };

      init();

      return () => {
        mounted = false;
        carUnsubscribes.forEach((u) => u && u());
      };
    }, []);

    return (
      <div className="bg-white rounded-xl shadow-sm border border-neutral-200 p-5 h-full">
        <h2 className="text-2xl font-semibold text-neutral-800 mb-4">
          Recent Maintenance
        </h2>

        {loading ? (
          <p className="text-neutral-400 text-sm">Loading maintenance...</p>
        ) : records.length === 0 ? (
          <p className="text-neutral-500 text-sm">No maintenance records yet.</p>
        ) : (
          <ul className="space-y-3">
            {records.map((rec) => (
              <li key={`${rec.carId}-${rec.id}`} className="flex justify-between">
                <div>
                  <p className="text-sm font-medium text-neutral-800">
                    {rec.service || "Service"}
                  </p>
                  <p className="text-xs text-neutral-400">
                    {rec.carMake} {rec.carModel} {rec.carYear ? `(${rec.carYear})` : ""}
                  </p>
                  {rec.notes ? (
                    <p className="text-xs text-neutral-500 mt-1">{rec.notes}</p>
                  ) : null}
                </div>
                <div className="text-right">
                  {rec.date ? (
                    <p className="text-xs text-neutral-500">
                      {typeof rec.date === "string"
                        ? rec.date
                        : rec.date.toDate
                        ? rec.date.toDate().toLocaleDateString()
                        : ""}
                    </p>
                  ) : null}
                  {rec.mileage ? (
                    <p className="text-xs text-neutral-400">{rec.mileage} mi</p>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    );
  }
