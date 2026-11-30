# Contrato da API

> A API principal roda em `http://localhost:8080`. Consultas de CEP e o cálculo de frete ficam na API de logística em `http://localhost:8081`, com contrato próprio em [07-logistica-api.md](07-logistica-api.md).
>
> Rotas **privadas** exigem o header `Authorization: Bearer <token>`, com o token devolvido na resposta do `POST /usuarios/login`. Sem token, ou com token inválido, a resposta é `401`.

Método | Rota | Acesso | Obs
-|-|-|-
GET | `/categorias` | público | 200 OK
GET | `/produtos` | público |  200 OK; filtros `?categoriaId=X&page=Y&size=Z`
GET | `/produtos/{id}` | público | 200 OK; 404 não encontrado
POST | `/usuarios/cadastro` | público | 201 criado; 400 dados inválidos; 409 conflito
POST | `/usuarios/login` | público | 200 OK; 401 credenciais inválidas
POST | `/enderecos` | privado | 201 criado; 400 dados inválidos
GET | `/enderecos` | privado | 200 OK
GET | `/enderecos/{id}` | privado | 200 OK; 404 não encontrado
PUT | `/enderecos/{id}` | privado | 200 OK; 400 dados inválidos; 404 não encontrado ou de outro usuário
DELETE | `/enderecos/{id}` | privado | 204 sem conteúdo; 404 não encontrado ou de outro usuário
POST | `/pedidos` | privado | 201 criado; 400 dados inválidos ou CEP sem cotação de frete; 404 endereço ou produto inexistente; 409 estoque insuficiente; 503 logística indisponível
GET | `/pedidos` | privado | 200 OK; do mais recente para o mais antigo; 401 sem token
GET | `/pedidos/{id}` | privado | 200 OK; 404 não encontrado ou de outro usuário; 401 sem token

## Exemplos request e response

### GET /categorias

#### Response (200)

```JSON
[
    {
        "id": 1,
        "nome": "PlayStation",
        "slug": "playstation",
        "descricao": "Console Sony, do PS1 ao PS5",
        "imagem": "https://lojavirtualcdist.vercel.app/Img-Sony-PlayStation-PNG-Image%201.webp"
    },
    {
        "id": 2,
        "nome": "Xbox",
        "slug": "xbox",
        "descricao": "Console Microsoft, do 360 ao Series X",
        "imagem": "https://lojavirtualcdist.vercel.app/Img-Xbox.webp"
    }
]
```

### GET /produtos
- Exemplo de chamada: `/produtos?categoriaId=1&page=0&size=12`

#### Response (200)

```JSON
{
    "content": [
        {
            "id": 1,
            "nome": "God of War Ragnarök",
            "plataforma": "PLAYSTATION_4",
            "imagem": "https://lojavirtualcdist.vercel.app/God_of_War_Ragnar%C3%B6k_capa.webp",
            "preco": 187.87,
            "desconto": 0,
            "precoFinal": 187.87,
            "status": "EM_ESTOQUE"
        },
        {
            "id": 4,
            "nome": "Marvel's Spider-Man 2",
            "plataforma": "PLAYSTATION_5",
            "imagem": "https://lojavirtualcdist.vercel.app/spider-man-2-capa.webp",
            "preco": 299.90,
            "desconto": 0.15,
            "precoFinal": 254.91,
            "status": "EM_ESTOQUE"
        }
    ],
    "page": {
        "size": 12,
        "number": 0,
        "totalElements": 2,
        "totalPages": 1
    }
}
```

### GET /produtos/{id}

#### Response (200)

