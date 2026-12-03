# Etapa 06 — API REST da aplicação

Esta etapa documenta a API do servidor da **Nutrindo em Casa**. O servidor é o próprio Next.js (rotas em `src/app/api/`), escrito em TypeScript, e os dados ficam no PostgreSQL do Supabase.

O **recurso principal** é o **cupom de desconto**: a nutricionista cadastra, consulta, altera e exclui cupons; o checkout consulta o cupom pelo código. O recurso tem as cinco operações pedidas: lista (GET), consulta individual (GET), criação (POST), alteração (PUT e PATCH) e exclusão (DELETE).

Versão desta entrega: tag Git **`etapa-06`**.

---

## 1. Como executar

**Requisitos:** Node.js 22.18 ou superior (testado com 24) e um projeto Supabase com as tabelas do projeto.

```bash
npm install
cp .env.example .env.local   # preencha NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY e SUPABASE_SERVICE_ROLE_KEY
npm run dev                  # API em http://localhost:3000/api
npm test                     # testes automatizados (inclui tests/cupons.test.ts, 17 casos desta etapa)
```

> Use um projeto Supabase **de testes**: os exemplos abaixo criam e apagam registros de verdade.

**Autenticação.** As operações de gestão exigem o token da nutricionista, enviado em todas as requisições:

```
Authorization: Bearer <token>
```

O token vem do login (`POST /api/auth/login`, ver 3.1). A conta precisa ter `app_metadata.role = "nutri"` no Supabase Auth; sem isso a API responde 403.

---

## 2. Endpoints do recurso `cupons`

| Método | Rota | Quem pode | O que faz | Sucesso |
|---|---|---|---|---|
| GET | `/api/cupons` | nutricionista | Lista todos os cupons (mais novo primeiro) | 200 |
| GET | `/api/cupons?codigo=XYZ` | público (com limite de tentativas) | Consulta um cupom pelo código, usado no checkout | 200 |
| GET | `/api/cupons/:id` | nutricionista | Consulta um cupom | 200 |
| POST | `/api/cupons` | nutricionista | Cria um cupom | 201 + `Location` |
| PUT | `/api/cupons/:id` | nutricionista | Substitui o cupom inteiro | 200 |
| PATCH | `/api/cupons/:id` | nutricionista | Altera só os campos enviados | 200 |
| DELETE | `/api/cupons/:id` | nutricionista | Exclui o cupom | 200 |

**Formato dos dados (JSON).** Um cupom, como a API devolve:

```json
{
  "id": "345bd602-938a-4f7e-8e79-a3fab53c3087",
  "codigo": "MAES15",
  "percentual": 15,
  "dataValidade": "2026-12-31",
  "limiteUsos": 5,
  "usosAtuais": 0,
  "ativo": true,
  "criadoEm": "2026-12-03T13:10:04.299401+00:00",
  "status": "ativo"
}
```

`status` é calculado pelo servidor: `ativo`, `desativado`, `expirado` (passou da validade) ou `esgotado` (chegou ao limite de usos). `usosAtuais` só muda pela compra no checkout; nenhuma rota de gestão aceita esse campo.

**Formato de resposta.** Sempre JSON, sempre com `success`:

| Resultado | Corpo |
|---|---|
| Sucesso | `{ "success": true, ...dados }` (por exemplo `cupom`, ou `cupons` e `total`, e `message`) |
| Erro | `{ "success": false, "message": "texto para o usuário" }` |

**Códigos HTTP usados.**

| Código | Quando |
|---|---|
| 200 | Consulta, alteração ou exclusão feita |
| 201 | Cupom criado (com o cabeçalho `Location: /api/cupons/:id`) |
| 400 | Dados inválidos (corpo não é JSON, campo fora das regras) ou `:id` que não é UUID |
| 401 | Sem token, ou token inválido/expirado |
| 403 | Usuário logado, mas que não é a nutricionista |
| 404 | Cupom não existe |
| 405 | Método que a rota não oferece (resposta padrão do Next.js, sem corpo) |
| 409 | Já existe cupom com esse código |
| 429 | Muitas consultas públicas por código (limite de 20 a cada 10 minutos por IP) |
| 500 / 503 | Falha do banco ou banco não configurado (a mensagem não revela detalhes técnicos) |

---

## 3. Exemplos de requisições e respostas

Os exemplos usam `curl`; as mesmas chamadas estão na coleção Postman (seção 5). Substitua `$TOKEN` pelo token do login e `$ID` pelo id do cupom.

### 3.1 Login (obter o token)

```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"nutri@exemplo.com","password":"sua-senha"}'
```

Resposta `200`: `{ "success": true, "token": "eyJ...", "role": "nutri", ... }`.

### 3.2 Criar — `POST /api/cupons`

```bash
curl -i -X POST http://localhost:3000/api/cupons \
  -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d '{"codigo":"TESTE-API06","percentual":10,"dataValidade":"2026-12-31","limiteUsos":5}'
```

Resposta `201 Created`, com `Location: /api/cupons/<id>`:

