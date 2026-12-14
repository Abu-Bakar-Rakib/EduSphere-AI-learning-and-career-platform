import { jwtDecode } from "jwt-decode";

export const getAuthUser = () => {
  const token = localStorage.getItem("token");
  if (!token) return null;

  try {
    const decoded = jwtDecode(token);

    // Validate expiration
    if (decoded.exp && decoded.exp * 1000 < Date.now()) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      return null;
    }

    return {
      email: decoded.sub || decoded.email || "",
      name: decoded.name || "",
      role: decoded.role, // STUDENT / TEACHER / ADMIN
      token,
    };
  } catch (err) {
    console.error("Invalid token");
    localStorage.removeItem("token");
    return null;
  }
};
export const logout = () => {
  localStorage.removeItem("token");
  window.location.href = "/login";
};

export const getToken = () => {
  return localStorage.getItem("token");
};
