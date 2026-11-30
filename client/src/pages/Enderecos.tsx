import { useCallback, useEffect, useState } from "react";
import Footer from "../components/Footer";
import Navbar from "../components/Navbar";
import { Loader } from "../components/Loader";
import { ErrorState } from "../components/ErrorState";
import EnderecoService from "@/services/endereco-service";
import type { CartItem, EnderecoDTO } from "@/commons/types";
import "../styles/Pedidos.css";
import "../styles/Enderecos.css";

type EnderecosProps = {
    quantTotal: () => number;
    cart: CartItem[];
};

const formatarCep = (cep: string) => cep.replace(/^(\d{5})(\d{3})$/, "$1-$2");

export function Enderecos({ quantTotal, cart }: EnderecosProps) {
    const [enderecos, setEnderecos] = useState<EnderecoDTO[]>([]);
    const [loading, setLoading] = useState(true);
    const [erro, setErro] = useState<string | null>(null);

    const carregar = useCallback(async () => {
        setLoading(true);
        setErro(null);
        const resposta = await EnderecoService.listar();
        if (resposta.success && resposta.data) {
            setEnderecos(resposta.data);
        } else {
            setErro(resposta.message);
        }
        setLoading(false);
    }, []);

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        carregar();
    }, [carregar]);

    return (
        <div className="page">
            <Navbar quantTotal={quantTotal} cart={cart} />

            <main className="pedidos-body">
                <div className="enderecos-topo">
                    <h1 className="pedidos-title">Meus endereços</h1>
                </div>

                {loading && <Loader mensagem="Carregando seus endereços..." />}

                {!loading && erro && <ErrorState mensagem={erro} onRetry={carregar} />}

                {!loading && !erro && enderecos.length === 0 && (
                    <div className="pedidos-empty">
                        <p>Você ainda não tem endereços cadastrados.</p>
                    </div>
                )}

                {!loading && !erro && enderecos.length > 0 && (
                    <ul className="enderecos-lista">
                        {enderecos.map((e) => (
                            <li key={e.id} className="endereco-card">
                                <p className="endereco-linha-principal">
                                    {e.logradouro}, {e.numero}{e.complemento ? ` - ${e.complemento}` : ""}
                                </p>
                                <p>{e.bairro}, {e.cidade} - {e.estado}</p>
                                <p>CEP {formatarCep(e.cep)}</p>
                            </li>
                        ))}
                    </ul>
                )}
            </main>

            <Footer />
        </div>
    );
}