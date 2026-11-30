import { useState } from "react";
import { useForm } from "react-hook-form";
import type { EnderecoDTO } from "@/commons/types";
import EnderecoService from "@/services/endereco-service";
import "../styles/Enderecos.css";

type EnderecoFormProps = {
    onSalvo: (endereco: EnderecoDTO) => void;
    onCancelar?: () => void;
};

const VAZIO: EnderecoDTO = {
    cep: "", logradouro: "", numero: "", complemento: "", bairro: "", cidade: "", estado: "",
};

export function EnderecoForm({ onSalvo, onCancelar }: EnderecoFormProps) {
    const {
        register, handleSubmit,
        formState: { errors, isSubmitting },
    } = useForm<EnderecoDTO>({ defaultValues: VAZIO });

    const [erroGeral, setErroGeral] = useState("");

    async function salvar(dados: EnderecoDTO) {
        setErroGeral("");
        const resposta = await EnderecoService.criar({ ...dados, estado: dados.estado.toUpperCase() });

        if (!resposta.success || !resposta.data) {
            setErroGeral(resposta.status === 400
                ? "Confira os campos: algum dado foi recusado pelo servidor."
                : resposta.message);
            return;
        }
        onSalvo(resposta.data);
    }

    return (
        <form className="endereco-form" onSubmit={handleSubmit(salvar)} noValidate>
            <label className="endereco-campo endereco-campo-cep">
                <span>CEP</span>
                <input
                    inputMode="numeric"
                    placeholder="00000000"
                    {...register("cep", {
                        required: "Informe o CEP.",
                        validate: (v) => v.replace(/\D/g, "").length === 8 || "O CEP precisa ter 8 dígitos.",
                    })}
                />
                {errors.cep && <small className="endereco-erro">{errors.cep.message}</small>}
            </label>

            <label className="endereco-campo endereco-campo-largo">
                <span>Rua</span>
                <input {...register("logradouro", { required: "Informe a rua." })} />
                {errors.logradouro && <small className="endereco-erro">{errors.logradouro.message}</small>}
            </label>

            <label className="endereco-campo">
                <span>Número</span>
                <input {...register("numero", {
                    required: "Informe o número.",
                    maxLength: { value: 10, message: "Até 10 caracteres." },
                })} />
                {errors.numero && <small className="endereco-erro">{errors.numero.message}</small>}
            </label>

            <label className="endereco-campo">
                <span>Complemento (opcional)</span>
                <input {...register("complemento", { maxLength: { value: 50, message: "Até 50 caracteres." } })} />
                {errors.complemento && <small className="endereco-erro">{errors.complemento.message}</small>}
            </label>

            <label className="endereco-campo">
                <span>Bairro</span>
                <input {...register("bairro", { required: "Informe o bairro." })} />
                {errors.bairro && <small className="endereco-erro">{errors.bairro.message}</small>}
            </label>

            <label className="endereco-campo">
                <span>Cidade</span>
                <input {...register("cidade", { required: "Informe a cidade." })} />
                {errors.cidade && <small className="endereco-erro">{errors.cidade.message}</small>}
            </label>

            <label className="endereco-campo endereco-campo-uf">
                <span>UF</span>
                <input maxLength={2} {...register("estado", {
                    required: "Informe a UF.",
                    pattern: { value: /^[A-Za-z]{2}$/, message: "Use 2 letras, ex.: PR." },
                })} />
                {errors.estado && <small className="endereco-erro">{errors.estado.message}</small>}
            </label>

            {erroGeral && <p className="endereco-erro endereco-erro-geral">{erroGeral}</p>}

            <div className="endereco-acoes">
                {onCancelar && (
                    <button type="button" className="endereco-botao-secundario" onClick={onCancelar}>
                        Cancelar
                    </button>
                )}
                <button type="submit" className="pedidos-button" disabled={isSubmitting}>
                    {isSubmitting ? "Salvando..." : "Salvar endereço"}
                </button>
            </div>
        </form>
    );
}