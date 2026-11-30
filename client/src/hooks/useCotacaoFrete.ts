import { useEffect, useState } from "react";
import type { CotacaoFreteResponseDTO } from "@/commons/types";
import LogisticaService from "../services/logistica-service";

type Resultado = {
    chave: string;
    cotacao: CotacaoFreteResponseDTO | null;
    erro: string | null;
};

const SEM_FRETE: CotacaoFreteResponseDTO = { valor: 0, prazoDias: 0, regiao: null };

function mensagemFrete(status: number, mensagemPadrao: string): string {
    if (status === 0) return mensagemPadrao;
    if (status === 400 || status === 404) return "Não encontramos frete para o CEP deste endereço.";
    return "O serviço de frete está indisponível no momento.";
}

export function useCotacaoFrete(cep: string | null, itensFisicos: number) {
    const [tentativa, setTentativa] = useState(0);
    const [resultado, setResultado] = useState<Resultado | null>(null);
    const chave = `${cep}|${itensFisicos}|${tentativa}`;

    useEffect(() => {
        if (cep === null || itensFisicos === 0) return;

        let ativo = true;
        LogisticaService.cotarFrete({ cepDestino: cep, itensFisicos }).then((res) => {
            if (!ativo) return;
            setResultado({
                chave,
                cotacao: res.success && res.data ? res.data : null,
                erro: res.success ? null : mensagemFrete(res.status, res.message),
            });
        });
        return () => { ativo = false; };
    }, [cep, itensFisicos, chave]);

    const recotar = () => setTentativa((t) => t + 1);

    if (itensFisicos === 0) return { cotacao: SEM_FRETE, carregando: false, erro: null, recotar };
    if (cep === null) return { cotacao: null, carregando: false, erro: null, recotar };

    const atual = resultado?.chave === chave ? resultado : null;
    return {
        cotacao: atual?.cotacao ?? null,
        carregando: atual === null,
        erro: atual?.erro ?? null,
        recotar,
    };
}