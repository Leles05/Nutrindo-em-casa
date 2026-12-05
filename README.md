# Nutrindo em Casa

## Descrição da Aplicação
A Nutrindo em casa é uma plataforma web híbrida que une um ambiente educacional (cursos de saúde e nutrição) com um sistema de acompanhamento clínico para crianças com seletividade alimentar, TEA ou outras questões que exijam o acompanhamento. A aplicação ensina os pais da criança a como cuidar do filho nesse quesito, integrando o consumo de videoaulas, o preenchimento de anamnese, o chat com a nutricionista e o agendamento da primeira consulta em um único ecossistema.

## Problema que a Aplicação Resolve
Atualmente, pais de crianças com necessidades especiais gastam cerca de 3 mil reais por mês para terem acompanhamentos nutricionais. Dessa forma, estamos fazendo com que os pais consigam economizar dinheiro e aprender a cuidar dos filhos. O paciente compra o programa por uma plataforma externa (como Hotmart), preenche a anamnese via formulários e realiza o agendamento. A Nutrindo em casa diminui os processos e ensina os pais a cuidar das crianças. Dessa forma, deixando mais acessível para pais cuidarem de suas crianças com necessidades especiais.

## Tecnologias Utilizadas
* **Front-end:** React 19, Next.js 16 (App Router), Tailwind CSS 4 e TypeScript.
* **Back-end:** Node.js, por meio das rotas de API do Next.js (`src/app/api`).
* **Banco de Dados:** PostgreSQL gerenciado pelo Supabase (dados e autenticação). O ORM Prisma, previsto na proposta, foi substituído pelo cliente do Supabase; a justificativa está em `docs/arquitetura.md`.
* **Testes:** executor nativo do Node.js (`node:test`).

## Como executar e testar
```bash
npm install
cp .env.example .env.local   # preencha as chaves (Supabase etc.)
npm run dev                  # abre em http://localhost:3000
npm test                     # testes automatizados das regras de validação e cálculo
```
Requisitos: Node.js 22.18 ou superior (testado com 24) e um projeto Supabase.

**Banco de dados.** Para criar o banco do zero em um projeto Supabase novo (de preferência só para testes), rode `supabase/setup_completo.sql` no SQL Editor e siga o passo a passo de `docs/etapa-07.md` (seção 3). Os dados de teste e as chaves ficam só no `.env.local`, que não é versionado.

## Funcionalidades Implementadas
*O projeto evolui por etapas (ver a seção de cada etapa abaixo); as funcionalidades abaixo já estão no código.*
* **Módulo de Autenticação:** Login seguro, recuperação e redefinição de senha.
* **Coleta de Anamnese:** Formulário clínico para triagem do paciente.
* **Agendamento Integrado:** Interface de calendário para visualização e marcação de consultas.
* **Área de Membros (Cursos):** Player educacional para os pais assistirem aos módulos de nutrição.
* **Diário Alimentar:** Área para registro rápido de novos alimentos introduzidos, com filtros e busca.
* **Assinatura e pagamento:** planos com Pix e cartão (parcelado), cupom de desconto, renovação automática e cancelamento, pelo Mercado Pago.
* **Chat e acompanhamento:** conversa com a nutricionista, devolutivas semanais e plano alimentar.
* **Painel da nutricionista:** gestão de pacientes, agenda (com sincronização com o Google Agenda) e cupons de desconto (CRUD completo pela API REST).
* **Privacidade (LGPD):** aceite de termos, política de privacidade e consentimentos, com trilha de auditoria.

## Limitações Conhecidas (Fase Atual)
* **Ambiente de testes sem pagamento e e-mail:** o `.env.local` do banco de testes não tem as credenciais do Mercado Pago nem do Resend, então o checkout e o envio de e-mails ficam desligados nesse ambiente. A produção usa as credenciais reais.
* **Chaves estrangeiras só no banco de testes:** na produção o vínculo entre `profiles` e as demais tabelas é lógico (por e-mail); ver `docs/etapa-07.md`, seção 2.3.
* **Testes automatizados:** cobrem as regras de validação e de cálculo (diário, anamnese, cupom, parcelas, calendário). Não há testes automatizados de interface (ponta a ponta).
* **Chaves e dados de teste:** o repositório não inclui chaves; é preciso preencher o `.env.local` a partir do `.env.example`.

