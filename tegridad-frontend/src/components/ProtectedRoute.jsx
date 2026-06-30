import React from "react";
import { Navigate, useLocation } from "react-router-dom";

export default function ProtectedRoute({ children, allowedRoles = [] }) {
  const location = useLocation();

  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user") || "null");

  if (!token || !user) {
    return (
      <Navigate
        to="/login"
        replace
        state={{
          redirectTo: location.pathname + location.search,
        }}
      />
    );
  }

  const userRole = String(user?.role || "").trim().toUpperCase();

  const hasRoleRestriction = allowedRoles.length > 0;

  const isAllowed =
    !hasRoleRestriction ||
    allowedRoles.map((role) => role.toUpperCase()).includes(userRole);

  if (!isAllowed) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}