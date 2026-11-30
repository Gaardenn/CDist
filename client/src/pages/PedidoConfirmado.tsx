import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { Loader } from "../components/Loader";
import { ErrorState } from "../components/ErrorState";
import { PedidoCard } from "../components/PedidoCard";
import PedidoService from "../services/pedido-service";
import "../styles/Pedidos.css";
import type { CartItem, PedidoResponseDTO } from "@/commons/types";

type PedidoConfirmadoProps = {
    quantTotal: () => number;
    cart: CartItem[];
};

export function PedidoConfirmado({ quantTotal, cart }: PedidoConfirmadoProps) {
    const { id } = useParams<{ id: string }>();
    const [pedido, setPedido] = useState<PedidoResponseDTO | null>(null);
    const [erro, setErro] = useState<string | null>(null);
    const [tentativa, setTentativa] = useState(0);

    useEffect(() => {
        let ativo = true;
        PedidoService.buscarPorId(Number(id)).then((res) => {
            if (!ativo) return;
            if (res.success && res.data) {
                setPedido(res.data);
                setErro(null);
            } else {
                setErro(res.status === 404 ? "Pedido não encontrado." : res.message);
            }
        });
        return () => { ativo = false; };
    }, [id, tentativa]);

    const carregando = pedido === null && erro === null;

    return (
        <div className="page">
            <Navbar quantTotal={quantTotal} cart={cart} />

            <main className="pedidos-body">
                {carregando && <Loader mensagem="Carregando seu pedido..." />}

                {erro && <ErrorState mensagem={erro} onRetry={() => { setErro(null); setTentativa((t) => t + 1); }} />}

                {pedido && (
                    <>
                        <h1 className="pedidos-title">Pedido confirmado!</h1>
                        <p className="pedido-confirmado-texto">
                            Recebemos seu pedido #{pedido.id}. Você pode acompanhar o andamento em "Meus pedidos".
                        </p>
                        <PedidoCard pedido={pedido} />
                        <div className="pedido-confirmado-acoes">
                            <Link to="/pedidos" className="pedidos-button">Ver meus pedidos</Link>
                            <Link to="/" className="pedidos-button">Continuar comprando</Link>
                        </div>
                    </>
                )}
            </main>

            <Footer />
        </div>
    );
}