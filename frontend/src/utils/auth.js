import { jwtDecode } from "jwt-decode";

export const getDecodedToken = (token = localStorage.getItem("token")) => {
  if (!token) {
    throw new Error("Token manquant");
  }
  return jwtDecode(token);
};

export const getUserId = () => {
  try {
    return getDecodedToken().id;
  } catch {
    return null;
  }
};

export const getOrganisationId = () => {
  try {
    return getDecodedToken().orgId ?? null;
  } catch {
    return null;
  }
};

export const getUserRole = () => {
  try {
    const roles = getDecodedToken().roles;
    return Array.isArray(roles) && roles.length > 0 ? roles[0] : null;
  } catch {
    return null;
  }
};

export const isAuthenticated = () => {
  try {
    const decoded = getDecodedToken();
    if (!decoded?.exp) return Boolean(decoded);
    return decoded.exp * 1000 > Date.now();
  } catch {
    return false;
  }
};

export const hasRole = (...allowedRoles) => {
  const role = getUserRole();
  return role != null && allowedRoles.includes(role);
};

export const clearSession = () => {
  localStorage.clear();
};
