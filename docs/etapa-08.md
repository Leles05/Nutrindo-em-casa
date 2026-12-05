# Etapa 08 — Aplicação com framework front-end

Esta etapa documenta como o painel de cupons da nutricionista foi reconstruído com **componentes React**: cada pedaço da tela virou um componente reutilizável, o estado ficou em lugares definidos e a tela conversa com a API REST das etapas anteriores.

O framework é o **React 19**, dentro do **Next.js 16** (App Router), com TypeScript e Tailwind CSS 4. A API usada é a própria da aplicação (`/api/cupons`, Etapa 06), que grava no PostgreSQL do Supabase (Etapa 07).

Versão desta entrega: tag Git **`etapa-08`**.

---

## 1. Jornada completa entregue

A nutricionista, na aba **Cupons de Desconto** do painel (`/nutri`), consegue:

| Passo | Tela | Chamada à API |
|---|---|---|
| **Consultar** a lista | Tabela de cupons | `GET /api/cupons` |
| **Visualizar** um cupom | Tela de detalhe (código, desconto, status, validade, usos, data de criação, barra de uso) | `GET /api/cupons/:id` |
| **Criar** um cupom | Formulário "Cadastrar Novo Cupom" | `POST /api/cupons` |
| **Editar** um cupom | Formulário "Editar Cupom" (o mesmo componente do cadastro) | `PUT /api/cupons/:id` |
| **Ativar / desativar** | Botão na lista e no detalhe | `PATCH /api/cupons/:id` |
| **Excluir** um cupom | Botão com confirmação no próprio lugar | `DELETE /api/cupons/:id` |

Depois de cada operação, a tela se atualiza sozinha (seção 8). Nada precisa de recarregar a página.

---

## 2. Como o React organiza componentes e estado

Esta é a parte que explica o código para quem precisa defendê-lo.

**Componente.** É uma função que recebe dados (*props*) e devolve o pedaço de tela (JSX) correspondente a esses dados. A tela inteira é uma **árvore** de componentes: componentes grandes contêm componentes menores.

**Props descem, funções sobem.** Um componente pai entrega dados ao filho por props (de cima para baixo). Quando o filho precisa avisar que algo aconteceu (um clique, um formulário enviado), ele chama uma **função recebida por prop** (`onVer`, `onEditar`, `onExcluir`, `onEnviar`). Quem decide o que fazer é o pai. O filho nunca altera o pai diretamente.

**Estado.** É a memória de um componente entre uma renderização e outra, criada com `useState`. Quando o estado muda, o React chama o componente de novo e atualiza só o que mudou na tela. Regra usada aqui: **o estado fica no componente mais baixo que precisa dele**, e sobe só quando mais de um componente precisa do mesmo dado.

**Hooks próprios.** Quando o estado vem junto com uma lógica (buscar na API, tratar erro), ela vai para uma função `use...` (`useCupons`, `useCupomDetalhe`). O componente fica só com a aparência e o hook com o "como funciona". É o mesmo princípio dos módulos da Etapa 05.

**Efeitos.** `useEffect` serve para sincronizar o componente com algo de fora dele. Aqui, para buscar dados na API quando a tela abre. Cada efeito devolve uma função de limpeza que marca a busca como descartada (`descartado = true`), para que a resposta de uma tela que já fechou não mude o estado de ninguém.

**`key`.** É a identidade de um componente numa lista ou na tela. Quando a `key` muda, o React descarta o componente antigo e cria um novo, com estado limpo. `CupomDetalhe key={id}` usa isso: trocar de cupom recomeça o carregamento do zero, sem código para "zerar" nada.

**Formulário controlado.** Cada campo mostra o que está no estado (`value`) e atualiza o estado a cada tecla (`onChange`). Assim o React é a fonte da verdade do que está digitado, e a validação lê os mesmos valores.

**Client Component.** No Next.js, `"use client"` no topo do arquivo marca um componente que roda no navegador (tem estado, efeitos e eventos). A página `/nutri` e os componentes de `src/components/cupons/` são desse tipo.

---

