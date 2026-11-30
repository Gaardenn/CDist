import { useState } from 'react';
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useToast } from "../context/ToastContext";
import { useAuth } from "../context/AuthContext";
import AuthService from "../services/auth-service";
import type { IResponse } from "@/commons/types";
import "../styles/Autenticacao.css";

type Mode = "login" | "signup";

type AuthFormProps = {
    initialMode?: Mode;
};

export default function AuthForm({ initialMode = "login" }: AuthFormProps) {
    const [mode, setMode] = useState<Mode>(initialMode);
    const [nome, setNome] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [erro, setErro] = useState("");
    const { showToast } = useToast();
    const navigate = useNavigate();
    const location = useLocation();
    const { login } = useAuth();
    const [enviando, setEnviando] = useState(false);

    // Página de onde o usuário veio
    const destino = (location.state as { from?: string } | null)?.from ?? "/";

    const isLogin = mode === "login";

    function trocarModo(novoModo: Mode) {
        setErro("");
        setMode(novoModo);
    }

    function mensagemDeErro(resposta: IResponse<unknown>): string {
        if (resposta.status === 0) return resposta.message;
        if (resposta.status === 401) return "E-mail ou senha incorretos.";
        if (resposta.status === 409) return "Este e-mail já está cadastrado.";
        if (resposta.status === 400 && resposta.error?.validationErrors) {
            const campos = resposta.error.validationErrors;
            if (campos.senha) return "A senha precisa ter 6 caracteres ou mais, com letra maiúscula, minúscula e número.";
            if (campos.nome) return "O nome precisa ter entre 4 e 50 caracteres.";
            if (campos.email) return "E-mail inválido.";
        }
        return resposta.message;
    }

    async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();

        if (!isLogin && nome.trim() === "") {
            setErro("Preencha o nome.");
            return;
        }
        if (email === "") {
            setErro("Preencha o e-mail.");
            return;
        }
        if (!email.includes("@")) {
            setErro("E-mail inválido.");
            return;
        }
        if (password === "") {
            setErro("Preencha a senha.");
            return;
        }

        if (!isLogin) {
            if (confirmPassword === "") {
                setErro("Confirme a senha.");
                return;
            }
            if (password !== confirmPassword) {
                setErro("As senhas não coincidem.");
                return;
            }
        }

        setErro("");
        setEnviando(true);

        if (!isLogin) {
            const cadastro = await AuthService.cadastrar({ nome: nome.trim(), email, senha: password });
            if (!cadastro.success) {
                setErro(mensagemDeErro(cadastro));
                setEnviando(false);
                return;
            }
        }

        const resposta = await AuthService.entrar({ email, senha: password });
        setEnviando(false);

        if (!resposta.success || !resposta.data) {
            setErro(mensagemDeErro(resposta));
            return;
        }

        login(resposta.data);
        showToast(isLogin ? "Login realizado com sucesso!" : "Conta criada com sucesso!", "sucesso");
        navigate(destino, { replace: true });
    }

    return (
        <div className="auth-container">
            <h1 key={mode + "-title"} className="auth-title auth-fade">
                {isLogin ? "Fazer login" : "Criar conta"}
            </h1>

            <form className="auth-form" onSubmit={handleSubmit}>
                <label className="auth-field">
                    <span>Insira seu endereço de e-mail</span>
                    <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
                </label>

                <div className={`auth-extra-field ${!isLogin ? "auth-extra-field-open" : ""}`}>
                    <div className="auth-extra-field-inner">
                        <label className="auth-field">
                            <span>Nome</span>
                            <input type="text" value={nome} onChange={(e) => setNome(e.target.value)} />
                        </label>
                    </div>
                </div>

                <label className="auth-field">
                    <span>Senha</span>
                    <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
                </label>

                <div className={`auth-extra-field ${!isLogin ? "auth-extra-field-open" : ""}`}>
                    <div className="auth-extra-field-inner">
                        <label className="auth-field">
                            <span>Confirmar senha</span>
                            <input
                                type="password"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                            />
                        </label>
                    </div>
                </div>

                {erro && <p className="auth-error">{erro}</p>}

                <button type="submit" className="auth-submit-button" disabled={enviando}>
                    {enviando ? "Aguarde..." : isLogin ? "Fazer login" : "Criar conta"}
                </button>

                <p className="auth-terms">
                    Ao continuar, você concorda com os <Link to="/informacoes">Termos de Uso</Link> e <Link to="/informacoes">Política de Privacidade</Link>.
                </p>

                {isLogin && <p key="signup-text" className="auth-signup-text auth-fade">Não possui cadastro?</p>}

                <button
                    type="button"
                    className="auth-create-account-button"
                    onClick={() => trocarModo(isLogin ? "signup" : "login")}
                >
                    <span key={mode + "-btn"} className="auth-fade">
                        {isLogin ? "Criar conta" : "Fazer login"}
                    </span>
                </button>
            </form>
        </div>
    );
}