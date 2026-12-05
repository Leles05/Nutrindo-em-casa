# Evidências do projeto — Nutrindo em Casa

Índice central das entregas: onde está o documento de cada etapa, onde estão as evidências (capturas e testes) e como reproduzi-las. Cada etapa tem uma **tag Git** (`etapa-01`, `etapa-02`, …) que identifica a versão entregue.

## 1. Resumo por etapa

| Etapa | Tema | Documento | Evidências | Tag |
|---|---|---|---|---|
| 01 | Proposta e especificação | [`proposta.md`](proposta.md) e [`../README.md`](../README.md) | Diagrama e descrição da proposta no próprio documento | `etapa-01` |
| 02 | Protótipo estrutural em HTML semântico | Seção "Entrega - Etapa 02" do [`../README.md`](../README.md) | Páginas criadas e decisões de estrutura no README | `etapa-02` |
| 03 | Interface responsiva com CSS | [`etapa-03.md`](etapa-03.md) | [`evidencias/etapa-03/`](evidencias/etapa-03/) — 9 capturas (3 telas × 3 tamanhos) | `etapa-03` |
| 04 | Interatividade com JavaScript | [`etapa-04.md`](etapa-04.md) | [`evidencias/etapa-04/`](evidencias/etapa-04/) — 14 capturas e [`../tests/etapa-04.test.ts`](../tests/etapa-04.test.ts) — 14 testes | `etapa-04` |
| 05 | Modularização e comunicação assíncrona | [`etapa-05.md`](etapa-05.md) | [`evidencias/etapa-05/`](evidencias/etapa-05/) — respostas da API, estados da tela e [`../tests/apiClient.test.ts`](../tests/apiClient.test.ts) — 15 testes | `etapa-05` |
| 06 | API REST da aplicação | [`etapa-06.md`](etapa-06.md) | [`evidencias/etapa-06/`](evidencias/etapa-06/), coleção [`api/`](api/) e [`../tests/cupons.test.ts`](../tests/cupons.test.ts) — 17 testes | `etapa-06` |
| 07 | Persistência de dados (banco e CRUD) | [`etapa-07.md`](etapa-07.md) | [`evidencias/etapa-07/`](evidencias/etapa-07/) — persistência dos cupons e entidades relacionadas no banco de testes | `etapa-07` |
| 08 | Aplicação com framework front-end | [`etapa-08.md`](etapa-08.md) | [`evidencias/etapa-08/`](evidencias/etapa-08/) — 11 capturas da jornada, roteiro com as chamadas à API e [`../tests/cuponsTela.test.ts`](../tests/cuponsTela.test.ts) — 14 testes | `etapa-08` |

Documentos de apoio: [`arquitetura.md`](arquitetura.md) (como o sistema é construído e por quê).

## 2. Etapa 03 — responsividade

Telas: Login, Painel (dashboard) e Anamnese, em três tamanhos de tela.

| Tamanho | Largura × altura | Arquivos |
|---|---|---|
| Desktop | 1440 × 900 | `desktop-tela-01.png`, `desktop-tela-02.png`, `desktop-tela-03.png` |
| Tablet | 768 × 1024 | `tablet-tela-01.png`, `tablet-tela-02.png`, `tablet-tela-03.png` |
| Smartphone | 390 × 844 | `smartphone-tela-01.png`, `smartphone-tela-02.png`, `smartphone-tela-03.png` |

Pasta: [`evidencias/etapa-03/`](evidencias/etapa-03/). Detalhes de breakpoints e decisões em [`etapa-03.md`](etapa-03.md).

## 3. Etapa 04 — interatividade

