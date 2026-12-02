import React from "react";
import { Navigate } from "react-router-dom";
import { hasRole, isAuthenticated } from "../../utils/auth";

const ProtectedRoute = ({ children, roles }) => {
  if (!isAuthenticated()) {
    return <Navigate to="/login" replace />;
  }

  if (roles?.length && !hasRole(...roles)) {
    return <Navigate to="/" replace />;
  }

  return children;
};

export default ProtectedRoute;