```JSON
{
    "id": 7,
    "nome": "Super Mario Odyssey",
    "categoria": { "id": 3, "nome": "Nintendo", "slug": "nintendo" },
    "plataforma": "NINTENDO_SWITCH",
    "desenvolvedora": "Nintendo Entertainment Planning & Development",
    "distribuidora": "Nintendo",
    "midia": "DIGITAL",
    // "presente": false, -- adiado para entrega final
    "estoque": 20,
    "preco": 349.99,
    "desconto": 0,
    "precoFinal": 349.99,
    "imagem": "https://lojavirtualcdist.vercel.app/super-mario-odyssey-capa.webp",
    /* "miniaturas": [
        { "id": 1, "imagemMiniatura": "https://lojavirtualcdist.vercel.app/super-mario-odyssey-1.webp" },
        { "id": 2, "imagemMiniatura": "https://lojavirtualcdist.vercel.app/super-mario-odyssey-2.webp" }
    ], -- adiado para entrega final */
    "classificacao": "LIVRE",
    "dataLancamento": "2017-10-27",
    /* "modosDeJogo": [
        { "id": 1, "nome": "Single-Player" },
        { "id": 2, "nome": "Multi-Player" }
    ], -- adiado para entrega final */
    /* "tags": [
        { "id": 1, "nome": "Nintendo Switch" },
        { "id": 2, "nome": "Plataforma" },
        { "id": 3, "nome": "Aventura" }
    ], -- adiado para entrega final */
    "descricao": "Super Mario Odyssey acompanha Mario e seu novo aliado Cappy em uma aventura em 3D ao redor do mundo a bordo da nave Odyssey para resgatar a Princesa Peach de um casamento forçado com Bowser.",
    "avaliacao": 4.7,
    "quantidadeAvaliacoes": 5345,
    "distribuicaoAvaliacoes": { "5": 4120, "4": 760, "3": 280, "2": 110, "1": 75 }
}

```

#### Response (404)

```JSON
{
    "message": "Produto não encontrado",
    "status": 404,
    "timestamp": 1760000000000,
    "url": "/produtos/999",
    "validationErrors": null
}
```

### POST /usuarios/cadastro

#### Request

```JSON
{
    "nome": "Usuario 123",
    "email": "usuario@email.com",
    "senha": "Senha@123"
}
```

#### Response (201)

```JSON
{
    "message": "Usuário criado com sucesso!"
}
```

### POST /usuarios/login

#### Request

```JSON
{
    "email": "usuario@email.com",
    "senha": "Senha@123"
}
```

#### Response (200)

```JSON
{
    "token": "...",
    "usuario": {
        "authorities": [
            {
                "autoridade": "ROLE_USER"
            }
        ],
        "email": "usuario@email.com",
        "nome": "Usuario 123"
    }
}
```

### POST /enderecos

#### Request

```JSON
{
    "cep": "85501000",
    "logradouro": "Rua das Flores",
    "numero": "123",
    "complemento": "Apto 4",
    "bairro": "Centro",
    "cidade": "Pato Branco",
    "estado": "PR"
}
```

#### Response (201)

```JSON
{
    "id": 1,
    "cep": "85501000",
    "logradouro": "Rua das Flores",
    "numero": "123",
    "complemento": "Apto 4",
    "bairro": "Centro",
    "cidade": "Pato Branco",
    "estado": "PR"
}
```

### GET /enderecos

#### Response (200)

```json
[
    {
        "id": 1,
        "cep": "85501000",
        "logradouro": "Rua das Flores",
        "numero": "123",
        "complemento": "Apto 4",
        "bairro": "Centro",
        "cidade": "Pato Branco",
        "estado": "PR"
    },
    {
        "id": 2,
        "cep": "85501005",
        "logradouro": "Rua dos Ladrilhos",
        "numero": "265",
        "complemento": null,
        "bairro": "Fraron",
        "cidade": "Pato Branco",
        "estado": "PR"
    }
]
```

### GET /enderecos/{id}

#### Response (200)

```json
{
    "id": 1,
    "cep": "85501000",
    "logradouro": "Rua das Flores",
    "numero": "123",
    "complemento": "Apto 4",
    "bairro": "Centro",
    "cidade": "Pato Branco",
    "estado": "PR"
}
```

### PUT /enderecos/{id}

#### Request

```JSON
{
    "cep": "85501000",
    "logradouro": "Rua Arariboia",
    "numero": "456",
    "complemento": null,
    "bairro": "Centro",
    "cidade": "Pato Branco",
    "estado": "PR"
}
```