| Captura | O que comprova |
|---|---|
| [`01-diario-listagem.jpg`](evidencias/etapa-04/01-diario-listagem.jpg) | Linha do tempo e contadores por degrau |
| [`02-diario-filtro-refeicao.jpg`](evidencias/etapa-04/02-diario-filtro-refeicao.jpg) | Filtro por refeição (alteração dinâmica da lista) |
| [`03-diario-filtros-sem-resultado.jpg`](evidencias/etapa-04/03-diario-filtros-sem-resultado.jpg) | Estado vazio com filtros combinados |
| [`04-diario-autocomplete.jpg`](evidencias/etapa-04/04-diario-autocomplete.jpg) | Autocomplete de alimentos |
| [`05-diario-validacao-campo-vazio.jpg`](evidencias/etapa-04/05-diario-validacao-campo-vazio.jpg) | Validação: alimento em branco |
| [`06-diario-registro-adicionado.jpg`](evidencias/etapa-04/06-diario-registro-adicionado.jpg) | Inclusão do registro, contador e aviso de sucesso |
| [`07-anamnese-etapa-1.jpg`](evidencias/etapa-04/07-anamnese-etapa-1.jpg) | Etapa 1 da anamnese |
| [`08-anamnese-validacao-erros.jpg`](evidencias/etapa-04/08-anamnese-validacao-erros.jpg) | Campos obrigatórios e data inválida destacados |
| [`09-calendario-horarios-livres.jpg`](evidencias/etapa-04/09-calendario-horarios-livres.jpg) | Datas e horários livres |
| [`10-calendario-selecao.jpg`](evidencias/etapa-04/10-calendario-selecao.jpg) | Seleção de data e horário |
| [`11-calendario-data-invalida.jpg`](evidencias/etapa-04/11-calendario-data-invalida.jpg) | Horários bloqueados em data inválida |
| [`12-pagamento-cupom-invalido.jpg`](evidencias/etapa-04/12-pagamento-cupom-invalido.jpg) | Máscara de CPF e cupom inexistente |
| [`13-pagamento-cupom-aplicado.jpg`](evidencias/etapa-04/13-pagamento-cupom-aplicado.jpg) | Cupom aplicado e total recalculado |
| [`14-pagamento-validacao-cartao.jpg`](evidencias/etapa-04/14-pagamento-validacao-cartao.jpg) | Validação do cartão campo a campo |

