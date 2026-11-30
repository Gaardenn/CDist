import "../styles/ProductItem.css";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faTrash } from "@fortawesome/free-solid-svg-icons";
import { formatarPreco } from '../utils/formatarPreco';
import type { CartItem } from '@/commons/types';

type ProductItemProps = {
    produto: CartItem;
    adicionarUnidade: (produto: CartItem) => void;
    removerUnidade: (produto: CartItem) => void;
    removerItem: (produto: CartItem) => void;
    marcar: (produto: CartItem) => void;
    presentear: (produto: CartItem) => void;
}

export function ProductItem({ produto, adicionarUnidade, removerUnidade, removerItem, marcar, presentear }: ProductItemProps) {
    const { imagem, nome, plataforma, dev, pub, midia, quantidade, marcado, preco, presente, estoque } = produto;
    const noLimite = estoque !== undefined && quantidade >= estoque;

    return (
        <>
            <div className="item">
                <label className="item-check">
                    <input type="checkbox" checked={!!marcado} onChange={() => { marcar(produto) }} />
                    <svg className="item-checkbox" aria-hidden="true" viewBox="0 0 15 11"
                        fill="none">
                        <path d="M1 4.5L5 9L14 1" strokeWidth="2" stroke={marcado ? "#fff" : "none"} />
                    </svg>
                </label>
                <img src={imagem} alt={nome} className="item-imagem"/>
                <div className="item-data">
                    <h2 className="item-data-title">{nome} - {plataforma}</h2>
                    <p className="item-data-subtitle">Developer: {dev} / Publisher: {pub}</p>
                    <p className="item-data-media">Mídia: <span className="item-data-media-bold">{midia}</span></p>
                    <div className="item-data-extrainfo">
                        <div className="item-data-extrainfo-quantity">
                            {quantidade === 1 ?
                               <p className="item-data-extrainfo-quantity-remove-disabled">-</p> :
                               <button className="item-data-quantity-remove" onClick={() => removerUnidade(produto)}>-</button>}
                            <p className="item-data-extrainfo-quantity-value">{quantidade}</p>
                            <button className="item-data-extrainfo-quantity-add" onClick={() => adicionarUnidade(produto)} disabled={noLimite}
                                title={noLimite ? "Quantidade máxima em estoque" : undefined}>+</button>
                        </div>
                        <label className="item-data-extrainfo-check">
                            <input type="checkbox" checked={!!presente} onChange={() => presentear(produto)} />
                            <svg className="item-data-extrainfo-checkbox" aria-hidden="true" viewBox="0 0 15 11"
                                fill="none">
                                <path d="M1 4.5L5 9L14 1" strokeWidth="2" stroke={presente ? "#fff" : "none"} />
                            </svg>
                            <span className="item-data-extrainfo-checkbox-text">Para presente</span>
                        </label>
                    </div>
                </div>
                <div className="item-useful">
                    <p className="item-useful-currency">R$ <span className="item-useful-value">{formatarPreco(preco)}</span></p>
                    <button className="item-useful-button" onClick={() => removerItem(produto)}><FontAwesomeIcon icon={faTrash} /></button>
                </div>
            </div>
            <hr />
        </>
    )
}