import '../styles/Carrinho.css';
import { ProductItem } from "../components/ProductItem";
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCartShopping, faLocationDot } from '@fortawesome/free-solid-svg-icons';
import { useEffect, useState } from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { Link, useNavigate } from 'react-router-dom';
import { formatarPreco } from '../utils/formatarPreco';
import LogisticaService from '@/services/logistica-service';
import type { CartItem, CotacaoFreteResponseDTO } from '@/commons/types';

type CarrinhoProps = {
    cart: CartItem[];
    adicionarUnidade: (produto: CartItem) => void;
    removerUnidade: (produto: CartItem) => void;
    removerItem: (produto: CartItem) => void;
    marcar: (produto: CartItem) => void;
    todosMarcados: () => boolean;
    marcarTudo: (valor: boolean) => void;
    esvaziar: () => void;
    presentear: (produto: CartItem) => void;
    quantMarcados: () => number;
    quantTotal: () => number;
    calcularSubtotal: () => number;
    calcularDescontoTotal: () => number;
}

export function Carrinho({cart, adicionarUnidade, removerUnidade, removerItem, marcar, todosMarcados, marcarTudo, esvaziar, presentear, quantMarcados, quantTotal, calcularSubtotal, calcularDescontoTotal}: CarrinhoProps) {
    const [todos, setTodos] = useState<boolean>(() => todosMarcados());
    const [quant, setQuant] = useState<number>(() => quantMarcados());
    const [subtotal, setSubtotal] = useState<number>(() => calcularSubtotal());
    const [descontoTotal, setDescontoTotal] = useState<number>(() => calcularDescontoTotal());
    const [confirmandoEsvaziar, setConfirmandoEsvaziar] = useState(false);

    const [cep, setCep] = useState("");
    const [cidade, setCidade] = useState("");
    const [cotacao, setCotacao] = useState<CotacaoFreteResponseDTO | null>(null);
    const [erroFrete, setErroFrete] = useState("");
    const [calculando, setCalculando] = useState(false);

    const navigate = useNavigate();

    // so itens marcados de mídia física pagam frete
    const itensFisicos = cart
        .filter((p) => p.marcado && p.midia === "Física")
        .reduce((soma, p) => soma + p.quantidade, 0);
    const frete = cotacao?.valor ?? 0;

    useEffect(() => {
        setTodos(todosMarcados());
        setQuant(quantMarcados());
        setSubtotal(calcularSubtotal());
        setDescontoTotal(calcularDescontoTotal());
        setCotacao(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [cart]);

    async function calcularFrete(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setErroFrete("");

        if (cep.replace(/\D/g, "").length !== 8) {
            setErroFrete("Digite um CEP com 8 dígitos.");
            return;
        }

        setCalculando(true);
        const [respostaCep, respostaFrete] = await Promise.all([
            LogisticaService.buscarCep(cep),
            LogisticaService.cotarFrete({ cepDestino: cep, itensFisicos }),
        ]);
        setCalculando(false);

        if (!respostaFrete.success || !respostaFrete.data) {
            setCotacao(null);
            setErroFrete(respostaFrete.status === 404 ? "CEP não encontrado." : respostaFrete.message);
            return;
        }

        setCotacao(respostaFrete.data);
        setCidade(respostaCep.data ? `${respostaCep.data.cidade} - ${respostaCep.data.estado}` : "");
    }

    function esvaziarCarrinho() {
        esvaziar();
        setConfirmandoEsvaziar(false);
    }

    return (
        <div className="page">
            <Navbar quantTotal={quantTotal} cart={cart} />
            <section className="body">
                <div className="body-content">
                    <div className="body-content-cart">
                        <div className="body-content-cart-header">
                            <FontAwesomeIcon icon={faCartShopping} className="body-content-cart-header-icon" />
                            <h1 className="body-content-cart-header-text">Carrinho de compras</h1>
                        </div>
                        <hr className="body-content-cart-line" />
                        {cart.map((p) => (
                            <ProductItem key={p.id} produto={p} adicionarUnidade={adicionarUnidade} removerUnidade={removerUnidade}
                                removerItem={removerItem} marcar={marcar} presentear={presentear} />
                        ))}
                        {cart.length === 0 && (
                            <p className="body-content-cart-empty">Seu carrinho está vazio. <Link to="/">Ver produtos</Link></p>
                        )}
                        {cart.length > 0 && (
                            <div className="body-content-footer">
                                <label className="body-content-footer-check">
                                    <input type="checkbox" onChange={() => marcarTudo(!todos)} />
                                    <svg className="body-content-footer-checkbox" aria-hidden="true" viewBox="0 0 15 11"
                                        fill="none">
                                        <path d="M1 4.5L5 9L14 1" strokeWidth="2" stroke={todos ? "#fff" : "none"} />
                                    </svg>
                                    <span className="body-content-footer-check-title">Selecionar Todos</span>
                                </label>

                                <div className="body-content-footer-esvaziar">
                                    {confirmandoEsvaziar ? (
                                        <>
                                            <span>Remover todos os itens?</span>
                                            <button onClick={() => setConfirmandoEsvaziar(false)}>Cancelar</button>
                                            <button className="body-content-footer-perigo" onClick={esvaziarCarrinho}>Esvaziar</button>
                                        </>
                                    ) : (
                                        <button onClick={() => setConfirmandoEsvaziar(true)}>Esvaziar carrinho</button>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>
                    <div className="body-content-sidebar">
                        <div className="body-content-total">
                            {quant > 1 ?
                                <p className="body-content-total-quantity">({quant} produtos)</p> :
                                <p className="body-content-total-quantity">({quant} produto)</p>
                            }
                            <div className="body-content-total-subtotal">
                                <p className="body-content-total-subtotal-text">Subtotal</p>
                                <p className="body-content-total-subtotal-currency">
                                    R$
                                    <span className="body-content-total-subtotal-price">{formatarPreco(subtotal)}</span>
                                </p>
                            </div>
                            <div className="body-content-total-shipping">
                                <p className="body-content-total-shipping-text">Frete</p>
                                <p className="body-content-total-shipping-currency">
                                    R$
                                    <span className="body-content-total-shipping-price">{formatarPreco(frete)}</span>
                                </p>
                            </div>
                            <div className="body-content-total-discount">
                                <p className="body-content-total-discount-text">Desconto</p>
                                <p className="body-content-total-discount-currency">
                                    R$
                                    <span className="body-content-total-discount-price">{formatarPreco(descontoTotal)}</span>
                                </p>
                            </div>
                            <div className="body-content-total-value">
                                <h2 className="body-content-total-value-text">TOTAL</h2>
                                <p className="body-content-total-value-currency">
                                    R$
                                    <span className="body-content-total-value-price">{formatarPreco(Math.max(0, subtotal + frete - descontoTotal))}</span>
                                </p>
                            </div>
                            <button type="button" className="body-content-total-button" disabled={quant === 0} onClick={() => navigate("/checkout")}>Comprar</button>
                        </div>
                        <div className="body-content-shipping">
                            <h2 className="body-content-shipping-header">Calcular frete e entrega:</h2>
                            <form className="body-content-shipping-form" onSubmit={calcularFrete}>
                                <div className="body-content-shipping-form-input">
                                    <label htmlFor="cep" className="body-content-shipping-form-input-text">Insira seu CEP</label>
                                    <input type="text" id="cep" name="cep" placeholder="00000-000" inputMode="numeric"
                                        className="body-content-shipping-form-input-field" value={cep} onChange={(e) => setCep(e.target.value)} />
                                </div>
                                <div className="body-content-shipping-form-city body-content-shipping-form-text">
                                    <FontAwesomeIcon icon={faLocationDot} />
                                    <p>{cidade || "Sua cidade"}</p>
                                </div>
                                <input type="submit" value={calculando ? "Calculando..." : "Calcular"} disabled={calculando}
                                    className="body-content-shipping-form-submit" />
                            </form>
                            {erroFrete && <p className="body-content-shipping-erro">{erroFrete}</p>}
                            <hr />
                            <div className="body-content-shipping-value">
                                <p className="body-content-shipping-value-title">Valor</p>
                                <p className="body-content-shipping-value-money">
                                    {cotacao ? (cotacao.valor === 0 ? "Grátis" : `R$ ${formatarPreco(cotacao.valor)}`) : "-"}
                                </p>
                            </div>
                            <div className="body-content-shipping-value">
                                <p className="body-content-shipping-value-title">Tempo</p>
                                <p className="body-content-shipping-value-days">
                                    {cotacao ? (cotacao.regiao === null ? "Entrega digital" : `até ${cotacao.prazoDias} dias úteis`) : "-"}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
            <Footer />
        </div>
    )
}