## 3. Árvore de componentes

```
page.tsx (/nutri)                       ← página da nutricionista, escolhe a aba
└── CuponsPainel                        ← CONTÊINER: estado da lista (useCupons) e da tela atual
    ├── CupomLista                      ← tabela (apresentação)
    │   └── CupomLinha                  ← uma linha: Ver, Editar, Ativar/Desativar
    │       ├── CupomStatus             ← selo "Ativo / Desativado / Expirado / Esgotado"
    │       └── BotaoExcluir            ← confirmação "Confirmar exclusão / Cancelar"
    ├── CupomFormulario                 ← cadastrar E editar (modo "novo" | "editar")
    ├── CupomDetalhe                    ← um cupom (useCupomDetalhe)
    │   ├── CupomStatus                 ← reutilizado
    │   └── BotaoExcluir                ← reutilizado
    └── EstadoDaTela                    ← Carregando, ErroComTentarNovamente, Vazio
```

| Componente | Arquivo | Responsabilidade | Estado próprio |
|---|---|---|---|
| `CuponsPainel` | `src/components/cupons/CuponsPainel.tsx` | Contêiner: junta a lista, escolhe qual tela mostrar, avisa o resultado por toast | `tela` (lista, novo, detalhe, editar) |
| `CupomLista` / `CupomLinha` | `CupomLista.tsx` | Mostra os cupons e dispara as ações | nenhum |
| `CupomDetalhe` | `CupomDetalhe.tsx` | Mostra um cupom buscado por id | via `useCupomDetalhe` |
| `CupomFormulario` | `CupomFormulario.tsx` | Digitar, validar e enviar (cadastro e edição) | valores, erros por campo, erro do servidor |
| `CupomStatus` | `CupomStatus.tsx` | Selo de situação | nenhum |
| `BotaoExcluir` | `BotaoExcluir.tsx` | Exclusão em dois passos | `confirmando`, `excluindo` |
| `Carregando`, `ErroComTentarNovamente`, `Vazio` | `EstadoDaTela.tsx` | Os três estados da tela | nenhum |

**Reutilização.** `CupomStatus` aparece na lista e no detalhe; `BotaoExcluir` também; `CupomFormulario` serve ao cadastro e à edição (muda só `modo` e `valoresIniciais`); os três estados de tela servem à lista e ao detalhe. O arquivo `page.tsx` do painel perdeu cerca de 280 linhas de cupons (3617 → 3335) e passou a ter só `<CuponsPainel onMensagem={dispararToast} />`.

---

## 4. Comunicação entre componentes

| Sentido | Como | Exemplo |
|---|---|---|
| Pai → filho | props | `CuponsPainel` entrega `cupons` à `CupomLista` |
| Filho → pai | função recebida por prop | `CupomLinha` chama `onVer(cupom)`; o pai troca a tela para `detalhe` |
| Painel → página | função recebida por prop | `onMensagem` mostra o toast que a página já sabia exibir |
| Entre irmãos | pelo pai comum | a lista e o detalhe não se conhecem; ambos pedem ao `CuponsPainel`, que usa o mesmo `useCupons` |

Exemplo de ponta a ponta, **excluir no detalhe**: `BotaoExcluir` → `onConfirmar` → `CupomDetalhe.onExcluir` → `CuponsPainel.aoExcluir` → `useCupons.excluir` → `DELETE /api/cupons/:id`. Na volta, o hook remove o cupom da lista, o painel mostra o aviso e troca a tela para `lista`.

---

## 5. Gerenciamento de estado

| Estado | Onde fica | Por quê |
|---|---|---|
| Lista de cupons, `carregando`, `erro`, `salvando` | Hook `useCupons`, usado por `CuponsPainel` | A lista é compartilhada: a tabela, o contador do cabeçalho e as ações dependem dela |
| Qual tela está aberta (`Tela`) | `useState` em `CuponsPainel` | É o que o painel decide; os filhos não precisam saber |
| Cupom do detalhe, `carregando`, `erro` | Hook `useCupomDetalhe`, usado por `CupomDetalhe` | Só o detalhe precisa; some com ele |
| Texto digitado, erros por campo, erro do servidor | `useState` em `CupomFormulario` | Só o formulário precisa; o pai recebe os dados prontos |
| `confirmando`, `excluindo` | `useState` em `BotaoExcluir` | Cada botão tem a sua confirmação, independente dos outros |

