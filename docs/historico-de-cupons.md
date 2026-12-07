# Histórico dos cupons

Cada cupom passa a ter um histórico visível na tela do cupom (painel da nutricionista, botão para abrir o cupom → seção **Histórico**).

## O que fica registrado

| Evento | Quando | Quem (`por`) | Detalhes guardados |
|---|---|---|---|
| `criado` | a nutricionista cria o cupom | e-mail dela | desconto, validade, limite, situação |
| `alterado` | muda código, desconto, validade ou limite | e-mail dela | só o que mudou (de → para) |
| `ativado` / `desativado` | só troca a situação | e-mail dela | — |
| `excluido` | exclui o cupom | e-mail dela | quantos usos ele tinha |
| `usado` | compra concluída no checkout com o cupom | `checkout` | plano, forma de pagamento, parcelas, desconto e valor final |

Não guarda nome, CPF nem e-mail de cliente (LGPD): o uso diz **onde** foi usado (plano e forma de pagamento), não **quem** usou. O histórico de um cupom excluído continua guardado e consultável.

## Como funciona

- Tabela `cupons_historico` (`supabase/migrations/20261207_historico_de_cupons.sql`, também em `supabase/setup_completo.sql`, parte 9). RLS ligado, sem política: só o servidor lê e grava.
- `src/lib/cuponsHistorico.ts`: grava e lê o histórico. O registro é de **melhor esforço**: se falhar (ou se a tabela ainda não existir), a ação principal (criar cupom, concluir a compra) continua normalmente e o erro vai para o log do servidor.
- `src/lib/cuponsServico.ts`: registra criar / alterar / ativar / desativar / excluir (recebe o e-mail de quem agiu das rotas) e expõe `obterHistoricoDoCupom`.
- `GET /api/cupons/:id/historico` (somente nutricionista): devolve `{ historico, disponivel }`, do mais recente para o mais antigo. `disponivel: false` = a tabela ainda não foi criada no banco.
- `src/app/api/pagamentos/assinatura/route.ts`: grava o evento `usado` quando a compra é concluída (compras que falham e devolvem o cupom não aparecem como uso).
- Tela: `CupomHistorico` (componente) + `useCupomHistorico` (hook) + `descreverEvento` (textos) em `src/lib/cuponsApresentacao.ts`.

## Para ativar no banco

Rodar `supabase/migrations/20261207_historico_de_cupons.sql` no SQL Editor do Supabase (idempotente; só cria a tabela, não mexe em nenhum dado). Antes disso o site funciona normalmente e a seção Histórico avisa que a atualização do banco está pendente.

Testes: `tests/cuponsHistorico.test.ts`.