## Documentação
* `docs/proposta.md`: proposta e especificação do projeto (Etapa 01).
* `docs/arquitetura.md`: arquitetura, fluxos principais e decisões técnicas.
* `docs/evidencias.md`: índice das evidências de cada etapa.
* `docs/etapa-03.md`: relatório da interface responsiva, com as evidências em `docs/evidencias/etapa-03/`.
* `docs/etapa-04.md`: funcionalidades interativas, matriz de evidências e testes, com as evidências em `docs/evidencias/etapa-04/`.
* `docs/etapa-05.md`: modularização do front-end e comunicação assíncrona (consulta, submissão, carregamento, sucesso e erro), com as evidências em `docs/evidencias/etapa-05/`.
* `docs/etapa-06.md`: API REST de cupons (endpoints, exemplos, códigos HTTP, validações e coleção Postman em `docs/api/`), com as evidências em `docs/evidencias/etapa-06/`.
* `docs/etapa-07.md`: persistência de dados (modelo do banco, entidades e relacionamentos, criação do banco, exemplos de CRUD, validações e erros de persistência), com as evidências em `docs/evidencias/etapa-07/`.
* `docs/etapa-08.md`: aplicação com framework front-end (componentes React, comunicação entre eles, estado, consumo da API, carregamento, erros e formulários), com as evidências em `docs/evidencias/etapa-08/`.

---

## Entrega - Etapa 02 (Protótipo Estrutural com HTML Semântico)

### 1. Funcionalidades Implementadas (Interfaces)
* **Autenticação (Mock):** Fluxo de entrada com formulário de login (e-mail e senha) e botões de provedores sociais (Google/Facebook).
* **Recuperação de Acesso:** Telas interativas para solicitação de redefinição de senha e criação de nova credencial, com validação de força de senha em tempo real.
* **Dashboard (Visão Geral):** Painel inicial da área logada contendo saudação dinâmica baseada no relógio do cliente, visualização de progresso educacional (Cursos) e listagem tática de compromissos via calendário.

### 2. Páginas Criadas
1. **`/` (Login):** Interface de autenticação principal.
2. **`/esqueci-senha`:** Interface para captura de e-mail de recuperação.
3. **`/redefinir-senha/[token]`:** Rota dinâmica para digitação e validação de nova senha.
4. **`/dashboard`:** Painel principal (Início) da mãe com barra de navegação lateral fixa (Single Page Application view).

### 3. Decisões relacionadas à estrutura HTML Semântica
O projeto foi desenvolvido garantindo alta acessibilidade (a11y) e semântica web estrutural:
* **Estruturação de Layout:** Utilização das tags `<main>` para o conteúdo principal, `<aside>` para a barra lateral de navegação no dashboard, e `<header>` para o cabeçalho das páginas, garantindo que leitores de tela compreendam as regiões e hierarquias da página.
* **Navegação e Agrupamento:** Uso de `<nav>` para os links do menu lateral e `<section>` para separar visualmente e semanticamente os blocos de conteúdo no painel principal (Cursos, Calendário e Diário Alimentar).
* **Formulários e Acessibilidade:** Todos os formulários utilizam a tag `<form>`, e os campos de entrada (`<input>`) estão explicitamente associados às suas respectivas descrições usando a propriedade `<label htmlFor="...">` combinada com o atributo `id`, cumprindo as diretrizes WCAG e otimizando a experiência de navegação por teclado e leitores de tela.


---

## Entrega - Etapa 03 (Interface Responsiva com CSS)
* **Telas documentadas:** Login (`/`), Dashboard (`/dashboard`) e Formulário de Anamnese (`/anamnese`), em oito etapas navegáveis.
* **Responsividade:** Tailwind CSS (mobile-first) com Flexbox e Grid, nos breakpoints `sm` (640px), `md` (768px) e `lg` (1024px).
* **Evidências:** 9 capturas (3 telas × desktop 1440×900, tablet 768×1024 e smartphone 390×844) em `docs/evidencias/etapa-03/`.
* **Relatório:** `docs/etapa-03.md` (viewports, breakpoints, decisões e onde está o CSS).

---

## Entrega - Etapa 04 (Interatividade com JavaScript)
* **Funcionalidades interativas:** Diário Alimentar (filtros combinados, busca e autocomplete), Anamnese (validação campo a campo e rascunho automático), Pagamento (máscaras, validação do cartão, cupom e total) e Calendário (datas e horários livres).
* **Testes:** `npm test` executa `tests/etapa-04.test.ts` (regras de validação e cálculo).
* **Relatório:** `docs/etapa-04.md` (como executar e testar, matriz de evidências, validações e situações inválidas), com as capturas em `docs/evidencias/etapa-04/`.

