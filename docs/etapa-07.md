# Etapa 07 — Persistência de dados (CRUD com banco de dados)

Esta etapa documenta como a **Nutrindo em Casa** guarda os dados: o banco escolhido, o modelo (entidades e relacionamentos), como criar o banco do zero, exemplos de CRUD, as validações e o tratamento de erros de persistência.

O banco é o **PostgreSQL** do **Supabase**. A aplicação (Next.js, TypeScript) conversa com ele pelo servidor: o navegador nunca acessa as tabelas diretamente.

Versão desta entrega: tag Git **`etapa-07`**.

---

## 1. Por que PostgreSQL (Supabase)

| Critério | Por que o PostgreSQL atende |
|---|---|
| Dados relacionados | Paciente, fatura, anamnese, diário e agenda se ligam entre si; o modelo relacional com chaves estrangeiras expressa isso e o banco garante a coerência |
| Regras no próprio banco | `UNIQUE`, `CHECK`, `NOT NULL`, chaves estrangeiras e funções SQL protegem os dados mesmo que o código erre |
| Operações atômicas | O uso do cupom (`consumir_cupom`) valida e incrementa numa única instrução; duas compras ao mesmo tempo não estouram o limite |
| Dados flexíveis | Colunas `jsonb` guardam as respostas da anamnese sem criar dezenas de colunas |
| Dados sensíveis (saúde, LGPD) | Segurança por linha (RLS) ligada em todas as tabelas e acesso só pelo servidor |
| Custo e operação | O Supabase entrega o PostgreSQL gerenciado, com backup, painel e autenticação, e tem plano gratuito para testes |

Alternativas consideradas: um banco de documentos (MongoDB) deixaria os relacionamentos e as regras de integridade por conta do código; SQLite não serve a uma aplicação publicada com várias requisições simultâneas.

---

## 2. Modelo do banco

### 2.1 Diagrama entidade-relacionamento

```mermaid
erDiagram
    profiles ||--o| anamneses : "preenche (1 para 1)"
    profiles ||--o| prescricoes_plano : "recebe (1 para 1)"
    profiles ||--o{ faturas : "paga"
    profiles ||--o{ diario_refeicoes : "registra"
    profiles ||--o{ mensagens_chat : "conversa"
    profiles ||--o{ agendamentos : "agenda"
    profiles ||--o{ devolutivas_semanais : "recebe"
    profiles ||--o{ aceites_termos : "aceita"

    profiles {
        uuid id PK
        text email UK "chave de ligacao"
        text nome
        text cpf
        text plano
        text status_assinatura
        date proxima_cobranca
        timestamptz created_at
    }
    faturas {
        uuid id PK
        text user_email FK
        text gateway_pagamento_id UK
        numeric valor
        text status
        text forma_pagamento
    }
    anamneses {
        uuid id PK
        text user_email FK "unico"
        jsonb respostas
        boolean concluida
    }
    diario_refeicoes {
        uuid id PK
        text user_email FK
        text alimento
        text refeicao
        text degrau "tolerou a comeu"
        timestamptz data_registro
    }
    agendamentos {
        uuid id PK
        text user_email FK
        text tipo "consulta meta mentoria lembrete"
        text data
        text horario
    }
    mensagens_chat {
        uuid id PK
        text user_email FK
        text remetente "usuario ou nutri"
        text texto
    }
    devolutivas_semanais {
        uuid id PK
        text user_email FK
        text semana_ref
        text parecer_clinico
    }
    prescricoes_plano {
        uuid id PK
        text user_email FK "unico"
        jsonb composicao_prato
    }
    aceites_termos {
        uuid id PK
        text user_email FK
        text versao
        boolean consentimento_saude
        timestamptz created_at
    }
    cupons {
        uuid id PK
        text codigo UK "sem diferenciar caixa"
        int percentual "1 a 99"
        date data_validade
        int limite_usos
        int usos_atuais
        boolean ativo
    }
```

Tabelas sem ligação com `profiles`: `cupons`, `gateway_eventos` (avisos já processados do Mercado Pago), `curso_estrutura` e `materiais_aulas` (conteúdo do curso), `respostas_rapidas_nutri` (modelos de mensagem) e `google_integracao` (conexão da agenda da nutricionista).

### 2.2 Entidades

