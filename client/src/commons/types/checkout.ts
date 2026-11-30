import type { EnderecoDTO } from "./endereco";
import type { MetodoPagamento } from "./enums";
import type { CotacaoFreteResponseDTO } from "./logistica";

/** Item do carrinho pronto pra tela de checkout */
export interface ItemCheckout {
    produtoId: number;
    nome: string;
    imagem: string;
    quantidade: number;
    precoUnitario: number;
    desconto: number;   // fração: 0.20
    precoFinal: number;
    subtotal: number;
    fisico: boolean;
}

/** Tudo o que a tela de checkout precisa para montar o pedido */
export interface CheckoutDados {
    itens: ItemCheckout[];
    endereco: EnderecoDTO | null;
    cotacao: CotacaoFreteResponseDTO | null;
    pagamento: MetodoPagamento;
}