## Entrega - Etapa 05 (Modularização e Comunicação Assíncrona)
* **Módulos:** `src/lib/apiClient.ts` (Fetch API com timeout e erros padronizados), `src/lib/cuponsClient.ts` (operações do recurso cupom) e `src/hooks/useCupons.ts` (estado da tela). As telas deixaram de montar requisições.
* **Demonstração:** consulta (lista de cupons e validação no checkout), submissão (cadastrar, ativar/desativar e excluir), e tratamento de carregamento, sucesso e erro (internet caída, demora, recusa do servidor).
* **Testes:** `npm test` executa `tests/apiClient.test.ts` (15 casos da comunicação com a API).
* **Relatório:** `docs/etapa-05.md` (módulos, matriz de evidências e como testar), com as evidências em `docs/evidencias/etapa-05/`.

## Entrega - Etapa 06 (API REST)
* **Recurso principal:** cupom de desconto, com GET (lista), GET por id, POST, PUT, PATCH e DELETE em `/api/cupons` e `/api/cupons/:id`, JSON, códigos HTTP coerentes e erros no formato `{ success, message }`.
* **Código:** rotas finas em `src/app/api/cupons/`, regras em `src/lib/cuponsServico.ts` e validação em `src/lib/cuponsValidacao.ts`.
* **Coleção para teste:** `docs/api/nutrindo-em-casa.postman_collection.json` (e o ambiente `.postman_environment.json`).
* **Testes:** `npm test` executa `tests/cupons.test.ts` (17 casos: validação, códigos HTTP e erros de persistência).
* **Relatório:** `docs/etapa-06.md` (como executar, endpoints, exemplos de requisição e resposta, matriz de evidências), com as evidências em `docs/evidencias/etapa-06/`.

## Entrega - Etapa 07 (Persistência de Dados)
* **Banco:** PostgreSQL no Supabase, escolhido pelos dados relacionados, pelas restrições no próprio banco e pelas operações atômicas (justificativa em `docs/etapa-07.md`).
* **Modelo:** 15 tabelas; `profiles` se liga a oito tabelas filhas (faturas, anamneses, diário, agenda, chat, devolutivas, prescrição e aceites) pelo e-mail, com diagrama entidade-relacionamento no relatório.
* **Criar o banco:** `supabase/setup_completo.sql` (esquema completo), `supabase/teste/fks_ambiente_teste.sql` (chaves estrangeiras, só no ambiente de testes, com trava) e `supabase/seed_nutri_teste.sql` (conta da nutricionista de teste).
* **CRUD e erros:** exemplos pela API, em SQL e pelo código do servidor; validação no servidor e no banco; erros do PostgreSQL (`23505`, `23514`, `23503`) traduzidos para respostas claras.
* **Relatório:** `docs/etapa-07.md`, com as evidências em `docs/evidencias/etapa-07/`.

## Entrega - Etapa 08 (Aplicação com Framework Front-end)
* **Framework:** React 19 dentro do Next.js 16. O painel de cupons da nutricionista foi dividido em componentes (`src/components/cupons/`): contêiner (`CuponsPainel`), lista, detalhe, formulário (cadastro e edição no mesmo componente), selo de status, botão de exclusão e os estados da tela (carregando, erro e vazio).
* **Estado e comunicação:** a lista e as ações ficam no hook `useCupons` e o detalhe em `useCupomDetalhe`; os componentes recebem dados por props e avisam o pai por funções recebidas por prop. Os componentes não chamam `fetch`: usam `cuponsClient.ts` (API própria da Etapa 06).
* **Jornada completa:** consultar a lista (`GET`), visualizar um cupom (`GET /:id`), criar (`POST`), editar (`PUT`), ativar ou desativar (`PATCH`) e excluir com confirmação (`DELETE`), com a tela atualizada depois de cada operação.
* **Carregamento, erros e formulários:** estados de carregamento, mensagens de erro com "Tentar novamente", validação campo a campo com as mesmas regras do servidor e erro do servidor junto do formulário.
* **Testes:** `npm test` executa também `tests/cuponsTela.test.ts` (14 casos: formulário, textos da tela e as chamadas de consulta por id e edição); suíte completa com 123 testes.
* **Relatório:** `docs/etapa-08.md` (inclui a explicação de como o React organiza componentes e estado), com as evidências em `docs/evidencias/etapa-08/`.
