import { useCallback, useEffect, useState } from "react";
import type { EnderecoDTO } from "@/commons/types";
import EnderecoService from "../services/endereco-service";

export function useEnderecos() {
    const [enderecos, setEnderecos] = useState<EnderecoDTO[]>([]);
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState<string | null>(null);
    const [tentativa, setTentativa] = useState(0);

    useEffect(() => {
        let ativo = true;
        EnderecoService.listar().then((res) => {
            if (!ativo) return;
            if (res.success && res.data) {
                setEnderecos(res.data);
                setErro(null);
            } else {
                setErro(res.message);
            }
            setCarregando(false);
        });
        return () => { ativo = false; };
    }, [tentativa]);

    const recarregar = useCallback(() => {
        setCarregando(true);
        setTentativa((t) => t + 1);
    }, []);

    /** Acrescenta um endereço recém-criado sem precisar listar de novo */
    const adicionar = useCallback((endereco: EnderecoDTO) => {
        setEnderecos((atual) => [...atual, endereco]);
    }, []);

    return { enderecos, carregando, erro, recarregar, adicionar };
}