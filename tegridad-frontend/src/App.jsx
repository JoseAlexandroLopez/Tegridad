import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { ThemeProvider } from "./context/ThemeContext";

import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Buses from "./pages/Buses";
import Trips from "./pages/Trips";
import Tickets from "./pages/Tickets";
import EmitTicket from "./pages/EmitTicket";
import AdminSales from "./pages/AdminSales";

import ProtectedRoute from "./components/ProtectedRoute";
import WhatsAppFloat from "./components/WhatsAppFloat";
import Footer from "./components/Footer";

function App() {
  return (
    <ThemeProvider>
      <Router>
        <div className="min-h-screen flex flex-col bg-gray-50 dark:bg-zinc-950">
          <div className="flex-1">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />

              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <Dashboard />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/buses"
                element={
                  <ProtectedRoute allowedRoles={["ADMIN"]}>
                    <Buses />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/trips"
                element={
                  <ProtectedRoute allowedRoles={["ADMIN"]}>
                    <Trips />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/emit-ticket"
                element={
                  <ProtectedRoute allowedRoles={["ADMIN"]}>
                    <EmitTicket />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/sales"
                element={
                  <ProtectedRoute allowedRoles={["ADMIN"]}>
                    <AdminSales />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/tickets"
                element={
                  <ProtectedRoute>
                    <Tickets />
                  </ProtectedRoute>
                }
              />

              <Route path="*" element={<Home />} />
            </Routes>
          </div>

          <Footer />
          <WhatsAppFloat />
        </div>
      </Router>
    </ThemeProvider>
  );
}

export default App;