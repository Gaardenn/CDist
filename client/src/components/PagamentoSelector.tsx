import type { MetodoPagamento } from "@/commons/types";
import { METODO_PAGAMENTO } from "../utils/pedidoLabels";

type PagamentoSelectorProps = {
    valor: MetodoPagamento;
    onChange: (metodo: MetodoPagamento) => void;
};

const OPCOES: MetodoPagamento[] = ["PIX", "BOLETO", "CARTAO_DE_CREDITO"];

export function PagamentoSelector({ valor, onChange }: PagamentoSelectorProps) {
    return (
        <div className="checkout-pagamentos">
            {OPCOES.map((metodo) => (
                <label key={metodo} className={`checkout-pagamento ${valor === metodo ? "checkout-pagamento-ativo" : ""}`}>
                    <input type="radio" name="checkout-pagamento" checked={valor === metodo} onChange={() => onChange(metodo)} />
                    <span>{METODO_PAGAMENTO[metodo]}</span>
                </label>
            ))}
        </div>
    );
}