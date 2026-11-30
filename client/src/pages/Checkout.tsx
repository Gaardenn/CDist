import { useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { Loader } from "../components/Loader";
import { ErrorState } from "../components/ErrorState";
import { EnderecoSelector } from "../components/EnderecoSelector";
import { NovoEnderecoForm } from "../components/NovoEnderecoForm";
import { PagamentoSelector } from "../components/PagamentoSelector";
import { ResumoPedido } from "../components/ResumoPedido";
import { useToast } from "../context/ToastContext";
import { useEnderecos } from "../hooks/useEnderecos";
import { useCotacaoFrete } from "../hooks/useCotacaoFrete";
import PedidoService from "../services/pedido-service";
import { contarFisicos, montarItensCheckout, montarPedido, somarSubtotal } from "../utils/checkout";
import "../styles/Checkout.css";
import type { CartItem, IResponse, MetodoPagamento } from "@/commons/types";

type CheckoutProps = {
    cart: CartItem[];
    quantTotal: () => number;
    limparComprados: () => void;
};

function mensagemPedido(res: IResponse<unknown>): string {
    switch (res.status) {
        case 0:
            return res.message;
        case 400: {
            const campos = res.error?.validationErrors;
            if (campos) return Object.values(campos).join(" ");
            return res.error?.message ?? "Não foi possível calcular o frete para este endereço.";
        }
        case 404:
            return "Endereço ou produto não encontrado. Revise o carrinho e tente de novo.";
        case 409:
            return res.error?.message ?? "Um dos itens não tem estoque suficiente. Ajuste o carrinho.";
        case 503:
            return "O serviço de frete está indisponível. Tente novamente em instantes.";
        default:
            return res.message;
    }
}

export function Checkout({ cart, quantTotal, limparComprados }: CheckoutProps) {
    const navigate = useNavigate();
    const { showToast } = useToast();
    const { enderecos, carregando, erro, recarregar, adicionar } = useEnderecos();

    const [enderecoId, setEnderecoId] = useState<number | null>(null);
    const [pagamento, setPagamento] = useState<MetodoPagamento>("PIX");
    const [formAberto, setFormAberto] = useState(false);
    const [enviando, setEnviando] = useState(false);
    const [erroPedido, setErroPedido] = useState<string | null>(null);
    const travado = useRef(false); // impede duplo clique antes do re-render

    const itens = useMemo(() => montarItensCheckout(cart), [cart]);
    const itensFisicos = contarFisicos(itens);
    const subtotal = somarSubtotal(itens);

    const endereco = enderecos.find((e) => e.id === enderecoId) ?? enderecos[0] ?? null;
    const mostrarForm = formAberto || (!carregando && !erro && enderecos.length === 0);

    // Cotação refeita sempre que o CEP do endereço escolhido muda
    const { cotacao, carregando: carregandoFrete, erro: erroFrete, recotar } =
        useCotacaoFrete(endereco?.cep ?? null, itensFisicos);

    const podeFinalizar =
        endereco?.id !== undefined && itens.length > 0 && !mostrarForm &&
        !carregandoFrete && !erroFrete && cotacao !== null && !enviando;

    async function finalizar() {
        if (travado.current || endereco?.id === undefined) return;
        travado.current = true;
        setEnviando(true);
        setErroPedido(null);

        const res = await PedidoService.criar(montarPedido({ ...endereco, id: endereco.id }, pagamento, itens));

        if (res.success && res.data) {
            limparComprados();
            showToast("Pedido realizado com sucesso!", "sucesso");
            navigate(`/pedido-confirmado/${res.data.id}`, { replace: true });
            return;
        }

        const mensagem = mensagemPedido(res);
        setErroPedido(mensagem);
        showToast(mensagem, "erro");
        travado.current = false;
        setEnviando(false);
    }

    return (
        <div className="page">
            <Navbar quantTotal={quantTotal} cart={cart} />

            <main className="checkout-body">
                <h1 className="checkout-title">Finalizar compra</h1>

                {itens.length === 0 && !enviando ? (
                    <div className="checkout-vazio">
                        <p>Nenhum item selecionado para compra.</p>
                        <Link to="/carrinho" className="pedidos-button">Voltar ao carrinho</Link>
                    </div>
                ) : (
                    <div className="checkout-grid">
                        <div className="checkout-coluna">
                            <section className="checkout-secao">
                                <h2 className="checkout-secao-titulo">1. Endereço de entrega</h2>
                                {carregando && <Loader mensagem="Carregando seus endereços..." />}
                                {!carregando && erro && <ErrorState mensagem={erro} onRetry={recarregar} />}
                                {!carregando && !erro && !mostrarForm && (
                                    <EnderecoSelector
                                        enderecos={enderecos}
                                        selecionadoId={endereco?.id}
                                        onSelecionar={setEnderecoId}
                                        onNovo={() => setFormAberto(true)}
                                    />
                                )}
                                {!carregando && !erro && mostrarForm && (
                                    <NovoEnderecoForm
                                        onCriado={(novo) => {
                                            adicionar(novo);
                                            setEnderecoId(novo.id ?? null);
                                            setFormAberto(false);
                                            showToast("Endereço salvo com sucesso!", "sucesso");
                                        }}
                                        onCancelar={enderecos.length > 0 ? () => setFormAberto(false) : undefined}
                                    />
                                )}
                            </section>

                            <section className="checkout-secao">
                                <h2 className="checkout-secao-titulo">2. Forma de pagamento</h2>
                                <PagamentoSelector valor={pagamento} onChange={setPagamento} />
                            </section>

                            {erroPedido && (
                                <div className="checkout-erro">
                                    <p>{erroPedido}</p>
                                    <Link to="/carrinho" className="checkout-botao-link">Ajustar carrinho</Link>
                                </div>
                            )}
                        </div>

                        <ResumoPedido
                            itens={itens}
                            subtotal={subtotal}
                            cotacao={cotacao}
                            carregandoFrete={carregandoFrete}
                            erroFrete={erroFrete}
                            onRecotar={recotar}
                            enviando={enviando}
                            podeFinalizar={podeFinalizar}
                            onFinalizar={finalizar}
                        />
                    </div>
                )}
            </main>

            <Footer />
        </div>
    );
}