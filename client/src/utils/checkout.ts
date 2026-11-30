import type { CartItem, EnderecoDTO, ItemCheckout, MetodoPagamento, PedidoRequestDTO } from "@/commons/types";

const arredondar = (valor: number): number => Math.round(valor * 100) / 100;

/** Só os itens marcados no carrinho, com preço final e subtotal calculados */
export function montarItensCheckout(cart: CartItem[]): ItemCheckout[] {
    return cart
        .filter((p) => p.marcado === true)
        .map((p) => {
            const desconto = (p.desconto ?? 0) / 100;
            const precoFinal = arredondar(p.preco * (1 - desconto));
            return {
                produtoId: Number(p.id),
                nome: p.nome,
                imagem: p.imagem,
                quantidade: p.quantidade,
                precoUnitario: p.preco,
                desconto,
                precoFinal,
                subtotal: arredondar(precoFinal * p.quantidade),
                fisico: p.midia === "Física",
            };
        });
}

/** Soma das quantidades dos itens de mídia física (é o que a logística pede) */
export const contarFisicos = (itens: ItemCheckout[]): number =>
    itens.reduce((total, i) => (i.fisico ? total + i.quantidade : total), 0);

export const somarSubtotal = (itens: ItemCheckout[]): number =>
    arredondar(itens.reduce((total, i) => total + i.subtotal, 0));

/** O client manda só endereço, pagamento e itens. Frete e total são do back */
export const montarPedido = (
    endereco: EnderecoDTO & { id: number },
    pagamento: MetodoPagamento,
    itens: ItemCheckout[],
): PedidoRequestDTO => ({
    enderecoId: endereco.id,
    metodoPagamento: pagamento,
    itens: itens.map((i) => ({ produtoId: i.produtoId, quantidade: i.quantidade })),
});