```json
{ "success": true, "message": "Cupom TESTE-API06 (10%) criado com sucesso!",
  "cupom": { "id": "<id>", "codigo": "TESTE-API06", "percentual": 10, "dataValidade": "2026-12-31",
             "limiteUsos": 5, "usosAtuais": 0, "ativo": true, "status": "ativo", "criadoEm": "..." } }
```

Campos do corpo: `codigo` e `percentual` são obrigatórios; `dataValidade` (`AAAA-MM-DD`), `limiteUsos` e `ativo` (padrão `true`) são opcionais.

### 3.3 Listar — `GET /api/cupons`

```bash
curl http://localhost:3000/api/cupons -H "Authorization: Bearer $TOKEN"
```

Resposta `200`: `{ "success": true, "cupons": [ { ... }, { ... } ], "total": 8 }`.

### 3.4 Consultar um — `GET /api/cupons/:id`

```bash
curl http://localhost:3000/api/cupons/$ID -H "Authorization: Bearer $TOKEN"
```

Resposta `200`: `{ "success": true, "cupom": { ... } }`.

### 3.5 Alterar parte — `PATCH /api/cupons/:id`

```bash
curl -X PATCH http://localhost:3000/api/cupons/$ID \
  -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" -d '{"ativo":false}'
```

Resposta `200`: `{ "success": true, "message": "Cupom atualizado com sucesso.", "cupom": { ..., "ativo": false, "status": "desativado" } }`. Só os campos enviados mudam; é preciso enviar pelo menos um campo válido.

### 3.6 Substituir — `PUT /api/cupons/:id`

```bash
curl -X PUT http://localhost:3000/api/cupons/$ID \
  -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d '{"codigo":"TESTE-API06","percentual":25}'
```

Resposta `200`. O PUT exige o cupom completo (`codigo` e `percentual`); o que não for enviado volta ao padrão (`dataValidade: null`, `limiteUsos: null`, `ativo: true`).

### 3.7 Excluir — `DELETE /api/cupons/:id`

```bash
curl -X DELETE http://localhost:3000/api/cupons/$ID -H "Authorization: Bearer $TOKEN"
```

Resposta `200`: `{ "success": true, "message": "Cupom TESTE-API06 excluído com sucesso." }`.

### 3.8 Consulta do checkout — `GET /api/cupons?codigo=...` (sem login)

```bash
curl "http://localhost:3000/api/cupons?codigo=MAES15"
```

Resposta `200` com o cupom, ou `404` `{ "success": false, "message": "Cupom inválido ou não encontrado." }`, ou `400` com o motivo (desativado, expirado ou esgotado).

### 3.9 Erros

| Situação | Resposta |
|---|---|
| Sem token | `401` `{ "success": false, "message": "Sessão inválida ou expirada. Faça login novamente." }` |
| Código repetido (mesmo em minúsculas) | `409` `{ "success": false, "message": "Já existe um cupom com o código \"TESTE-API06\". Escolha outro código." }` |
| `percentual: 150` | `400` `{ "success": false, "message": "O percentual de desconto deve ser um número inteiro entre 1% e 99%." }` |
| `/api/cupons/123` | `400` `{ "success": false, "message": "ID do cupom inválido." }` |
| UUID sem cupom | `404` `{ "success": false, "message": "Cupom não encontrado." }` |

---

## 4. Validações das entradas

Regras em `src/lib/cuponsValidacao.ts`, aplicadas igualmente em POST, PUT e PATCH:

| Campo | Regra |
|---|---|
| `codigo` | Obrigatório (no POST e no PUT); é normalizado (maiúsculas, só letras, números, `-` e `_`) e tem até 30 caracteres; não pode repetir, mesmo em outra caixa |
| `percentual` | Número inteiro de 1 a 99 (aceita texto numérico, como `"15"`) |
| `dataValidade` | Vazio ou data real no formato `AAAA-MM-DD` (rejeita `2026-02-31`) |
| `limiteUsos` | Vazio (sem limite) ou inteiro maior que 0 |
| `ativo` | Verdadeiro ou falso (não aceita `"sim"` ou `1`) |
| Corpo | Precisa ser um objeto JSON; no PATCH, pelo menos um campo válido |
| `:id` | UUID; qualquer outro valor vira 400 |

Campos desconhecidos (como `usosAtuais`) são ignorados. Além disso, o banco tem as suas próprias travas (CHECK do percentual e do limite, índice único do código), que valem mesmo se duas requisições chegarem ao mesmo tempo.

---

## 5. Coleção Postman

Arquivos em `docs/api/`:

- `nutrindo-em-casa.postman_collection.json` — 14 requisições em ordem, com testes automáticos de status e de formato;
- `nutrindo-em-casa.postman_environment.json` — variáveis `baseUrl`, `email` e `senha`.

**Como usar:**
1. No Postman: *Import* → selecione os dois arquivos.
2. Escolha o ambiente "Nutrindo em Casa — local" e preencha `email` e `senha` da nutricionista (não salve a senha em arquivo versionado).
3. Com `npm run dev` rodando, abra a coleção → *Run* (Collection Runner). A requisição `01` faz o login e guarda o `token`; a `02` guarda o `cupomId`; a `12` apaga o cupom de teste.

