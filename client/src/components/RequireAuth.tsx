import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

type RequireAuthProps = {
    children: ReactNode;
};

export function RequireAuth({ children }: RequireAuthProps) {
    const { autenticado } = useAuth();
    const location = useLocation();

    if (!autenticado) {
        return <Navigate to="/autenticacao" replace state={{ from: location.pathname }} />;
    }

    return <>{children}</>;
}