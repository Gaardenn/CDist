import { useCallback, useEffect, useState } from "react";
import Footer from "../components/Footer";
import Navbar from "../components/Navbar";
import { Loader } from "../components/Loader";
import { ErrorState } from "../components/ErrorState";
import { EnderecoForm } from "../components/EnderecoForm";
import { useToast } from "../context/ToastContext";
import EnderecoService from "@/services/endereco-service";
import type { CartItem, EnderecoDTO } from "@/commons/types";
import "../styles/Pedidos.css";
import "../styles/Enderecos.css";

type EnderecosProps = {
    quantTotal: () => number;
    cart: CartItem[];
};

const formatarCep = (cep: string) => cep.replace(/^(\d{5})(\d{3})$/, "$1-$2"); // mostra o cep assim 00000-000

export function Enderecos({ quantTotal, cart }: EnderecosProps) {
    const [enderecos, setEnderecos] = useState<EnderecoDTO[]>([]);
    const [loading, setLoading] = useState(true);
    const [erro, setErro] = useState<string | null>(null);
    const [formAberto, setFormAberto] = useState(false);
    const [editandoId, setEditandoId] = useState<number | null>(null);
    const [confirmandoExclusaoId, setConfirmandoExclusaoId] = useState<number | null>(null);
    const { showToast } = useToast();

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

    function aoSalvar(novo: EnderecoDTO) {
        setEnderecos((atual) => [...atual, novo]);
        setFormAberto(false);
        showToast("Endereço salvo com sucesso!", "sucesso");
    }

    function aoEditar(editado: EnderecoDTO) {
        setEnderecos((atual) => atual.map((e) => (e.id === editado.id ? editado : e)));
        setEditandoId(null);
        showToast("Endereço atualizado com sucesso!", "sucesso");
    }

    async function excluir(id: number) {
        const resposta = await EnderecoService.excluir(id);
        setConfirmandoExclusaoId(null);

        if (!resposta.success) {
            showToast(resposta.message, "erro");
            return;
        }
        setEnderecos((atual) => atual.filter((e) => e.id !== id));
        showToast("Endereço excluído.", "sucesso");
    }

    return (
        <div className="page">
            <Navbar quantTotal={quantTotal} cart={cart} />

            <main className="pedidos-body">
                <div className="enderecos-topo">
                    <h1 className="pedidos-title">Meus endereços</h1>
                    {!formAberto && !loading && !erro && (
                        <button className="pedidos-button" onClick={() => setFormAberto(true)}>
                            + Adicionar endereço
                        </button>
                    )}
                </div>

                {formAberto && (
                    <div className="endereco-card">
                        <h2 className="endereco-form-titulo">Novo endereço</h2>
                        <EnderecoForm onSalvo={aoSalvar} onCancelar={() => setFormAberto(false)} />
                    </div>
                )}

                {loading && <Loader mensagem="Carregando seus endereços..." />}

                {!loading && erro && <ErrorState mensagem={erro} onRetry={carregar} />}

                {!loading && !erro && enderecos.length === 0 && !formAberto && (
                    <div className="pedidos-empty">
                        <p>Você ainda não tem endereços cadastrados.</p>
                    </div>
                )}

                {!loading && !erro && enderecos.length > 0 && (
                    <ul className="enderecos-lista">
                        {enderecos.map((e) => (
                            <li key={e.id} className={`endereco-card ${editandoId === e.id ? "endereco-card-editando" : ""}`}>
                                {editandoId === e.id ? (
                                    <>
                                        <h2 className="endereco-form-titulo">Editar endereço</h2>
                                        <EnderecoForm inicial={e} onSalvo={aoEditar} onCancelar={() => setEditandoId(null)} />
                                    </>
                                ) : (
                                    <>
                                        <p className="endereco-linha-principal">
                                            {e.logradouro}, {e.numero}{e.complemento ? ` - ${e.complemento}` : ""}
                                        </p>
                                        <p>{e.bairro}, {e.cidade} - {e.estado}</p>
                                        <p>CEP {formatarCep(e.cep)}</p>

                                        <div className="endereco-card-acoes">
                                            {confirmandoExclusaoId === e.id ? (
                                                <>
                                                    <span>Excluir este endereço?</span>
                                                    <button onClick={() => setConfirmandoExclusaoId(null)}>Cancelar</button>
                                                    <button className="endereco-botao-perigo" onClick={() => excluir(e.id!)}>Excluir</button>
                                                </>
                                            ) : (
                                                <>
                                                    <button onClick={() => { setEditandoId(e.id!); setConfirmandoExclusaoId(null); }}>Editar</button>
                                                    <button onClick={() => setConfirmandoExclusaoId(e.id!)}>Excluir</button>
                                                </>
                                            )}
                                        </div>
                                    </>
                                )}
                            </li>
                        ))}
                    </ul>
                )}
            </main>

            <Footer />
        </div>
    );
}