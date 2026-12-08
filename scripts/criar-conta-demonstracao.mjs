/**
 * Cria (ou refaz) a CONTA DE CLIENTE DE DEMONSTRAÇÃO, para apresentar a plataforma com tudo preenchido:
 * plano Anual ativo, termos aceitos, anamnese concluída, consulta já realizada, devolutivas, diário alimentar,
 * conversa com a nutricionista, próxima consulta marcada e uma fatura paga. Dados 100% FICTÍCIOS.
 *
 * Uso (na pasta do projeto):
 *   node scripts/criar-conta-demonstracao.mjs --env .env.teste.bak              (só mostra o que faria)
 *   node scripts/criar-conta-demonstracao.mjs --env .env.teste.bak --aplicar    (grava no banco desse arquivo)
 *
 * - `--env` diz QUAL banco usar (.env.teste.bak = banco de testes; .env.producao.bak = produção). Não há padrão de propósito.
 * - Só mexe nas linhas desta conta (e-mail abaixo). Rodar de novo apaga e refaz os dados DELA; nada de outros clientes.
 * - `--email outro@exemplo.com` troca o e-mail da conta (padrão: cliente.demo@nutrindoemcasa.com.br).
 * - `--dias-de-acesso 8` limita por quantos dias o plano Anual da conta fica ativo (padrão 365). Em produção,
 *   use um prazo curto: a conta tem acesso pago ao conteúdo e deve expirar sozinha depois da apresentação.
 * - A senha é gerada na hora e salva em `.env.demo-conta` (ignorado pelo Git). Ela não é exibida no terminal.
 *   Para escolher a senha, defina a variável de ambiente DEMO_SENHA ao rodar (ela NÃO fica no código nem no Git).
 *   Se a conta já existe, a senha é mantida; para trocar, use `--nova-senha`.
 * - Não envia e-mail nenhum.
 * - Para REMOVER a conta e tudo dela: `--remover` (junto de --env e --aplicar).
 */
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { createClient } from "@supabase/supabase-js";

const args = process.argv.slice(2);
const temFlag = (f) => args.includes(f);
const valorDe = (f) => (args.includes(f) ? args[args.indexOf(f) + 1] : null);
const raiz = path.resolve(import.meta.dirname, "..");
// versão vigente dos termos: lida do código, para a conta nunca cair na tela de aceite por versão velha
const TERMOS_VERSAO = fs.readFileSync(path.join(raiz, "src/lib/termos.ts"), "utf8").match(/TERMOS_VERSAO = "([^"]+)"/)[1];
const DIAS_DE_ACESSO = Number(valorDe("--dias-de-acesso") || 365);

const EMAIL = (valorDe("--email") || "cliente.demo@nutrindoemcasa.com.br").trim().toLowerCase();
const NOME_RESPONSAVEL = "Mariana Souza (Demonstração)";