`Tela` é uma união de tipos do TypeScript (`lista | novo | detalhe{id} | editar{cupom}`): só uma tela existe por vez, e o compilador impede estados impossíveis, como "editar sem cupom".

---

## 6. Consumo da API própria

```
Componente  →  Hook  →  cuponsClient  →  apiClient (fetch)  →  /api/cupons  →  cuponsServico  →  Supabase
```

- `src/lib/apiClient.ts` (Etapa 05): `fetch` com tempo limite e erros padronizados (`ErroApi`, `mensagemDoErro`).
- `src/lib/cuponsClient.ts`: uma função por operação. Nesta etapa entraram `obterCupom(id)` e `atualizarCupom(id, dados)`.
- Os componentes **nunca** chamam `fetch`: falam com o hook, que fala com o cliente. Trocar a API não mexe em nenhum componente.

---

## 7. Carregamento e erros

| Situação | O que a pessoa vê |
|---|---|
| Buscando a lista | "Carregando cupons cadastrados..." |
| Buscando um cupom | "Carregando o cupom..." |
| Enviando um formulário | Botão "Salvando..." desabilitado |
| Excluindo | Botão "Excluindo..." desabilitado |
| Lista vazia | Aviso com orientação para criar o primeiro cupom |
| Falha ao carregar (internet, tempo, servidor) | Mensagem do erro e botão **Tentar novamente** |
| Campo inválido | Mensagem ao lado do campo; todos os campos errados aparecem de uma vez |
| Servidor recusa (código repetido, 409) | Mensagem junto do formulário, valores mantidos |
| Ação falha na lista ou no detalhe | Toast com o motivo |

---

## 8. Atualização da UI após cada operação (CRUD)

| Operação | O que o hook faz com a lista |
|---|---|
| Criar | Grava e busca a lista de novo (o servidor define id, status e data), volta para a lista |
| Editar | Troca a linha do cupom pelo que o `PUT` devolveu, volta para o detalhe |
| Ativar / desativar | Atualiza `ativo` e `status` da linha; no detalhe, busca o cupom de novo para mostrar a situação real |
| Excluir | Tira o cupom da lista; se estava no detalhe, volta para a lista |

O contador "N Cupom(ns) Cadastrado(s)" no cabeçalho é calculado da própria lista, então acompanha qualquer mudança.

---

## 9. Formulários

`CupomFormulario` é um formulário **controlado** (seção 2) com:

- validação campo a campo, com `aria-invalid` e `aria-describedby` ligando o campo à sua mensagem (leitores de tela leem o erro);
- as **mesmas regras do servidor**: o formulário reutiliza `lerCodigo`, `lerPercentual`, `lerLimite` e `lerValidade`, exportadas de `src/lib/cuponsValidacao.ts`. A regra existe em um lugar só; o navegador avisa antes de enviar e o servidor continua sendo a barreira final;
- o código é digitado em maiúsculas e a validade e o limite vazios significam "sem validade" e "sem limite";
- no modo edição, o botão **Salvar alterações** só habilita quando algum campo mudou, e aparece a caixa "Cupom ativo". O `PUT` substitui o cupom inteiro, por isso `ativo` sempre vai no envio (sem ele o cupom voltaria a ser ativo);
- `src/lib/cuponsFormulario.ts` guarda a validação em funções puras (sem React), o que permite testá-la com `npm test`.

---

## 10. Como executar e testar

```bash
npm install
cp .env.example .env.local     # preencha as chaves (de preferência as do banco de testes)
npm run dev                    # http://localhost:3000
npm test                       # 123 testes, 14 deles desta etapa (tests/cuponsTela.test.ts)
npx tsc --noEmit               # tipos
npm run build                  # compilação de produção
```

