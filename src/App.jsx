import { useState, useEffect } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import "./App.css";
import { auth } from "./components/firebase";
import Login from "./components/Login";
import Register from "./components/register.jsx"; 
import Dashboard from "./components/Dashboard/Dashboard"; 

function ProtectedRoute({ user, children }) {
  if (user === undefined) return null; 
  return user ? children : <Navigate to="/login" replace />;
}

function App() {
  const [user, setUser] = useState(undefined);

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((u) => setUser(u ?? null));
    return () => unsubscribe();
  }, []);

  return (
    <Router>
      <div className="App">
        <div className="auth-wrapper">
          <div className="auth-inner">
            {user === undefined ? (
              <div className="p-6 text-gray-600">Checking session…</div>
            ) : (
              <Routes>
                {/* Default Route */}
                <Route
                  path="/"
                  element={
                    user ? (
                      <Navigate to="/profile" replace />
                    ) : (
                      <Navigate to="/login" replace />
                    )
                  }
                />

                <Route
                  path="/login"
                  element={
                    user ? <Navigate to="/profile" replace /> : <Login />
                  }
                />
                <Route
                  path="/Register"
                  element={
                    user ? <Navigate to="/profile" replace /> : <Register />
                  }
                />

                {/* Protected dashboard*/}
                <Route
                  path="/profile"
                  element={
                    <ProtectedRoute user={user}>
                      <Dashboard /> 
                    </ProtectedRoute>
                  }
                />

                {/* 404 Fallback */}
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            )}
          </div>
        </div>
      </div>
    </Router>
  );
}

export default App;
