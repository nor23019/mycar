// src/components/Sidebar.jsx
import React, { useEffect, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { auth, db } from "./firebase";
import { signOut } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";

// Lucide Icons
import { Home, Car, Settings, LogOut, User } from "lucide-react";

// Sidebar Component
function Sidebar() {
  const [userDoc, setUserDoc] = useState(null);
  const navigate = useNavigate();

  // Load user document
  useEffect(() => {
    const u = auth.currentUser;
    if (!u) return;
    (async () => {
      const snap = await getDoc(doc(db, "Users", u.uid));
      if (snap.exists()) setUserDoc(snap.data());
    })();
  }, []);

  const handleLogout = async () => {
    await signOut(auth);
    navigate("/login", { replace: true });
  };

  const linkBase ="flex items-center gap-2 px-3 py-2 rounded-lg text-md transition";
  const inactive = "text-neutral-800 hover:bg-neutral-200";
  const active = "text-neutral-800  hover:bg-neutral-200";

  return (
    <>
      <aside className="border-r border-neutral-200 bg-white min-h-screen w-64">
        {/* Header */}
        <div className="flex items-center justify-between px-3 py-3 border-b border-neutral-200">
          <div className="text-neutral-900 font-semibold">MyCar</div>
          <div className="w-6" />
        </div>

        {/* User Summary */}
        <div className="px-3 py-4 border-b border-neutral-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-neutral-200 flex items-center justify-center text-neutral-600">
              <User size={30} />
            </div>
            <div className="min-w-0">
              <p className="text-lg font-medium text-neutral-900 truncate">
                {userDoc
                  ? `${userDoc.firstName} ${userDoc.lastName}`
                  : "Loading…"}
              </p>
              <p className="text-xs text-neutral-500 truncate">
                {userDoc?.email || ""}
              </p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="p-3 space-y-1">
          <NavLink
            to="/profile"
            className={({ isActive }) =>
              `${linkBase} ${isActive ? active : inactive}`
            }
          >
            <Home size={18} />
            <span>Dashboard</span>
          </NavLink>

          <NavLink
            to="/profile#cars"
            className={({ isActive }) =>
              `${linkBase} ${isActive ? active : inactive}`
            }
          >
            <Car size={18} />
            <span>My Cars</span>
          </NavLink>

          <NavLink
            to="/settings"
            className={({ isActive }) =>
              `${linkBase} ${isActive ? active : inactive}`
            }
          >
            <Settings size={18} />
            <span>Settings</span>
          </NavLink>
        </nav>

        {/* Logout */}
        <div className="mt-auto p-3">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-md text-red-700 hover:bg-red-100 transition"
          >
            <LogOut size={18} />
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
