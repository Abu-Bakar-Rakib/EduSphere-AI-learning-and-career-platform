import { Navigate, Outlet } from "react-router-dom";
import { getAuthUser } from "./auth";

const ProtectedRoute = ({ allowedRoles }) => {
  const isPreview =
    typeof window !== "undefined" &&
    import.meta.env.DEV &&
    new URLSearchParams(window.location.search).get("preview");
  if (isPreview) {
    return <Outlet />;
  }

  const auth = getAuthUser();

  if (!auth) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(auth.role)) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute; // ✅ THIS LINE WAS MISSING
