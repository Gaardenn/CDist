import type { AuthenticationResponse, UsuarioResponseDTO } from "@/commons/types";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { apiPrincipal } from "@/lib/axios";

const CHAVE_TOKEN = "cdist:token";
const CHAVE_USUARIO = "cdist:usuario";

interface AuthContextType {
    autenticado: boolean;
    usuario: UsuarioResponseDTO | null;
    login: (resposta: AuthenticationResponse) => void;
    logout: () => void;
}

interface AuthProviderProps {
    children: ReactNode;
}

const AuthContext = createContext<AuthContextType | null>(null);

function aplicarToken(token: string | null) {
    if (token === null) {
        delete apiPrincipal.defaults.headers.common["Authorization"];
        return;
    }
    apiPrincipal.defaults.headers.common["Authorization"] = `Bearer ${token}`;
}

function lerSessaoSalva(): UsuarioResponseDTO | null {
    const token = localStorage.getItem(CHAVE_TOKEN);
    const usuarioSalvo = localStorage.getItem(CHAVE_USUARIO);

    if (!token || !usuarioSalvo) return null;

    try {
        aplicarToken(token);
        return JSON.parse(usuarioSalvo) as UsuarioResponseDTO;
    } catch {
        return null;
    }
}

export function AuthProvider({ children }: AuthProviderProps) {
    const [usuario, setUsuario] = useState<UsuarioResponseDTO | null>(lerSessaoSalva);
    const navigate = useNavigate();

    const login = (resposta: AuthenticationResponse) => {
        localStorage.setItem(CHAVE_TOKEN, resposta.token);
        localStorage.setItem(CHAVE_USUARIO, JSON.stringify(resposta.usuario));
        aplicarToken(resposta.token);
        setUsuario(resposta.usuario);
    };

    const logout = () => {
        localStorage.removeItem(CHAVE_TOKEN);
        localStorage.removeItem(CHAVE_USUARIO);
        aplicarToken(null);
        setUsuario(null);
    };

    useEffect(() => {
        const id = apiPrincipal.interceptors.response.use(
            (resposta) => resposta,
            (erro) => {
                const ehLogin = erro.config?.url?.includes("/usuarios/login");

                if (axios.isAxiosError(erro) && erro.response?.status === 401 && !ehLogin) {
                    logout();
                    navigate("/autenticacao", { state: { from: window.location.pathname } });
                }
                return Promise.reject(erro);
            }
        );
        return () => apiPrincipal.interceptors.response.eject(id); // limpa ao desmontar
    }, [navigate]);

    return (
        <AuthContext.Provider value={{ autenticado: usuario !== null, usuario, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth(): AuthContextType {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error("useAuth precisa ser usado dentro de um AuthProvider");
    }
    return context;
}