#### Response (200)

```JSON
{
    "id": 1,
    "cep": "85501000",
    "logradouro": "Rua Arariboia",
    "numero": "456",
    "complemento": null,
    "bairro": "Centro",
    "cidade": "Pato Branco",
    "estado": "PR"
}
```

#### Response (404) - não existe ou é de outro usuário

```JSON
{
    "message": "Endereço não encontrado",
    "status": 404,
    "timestamp": 1760000000000,
    "url": "/enderecos/999",
    "validationErrors": null
}
```

### DELETE /enderecos/{id}

Remove um endereço do usuário logado. Os pedidos já feitos com esse endereço não mudam, porque cada pedido guarda uma cópia do endereço de entrega.

#### Response (204)

Sem corpo.

#### Response (404) - não existe ou é de outro usuário

Mesmo corpo do 404 do `PUT /enderecos/{id}`.

### POST /pedidos

#### Request

```JSON
{
    "enderecoId": 1,
    "metodoPagamento": "PIX",
    "itens": [
        { "produtoId": 7, "quantidade": 1 },
        { "produtoId": 3, "quantidade": 2 }
    ]
}
```

#### Response (201)

```JSON
{
    "id": 1,
    "data": "2026-10-13T17:45:00",
    "status": "PENDENTE",
    "metodoPagamento": "PIX",
    "endereco": {
        "cep": "85501000",
        "logradouro": "Rua Tocantins",
        "numero": "120",
        "complemento": "Apto 2",
        "bairro": "Centro",
        "cidade": "Pato Branco",
        "estado": "PR"
    },
    "itens": [
        {
            "produtoId": 7,
            "nome": "Marvel's Spider-Man 2",
            "imagem": "https://lojavirtualcdist.vercel.app/Marvels%20Spider-Man%202.webp",
            "quantidade": 1,
            "precoUnitario": 299.90,
            "desconto": 0.15,
            "precoFinal": 254.91,
            "subtotal": 254.91
        },
        {
            "produtoId": 3,
            "nome": "Super Mario Odyssey",
            "imagem": "https://lojavirtualcdist.vercel.app/Super%20Mario%20Odyssey.webp",
            "quantidade": 2,
            "precoUnitario": 349.99,
            "desconto": 0.00,
            "precoFinal": 349.99,
            "subtotal": 699.98
        }
    ],
    "frete": 10.00,
    "total": 966.89
}
```

#### Regras

- O `frete` é pedido para a API de logística (`POST /frete/cotacao`) com o CEP do endereço escolhido e a soma das quantidades dos itens de mídia `FISICA`. O valor é gravado no pedido e o client não envia frete
- Pedido só com itens digitais tem frete `0.00` e não chama a logística
- O mesmo produto repetido em `itens` é somado em um item só
- O estoque é validado e baixado na mesma transação do pedido. Se faltar estoque de qualquer item, o pedido inteiro é recusado e nada é baixado

#### Response (409) - estoque insuficiente

```JSON
{
    "timestamp": 1792000000000,
    "status": 409,
    "message": "Estoque insuficiente para \"God of War Ragnarök\": disponível 1, solicitado 2",
    "url": "/pedidos",
    "validationErrors": null
}
```

#### Response (503) - logística fora do ar, lenta ou com erro

```JSON
{
    "timestamp": 1792000000000,
    "status": 503,
    "message": "Serviço de logística indisponível",
    "url": "/pedidos",
    "validationErrors": null
}
```

#### Response (400) - CEP do endereço sem cotação do frete

```JSON
{
    "timestamp": 1792000000000,
    "status": 400,
    "message": "Não foi possível calcular o frete: o CEP do endereço é inválido ou não foi encontrado",
    "url": "/pedidos",
    "validationErrors": null
}
```

### GET /pedidos

#### Regras

- Devolve só os pedidos do usuário do token (RN07), do **mais recente para o mais antigo** (`data` decrescente)
- Cada pedido já vem com os `itens` (produto, quantidade, preço e desconto da compra), o `frete` e o `total`
- Usuário sem pedidos: `200` com lista vazia (`[]`)
- Lista sem paginação

