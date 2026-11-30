import { useState } from "react";
import { useForm } from "react-hook-form";
import type { EnderecoDTO } from "@/commons/types";
import EnderecoService from "@/services/endereco-service";
import LogisticaService from "@/services/logistica-service";
import "../styles/Enderecos.css";

type EnderecoFormProps = {
    onSalvo: (endereco: EnderecoDTO) => void;
    onCancelar?: () => void;
    inicial?: EnderecoDTO;
};

const VAZIO: EnderecoDTO = {
    cep: "", logradouro: "", numero: "", complemento: "", bairro: "", cidade: "", estado: "",
};

export function EnderecoForm({ onSalvo, onCancelar, inicial }: EnderecoFormProps) {
    const {
        register, handleSubmit, setValue, setError, clearErrors,
        formState: { errors, isSubmitting },
    } = useForm<EnderecoDTO>({ defaultValues: inicial ?? VAZIO });

    const [buscandoCep, setBuscandoCep] = useState(false);
    const [erroGeral, setErroGeral] = useState("");

    // preenchimento automatico pela api da logistica
    async function preencherPeloCep(valor: string) {
        const cep = valor.replace(/\D/g, "");
        if (cep.length !== 8) return;

        setBuscandoCep(true);
        const resposta = await LogisticaService.buscarCep(cep);
        setBuscandoCep(false);

        if (!resposta.success || !resposta.data) {
            const mensagem = resposta.status === 404 ? "CEP não encontrado."
                : resposta.status === 0 ? "Serviço de CEP fora do ar. Preencha à mão."
                : "Não foi possível buscar o CEP. Preencha à mão.";
            setError("cep", { message: mensagem });
            return;
        }

        clearErrors(["cep", "logradouro", "bairro", "cidade", "estado"]);
        setValue("logradouro", resposta.data.logradouro);
        setValue("bairro", resposta.data.bairro);
        setValue("cidade", resposta.data.cidade);
        setValue("estado", resposta.data.estado);
    }

    async function salvar(dados: EnderecoDTO) {
        setErroGeral("");
        const endereco = { ...dados, estado: dados.estado.toUpperCase() };

        // com id é put e sem id é um post
        const resposta = inicial?.id
            ? await EnderecoService.atualizar(inicial.id, endereco)
            : await EnderecoService.criar(endereco);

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
                        onChange: (e) => preencherPeloCep(e.target.value),
                    })}
                />
                {buscandoCep && <small className="endereco-info">Buscando CEP...</small>}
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
                <button type="submit" className="pedidos-button" disabled={isSubmitting || buscandoCep}>
                    {isSubmitting ? "Salvando..." : "Salvar endereço"}
                </button>
            </div>
        </form>
    );
}