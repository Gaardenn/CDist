import './App.css'
import { Routes, Route } from 'react-router-dom';
import { Home } from './pages/Home';
import { ProductPage } from './pages/ProductPage';
import { Carrinho } from './pages/Carrinho';
import { Informacoes } from './pages/Informacoes';
import { Autenticacao } from './pages/Autenticacao';
import { useCart } from './hooks/useCart';
import { useUltimosAcessados } from './hooks/useUltimosAcessados';
import { CategoryPage } from './pages/CategoryPage';
import { ScrollToTop } from './components/ScrollToTop';
import { ToastProvider } from './context/ToastContext';
import { Pedidos } from './pages/Pedidos';
import { Checkout } from './pages/Checkout';
import { PedidoConfirmado } from './pages/PedidoConfirmado';
import './styles/Toast.css';
import { RequireAuth } from './components/RequireAuth';
import { Enderecos } from './pages/Enderecos';

export function App() {
  const { cart, adicionarProduto, adicionarUnidade, removerUnidade, removerItem, limparComprados, marcar, todosMarcados, marcarTudo, presentear, quantMarcados, quantTotal,
    calcularSubtotal, calcularDescontoTotal, calcularFreteTotal } = useCart();
  const { queue, adicionarProdutoFila } = useUltimosAcessados();

  return (
    <>
      <ScrollToTop />
      <ToastProvider>
        <Routes>
          <Route path="/" element={<Home quantTotal={quantTotal} cart={cart} queue={queue} />} />
          <Route path="/produto/:id" element={<ProductPage adicionarProduto={adicionarProduto} quantTotal={quantTotal} cart={cart} adicionarProdutoFila={adicionarProdutoFila} />} />
          <Route path="/carrinho" element={<Carrinho cart={cart} adicionarUnidade={adicionarUnidade} removerUnidade={removerUnidade} removerItem={removerItem} marcar={marcar} todosMarcados={todosMarcados} marcarTudo={marcarTudo} esvaziar={esvaziar} presentear={presentear} quantMarcados={quantMarcados} quantTotal={quantTotal} calcularSubtotal={calcularSubtotal} calcularDescontoTotal={calcularDescontoTotal} />} />
          <Route path="/informacoes" element={<Informacoes quantTotal={quantTotal} cart={cart} />} />
          <Route path="/autenticacao" element={<Autenticacao />} />
          <Route path="/pedidos" element={<RequireAuth><Pedidos quantTotal={quantTotal} cart={cart} /></RequireAuth>} />
          <Route path="/conta/enderecos" element={<RequireAuth><Enderecos quantTotal={quantTotal} cart={cart} /></RequireAuth>} />
          <Route path="/categoria/:slug" element={<CategoryPage quantTotal={quantTotal} cart={cart} />} />
          <Route path="/checkout" element={<RequireAuth><Checkout cart={cart} quantTotal={quantTotal} limparComprados={limparComprados} /></RequireAuth>} />
          <Route path="/pedido-confirmado/:id" element={<RequireAuth><PedidoConfirmado quantTotal={quantTotal} cart={cart} /></RequireAuth>} />
        </Routes>
      </ToastProvider>
    </>
  )
}