import type { EnderecoDTO, IResponse } from "@/commons/types";
import { apiPrincipal } from "@/lib/axios";
import { request } from "./helpers";

const URL = "/enderecos"; // precisa de token

const listar = (): Promise<IResponse<EnderecoDTO[]>> =>
  request(() => apiPrincipal.get<EnderecoDTO[]>(URL),
    "Endereços carregados com sucesso!", "Falha ao carregar os endereços");

const buscarPorId = (id: number): Promise<IResponse<EnderecoDTO>> =>
  request(() => apiPrincipal.get<EnderecoDTO>(`${URL}/${id}`),
    "Endereço carregado com sucesso!", "Endereço não encontrado");

/** CEP só com digitos */
const criar = (endereco: EnderecoDTO): Promise<IResponse<EnderecoDTO>> =>
  request(() => apiPrincipal.post<EnderecoDTO>(URL, { ...endereco, cep: endereco.cep.replace(/\D/g, "") }),
    "Endereço salvo com sucesso!", "Falha ao salvar o endereço");

const atualizar = (id: number, endereco: EnderecoDTO): Promise<IResponse<EnderecoDTO>> =>
  request(() => apiPrincipal.put<EnderecoDTO>(`${URL}/${id}`, { ...endereco, cep: endereco.cep.replace(/\D/g, "") }),
    "Endereço atualizado com sucesso!", "Falha ao atualizar o endereço");

const excluir = (id: number): Promise<IResponse<void>> =>
  request(() => apiPrincipal.delete<void>(`${URL}/${id}`),
    "Endereço excluído com sucesso!", "Falha ao excluir o endereço");

const EnderecoService = { listar, buscarPorId, criar, atualizar, excluir };
export default EnderecoService;