| Tabela | Papel | Pontos principais |
|---|---|---|
| `profiles` | Responsável pela criança e a assinatura | `email` único; plano, situação da assinatura, próxima cobrança, aceite dos termos |
| `faturas` | Cobranças do paciente | Valor, forma de pagamento, situação; `gateway_pagamento_id` único (o mesmo pagamento não vira duas faturas) |
| `anamneses` | Questionário inicial | Uma por paciente (`user_email` único); respostas em `jsonb` |
| `diario_refeicoes` | Diário alimentar | `degrau` limitado por `CHECK` a tolerou, cheirou, tocou, provou ou comeu |
| `agendamentos` | Consultas, metas e lembretes | `tipo` limitado por `CHECK`; índice único impede duas consultas no mesmo dia e horário |
| `mensagens_chat` | Chat com a nutricionista | `remetente` limitado por `CHECK` a `usuario` ou `nutri` |
| `devolutivas_semanais` | Parecer semanal da nutricionista | Parecer clínico, alimentos-alvo e metas de cada semana (`semana_ref`) |
| `prescricoes_plano` | Plano alimentar | Uma por paciente (`user_email` único) |
| `aceites_termos` | Trilha de consentimento (LGPD) | Uma linha por aceite, nunca alterada; guarda versão, IP e origem |
| `cupons` | Cupons de desconto | Código único sem diferenciar maiúsculas; percentual de 1 a 99; limite de usos |

### 2.3 Relacionamentos e chaves estrangeiras

As oito tabelas filhas se ligam a `profiles` pelo **e-mail** (`user_email` → `profiles.email`), que é único. A chave natural é o e-mail porque ele também identifica o usuário no Supabase Auth e é o que o login entrega ao servidor.

- **Banco de testes (usado nesta avaliação):** o PostgreSQL **declara e impõe** as 8 chaves estrangeiras (`supabase/teste/fks_ambiente_teste.sql`).
- **Banco de produção:** o relacionamento é **lógico**, mantido pelo código; as chaves estrangeiras **não foram aplicadas**, porque a produção já tem dados reais de pacientes e a mudança só deve entrar depois de conferir se há registros órfãos. O arquivo das chaves vive em `supabase/teste/`, fora de `supabase/migrations/`, e **nunca** é executado em produção (ver 3.3).

| Filha | Ao apagar o perfil (`ON DELETE`) | Por quê |
|---|---|---|
| `anamneses`, `diario_refeicoes`, `mensagens_chat`, `agendamentos`, `devolutivas_semanais`, `prescricoes_plano` | `CASCADE` | É conteúdo do próprio paciente; um pedido de eliminação de dados (LGPD) leva tudo junto |
| `faturas`, `aceites_termos` | `RESTRICT` | Registro fiscal e prova de consentimento não somem em cascata; o banco recusa apagar o perfil enquanto existirem |

Em todas, `ON UPDATE CASCADE`: se o e-mail do perfil mudar, as tabelas filhas acompanham.

Quantidades: **1 para N** entre `profiles` e `faturas`, `diario_refeicoes`, `mensagens_chat`, `agendamentos`, `devolutivas_semanais` e `aceites_termos`; **1 para 1** entre `profiles` e `anamneses`, e entre `profiles` e `prescricoes_plano`.

---

## 3. Como criar o banco

### 3.1 Passo a passo (projeto novo)

