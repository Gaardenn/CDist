import '../styles/Navbar.css';
import { Link, useNavigate } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faMagnifyingGlass, faCartShopping, faUser, faXmark } from '@fortawesome/free-solid-svg-icons';
import { useEffect, useState } from 'react';
import { useProducts } from '../hooks/useProducts';
import type { Jogo, CartItem } from '@/commons/types';
import { useAuth } from '../context/AuthContext';

type NavbarProps = {
    quantTotal: () => number;
    cart: CartItem[];
}

export default function Navbar({ quantTotal, cart }: NavbarProps) {
    const [quant, setQuant] = useState(() => quantTotal());
    const [termo, setTermo] = useState("");
    const termoLimpo = termo.trim().toLowerCase();
    const { products, loading: buscando } = useProducts({ size: 100, enabled: termoLimpo !== "" });
    const navigate = useNavigate();
    const { autenticado, usuario, logout } = useAuth();
    const [menuAberto, setMenuAberto] = useState(false);

    const primeiroNome = usuario?.nome.split(" ")[0];

    function sair() {
        setMenuAberto(false);
        logout();
        navigate("/");
    }

    useEffect(() => {
        setQuant(quantTotal())
    }, [cart]);

    const resultados = termoLimpo === ""
        ? []
        : products.filter((p) =>
            p.nome.toLowerCase().includes(termoLimpo) ||
            p.plataforma?.toLowerCase().includes(termoLimpo) ||
            p.tags?.some(t => t.toLowerCase().includes(termoLimpo))
        ).slice(0, 6);

    function irParaProduto(id: Jogo["id"]) {
        setTermo("");
        navigate(`/produto/${id}`);
    }

    return (
        <nav className="navbar">
            <Link to="/" className="navbar-brand">
                <img src="/cdlogo.svg" alt="CDist Logo" className="navbar-logo-img" />
                <div className="navbar-titles">
                    <h1 className="navbar-name">CDist</h1>
                    <span className="navbar-slogan">Sua locadora digital</span>
                </div>
            </Link>

            <div className="navbar-search-wrapper">
                <div className={`navbar-search ${termoLimpo !== "" ? "navbar-search-active" : ""}`}>
                    <span className="navbar-search-icon"><FontAwesomeIcon icon={faMagnifyingGlass} /></span>
                    <input
                        type="text"
                        placeholder="Pesquisar..."
                        className="navbar-search-input"
                        value={termo}
                        onChange={(e) => setTermo(e.target.value)}
                    />
                    {termo !== "" && (
                        <button className="navbar-search-clear" onClick={() => setTermo("")}>
                            <FontAwesomeIcon icon={faXmark} />
                        </button>
                    )}
                </div>

                {termoLimpo !== "" && (
                    <div className="navbar-search-drawer">
                        {resultados.length > 0 ? (
                            resultados.map((p) => (
                                <div
                                    key={p.id}
                                    className="navbar-search-item"
                                    onClick={() => irParaProduto(p.id)}
                                >
                                    <img src={p.imagem} alt={p.nome} className="navbar-search-item-img" />
                                    <div className="navbar-search-item-info">
                                        <span className="navbar-search-item-nome">{p.nome}</span>
                                        <span className="navbar-search-item-plataforma">{p.plataforma}</span>
                                    </div>
                                </div>
                            ))
                        ) : buscando ? (
                            <div className="navbar-search-empty">Buscando...</div>
                        ) : (
                            <div className="navbar-search-empty">Nenhum jogo encontrado para "{termo}"</div>
                        )}
                    </div>
                )}
            </div>

            <div className="navbar-actions">
                <Link to="/carrinho" className="navbar-cart">
                    <span className="navbar-cart-icon"><FontAwesomeIcon icon={faCartShopping} /></span>
                    <span className="navbar-cart-counter">{quant}</span>
                </Link>

                {autenticado ? (
                    <div className="navbar-user">
                        <button className="navbar-login" onClick={() => setMenuAberto(!menuAberto)}>
                            <span className="navbar-login-icon"><FontAwesomeIcon icon={faUser} /></span>
                            <span className="navbar-login-text">{primeiroNome}</span>
                        </button>

                        {menuAberto && (
                            <div className="navbar-user-menu">
                                <Link to="/pedidos" onClick={() => setMenuAberto(false)}>Meus pedidos</Link>
                                <Link to="/conta/enderecos" onClick={() => setMenuAberto(false)}>Meus endereços</Link>
                                <button onClick={sair}>Sair</button>
                            </div>
                        )}
                    </div>
                ) : (
                    <Link to="/autenticacao" className="navbar-login">
                        <span className="navbar-login-icon"><FontAwesomeIcon icon={faUser} /></span>
                        <span className="navbar-login-text">Login</span>
                    </Link>
                )}
            </div>
        </nav>
    )
}