A coleção cobre: criação (201 e `Location`), lista, consulta por id, PATCH, PUT, exclusão e os erros 400, 401, 404 e 409, além da consulta pública do checkout. Funciona também no Insomnia (importa o formato Postman).

---

## 6. Organização do código

```
src/app/api/cupons/route.ts          coleção: GET (lista ou consulta por ?codigo=) e POST
src/app/api/cupons/[id]/route.ts     item: GET, PUT, PATCH e DELETE
src/lib/cuponsServico.ts             regras de cada operação e código HTTP de cada resultado
src/lib/cuponsValidacao.ts           validação das entradas (funções puras)
src/lib/cupons.ts                    status do cupom, busca por código e uso no checkout
```

Cada rota só faz três coisas: autentica (`exigirNutri`), lê o JSON e entrega ao serviço. O serviço valida, consulta o banco e devolve `{ status, corpo }`. Assim as regras são testadas sem subir o servidor e sem tocar no banco.

---

## 7. Matriz de evidências

| Requisito | Onde está | Arquivo(s) | Evidência |
|---|---|---|---|
| GET para consulta | Lista e consulta pública por código | `api/cupons/route.ts:36`; `cuponsServico.ts:46` | `chamadas-reais.txt` (03, 14) |
| GET para consulta individual | `GET /api/cupons/:id` | `api/cupons/[id]/route.ts:36`; `cuponsServico.ts:54` | `chamadas-reais.txt` (04, 09, 10) |
| POST para criação | `POST /api/cupons` (201 + `Location`) | `api/cupons/route.ts:88`; `cuponsServico.ts:63` | `chamadas-reais.txt` (02, 07, 08) |
| PUT ou PATCH para alteração | Os dois, em `/api/cupons/:id` | `api/cupons/[id]/route.ts:47,58`; `cuponsServico.ts:76` | `chamadas-reais.txt` (05, 06) |
| DELETE para exclusão | `DELETE /api/cupons/:id` | `api/cupons/[id]/route.ts:69`; `cuponsServico.ts:101` | `chamadas-reais.txt` (12, 13) |
| 1. HTTP adequadamente | Verbos por operação, `Location` no 201, 405 para método inexistente | rotas acima | `chamadas-reais.txt` |
| 2. JSON | Entrada e saída em JSON | rotas acima | `chamadas-reais.txt` |
| 3. Códigos HTTP coerentes | 200, 201, 400, 401, 403, 404, 409, 429, 500, 503 (seção 2) | `cuponsServico.ts`; rotas | `testes-automatizados.txt`; `chamadas-reais.txt` |
| 4. Validar entradas | Seção 4 | `cuponsValidacao.ts:24-118` | `testes-automatizados.txt` |
| 5. Erros consistentes | Sempre `{ success:false, message }` | `cuponsServico.ts:28-38` | `chamadas-reais.txt`; `curl-sem-autenticacao.txt` |
| 6. Organizar as rotas | Coleção e item; serviço e validação separados | seção 6 | Estrutura de arquivos |
| 7. Testar com Postman/curl | Coleção e exemplos `curl` | `docs/api/` | Seções 3 e 5 |

---

## 8. Evidências de funcionamento

Em `docs/evidencias/etapa-06/`:

| Arquivo | O que mostra |
|---|---|
| `chamadas-reais.txt` | Sequência real de requisições e respostas da API (criar, listar, consultar, PATCH, PUT, excluir e os erros), com o painel da nutricionista usando as rotas por id |
| `curl-sem-autenticacao.txt` | As rotas de gestão respondendo 401 em JSON sem o token |
| `testes-automatizados.txt` | Saída de `node --test tests/cupons.test.ts`: 17 casos aprovados |

## 9. Testes automatizados

`tests/cupons.test.ts` roda o código real do serviço contra um banco em memória (`tests/helpers/fakes.ts`), sem tocar no banco de verdade:

- **Validação:** cupom completo e normalização; código vazio, percentual fora de 1–99, limite inválido, data inexistente, `ativo` que não é booleano; PATCH que ignora `usosAtuais`; id que não é UUID.
- **CRUD e códigos HTTP:** 201 ao criar e gravação; ordem da lista; 400, 404 e 409 em criar, consultar e alterar; PUT que substitui; PATCH que altera só o enviado; exclusão e segunda exclusão (404).
- **Erros de persistência:** falha genérica vira 500 sem vazar o detalhe técnico; violação de unicidade (duas criações simultâneas) vira 409; violação de CHECK vira 400; falha ao excluir mantém o cupom.

## 10. Limitações conhecidas

- A autorização é por papel (só a nutricionista gerencia cupons); não há permissões por cupom.
- A listagem não tem paginação nem filtros (hoje são poucos cupons).
- Um método que a rota não oferece responde 405 com corpo vazio, que é o padrão do Next.js (não segue o formato `{ success, message }`).
- A autenticação é por token de login do Supabase, sem chave de API separada.
- As demais rotas da aplicação (`/api/diario`, `/api/agendamentos`, `/api/pagamentos` etc.) seguem o mesmo formato de erro, mas só o recurso de cupons tem o conjunto completo de operações por id.