#### Response (200)

```JSON
[
    {
        "id": 2,
        "data": "2026-10-12T15:30:00",
        "status": "PENDENTE",
        "metodoPagamento": "PIX",
        "endereco": {
            "cep": "85580000",
            "logradouro": "Rua A",
            "numero": "10",
            "complemento": null,
            "bairro": "Centro",
            "cidade": "Itapejara d'Oeste",
            "estado": "PR"
        },
        "itens": [
            {
                "produtoId": 1,
                "nome": "God of War Ragnarök",
                "imagem": "https://lojavirtualcdist.vercel.app/God_of_War_Ragnar%C3%B6k_capa.webp",
                "quantidade": 1,
                "precoUnitario": 100.00,
                "desconto": 0.00,
                "precoFinal": 100.00,
                "subtotal": 100.00
            }
        ],
        "frete": 10.00,
        "total": 110.00
    },
    {
        "id": 3,
        "data": "2026-10-05T09:00:00",
        "status": "PENDENTE",
        "metodoPagamento": "PIX",
        "endereco": {
            "cep": "85580000",
            "logradouro": "Rua A",
            "numero": "10",
            "complemento": null,
            "bairro": "Centro",
            "cidade": "Itapejara d'Oeste",
            "estado": "PR"
        },
        "itens": [
            {
                "produtoId": 2,
                "nome": "Halo 3",
                "imagem": "https://lojavirtualcdist.vercel.app/Halo%203.webp",
                "quantidade": 1,
                "precoUnitario": 50.00,
                "desconto": 0.00,
                "precoFinal": 50.00,
                "subtotal": 50.00
            }
        ],
        "frete": 0.00,
        "total": 50.00
    },
    {
        "id": 1,
        "data": "2026-10-01T10:00:00",
        "status": "PENDENTE",
        "metodoPagamento": "PIX",
        "endereco": {
            "cep": "85580000",
            "logradouro": "Rua A",
            "numero": "10",
            "complemento": null,
            "bairro": "Centro",
            "cidade": "Itapejara d'Oeste",
            "estado": "PR"
        },
        "itens": [
            {
                "produtoId": 1,
                "nome": "God of War Ragnarök",
                "imagem": "https://lojavirtualcdist.vercel.app/God_of_War_Ragnar%C3%B6k_capa.webp",
                "quantidade": 2,
                "precoUnitario": 100.00,
                "desconto": 0.10,
                "precoFinal": 90.00,
                "subtotal": 180.00
            },
            {
                "produtoId": 2,
                "nome": "Halo 3",
                "imagem": "https://lojavirtualcdist.vercel.app/Halo%203.webp",
                "quantidade": 1,
                "precoUnitario": 0.00,
                "desconto": 0.00,
                "precoFinal": 0.00,
                "subtotal": 0.00
            }
        ],
        "frete": 10.00,
        "total": 190.00
    }
]
```

### GET /pedidos/{id}

#### Regras

- `404` quando o pedido não existe ou pertence a outro usuário (RN07). A API não revela que o pedido existe

#### Response (200)

```JSON
{
    "id": 3,
    "data": "2026-10-05T09:00:00",
    "status": "PENDENTE",
    "metodoPagamento": "PIX",
    "endereco": {
        "cep": "85580000",
        "logradouro": "Rua A",
        "numero": "10",
        "complemento": null,
        "bairro": "Centro",
        "cidade": "Itapejara d'Oeste",
        "estado": "PR"
    },
    "itens": [
        {
            "produtoId": 2,
            "nome": "Halo 3",
            "imagem": "https://lojavirtualcdist.vercel.app/Halo%203.webp",
            "quantidade": 1,
            "precoUnitario": 50.00,
            "desconto": 0.00,
            "precoFinal": 50.00,
            "subtotal": 50.00
        }
    ],
    "frete": 0.00,
    "total": 50.00
}
```