A relação requisito → arquivo → evidência está na matriz de [`etapa-04.md`](etapa-04.md#3-matriz-de-evidências).

## 3.1 Etapa 05 — comunicação assíncrona

| Arquivo | O que comprova |
|---|---|
| [`consulta-cupom-inexistente.txt`](evidencias/etapa-05/consulta-cupom-inexistente.txt) | Consulta real à API com resposta de erro em JSON (404) |
| [`checkout-cupom-estados.txt`](evidencias/etapa-05/checkout-cupom-estados.txt) | Tela do checkout em erro do servidor, erro de comunicação e carregamento |
| [`painel-cupons-validacao.txt`](evidencias/etapa-05/painel-cupons-validacao.txt) | Painel da nutricionista: lista, sucesso, erro do servidor, erro de rede, "Tentar novamente" e exclusão |
| [`testes-cliente-api.txt`](evidencias/etapa-05/testes-cliente-api.txt) | 15 testes do cliente de API aprovados |

A relação requisito → arquivo → evidência está na matriz de [`etapa-05.md`](etapa-05.md#3-matriz-de-evidências).

## 3.2 Etapa 06 — API REST

| Arquivo | O que comprova |
|---|---|
| [`chamadas-reais.txt`](evidencias/etapa-06/chamadas-reais.txt) | Sequência real: criar (201), listar, consultar, PATCH, PUT, excluir e os erros 400, 404, 409 e 405 |
| [`curl-sem-autenticacao.txt`](evidencias/etapa-06/curl-sem-autenticacao.txt) | Rotas de gestão respondendo 401 em JSON sem token |
| [`testes-automatizados.txt`](evidencias/etapa-06/testes-automatizados.txt) | 17 testes do recurso cupons aprovados |
| [`api/nutrindo-em-casa.postman_collection.json`](api/nutrindo-em-casa.postman_collection.json) | Coleção Postman com 14 requisições e testes automáticos |

A relação requisito → arquivo → evidência está na matriz de [`etapa-06.md`](etapa-06.md#7-matriz-de-evidências).

## 3.3 Etapa 07 — persistência de dados

| Arquivo | O que comprova |
|---|---|
| [`persistencia-cupons.txt`](evidencias/etapa-07/persistencia-cupons.txt) | CRUD pela API com a tabela conferida no banco a cada passo; duplicidade (409) e `CHECK` (400) também recusados pelo banco |
| [`persistencia-apos-reinicio.txt`](evidencias/etapa-07/persistencia-apos-reinicio.txt) | Persistência entre reinicializações: cupom criado antes de parar o servidor, lido depois de iniciá-lo de novo |
| [`entidades-relacionadas.txt`](evidencias/etapa-07/entidades-relacionadas.txt) | `profiles` com `faturas`, `anamneses` e `diario_refeicoes`: criar, ler com relacionamento, alterar e excluir; chaves estrangeiras recusando dados órfãos |
| [`schema-visualizer-detalhe.png`](evidencias/etapa-07/schema-visualizer-detalhe.png) | Recorte do Schema Visualizer do Supabase (banco de testes) com as chaves estrangeiras de `user_email` para `profiles.email` |

A relação requisito → arquivo → evidência está na matriz de [`etapa-07.md`](etapa-07.md#8-matriz-de-evidências).

## 3.4 Etapa 08 — aplicação com framework front-end

| Arquivo | O que comprova |
|---|---|
| [`01-carregando-lista.jpg`](evidencias/etapa-08/01-carregando-lista.jpg) | Estado de carregamento da lista |
| [`02-formulario-validacao.jpg`](evidencias/etapa-08/02-formulario-validacao.jpg) | Validação campo a campo no formulário |
| [`03-cupom-criado-lista.jpg`](evidencias/etapa-08/03-cupom-criado-lista.jpg) | Criar: cupom na lista e aviso de sucesso |
| [`04-carregando-detalhe.jpg`](evidencias/etapa-08/04-carregando-detalhe.jpg) | Estado de carregamento do detalhe |
| [`05-detalhe-apos-edicao.jpg`](evidencias/etapa-08/05-detalhe-apos-edicao.jpg) | Editar (PUT): detalhe com os novos valores |
| [`06-detalhe-desativado.jpg`](evidencias/etapa-08/06-detalhe-desativado.jpg) | Desativar a partir do detalhe |
| [`07-lista-atualizada.jpg`](evidencias/etapa-08/07-lista-atualizada.jpg) | Lista refletindo a edição e a desativação |
| [`08-erro-codigo-repetido.jpg`](evidencias/etapa-08/08-erro-codigo-repetido.jpg) | Erro 409 do servidor junto do formulário |
| [`09-confirmar-exclusao.jpg`](evidencias/etapa-08/09-confirmar-exclusao.jpg) | Confirmação de exclusão no próprio lugar |
| [`10-lista-vazia-apos-exclusao.jpg`](evidencias/etapa-08/10-lista-vazia-apos-exclusao.jpg) | Excluir (DELETE): lista vazia e aviso |
| [`11-erro-de-conexao.jpg`](evidencias/etapa-08/11-erro-de-conexao.jpg) | Erro de comunicação com "Tentar novamente" |
| [`jornada-no-navegador.txt`](evidencias/etapa-08/jornada-no-navegador.txt) | Roteiro da jornada com as chamadas à API de cada passo |
| [`testes-automatizados.txt`](evidencias/etapa-08/testes-automatizados.txt) | 14 testes da etapa e 123 da suíte, tipos, lint e build |

A relação requisito → arquivo → evidência está na matriz de [`etapa-08.md`](etapa-08.md#11-matriz-de-evidências).

## 4. Como reproduzir

```bash
npm install
cp .env.example .env.local     # preencha as chaves
npm run dev                    # http://localhost:3000
npm test                       # testes automatizados (regras puras)
npx tsc --noEmit               # checagem de tipos
```

**Capturas de tela:** use as larguras da tabela da Etapa 03 (ferramentas do navegador → modo dispositivo) e dados de teste, nunca dados reais de pacientes. Nomeie os arquivos com número e assunto (`NN-tela-descricao.jpg`).

## 5. Qualidade (estado atual)

| Verificação | Resultado |
|---|---|
| Testes automatizados (`npm test`) | 123 testes, todos passando |
| Tipos (`npx tsc --noEmit`) | Sem erros |
| Segredos no repositório | Nenhum; apenas `.env.example` (sem valores) |
| Implantação | Vercel, a cada push em `main` |

## 6. Padrão para as próximas etapas

Para cada nova etapa:

1. `docs/etapa-NN.md` — o que foi feito, arquivos envolvidos, como testar e matriz requisito → arquivo → evidência.
2. `docs/evidencias/etapa-NN/` — capturas numeradas.
3. `tests/` — testes das regras novas (`npm test`).
4. Atualizar este índice, o `README.md` e, se a estrutura mudou, o `arquitetura.md`.
5. Criar a tag `etapa-NN` no commit final da entrega.

### Pendências já identificadas para a próxima etapa

- Estender o conjunto completo de operações por id (hoje só em cupons) aos demais recursos da API, se necessário (a Etapa 06 documenta o contrato do recurso de cupons).
- Banco de testes separado: criado na Etapa 07 (`supabase/setup_completo.sql`); falta usá-lo também no dia a dia de desenvolvimento e conferir registros órfãos antes de aplicar as chaves estrangeiras na produção.
- Atualizar o `README.md` (funcionalidades atuais, tecnologias reais e instruções de execução).
