import type { CotacaoFreteResponseDTO, ItemCheckout } from "@/commons/types";
import { formatarPreco } from "../utils/formatarPreco";

type ResumoPedidoProps = {
    itens: ItemCheckout[];
    subtotal: number;
    cotacao: CotacaoFreteResponseDTO | null;
    carregandoFrete: boolean;
    erroFrete: string | null;
    onRecotar: () => void;
    enviando: boolean;
    podeFinalizar: boolean;
    onFinalizar: () => void;
};

export function ResumoPedido({
    itens, subtotal, cotacao, carregandoFrete, erroFrete, onRecotar, enviando, podeFinalizar, onFinalizar,
}: ResumoPedidoProps) {
    const frete = cotacao?.valor ?? 0;
    const prazo = cotacao && cotacao.prazoDias > 0
        ? `${cotacao.prazoDias} ${cotacao.prazoDias === 1 ? "dia útil" : "dias úteis"}`
        : "Entrega digital";

    return (
        <aside className="checkout-resumo">
            <h2 className="checkout-resumo-titulo">Resumo do pedido</h2>

            <ul className="checkout-resumo-itens">
                {itens.map((i) => (
                    <li key={i.produtoId} className="checkout-resumo-item">
                        <img src={i.imagem} alt={i.nome} />
                        <div>
                            <p className="checkout-resumo-nome">{i.nome}</p>
                            <p className="checkout-resumo-detalhe">
                                {i.quantidade} x R$ {formatarPreco(i.precoFinal)}
                                {i.desconto > 0 && ` (-${Math.round(i.desconto * 100)}%)`}
                            </p>
                        </div>
                        <p className="checkout-resumo-subtotal">R$ {formatarPreco(i.subtotal)}</p>
                    </li>
                ))}
            </ul>

            <div className="checkout-linha">
                <span>Subtotal</span>
                <span>R$ {formatarPreco(subtotal)}</span>
            </div>
            <div className="checkout-linha">
                <span>Frete</span>
                <span>{carregandoFrete ? "Calculando..." : erroFrete ? "—" : `R$ ${formatarPreco(frete)}`}</span>
            </div>
            <div className="checkout-linha">
                <span>Prazo</span>
                <span>{carregandoFrete ? "Calculando..." : erroFrete ? "—" : prazo}</span>
            </div>

            {erroFrete && (
                <div className="checkout-erro">
                    <p>{erroFrete}</p>
                    <button type="button" className="checkout-botao-link" onClick={onRecotar}>Tentar novamente</button>
                </div>
            )}

            <div className="checkout-linha checkout-linha-total">
                <span>Total estimado</span>
                <span>R$ {formatarPreco(subtotal + frete)}</span>
            </div>
            <p className="checkout-aviso">O valor final é confirmado pela loja ao finalizar o pedido.</p>

            <button type="button" className="checkout-botao-finalizar" disabled={!podeFinalizar || enviando} onClick={onFinalizar}>
                {enviando ? "Enviando pedido..." : "Finalizar pedido"}
            </button>
        </aside>
    );
}