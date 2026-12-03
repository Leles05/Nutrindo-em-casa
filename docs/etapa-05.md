# Etapa 05 — Modularização e comunicação assíncrona

Esta etapa prepara o front-end da **Nutrindo em Casa** para consumir dados externos de forma organizada: o código que conversa com o servidor sai das telas e vai para módulos próprios, e toda chamada assíncrona trata **carregamento, sucesso e erro**.

A fonte de dados é a API do próprio projeto (`/api/*`, rodando no servidor Next.js com banco PostgreSQL no Supabase), que para o navegador é um serviço externo. O recurso usado como exemplo é o **cupom de desconto**, que tem consulta e submissão nas duas pontas: o painel da nutricionista (lista, cria, ativa/desativa e exclui) e o checkout (consulta pública do cupom).

Versão desta entrega: tag Git **`etapa-05`**.

---

## 1. Como executar e testar

**Requisitos:** Node.js 22.18 ou superior (testado com 24) e as variáveis de ambiente listadas em `.env.example`.

```bash
npm install
cp .env.example .env.local   # preencha as chaves (Supabase etc.)
npm run dev                  # abre em http://localhost:3000
npm test                     # testes automatizados (inclui tests/apiClient.test.ts, 15 casos desta etapa)
```

- **Checkout (público):** abra `http://localhost:3000/pagamento?plano=trimestral` e use o campo "Cupom de Desconto".
- **Painel da nutricionista:** entre com a conta da nutricionista → aba **Cupons**.

---

## 2. Como o código foi separado em módulos

Antes, a tela da nutricionista (`nutri/page.tsx`, mais de 3 mil linhas) montava as requisições, lia as respostas e tratava os erros por conta própria, e as falhas só iam para o `console`. Agora cada responsabilidade tem um arquivo:

| Camada | Arquivo | Responsabilidade |
|---|---|---|
| Comunicação | `src/lib/apiClient.ts` | Função `requisitar`: faz o `fetch`, aplica o prazo máximo (timeout), converte qualquer falha em `ErroApi` com mensagem pronta para o usuário |
| Operações do recurso | `src/lib/cuponsClient.ts` | Uma função por operação (`listarCupons`, `criarCupom`, `definirCupomAtivo`, `excluirCupom`, `consultarCupomDoCheckout`) e os tipos dos dados |
| Estado da tela | `src/hooks/useCupons.ts` | Hook React com `cupons`, `carregando`, `salvando`, `erro` e as ações; cada ação devolve `{ ok, mensagem }` |
| Interface | `src/app/nutri/page.tsx`, `src/app/pagamento/page.tsx` | Só formulário, avisos e tabela; não montam requisições |
| Sessão | `src/lib/authFetch.ts` (já existia) | Anexa o token de login e renova a sessão, interceptando o `fetch` global |

Fluxo de uma chamada: `tela → hook (estado) → cuponsClient (operação) → apiClient (rede e erros) → /api/cupons`.

---

## 3. Matriz de evidências

| Requisito | Onde está | Arquivo(s) | Evidência |
|---|---|---|---|
| 1. Separar o código em módulos | Camadas da seção 2 | `src/lib/apiClient.ts`, `src/lib/cuponsClient.ts`, `src/hooks/useCupons.ts` | Estrutura de arquivos; seção 2 |
| 2. Evitar um único arquivo com toda a lógica | Requisição, operações e estado saíram das telas | `nutri/page.tsx:470-527` (só chama o hook); `pagamento/page.tsx:279-298` (só chama `consultarCupomDoCheckout`) | Diff do commit da etapa |
| 3. Chamadas assíncronas | Todas as funções de `cuponsClient.ts` são `async` | `src/lib/cuponsClient.ts:32-57` | `testes-cliente-api.txt` |
| 4. Fetch API (ou equivalente) | `fetch` nativo com `AbortController` | `src/lib/apiClient.ts:51-72` | `testes-cliente-api.txt` |
| 5. Promises / async-await | `async/await` em `requisitar`, no cliente e no hook; `try/catch/finally` | `apiClient.ts:51`; `useCupons.ts:34-68` | Código nas linhas indicadas |
| 6. Estados de carregamento | `carregando` (lista), `salvando` (cadastro) e `cupomCarregando` (checkout) | `useCupons.ts:29-30`; `nutri/page.tsx:2542,2549`; `pagamento/page.tsx:277,1772-1775` | `painel-cupons-validacao.txt` (item 1); `checkout-cupom-estados.txt` (item 3) |
| 7. Erros de comunicação | `ErroApi` (rede, timeout, HTTP, resposta inválida), mensagem na tela e botão "Tentar novamente" | `apiClient.ts:14-24,51-88`; `nutri/page.tsx:2553-2566` | `testes-cliente-api.txt`; `painel-cupons-validacao.txt` (itens 3, 5 e 6); `checkout-cupom-estados.txt` (itens 1 e 2) |
| 8. Dados externos ou serviço simulado | API do projeto (`/api/cupons`) com banco no Supabase | `src/app/api/cupons/route.ts` | `consulta-cupom-inexistente.txt` |

---

## 4. As operações demonstradas

### 4.1 Consulta