const arquivoEnv = valorDe("--env");
if (!arquivoEnv) {
  console.error("Informe o banco: --env .env.teste.bak (testes) ou --env .env.producao.bak (produção).");
  process.exit(1);
}
const env = {};
for (const linha of fs.readFileSync(path.resolve(raiz, arquivoEnv), "utf8").split(/\r?\n/)) {
  const t = linha.trim();
  if (!t || t.startsWith("#") || !t.includes("=")) continue;
  const i = t.indexOf("=");
  env[t.slice(0, i).trim()] = t.slice(i + 1).trim().replace(/^["']|["']$/g, "");
}
const url = env.NEXT_PUBLIC_SUPABASE_URL;
const chave = env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !chave) {
  console.error("Faltam NEXT_PUBLIC_SUPABASE_URL ou SUPABASE_SERVICE_ROLE_KEY nesse arquivo.");
  process.exit(1);
}
const aplicar = temFlag("--aplicar");
console.log(`Banco: ${url.replace(/\/\/(.{4}).*?\./, "//$1****.")}  (${arquivoEnv})  modo: ${aplicar ? "GRAVAR" : "só mostrar"}`);

const sb = createClient(url, chave, { auth: { persistSession: false } });

/* ---------- datas relativas a hoje (fuso de São Paulo) ---------- */
const ymd = (d) => new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo", year: "numeric", month: "2-digit", day: "2-digit" }).format(d);
const hoje = new Date();
const diasAtras = (n, hora = 12) => {
  const d = new Date(hoje.getTime() - n * 864e5);
  d.setUTCHours(hora + 3, 0, 0, 0); // hora local de Brasília -> UTC
  return d;
};
const diasAFrente = (n) => ymd(new Date(hoje.getTime() + n * 864e5));
const hhmm = (d) => new Intl.DateTimeFormat("pt-BR", { timeZone: "America/Sao_Paulo", hour: "2-digit", minute: "2-digit", hour12: false }).format(d);

/* ---------- conteúdo fictício ---------- */
const respostasAnamnese = {
  etapaAtual: 8,
  nomeCrianca: "Pedro (demonstração)",
  dataNascimento: ymd(new Date(hoje.getTime() - 6.3 * 365.25 * 864e5)),
  sexo: "Masculino",
  nomeResponsavel: NOME_RESPONSAVEL,
  parentesco: "Mãe",
  participaAlimentacao: ["Mãe", "Pai"],
  motivos: ["Come poucos alimentos", "Recusa alimentos novos", "Refeições com muito estresse"],
  diagnosticos: ["Sem diagnóstico fechado"],
  comunicacaoGeral: "Fala bem, expressa o que quer e o que não quer.",
  gestacao: ["Sem intercorrências"],
  semanasNascimento: "39",
  pesoNascer: "3.250 g",
  aleitamento: "Aleitamento materno exclusivo até os 6 meses",
  aleitamentoFimMeses: "14",
  idadeInicioIA: "6 meses",
  metodoIA: "Tradicional (papinhas)",
  dificuldadesIA: ["Engasgos com pedaços", "Recusa de texturas mistas"],
  inicioDificuldadesAtuais: "Por volta dos 2 anos",
  eventosAssociados: ["Entrada na escola"],
  gastro: ["Constipação ocasional"],
  gastroDetalhes: "Evacua a cada 2 dias, fezes endurecidas quando come pouca fruta.",
  pesoAtual: "19,8 kg",
  dataMedidaPeso: ymd(diasAtras(30)),
  medidaPesoPor: "Pediatra",
  alturaAtual: "114 cm",
  dataMedidaAltura: ymd(diasAtras(30)),
  medidaAlturaPor: "Pediatra",
  medicamentos: "Não",
  suplementos: ["Vitamina D"],
  exames: "Hemograma e ferritina há 4 meses (ferritina no limite inferior).",
  cereais: ["Pão francês", "Macarrão", "Bolacha de leite"],
  proteinas: ["Nuggets", "Ovo mexido"],
  frutas: ["Banana", "Maçã (só crua e descascada)"],
  vegetais: ["Batata", "Cenoura cozida (às vezes)"],
  leguminosas: ["Arroz com um pouco de caldo de feijão"],
  qntAlimentos: "Entre 10 e 15 alimentos",
  alimentosContados: "12",
  comerFora: "Raramente, e leva comida de casa",
  exigeTodoDia: "Sim",
  exigeTodoDiaQual: "Pão com margarina no café da manhã",
  sofrimentoFalta: "Sim",
  sofrimentoFaltaQual: "Chora e recusa o restante da refeição",
  influencias: ["Cheiro", "Cor", "Textura"],
  comportamentoNovo: ["Afasta o prato", "Fecha a boca", "Pede para sair da mesa"],
  utensilios: "Come sozinho com garfo e colher",
  independencia: "Come sozinho, precisa de estímulo",
  dificuldadeMastigacao: "Não",
  horarios: "Café 7h • Lanche 10h • Almoço 12h30 • Lanche 16h • Jantar 19h",
  locaisRefeicao: ["Mesa da cozinha", "Sofá (às vezes)"],
  usoTelas: "Às vezes, no jantar",
  reacaoSemTela: "Aceita, mas come menos",
  refeicoesIncompletas: "Quase todos os dias",
  acoesRecusa: ["Insistimos mais um pouco", "Oferecemos outra opção"],
  freqSubstituicao: "Todos os dias",
  motivosSubstituicao: ["Medo de ele ficar sem comer"],
  sentimentosPais: ["Ansiedade", "Culpa", "Cansaço"],
  situacoesNutricionais: ["Pouca variedade de frutas e vegetais"],
  medosAlimentares: ["Engasgar"],
  comportamentosAtipicos: [],
  aguaQuantidade: "Cerca de 400 ml por dia",
  tamanhoCopoMl: "200",
  freqIntestino: "A cada 2 dias",
  tipoBristol: "Tipo 3",
  sintomasIntestino: ["Fezes endurecidas ocasionalmente"],
  interessesFavoritos: "Dinossauros, carrinhos e cozinhar com a mãe",
  motivacaoCrianca: "Gosta de escolher a própria colher e de ajudar a mexer a comida.",
  informacoesAdicionais: "Conta fictícia criada para demonstração da plataforma.",
};

const devolutivas = [
  {
    diasAtras: 14,
    semana_ref: "Semana 1 — adaptação e mapeamento",
    parecer_clinico:
      "Pedro tem um repertório de cerca de 12 alimentos, com preferência por texturas crocantes e secas. O foco nas primeiras semanas é reduzir a pressão na mesa e iniciar a exposição gradual por brincadeira (cheirar, tocar, cozinhar junto), sem exigir que prove. Mantenha os alimentos seguros em todas as refeições.",
    alimentos_alvo: ["Cenoura", "Maçã", "Ovo cozido"],
    metas_semana: [
      { id: "m1", texto: "Montar o prato junto com o Pedro 3 vezes na semana", concluida: true },
      { id: "m2", texto: "Oferecer 1 alimento novo SEM pedir para provar", concluida: true },
      { id: "m3", texto: "Registrar no diário as refeições do jantar", concluida: true },
    ],
  },
  {
    diasAtras: 7,
    semana_ref: "Semana 2 — exposição por brincadeira",
    parecer_clinico:
      "Ótima evolução: Pedro cheirou e tocou a cenoura e provou uma lasca de maçã. Seguimos no degrau da aproximação, valorizando cada passo e sem comentar a quantidade. Sugiro incluir a cenoura cozida como 'ponte' do alimento de conforto (batata) e manter o jantar sem telas.",
    alimentos_alvo: ["Cenoura cozida", "Banana amassada com aveia", "Pão com ovo"],
    metas_semana: [
      { id: "m4", texto: "Cozinhar com o Pedro 2 vezes (ele escolhe a colher)", concluida: true },
      { id: "m5", texto: "Jantar sem tela em pelo menos 4 dias", concluida: false },
      { id: "m6", texto: "Oferecer a cenoura cozida ao lado da batata", concluida: false },
    ],
  },
];

const diario = [
  [20, "Banana", "Lanche da tarde", "comeu", "Comeu inteira, como sempre."],
  [18, "Cenoura crua", "Almoço", "cheirou", "Cheirou e disse que 'cheira a terra'."],
  [16, "Cenoura crua", "Almoço", "tocou", "Pegou com a mão e brincou de fazer 'palito'."],
  [14, "Maçã", "Lanche da tarde", "provou", "Provou uma lasca e fez careta, mas não cuspiu."],
  [11, "Ovo cozido", "Jantar", "tolerou", "Aceitou o ovo no prato sem reclamar."],
  [9, "Cenoura cozida", "Almoço", "provou", "Comeu uma rodela ao lado da batata."],
  [6, "Maçã", "Lanche da tarde", "comeu", "Comeu metade fatiada, pediu mais."],
  [4, "Cenoura cozida", "Jantar", "comeu", "Comeu 3 rodelas! Ficou orgulhoso."],
  [2, "Pão com ovo", "Café da manhã", "tocou", "Montou o próprio sanduíche, não provou."],
  [1, "Banana com aveia", "Lanche da tarde", "provou", "Provou o amassadinho com aveia."],
];

// [horas atrás, quem, texto]: a última mensagem é da nutri e bem recente, para aparecer como NOVA no sininho
const chat = [
  [13 * 24, "usuario", "Oi, Dra. Laís! Hoje o Pedro cheirou a cenoura e não fez drama. Posso considerar uma vitória?"],
  [13 * 24 - 2, "nutri", "Com certeza, Mariana! Cheirar já é um passo importante. Anote no diário e comemore sem pressionar."],
  [8 * 24, "usuario", "Ele provou uma lasquinha de maçã! Mas depois não quis o resto. Devo insistir?"],
  [8 * 24 - 3, "nutri", "Não insista. Um 'provou' já conta. Ofereça de novo amanhã, sem comentar. A exposição repetida é o que funciona."],
  [3 * 24, "usuario", "Dra., ele comeu 3 rodelas de cenoura cozida hoje! Obrigada por tudo."],
  [3 * 24 - 4, "nutri", "Que orgulho! Vamos conversar na próxima consulta sobre o próximo alimento-alvo. Parabéns pelo trabalho em casa!"],
  [2, "nutri", "Mariana, deixei uma devolutiva nova com as metas da semana. Qualquer dúvida, é só chamar por aqui. Boa semana!"],
];

/* ---------- execução ---------- */
async function achaUsuario() {
  for (let pagina = 1; pagina < 20; pagina++) {
    const { data, error } = await sb.auth.admin.listUsers({ page: pagina, perPage: 200 });
    if (error) throw new Error("auth: " + error.message);
    const u = data.users.find((x) => (x.email || "").toLowerCase() === EMAIL);
    if (u) return u;
    if (data.users.length < 200) return null;
  }
  return null;
}

const TABELAS_POR_EMAIL = ["mensagens_chat", "diario_refeicoes", "agendamentos", "devolutivas_semanais", "prescricoes_plano", "anamneses", "faturas", "aceites_termos"];

async function limpar() {
  for (const t of TABELAS_POR_EMAIL) {
    const { error } = await sb.from(t).delete().eq("user_email", EMAIL);
    if (error) throw new Error(`${t}: ${error.message}`);
  }
}

async function main() {
  const existente = await achaUsuario();
  console.log(`Conta ${EMAIL}: ${existente ? "já existe" : "ainda não existe"}`);

  if (temFlag("--remover")) {
    console.log("Vai remover a conta e todos os dados dela.");
    if (!aplicar) return console.log("(nada foi feito; acrescente --aplicar)");
    await limpar();
    await sb.from("profiles").delete().eq("email", EMAIL);
    if (existente) await sb.auth.admin.deleteUser(existente.id);
    console.log("Removida.");
    return;
  }

  console.log("Vai criar/refazer: login, perfil (plano Anual ATIVO), aceite dos termos, anamnese, 2 consultas, 2 devolutivas, 10 registros de diário, 7 mensagens (a última, da nutri, como NOVA), 1 fatura paga, tour de boas-vindas ligado.");
  if (!aplicar) return console.log("(nada foi gravado; acrescente --aplicar)");

  // login (senha gerada; guardada só no arquivo local ignorado pelo Git)
  const arquivoSenha = path.join(raiz, ".env.demo-conta");
  let senha = null;
  if (existente && !temFlag("--nova-senha") && fs.existsSync(arquivoSenha)) {
    const m = fs.readFileSync(arquivoSenha, "utf8").match(/^DEMO_SENHA=(.*)$/m);
    if (m) senha = m[1].trim();
  }
  const senhaNova = !senha || temFlag("--nova-senha") || Boolean(process.env.DEMO_SENHA && !existente);
  if (process.env.DEMO_SENHA && (!existente || temFlag("--nova-senha"))) senha = process.env.DEMO_SENHA;
  else if (!senha || temFlag("--nova-senha")) senha = crypto.randomBytes(9).toString("base64url") + "#7a";
  let usuario = existente;
  if (!usuario) {
    const { data, error } = await sb.auth.admin.createUser({ email: EMAIL, password: senha, email_confirm: true, app_metadata: { role: "cliente" }, user_metadata: { nome: NOME_RESPONSAVEL } });
    if (error) throw new Error("criar login: " + error.message);
    usuario = data.user;
  } else if (senhaNova) {
    const { error } = await sb.auth.admin.updateUserById(usuario.id, { password: senha, email_confirm: true });
    if (error) throw new Error("trocar senha: " + error.message);
  }
  fs.writeFileSync(arquivoSenha, `# Conta de demonstração (${arquivoEnv}). Arquivo local, fora do Git.\nDEMO_EMAIL=${EMAIL}\nDEMO_SENHA=${senha}\nDEMO_BANCO=${url}\n`);

  // como no primeiro acesso: o "Como usar a plataforma" abre sozinho (a preferência fica na anamnese e no login)
  await sb.auth.admin.updateUserById(usuario.id, { user_metadata: { nome: NOME_RESPONSAVEL, tour_oculto: false } });

  await limpar();
  const agora = new Date();
  const mais1ano = new Date(agora.getTime() + DIAS_DE_ACESSO * 864e5);

  const perfil = {
    email: EMAIL, nome: NOME_RESPONSAVEL, telefone: "(11) 90000-0000",
    nome_crianca: "Pedro (demonstração)", idade_crianca: "6 anos",
    alimentos_conforto: "Pão com margarina, macarrão, nuggets, batata, banana",
    principais_recusas: "Verduras, legumes (exceto batata), carnes de panela, alimentos misturados",
    plano: "anual", status_assinatura: "ATIVO", anamnese_concluida: true, consulta_agendada: true,
    acesso_ate: mais1ano.toISOString(), proxima_cobranca: ymd(mais1ano), renovacao_automatica: false, parcelas: 1,
    termos_versao: TERMOS_VERSAO, termos_aceito_em: diasAtras(21).toISOString(), consentimento_saude_em: diasAtras(21).toISOString(),
  };
  let { error } = await sb.from("profiles").upsert(perfil, { onConflict: "email" });
  if (error) throw new Error("perfil: " + error.message);

  const ins = async (tabela, linhas) => {
    const { error: e } = await sb.from(tabela).insert(linhas);
    if (e) throw new Error(`${tabela}: ${e.message}`);
  };

  await ins("aceites_termos", [{ user_email: EMAIL, versao: TERMOS_VERSAO, termos: true, privacidade: true, consentimento_saude: true, tcle_telenutricao: true, renovacao_automatica: false, origem: "app", created_at: diasAtras(21).toISOString() }]);
  await ins("anamneses", [{ user_email: EMAIL, respostas: { ...respostasAnamnese, _tour_oculto: false }, concluida: true, updated_at: diasAtras(20).toISOString() }]);
  await ins("faturas", [{ user_email: EMAIL, gateway_pagamento_id: `demo-${crypto.randomUUID().slice(0, 8)}`, descricao: "Assinatura Nutrindo em Casa - Plano Anual", valor: 2009.4, forma_pagamento: "PIX", status: "Pago", data_emissao: diasAtras(21).toISOString() }]);

  await ins("agendamentos", [
    { user_email: EMAIL, titulo: "Consulta inicial com a Dra. Laís", tipo: "consulta", data: ymd(diasAtras(15)), horario: "14:00", plataforma: "Google Meet", concluido: true },
    { user_email: EMAIL, titulo: "Consulta de acompanhamento", tipo: "consulta", data: diasAFrente(6), horario: "10:30", plataforma: "Google Meet", concluido: false },
    { user_email: EMAIL, titulo: "Cozinhar com o Pedro (cenoura cozida)", tipo: "meta", data: diasAFrente(1), horario: "17:00", plataforma: "Em casa", concluido: false },
  ]);

  await ins("devolutivas_semanais", devolutivas.map((d) => ({ user_email: EMAIL, semana_ref: d.semana_ref, parecer_clinico: d.parecer_clinico, alimentos_alvo: d.alimentos_alvo, metas_semana: d.metas_semana, created_at: diasAtras(d.diasAtras).toISOString() })));

  await ins("prescricoes_plano", [{ user_email: EMAIL, orientacao_prato_seguro: "Monte o prato com 70% de alimentos de conforto, 20% de alimentos 'ponte' (parecidos) e 10% de um alimento-desafio, sempre sem pressão para comer.", composicao_prato: { conforto: 70, ponte: 20, desafio: 10 }, refeicoes_estruturadas: [], receitas_recomendadas_ids: [] }]);

  await ins("diario_refeicoes", diario.map(([d, alimento, refeicao, degrau, observacoes]) => ({ user_email: EMAIL, alimento, refeicao, degrau, observacoes, data_registro: diasAtras(d, 19).toISOString() })));

  await ins("mensagens_chat", chat.map(([horas, remetente, texto]) => {
    const quando = new Date(hoje.getTime() - horas * 36e5);
    return { user_email: EMAIL, remetente, texto, horario: hhmm(quando), created_at: quando.toISOString() };
  }));

  console.log("Pronto. Conta criada/atualizada.");
  console.log(`Login: ${EMAIL}`);
  console.log("A senha está em .env.demo-conta (arquivo local, fora do Git).");
}

main().catch((e) => {
  console.error("ERRO:", e.message);
  process.exit(1);
});
