import { useState, type ChangeEvent, type FormEvent } from "react";
import type { EnderecoDTO } from "@/commons/types";
import EnderecoService from "../services/endereco-service";
import LogisticaService from "../services/logistica-service";

type NovoEnderecoFormProps = {
    onCriado: (endereco: EnderecoDTO) => void;
    onCancelar?: () => void; // sem cancelar quando o usuário ainda não tem nenhum endereço
};

const VAZIO = { cep: "", logradouro: "", numero: "", complemento: "", bairro: "", cidade: "", estado: "" };

function mascararCep(valor: string): string {
    const digitos = valor.replace(/\D/g, "").slice(0, 8);
    return digitos.length > 5 ? `${digitos.slice(0, 5)}-${digitos.slice(5)}` : digitos;
}

export function NovoEnderecoForm({ onCriado, onCancelar }: NovoEnderecoFormProps) {
    const [form, setForm] = useState(VAZIO);
    const [buscandoCep, setBuscandoCep] = useState(false);
    const [salvando, setSalvando] = useState(false);
    const [erro, setErro] = useState("");

    const alterar = (campo: keyof typeof VAZIO) => (e: ChangeEvent<HTMLInputElement>) => {
        const valor = campo === "cep" ? mascararCep(e.target.value)
            : campo === "estado" ? e.target.value.toUpperCase().slice(0, 2)
            : e.target.value;
        setForm((atual) => ({ ...atual, [campo]: valor }));
    };

    async function buscarCep() {
        const digitos = form.cep.replace(/\D/g, "");
        if (digitos.length !== 8) return;

        setBuscandoCep(true);
        const res = await LogisticaService.buscarCep(digitos);
        setBuscandoCep(false);

        if (res.success && res.data) {
            const d = res.data;
            setForm((atual) => ({
                ...atual,
                logradouro: d.logradouro || atual.logradouro,
                bairro: d.bairro || atual.bairro,
                cidade: d.cidade,
                estado: d.estado,
            }));
            setErro("");
            return;
        }
        if (res.status === 404) setErro("CEP não encontrado. Confira os números.");
        else if (res.status === 0) setErro(res.message);
        else setErro("Não foi possível consultar o CEP agora. Preencha o endereço manualmente.");
    }

    async function enviar(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        if (salvando) return;

        if (form.cep.replace(/\D/g, "").length !== 8) return setErro("Informe um CEP com 8 dígitos.");
        if (!form.logradouro.trim() || !form.numero.trim() || !form.bairro.trim() || !form.cidade.trim()) {
            return setErro("Preencha logradouro, número, bairro e cidade.");
        }
        if (form.estado.length !== 2) return setErro("Informe a UF com 2 letras.");

        setErro("");
        setSalvando(true);
        const res = await EnderecoService.criar({
            ...form,
            complemento: form.complemento.trim() || undefined,
        });
        setSalvando(false);

        if (res.success && res.data) {
            onCriado(res.data);
            return;
        }
        const campos = res.error?.validationErrors;
        setErro(campos ? Object.values(campos).join(" ") : res.error?.message ?? res.message);
    }

    return (
        <form className="checkout-form" onSubmit={enviar}>
            <label className="checkout-campo checkout-campo-cep">
                <span>CEP</span>
                <input value={form.cep} onChange={alterar("cep")} onBlur={buscarCep} placeholder="00000-000" inputMode="numeric" />
                {buscandoCep && <small>Buscando CEP...</small>}
            </label>
            <label className="checkout-campo checkout-campo-largo">
                <span>Logradouro</span>
                <input value={form.logradouro} onChange={alterar("logradouro")} />
            </label>
            <label className="checkout-campo">
                <span>Número</span>
                <input value={form.numero} onChange={alterar("numero")} />
            </label>
            <label className="checkout-campo">
                <span>Complemento</span>
                <input value={form.complemento} onChange={alterar("complemento")} />
            </label>
            <label className="checkout-campo">
                <span>Bairro</span>
                <input value={form.bairro} onChange={alterar("bairro")} />
            </label>
            <label className="checkout-campo">
                <span>Cidade</span>
                <input value={form.cidade} onChange={alterar("cidade")} />
            </label>
            <label className="checkout-campo checkout-campo-uf">
                <span>UF</span>
                <input value={form.estado} onChange={alterar("estado")} maxLength={2} />
            </label>

            {erro && <p className="checkout-erro">{erro}</p>}

            <div className="checkout-form-acoes">
                <button type="submit" className="checkout-botao-secundario" disabled={salvando}>
                    {salvando ? "Salvando..." : "Salvar endereço"}
                </button>
                {onCancelar && (
                    <button type="button" className="checkout-botao-link" onClick={onCancelar}>Cancelar</button>
                )}
            </div>
        </form>
    );
}