- **Painel:** ao abrir a aba Cupons, o hook chama `listarCupons()` (`GET /api/cupons`) e mostra a tabela.
- **Checkout:** ao clicar em "Aplicar", `consultarCupomDoCheckout(codigo)` faz `GET /api/cupons?codigo=...` e devolve o percentual de desconto. Quem decide se o cupom vale é o servidor.

### 4.2 Submissão

| Ação | Função | Requisição |
|---|---|---|
| Cadastrar cupom | `criarCupom` | `POST /api/cupons` com JSON |
| Ativar / desativar | `definirCupomAtivo` | `PATCH /api/cupons/:id` com `{ ativo }` (rota por id; ver `docs/etapa-06.md`) |
| Excluir | `excluirCupom` | `DELETE /api/cupons/:id` |

### 4.3 Carregamento

- Lista de cupons: texto "Carregando cupons cadastrados..." (`role="status"`).
- Cadastro: o botão fica desabilitado e mostra "Cadastrando...".
- Checkout: o botão "Aplicar" fica desabilitado e mostra "...".

### 4.4 Sucesso

- Cadastro: aviso (toast) com a mensagem do servidor, formulário limpo e lista recarregada.
- Ativar/desativar e excluir: a linha é atualizada ou removida na hora e um aviso confirma.
- Checkout: o cupom aparece aplicado e o total é recalculado.

### 4.5 Erro

Qualquer falha vira um `ErroApi` com texto para o usuário, sem detalhes técnicos:

| Situação | Mensagem mostrada |
|---|---|
| Internet caída ou servidor inalcançável | "Sem conexão com o servidor. Verifique sua internet e tente novamente." |
| Servidor não responde em 15 s | "O servidor demorou demais para responder. Tente novamente." |
| Servidor recusa e explica (400, 404, 409...) | A mensagem enviada pela API (ex.: "Cupom inválido ou não encontrado.") |
| Servidor recusa sem explicar | Texto padrão do status: sessão expirada (401), sem permissão (403), muitas tentativas (429), problema no servidor (5xx) |
| Resposta que não é JSON | "O servidor enviou uma resposta que não consegui entender." (se o status era de sucesso) |
| Qualquer outro erro inesperado | "Algo deu errado. Tente novamente." |

Onde cada erro aparece: a falha ao **listar** mostra um aviso vermelho na própria aba com o botão **Tentar novamente**; a falha ao **cadastrar** aparece abaixo do formulário; a falha ao **ativar/desativar** ou **excluir** aparece no aviso (toast), e a lista continua como estava; a falha no **checkout** aparece ao lado do campo do cupom.

**Como testar o erro de comunicação.** Com o painel aberto, abra as ferramentas do navegador (F12) → aba *Network* → marque **Offline** → recarregue ou clique em "Desativar": o aviso de falta de conexão aparece e o botão "Tentar novamente" refaz a busca depois de voltar online.

---

## 5. Evidências de funcionamento

As evidências desta etapa estão em `docs/evidencias/etapa-05/`:

| Arquivo | O que mostra |
|---|---|
| `consulta-cupom-inexistente.txt` | Consulta real à API (`GET /api/cupons?codigo=NAOEXISTE`): resposta 404 em JSON com a mensagem de erro |
| `checkout-cupom-estados.txt` | Tela de checkout nos três estados: erro do servidor, erro de comunicação e carregamento |
| `painel-cupons-validacao.txt` | Painel da nutricionista passo a passo: lista, cadastro com sucesso, erro de código repetido, desativar, erro de rede, quadro de erro com "Tentar novamente" e exclusão |
| `testes-cliente-api.txt` | Saída do `node --test tests/apiClient.test.ts`: 15 casos aprovados |

As capturas `12-pagamento-cupom-invalido.jpg` e `13-pagamento-cupom-aplicado.jpg` da Etapa 04 (`docs/evidencias/etapa-04/`) também mostram o erro e o sucesso da consulta de cupom no checkout.

## 6. Testes automatizados

`tests/apiClient.test.ts` substitui o `fetch` do Node por uma versão simulada e verifica, **sem tocar no banco**:

- **Sucesso:** o JSON é devolvido; o corpo é enviado como JSON em POST e não é enviado em GET.
- **Erros de comunicação:** rede caída, demora acima do prazo (timeout real com `AbortController`), resposta que não é JSON.
- **Erros do servidor:** mensagem da API é repassada; textos padrão para 401, 403, 429, 500 e 503; `success: false` com status 200 também é erro.
- **Segurança da mensagem:** erro que não é `ErroApi` nunca mostra detalhe técnico ao usuário.
- **Operações de cupom:** método, URL e corpo corretos em listar, criar, ativar/desativar, excluir e consultar no checkout (com o código codificado na URL).

## 7. Limitações conhecidas

- O hook `useCupons` e as telas não têm teste automatizado de componente (o projeto não usa biblioteca de testes de interface); o comportamento visual foi conferido na tela (`painel-cupons-validacao.txt`) e as regras de comunicação são testadas em `apiClient.test.ts`.
- As demais telas (diário, calendário, anamnese etc.) ainda chamam `fetch` diretamente; o módulo `apiClient` foi aplicado ao recurso de cupons como modelo e pode ser reaproveitado nelas.
- Não há nova tentativa automática após falha: o usuário refaz a ação (botão "Tentar novamente" na lista).
