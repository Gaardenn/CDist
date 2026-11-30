import type { EnderecoDTO } from "@/commons/types";

type EnderecoSelectorProps = {
    enderecos: EnderecoDTO[];
    selecionadoId: number | null | undefined;
    onSelecionar: (id: number) => void;
    onNovo: () => void;
};

export function EnderecoSelector({ enderecos, selecionadoId, onSelecionar, onNovo }: EnderecoSelectorProps) {
    return (
        <div className="checkout-enderecos">
            {enderecos.map((e) => (
                <label key={e.id} className={`checkout-endereco ${e.id === selecionadoId ? "checkout-endereco-ativo" : ""}`}>
                    <input
                        type="radio"
                        name="checkout-endereco"
                        checked={e.id === selecionadoId}
                        onChange={() => e.id !== undefined && onSelecionar(e.id)}
                    />
                    <span>
                        <strong>{e.logradouro}, {e.numero}{e.complemento ? ` - ${e.complemento}` : ""}</strong>
                        <br />
                        {e.bairro} · {e.cidade}/{e.estado} · CEP {e.cep}
                    </span>
                </label>
            ))}
            <button type="button" className="checkout-botao-secundario" onClick={onNovo}>
                + Usar outro endereço
            </button>
        </div>
    );
}