Para ver a jornada: entre em `/nutri` com a conta da nutricionista, abra a aba **Cupons de Desconto** e use **Novo cupom**, **Ver**, **Editar**, **Desativar** e a lixeira. O passo a passo do banco de testes está na seção 3 de [`etapa-07.md`](etapa-07.md).

---

## 11. Matriz de evidências

| Requisito | Onde está | Evidência |
|---|---|---|
| Componentização e reutilização | Seção 3; `src/components/cupons/` | Árvore de componentes; `CupomStatus`, `BotaoExcluir`, `CupomFormulario` e `EstadoDaTela` usados em mais de um lugar |
| Comunicação entre componentes | Seção 4 | `CuponsPainel.tsx` (props e funções recebidas por prop) |
| Gerenciamento de estado | Seção 5 | `useCupons.ts`, `useCupomDetalhe.ts`, `CuponsPainel.tsx` |
| Consumo da API própria | Seção 6 | `cuponsClient.ts`; `tests/cuponsTela.test.ts` (consulta individual e edição) |
| Estados de carregamento | Seção 7 | Capturas 01, 04 |
| Tratamento de erros | Seção 7 | Capturas 02, 08, 11 e `tests/cuponsTela.test.ts` |
| Formulários | Seção 9 | Capturas 02, 03, 05, 08 e `tests/cuponsTela.test.ts` |
| Atualização da UI após CRUD | Seção 8 | Capturas 03, 05, 06, 07, 10 |
| Jornada consultar → visualizar → criar → editar → excluir | Seção 1 | Capturas 01 a 10 e `jornada-no-navegador.txt` |
| Explicação de como o framework organiza componentes e estado | Seção 2 | Este documento |

---

## 12. Evidências de funcionamento

Em `docs/evidencias/etapa-08/`:

| Arquivo | O que mostra |
|---|---|
| `01-carregando-lista.jpg` | Estado de carregamento da lista |
| `02-formulario-validacao.jpg` | Erros de validação lado a lado: código vazio e desconto 150 |
| `03-cupom-criado-lista.jpg` | Cupom criado (POST 201), lista atualizada e aviso de sucesso |
| `04-carregando-detalhe.jpg` | Estado de carregamento do detalhe |
| `05-detalhe-apos-edicao.jpg` | Detalhe depois de editar (PUT): 25% OFF e 0 / 50 usos |
| `06-detalhe-desativado.jpg` | Cupom desativado a partir do detalhe |
| `07-lista-atualizada.jpg` | A lista mostra o mesmo cupom já alterado e desativado |
| `08-erro-codigo-repetido.jpg` | Servidor recusa o código repetido (409), mensagem no formulário |
| `09-confirmar-exclusao.jpg` | Confirmação de exclusão no próprio lugar |
| `10-lista-vazia-apos-exclusao.jpg` | Cupom excluído (DELETE), lista vazia e aviso |
| `11-erro-de-conexao.jpg` | Falha de comunicação com o botão "Tentar novamente" |
| `jornada-no-navegador.txt` | Roteiro da jornada com as chamadas à API registradas pelo navegador |
| `testes-automatizados.txt` | Resultado de `npm test`, `tsc` e `build` |

As capturas foram feitas no banco de **testes**, com dados fictícios; o cupom criado foi excluído ao final (a lista termina vazia).

---

## 13. Limitações conhecidas

- Os componentes em si são verificados na tela (capturas e roteiro). Os testes automatizados cobrem as regras puras que eles usam (formulário, textos, cliente da API), não a renderização.
- A jornada completa está só no recurso de cupons. As demais abas do painel continuam como estavam, em `page.tsx`.
- A edição troca o cupom inteiro (`PUT`). Se duas pessoas editarem o mesmo cupom ao mesmo tempo, vale a última gravação.
- O erro de comunicação da captura 11 foi simulado: o `fetch` da página foi trocado por uma versão que falha nas chamadas de cupons (equivale a internet caída) e restaurado em seguida, quando "Tentar novamente" voltou a funcionar.