1. Crie um projeto em [supabase.com](https://supabase.com) (plano gratuito serve). Use um projeto **só para testes**.
2. **SQL Editor → New query**, cole o conteúdo de `supabase/setup_completo.sql` e clique em **Run**. Rode **uma única vez**. Ele cria as 15 tabelas, índices, regras de segurança (RLS), as funções `consumir_cupom` e `devolver_cupom` e marca o banco como `ambiente: teste`.
3. Em outra consulta, rode `supabase/teste/fks_ambiente_teste.sql`. Ele cria as 8 chaves estrangeiras e termina listando-as.
4. **Authentication → Users → Add user**: crie a conta da nutricionista (marque *Auto Confirm User*) e rode `supabase/seed_nutri_teste.sql` para dar a ela o papel `nutri` e criar o perfil.
5. **Project Settings → API Keys**: copie a URL e as chaves para o `.env.local` (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`). Esse arquivo não é versionado.
6. `npm install` e `npm run dev`.

| Arquivo | O que faz |
|---|---|
| `supabase/schema.sql` | Esquema base (versão original) |
| `supabase/migrations/*.sql` | Alterações em ordem de data (cupons, parcelamento, termos, agenda, saída do Asaas, TCLE) |
| `supabase/setup_completo.sql` | Junta o esquema e todas as migrações num arquivo só, para criar um banco novo de uma vez |
| `supabase/teste/fks_ambiente_teste.sql` | Chaves estrangeiras (somente ambiente de testes) |
| `supabase/seed_nutri_teste.sql` | Conta e perfil da nutricionista de teste |

### 3.2 Segurança do acesso

Todas as tabelas têm RLS ligado e **nenhuma política permissiva** para os papéis `anon` e `authenticated`: ninguém lê ou grava direto pelo navegador. Só o servidor acessa o banco, com a chave de serviço (`SUPABASE_SERVICE_ROLE_KEY`, que nunca vai para o navegador), depois de conferir o token de login e o papel do usuário.

### 3.3 Por que as chaves estrangeiras ficam só no teste

O arquivo `fks_ambiente_teste.sql` começa com uma **trava**: se o banco não tiver a marca `ambiente: teste` (que só o `setup_completo.sql` coloca), ele aborta com erro e não altera nada. Estar no GitHub não muda nenhum banco: SQL só roda onde alguém o executa no SQL Editor, e o projeto não tem automação que aplique SQL em produção.

---

## 4. Exemplos de CRUD

### 4.1 Pela API (recurso cupons)

As rotas `POST`, `GET`, `PUT`, `PATCH` e `DELETE` de `/api/cupons` estão descritas na [Etapa 06](etapa-06.md). Esta etapa mostra que cada chamada **persiste**: depois de cada operação a tabela foi lida direto no PostgreSQL.

| Operação | Chamada | Resultado no banco |
|---|---|---|
| Create | `POST /api/cupons` | Linha criada (201) |
| Read | `GET /api/cupons/:id` | Linha lida (200) |
| Update | `PUT` e `PATCH /api/cupons/:id` | Colunas alteradas (200) |
| Delete | `DELETE /api/cupons/:id` | Linha removida (200); repetir dá 404 |

Evidência: [`persistencia-cupons.txt`](evidencias/etapa-07/persistencia-cupons.txt).

### 4.2 Em SQL (entidades relacionadas: `profiles` e `faturas`)

```sql
-- CREATE: primeiro o perfil (pai), depois a fatura (filha)
INSERT INTO public.profiles (email, nome, plano, status_assinatura)
VALUES ('paciente@exemplo.com', 'Paciente Teste', 'mensal', 'ATIVO');

INSERT INTO public.faturas (user_email, descricao, valor, forma_pagamento, status)
VALUES ('paciente@exemplo.com', 'Plano mensal', 149.90, 'PIX', 'Pago');

-- READ: perfil e suas faturas
SELECT p.nome, p.plano, f.descricao, f.valor, f.status
FROM public.profiles p
JOIN public.faturas f ON f.user_email = p.email
WHERE p.email = 'paciente@exemplo.com';

-- UPDATE
UPDATE public.profiles SET plano = 'trimestral' WHERE email = 'paciente@exemplo.com';

-- DELETE: a fatura primeiro (RESTRICT); depois o perfil (leva a anamnese e o diário em CASCADE)
DELETE FROM public.faturas  WHERE user_email = 'paciente@exemplo.com';
DELETE FROM public.profiles WHERE email      = 'paciente@exemplo.com';
```

### 4.3 Pelo código do servidor (supabase-js)

```ts
// CREATE (src/app/api/pagamentos/assinatura/route.ts): perfil e depois a fatura
await admin.from("profiles").upsert({ email, nome, plano, status_assinatura }, { onConflict: "email" });
await admin.from("faturas").upsert({ user_email: email, valor, status });

// READ com relacionamento: o pai e os filhos numa consulta só
const { data } = await admin
  .from("profiles")
  .select("email, nome, faturas(descricao, valor, status), anamneses(concluida), diario_refeicoes(alimento, refeicao)")
  .eq("email", email);
```

Evidência (as mesmas operações rodadas no banco de testes, incluindo a recusa de fatura sem perfil e de apagar perfil com fatura): [`entidades-relacionadas.txt`](evidencias/etapa-07/entidades-relacionadas.txt).

---

## 5. Validações

As entradas passam por **duas barreiras**:

| Barreira | Onde | Exemplo (cupom) |
|---|---|---|
| 1. Servidor | `src/lib/cuponsValidacao.ts` (funções puras) | Percentual inteiro de 1 a 99, código normalizado de até 30 caracteres, data real `AAAA-MM-DD`, limite inteiro maior que 0 |
| 2. Banco | Restrições do PostgreSQL | `CHECK (percentual BETWEEN 1 AND 99)`, índice único `upper(codigo)`, `NOT NULL`, `CHECK` de `degrau`, `tipo` e `remetente`, chaves estrangeiras |

A segunda barreira vale mesmo para quem não passa pela API (outro script, outro programa, uma falha de código). A evidência mostra o mesmo percentual 150 recusado pela API (400) e, num `INSERT` direto, pelo banco (erro `23514`).

---

## 6. Tratamento de erros de persistência

O serviço (`src/lib/cuponsServico.ts`) traduz o código de erro do PostgreSQL para uma resposta que o usuário entende, sem expor detalhes técnicos:

| Erro do banco | Significado | Resposta da API |
|---|---|---|
| `23505` (unique) | Registro duplicado (código de cupom repetido, inclusive em duas requisições simultâneas) | `409` "Já existe um cupom com o código …" |
| `23514` (check) | Valor fora da regra do banco | `400` mensagem da regra |
| `23503` (chave estrangeira) | Registro sem o pai, ou pai que ainda tem filhos | Recusado pelo banco (evidência em `entidades-relacionadas.txt`) |
| Qualquer outro | Falha do banco ou indisponibilidade | `500` "Erro interno" (o detalhe vai só para o log do servidor) ou `503` se o banco não estiver configurado |

Os 17 testes de `tests/cupons.test.ts` cobrem falha genérica, duplicidade e violação de `CHECK` contra um banco simulado.

---

## 7. Evitando o acoplamento entre API e banco

```
rota (src/app/api/cupons/…)      autenticação e HTTP, nada de SQL
   │
serviço (src/lib/cuponsServico.ts)   regras, códigos HTTP e tradução dos erros do banco
   │
cliente do banco (src/lib/supabase.ts)   único ponto que cria a conexão
   │
PostgreSQL (Supabase)
```

- A **rota** não conhece o banco: ela autentica, lê o JSON e chama o serviço.
- O **serviço** recebe o cliente do banco como parâmetro (`criarCupom(admin, corpo)`). Por isso os testes trocam o banco real por um banco em memória (`tests/helpers/fakes.ts`) sem alterar uma linha do serviço.
- A **validação** é feita por funções puras, sem acesso ao banco.
- Trocar o banco (outra instância, outro provedor) exige mudar só `src/lib/supabase.ts` e a camada do serviço; as rotas e as telas continuam iguais.
- O navegador usa apenas a API (`src/lib/cuponsClient.ts`); nenhuma tela consulta tabelas.

---

## 8. Matriz de evidências

| Requisito | Onde está | Evidência |
|---|---|---|
| Modelo do banco | Seção 2.1 (diagrama) e recorte do Schema Visualizer | `evidencias/etapa-07/schema-visualizer-detalhe.png` |
| Descrição das entidades e relacionamentos | Seções 2.2 e 2.3 | Este documento |
| Instruções para criação do banco | Seção 3 | `supabase/setup_completo.sql`, `supabase/teste/fks_ambiente_teste.sql`, `supabase/seed_nutri_teste.sql` |
| Exemplos de CRUD | Seção 4 | `persistencia-cupons.txt`, `entidades-relacionadas.txt` |
| Justificativa da escolha do banco | Seção 1 | Este documento |
| Persistir os dados entre reinicializações | Os dados ficam no PostgreSQL, fora do processo da aplicação | `persistencia-apos-reinicio.txt` |
| Pelo menos duas entidades relacionadas | `profiles` com `faturas`, `anamneses`, `diario_refeicoes` e outras | `entidades-relacionadas.txt` |
| Validações | Seção 5 | `persistencia-cupons.txt` (item 5) |
| Tratamento de erros de persistência | Seção 6 | `persistencia-cupons.txt`, `entidades-relacionadas.txt`, `tests/cupons.test.ts` |
| Evitar acoplamento entre API e banco | Seção 7 | `cuponsServico.ts`, `tests/helpers/fakes.ts` |

---

## 9. Evidências de funcionamento

Em `docs/evidencias/etapa-07/`:

| Arquivo | O que mostra |
|---|---|
| `persistencia-cupons.txt` | Criar, ler, alterar (PUT e PATCH), erros e excluir pela API, com a tabela conferida no banco a cada passo |
| `persistencia-apos-reinicio.txt` | Cupom criado, servidor parado e iniciado de novo, e o cupom continua no banco |
| `entidades-relacionadas.txt` | Perfil com fatura, anamnese e diário: criar, ler com relacionamento, alterar e excluir, com as recusas das chaves estrangeiras |
| `schema-visualizer-detalhe.png` | Recorte do Schema Visualizer do Supabase (banco de testes): `profiles` e as tabelas filhas, com as linhas das chaves estrangeiras `user_email` → `email` |

Todas as evidências foram geradas no banco de **testes**, com dados fictícios, e os registros criados foram apagados ao final.

## 10. Limitações conhecidas

- O relacionamento por e-mail é a chave natural escolhida; uma chave substituta (`profiles.id`) seria mais estável se o e-mail pudesse mudar com frequência.
- Na **produção** as chaves estrangeiras ainda não foram aplicadas (seção 2.3). O passo seguinte é conferir registros órfãos e aplicá-las numa janela de manutenção.
- Só o recurso de cupons tem API completa por id; as demais tabelas são acessadas pelas rotas de cada tela.
- As tabelas não têm migrações automáticas: o banco de produção recebe as alterações aplicando os arquivos de `supabase/migrations/` à mão.
