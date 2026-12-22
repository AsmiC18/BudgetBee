import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function ProtectedRoute({ children }) {
  const { user, authLoading } = useAuth();

  if (authLoading) return <div className="main">Checking session...</div>;
  if (!user) return <Navigate to="/login" replace />;

  return children;
}
