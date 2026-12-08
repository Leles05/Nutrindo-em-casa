"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { formatarReais, PLANOS } from "@/lib/planos";
import {
  Stethoscope, Video, Sparkles, ShieldCheck, CheckCircle2,
  ChevronRight, ChevronDown, Award, Star, ArrowRight, Play,
  BookOpen, Clock, Heart, Users, FileText, Check, Lock,
  HelpCircle, MessageCircle, Quote, User
} from "lucide-react";

export default function PaginaInicialLanding() {
  // Intercepta tokens de recuperação/convite do Supabase que chegam à raiz do site
  useEffect(() => {
    if (typeof window === "undefined") return;
    const hash = window.location.hash || "";
    const search = window.location.search || "";
    if (
      hash.includes("access_token=") ||
      hash.includes("type=recovery") ||
      hash.includes("type=invite")
    ) {
      window.location.replace(`/criar-senha${hash}`);
    } else if (search.includes("token_hash=") || search.includes("type=recovery") || search.includes("type=invite")) {
      window.location.replace(`/criar-senha${search}${hash}`);
    }
  }, []);

  // Estado para acordeão do FAQ
  const [faqAberto, setFaqAberto] = useState<number | null>(0);

  const toggleFaq = (index: number) => {
    setFaqAberto(faqAberto === index ? null : index);
  };

  const perguntasFrequentes = [
    {
      pergunta: "Meu filho tem muita seletividade alimentar, o método funciona para o caso dele?",
      resposta:
        "Sim. A metodologia da Dra. Laís Leles é baseada em evidências científicas e aborda as 5 fases sensoriais (tolerar, cheirar, tocar, provar e comer), respeitando o tempo individual de cada criança sem forçar ou gerar traumas."
    },
    {
      pergunta: "Posso acessar pelo celular?",
      resposta:
        "Sim. A plataforma é totalmente responsiva e pode ser acessada pelo computador, tablet ou celular. As videoaulas são gravadas em alta definição e podem ser assistidas a qualquer hora."
    },
    {
      pergunta: "Como funciona a Anamnese Pediátrica de 56 perguntas?",
      resposta:
        "Assim que você entra na plataforma, você preenche um prontuário detalhado com histórico gestacional, seletividade e repertório de alimentos aceitos. A Dra. Laís utiliza essas informações para individualizar as orientações clínicas da sua família."
    },
    {
      pergunta: "Como funciona a garantia de 7 dias e o cancelamento?",
      resposta:
        "Garantia de 7 Dias para o Agendamento: Como o material e o plano prático são personalizados após a avaliação clínica, nossa garantia de 7 dias vale exclusivamente para o agendamento: assegura que o seu atendimento individualizado seja marcado, com a primeira consulta com a especialista e a devolutiva do caso da criança com as estratégias iniciais dentro desse prazo. Os planos podem ser cancelados a qualquer momento na sua aba de configurações."
    }
  ];

  // Depoimentos reais de famílias atendidas. Por proteção das crianças (ver "Fotos, vídeos e registros da criança"
  // nos Termos), cada um mostra só o responsável, o sexo e a idade: sem nome nem iniciais da criança.
  // Os nomes que vinham abreviados com asterisco no texto original foram trocados por "meu filho" / "minha filha".
  const depoimentos = [
    {
      nome: "Mãe de menino, 6 anos",
      parentesco: "Acompanhamento há quase 1 ano",
      foto: "M",
      cor: "from-[#4C6C54] to-[#689373]",
      texto:
        "Quando meu filho começou a fazer terapia alimentar com a Laís, ele só comia pão com margarina o dia todo, não aceitava outros alimentos, só bolachas e chá mate. Depois de algumas sessões e hoje com ela há quase 1 ano, ele já come frutas, aceita comer macarrão, tem interesse em experimentar outros alimentos, pede pra provar, coisa que nunca acontecia, depois de só comer pizza com queijo, tem aceitado comer outros sabores. O acompanhamento mudou totalmente a alimentação dele e me ajudou a entender ele em casa."
    },
    {
      nome: "Mãe de menino, 5 anos",
      parentesco: "Em acompanhamento",
      foto: "M",
      cor: "from-[#EB6D57] to-[#f29382]",
      texto:
        "Meu filho nunca aceitava comer nenhum tipo de fruta, não queria experimentar novos alimentos, mesmo eu sempre oferecendo. Na segunda terapia ele aceitou provar laranja e suco de laranja com a doutora pela primeira vez e gostou. Em casa me pediu para cortar pra ele, isso nunca tinha acontecido. Ele hoje continua em acompanhamento e tem evoluído muito."
    },
    {
      nome: "Pai de menina, 6 anos",
      parentesco: "Família atendida",
      foto: "P",
      cor: "from-emerald-600 to-teal-700",
      texto:
        "Eu e a mãe dela tentamos de tudo, receitas da internet e nada resolvia. Minha filha chorava só de ver cenoura, beterraba, hoje ela come e pede pra comer. A Laís me ajudou a ver uma forma diferente de alimentar a minha filha e entender que ela tinha um jeito diferente de se expressar."
    },
    {
      nome: "Mãe de dois meninos, 12 e 10 anos",
      parentesco: "Família atendida",
      foto: "M",
      cor: "from-[#4C6C54] to-[#689373]",
      texto:
        "Ela tem muito cuidado com os meninos e sempre traz novas ideias pra ajudar eles com os alimentos. Vi meu filho pela primeira vez aceitando experimentar um alimento sem conhecer, quando ela fez a experiência do trem dos alimentos."
    },
    {
      nome: "Mãe de menina, 9 anos",
      parentesco: "Família atendida",
      foto: "M",
      cor: "from-[#EB6D57] to-[#f29382]",
      texto:
        "Minha filha não conseguia comer sozinha e sempre tinha resistência para frutas e legumes. Quando ela começou a terapia com a Laís, a Laís trouxe várias formas diferentes dos alimentos e hoje minha filha come até mocotó."
    }
  ];

  return (
    <div className="min-h-screen bg-[#F0EAE1] text-slate-800 font-sans selection:bg-[#4C6C54] selection:text-white relative overflow-x-hidden">
      
      {/* ===================================================================== */}
      {/* 1. HEADER / NAVBAR SUPERIOR FIXO E MODERNO */}
      {/* ===================================================================== */}
      <header className="sticky top-0 z-50 bg-[#F0EAE1]/90 backdrop-blur-md border-b border-slate-200/80 transition-all">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-18 sm:h-20 flex items-center justify-between gap-4">
          
          {/* LOGO OFICIAL */}
          <Link href="/" className="flex items-center gap-3 shrink-0">
            <div className="relative h-10 w-32 sm:h-11 sm:w-36">
              <Image
                src="/logo-transparente.png"
                alt="Nutrindo em Casa"
                fill
                className="object-contain object-left"
                priority
              />
            </div>
            <span className="hidden md:inline-block text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-full bg-[#4C6C54]/10 text-[#4C6C54] tracking-wider">
              Método Dra. Laís Leles • CRN-8 18878
            </span>
          </Link>

          {/* NAVEGAÇÃO DE ÂNCORAS CENTRAL */}
          <nav className="hidden lg:flex items-center gap-6 text-xs font-bold text-slate-600">
            <a href="#metodologia" className="hover:text-[#4C6C54] transition-colors">
              Metodologia
            </a>
            <a href="#pilares" className="hover:text-[#4C6C54] transition-colors">
              Pilares
            </a>
            <a href="#depoimentos" className="hover:text-[#4C6C54] transition-colors">
              Depoimentos
            </a>
            <a href="#faq" className="hover:text-[#4C6C54] transition-colors">
              Dúvidas
            </a>
            <a href="#planos" className="hover:text-[#4C6C54] transition-colors">
              Planos
            </a>
          </nav>

          {/* BOTÕES DO CANTO DIREITO */}
          <div className="flex items-center gap-2.5 sm:gap-3">
            <Link
              href="/login"
              className="whitespace-nowrap inline-flex items-center justify-center gap-2 py-2 px-3.5 sm:px-4 bg-white hover:bg-[#3D5A45]/5 border border-[#3D5A45]/20 text-slate-700 font-bold text-xs rounded-xl shadow-2xs transition-all cursor-pointer"
            >
              <User className="h-3.5 w-3.5 text-[#3D5A45]" />
              <span>Área do Aluno</span>
            </Link>

            <Link
              href="/pagamento?plano=trimestral"
              className="inline-flex items-center justify-center gap-1.5 py-2 px-3.5 sm:px-5 bg-[#4C6C54] hover:bg-[#3a5340] text-white font-extrabold text-xs rounded-xl shadow-xs hover:shadow-md transition-all cursor-pointer whitespace-nowrap"
            >
              <span>Começar Agora</span>
              <ArrowRight className="h-3.5 w-3.5 hidden sm:inline" />
            </Link>
          </div>
        </div>
      </header>

      {/* ===================================================================== */}
      {/* 2. HERO SECTION (IMPACTO E ACOLHIMENTO) */}
      {/* ===================================================================== */}
      <section className="pt-10 sm:pt-16 pb-12 sm:pb-16 px-4 sm:px-6 relative overflow-hidden">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          
          {/* COLUNA ESQUERDA: TEXTO DE IMPACTO */}
          <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
            
            {/* BADGE SUPERIOR */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-amber-200/90 shadow-2xs text-slate-700 text-xs font-bold">
              <div className="flex text-amber-500">
                <Star className="h-3.5 w-3.5 fill-current" />
                <Star className="h-3.5 w-3.5 fill-current" />
                <Star className="h-3.5 w-3.5 fill-current" />
                <Star className="h-3.5 w-3.5 fill-current" />
                <Star className="h-3.5 w-3.5 fill-current" />
              </div>
              <span className="text-[11px] font-extrabold text-slate-800">
                Método Clínico Validado • Avaliação 4.9/5 pelas famílias
              </span>
            </div>

            {/* TÍTULO PRINCIPAL */}
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 tracking-tight leading-[1.18]">
              Transforme a relação do seu filho com a comida de forma{" "}
              <span className="text-[#3D5A45] italic bg-[#E8F5E9] py-0.5 px-2.5 rounded-lg inline-block leading-tight">
                leve
              </span>{" "}
              e baseada em evidências.
            </h1>

            {/* SUBTÍTULO */}
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-2xl mx-auto lg:mx-0">
              Acompanhamento clínico estruturado, terapia alimentar descomplicada e estratégias sensoriais práticas para vencer a seletividade alimentar infantil sem traumas.
            </p>

            {/* BOTÕES DE AÇÃO COM DEEP LINK */}
            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3 pt-2">
              <Link
                href="/pagamento?plano=trimestral"
                className="w-full sm:w-auto py-3.5 px-6 sm:px-7 bg-[#4C6C54] hover:bg-[#3a5340] active:scale-[0.99] text-white font-extrabold text-sm rounded-2xl shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-2.5 cursor-pointer"
              >
                <span>Conhecer Nossos Planos e Assinar</span>
                <ArrowRight className="h-4 w-4" />
              </Link>

              <a
                href="#metodologia"
                className="w-full sm:w-auto py-3.5 px-6 bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 font-bold text-sm rounded-2xl shadow-2xs hover:shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Entenda o Método</span>
                <ChevronRight className="h-4 w-4 text-slate-400" />
              </a>
            </div>

            {/* SELO DE CONFIANÇA RÁPIDO */}
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4 pt-1 text-xs text-slate-500 font-medium">
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                <span>Sem fidelidade obrigatória</span>
              </div>
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-emerald-600" />
                <span>Garantia de 7 dias de atendimento</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Sparkles className="h-4 w-4 text-[#EB6D57]" />
                <span>Suporte com nutricionista</span>
              </div>
            </div>
          </div>

          {/* COLUNA DIREITA: PREVIEW VISUAL DA PLATAFORMA */}
          <div className="lg:col-span-5 relative">
            <div className="relative mx-auto max-w-md bg-white rounded-3xl p-6 sm:p-7 shadow-2xl border border-slate-200/90 space-y-5 animate-in zoom-in-95 duration-300">
              
              {/* Header do Card Mock */}
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="h-9 w-9 rounded-xl bg-gradient-to-tr from-[#4C6C54] to-[#689373] text-white flex items-center justify-center font-bold text-xs">
                    PL
                  </div>
                  <div>
                    <strong className="text-xs font-extrabold text-slate-800 block">P.L. • 3 anos</strong>
                    <span className="text-[10px] text-emerald-700 font-bold">12 novos alimentos aceitos</span>
                  </div>
                </div>
                <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                  Em Evolução
                </span>
              </div>

              {/* Régua das 5 Fases Sensoriais */}
              <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-100 space-y-2">
                <div className="flex items-center justify-between text-[11px] font-extrabold text-slate-700">
                  <span>Escada do Comer • Jornada Sensorial</span>
                  <span className="text-[#4C6C54]">Fase 4: Provou!</span>
                </div>
                <div className="grid grid-cols-5 gap-1.5 text-center">
                  {[
                    { label: "Tolerou", done: true },
                    { label: "Cheirou", done: true },
                    { label: "Tocou", done: true },
                    { label: "Provou", done: true },
                    { label: "Comeu", done: false }
                  ].map((step, idx) => (
                    <div
                      key={idx}
                      className={`py-1.5 rounded-lg text-[9px] font-extrabold transition-all ${
                        step.done
                          ? "bg-[#4C6C54] text-white shadow-2xs"
                          : "bg-slate-200 text-slate-400"
                      }`}
                    >
                      {step.label}
                    </div>
                  ))}
                </div>
              </div>

              {/* Card de Anamnese Vinculada */}
              <div className="p-3.5 bg-gradient-to-r from-emerald-50 to-[#F0EAE1]/50 rounded-2xl border border-emerald-200/60 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="h-8 w-8 rounded-lg bg-[#4C6C54] text-white flex items-center justify-center shrink-0">
                    <FileText className="h-4 w-4" />
                  </div>
                  <div>
                    <strong className="text-xs font-bold text-slate-800 block">Anamnese Concluída</strong>
                    <span className="text-[10px] text-slate-500">56 parâmetros avaliados pela Dra. Laís</span>
                  </div>
                </div>
                <Check className="h-4 w-4 text-emerald-600" />
              </div>

              {/* Depoimento Rápido Integrado */}
              <div className="pt-2 text-xs text-slate-600 italic bg-amber-50/70 p-3 rounded-xl border border-amber-200/60 flex items-start gap-2">
                <span className="text-amber-500 font-serif text-lg leading-none">“</span>
                <span className="text-[11px] leading-relaxed">
                  A Laís me ajudou a ver uma forma diferente de alimentar a minha filha e entender que ela tinha um jeito diferente de se expressar. — pai de menina, 6 anoso!
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* 3. BANNER DE MÉTRICAS & AUTORIDADE*/}
      {/* ===================================================================== */}
      <section className="py-8 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 lg:gap-6">
            
            {/* CARD MÉTRICA 1 */}
            <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200 shadow-sm hover:shadow-md transition-shadow flex items-start gap-4">
              <div className="h-12 w-12 rounded-2xl bg-[#4C6C54]/10 text-[#4C6C54] flex items-center justify-center shrink-0">
                <ClipboardCheckIcon className="h-6 w-6" />
              </div>
              <div className="space-y-1">
                <span className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                  +56
                </span>
                <strong className="text-xs sm:text-sm font-extrabold text-slate-800 block">
                  Parâmetros Clínicos
                </strong>
                <p className="text-xs text-slate-500 leading-snug">
                  Mapeamento aprofundado na Anamnese pediátrica individualizada com a família.
                </p>
              </div>
            </div>

            {/* CARD MÉTRICA 2 */}
            <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200 shadow-sm hover:shadow-md transition-shadow flex items-start gap-4">
              <div className="h-12 w-12 rounded-2xl bg-[#EB6D57]/10 text-[#EB6D57] flex items-center justify-center shrink-0">
                <Video className="h-6 w-6" />
              </div>
              <div className="space-y-1">
                <span className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                  100%
                </span>
                <strong className="text-xs sm:text-sm font-extrabold text-slate-800 block">
                  Videoaulas Práticas (Panda Video)
                </strong>
                <p className="text-xs text-slate-500 leading-snug">
                  Aulas exclusivas com a Dra. Laís ensinando estratégias de aproximação sensorial.
                </p>
              </div>
            </div>

            {/* CARD MÉTRICA 3 */}
            <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200 shadow-sm hover:shadow-md transition-shadow flex items-start gap-4">
              <div className="h-12 w-12 rounded-2xl bg-emerald-100 text-emerald-800 flex items-center justify-center shrink-0">
                <Sparkles className="h-6 w-6" />
              </div>
              <div className="space-y-1">
                <span className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                  5 Níveis
                </span>
                <strong className="text-xs sm:text-sm font-extrabold text-slate-800 block">
                  Escala de Aceitação Sensorial
                </strong>
                <p className="text-xs text-slate-500 leading-snug">
                  Acompanhamento diário das fases: tolerou, cheirou, tocou, provou e comeu.
                </p>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* 4. METODOLOGIA & PILARES */}
      {/* ===================================================================== */}
      <section id="metodologia" className="py-14 sm:py-20 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto space-y-12">
          
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="text-xs font-extrabold uppercase tracking-wider text-[#4C6C54]">
              Metodologia Validada
            </span>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 tracking-tight">
              Como funciona o acompanhamento no Nutrindo em Casa?
            </h2>
            <p className="text-xs sm:text-sm text-slate-500">
              Um passo a passo respeitoso, sem brigas na mesa e com resultados cientificamente comprovados.
            </p>
          </div>

          <div id="pilares" className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Passo 1 */}
            <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200 shadow-sm space-y-4 relative">
              <span className="h-8 w-8 rounded-full bg-[#4C6C54] text-white font-extrabold text-xs flex items-center justify-center shadow-xs">
                1
              </span>
              <h3 className="text-base font-extrabold text-slate-900">
                Anamnese Clínica Profunda
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Você responde a um formulário clínico estruturado com 56 parâmetros pediátricos: histórico gestacional, introdução alimentar, preferências sensoriais e mapeamento exato dos grupos aceitos e recusados.
              </p>
            </div>

            {/* Passo 2 */}
            <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200 shadow-sm space-y-4 relative">
              <span className="h-8 w-8 rounded-full bg-[#EB6D57] text-white font-extrabold text-xs flex items-center justify-center shadow-xs">
                2
              </span>
              <h3 className="text-base font-extrabold text-slate-900">
                Aulas Práticas & Estratégias
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Após avaliação realizada com especialista, você terá acesso às videoaulas gravadas pela Dra. Laís Leles, pensadas para o seu filho. Você aprenderá a preparar o prato, como apresentar novos alimentos de forma não-invasiva e como desarmar a ansiedade na hora da refeição.
              </p>
            </div>

            {/* Passo 3 */}
            <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200 shadow-sm space-y-4 relative">
              <span className="h-8 w-8 rounded-full bg-emerald-700 text-white font-extrabold text-xs flex items-center justify-center shadow-xs">
                3
              </span>
              <h3 className="text-base font-extrabold text-slate-900">
                Diário Sensorial & Devolutivas
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Registre as interações do dia a dia no nosso aplicativo. Acompanhe a evolução gradual nas 5 etapas de aproximação sensorial e receba devolutivas contínuas para ajustar a rota.
              </p>
            </div>

          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* 5. SEÇÃO DE APRESENTAÇÃO DA DRA. LAÍS LELES */}
      {/* ===================================================================== */}
      <section id="sobre" className="py-14 sm:py-20 px-4 sm:px-6 bg-white/70 border-y border-slate-200/80">
        <div className="max-w-5xl mx-auto">
          <div className="bg-white rounded-3xl sm:rounded-[2.5rem] p-6 sm:p-10 border border-slate-200 shadow-lg grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            
            {/* AVATAR / APRESENTAÇÃO VISUAL COM FOTO REAL */}
            <div className="lg:col-span-4 text-center space-y-3">
              <div className="relative w-44 h-44 sm:w-52 sm:h-52 mx-auto rounded-3xl overflow-hidden shadow-md border-4 border-white bg-[#4C6C54]/10">
                <Image
                  src="/dra-lais.jpg"
                  alt="Dra. Laís Leles - Nutricionista Clínica Pediátrica"
                  fill
                  className="object-cover object-top"
                  sizes="(max-width: 640px) 176px, 208px"
                  priority
                />
              </div>
              <div>
                <strong className="text-base sm:text-lg font-extrabold text-slate-900 block">
                  Dra. Laís Leles
                </strong>
                <span className="text-xs text-emerald-700 font-bold">
                  Nutricionista Clínica Pediátrica • CRN-8 18878
                </span>
              </div>
            </div>

            {/* CREDENCIAIS E BIO */}
            <div className="lg:col-span-8 space-y-4 text-xs sm:text-sm text-slate-600 leading-relaxed">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#4C6C54]/10 text-[#4C6C54] text-xs font-extrabold uppercase tracking-wider">
                <Stethoscope className="h-3.5 w-3.5" />
                <span>Atuação com foco em dificuldades alimentares</span>
              </div>

              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight leading-snug">
                “A alimentação infantil não é apenas sobre nutrientes; é sobre afeto, acolhimento e desenvolvimento sensorial.”
              </h2>

              <p>
                A <strong>Dra. Laís Leles</strong> é referência no acolhimento de famílias que convivem com seletividade alimentar severa, recusa e sensibilidade sensorial. Sua abordagem integra evidências científicas de nutrição pediátrica com psicologia do comportamento infantil.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                <div className="flex items-center gap-2 text-slate-800 font-bold">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                  <span>Centenas de famílias atendidas</span>
                </div>
                <div className="flex items-center gap-2 text-slate-800 font-bold">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                  <span>Método 100% livre de punições</span>
                </div>
                <div className="flex items-center gap-2 text-slate-800 font-bold">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                  <span>Suporte a crianças neurodivergentes</span>
                </div>
                <div className="flex items-center gap-2 text-slate-800 font-bold">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                  <span>Respeito ao ritmo e autonomia da criança</span>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* 6. PROVA SOCIAL & DEPOIMENTOS DE FAMÍLIAS */}
      {/* ===================================================================== */}
      <section id="depoimentos" className="py-16 sm:py-20 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto space-y-12">
          
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="text-xs font-extrabold uppercase tracking-wider text-[#4C6C54]">
              Histórias Reais de Sucesso
            </span>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 tracking-tight">
              O que dizem as famílias que aplicam o método
            </h2>
            <p className="text-xs sm:text-sm text-slate-500">
              Conquistas diárias de quem substituiu o estresse na mesa por acolhimento e técnica.
            </p>
          </div>
        </div>

        {/* Carrossel contínuo: os cards rolam em ciclo e PARAM quando o mouse (ou o toque) está sobre eles, para dar tempo de ler.
            A lista é repetida uma vez (a cópia fica escondida de leitores de tela) para a volta ser sem emenda.
            Quem prefere menos movimento (configuração do aparelho) vê os cards parados, com rolagem manual.
            O card sob o mouse vem para a frente e cresce 10% (a janela tem folga em cima e embaixo para ele não ser cortado);
            os demais ficam um pouco apagados enquanto isso (regra em globals.css).
            Os estilos do movimento estão em globals.css (.depoimentos-*). */}
        <div className="depoimentos-janela mt-0 -mx-4 sm:-mx-6 py-14 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_5%,black_95%,transparent)]">
          <div className="depoimentos-trilho flex w-max items-stretch">
            {[...depoimentos, ...depoimentos].map((dep, index) => (
              <div
                key={index}
                aria-hidden={index >= depoimentos.length ? true : undefined}
                className={`${index >= depoimentos.length ? "depoimentos-copia " : ""}w-[300px] sm:w-[360px] shrink-0 mr-6 bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/90 shadow-sm hover:shadow-2xl hover:scale-110 hover:z-20 motion-reduce:hover:scale-100 transition-all duration-300 flex flex-col justify-between space-y-4`}
              >
                <div className="space-y-3">
                  {/* ESTRELAS E ÍCONE DE CITAÇÃO */}
                  <div className="flex items-center justify-between">
                    <div className="flex text-amber-400">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className="h-4 w-4 fill-current" />
                      ))}
                    </div>
                    <Quote className="h-5 w-5 text-slate-300" />
                  </div>

                  <p className="text-xs sm:text-sm text-slate-700 leading-relaxed italic">
                    “{dep.texto}”
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center gap-3">
                  <div
                    className={`h-10 w-10 rounded-full bg-gradient-to-tr ${dep.cor} text-white font-extrabold text-xs flex items-center justify-center shrink-0 shadow-2xs`}
                  >
                    {dep.foto}
                  </div>
                  <div>
                    <strong className="text-xs font-extrabold text-slate-900 block">
                      {dep.nome}
                    </strong>
                    <span className="text-[11px] text-slate-500">
                      {dep.parentesco}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* 7. PERGUNTAS FREQUENTES (FAQ COM ACCORDION) */}
      {/* ===================================================================== */}
      <section id="faq" className="py-14 sm:py-20 px-4 sm:px-6 bg-white/60 border-y border-slate-200/80">
        <div className="max-w-4xl mx-auto space-y-10">
          
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="text-xs font-extrabold uppercase tracking-wider text-[#4C6C54]">
              Perguntas Frequentes
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Tire todas as suas dúvidas sobre o Nutrindo em Casa
            </h2>
            <p className="text-xs sm:text-sm text-slate-500">
              Transparência completa sobre o acompanhamento, acesso às aulas e garantia.
            </p>
          </div>

          <div className="space-y-3">
            {perguntasFrequentes.map((item, index) => {
              const aberto = faqAberto === index;
              return (
                <div
                  key={index}
                  className="bg-white rounded-2xl border border-slate-200/90 overflow-hidden shadow-2xs transition-all"
                >
                  <button
                    type="button"
                    onClick={() => toggleFaq(index)}
                    className="w-full p-4 sm:p-5 text-left flex items-center justify-between gap-4 cursor-pointer hover:bg-slate-50/70 transition-colors"
                  >
                    <span className="font-extrabold text-xs sm:text-sm text-slate-800">
                      {item.pergunta}
                    </span>
                    <div
                      className={`h-7 w-7 rounded-xl flex items-center justify-center shrink-0 transition-transform duration-200 ${
                        aberto ? "rotate-180 bg-[#4C6C54] text-white" : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      <ChevronDown className="h-4 w-4" />
                    </div>
                  </button>

                  {aberto && (
                    <div className="px-4 pb-4 sm:px-5 sm:pb-5 text-xs sm:text-sm text-slate-600 leading-relaxed border-t border-slate-100 pt-3 animate-in fade-in duration-200">
                      {item.resposta}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

        </div>
      </section>

      {/* ===================================================================== */}
      {/* 8. PREVIEW DOS PLANOS COM DEEP LINKING PARA O CHECKOUT */}
      {/* ===================================================================== */}
      <section id="planos" className="py-16 sm:py-24 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto space-y-12">
          
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="text-xs font-extrabold uppercase tracking-wider text-[#4C6C54]">
              Planos Transparentes
            </span>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 tracking-tight">
              Escolha o plano ideal para a sua família
            </h2>
            <p className="text-xs sm:text-sm text-slate-500">
              Pague com <strong>Pix</strong> ou <strong>cartão de crédito</strong>, com liberação imediata. O Pix tem o menor valor. Nos planos Trimestral e Anual, o cartão pode ser parcelado em até 3x sem juros; em mais parcelas, os juros do Mercado Pago aparecem antes de você pagar. Pagamentos seguros processados pelo Mercado Pago.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
            
            {/* PLANO MENSAL */}
            <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200 shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow">
              <div className="space-y-4">
                <div>
                  <h3 className="text-base font-extrabold text-slate-900">Plano Mensal</h3>
                  <p className="text-xs text-slate-500">Flexibilidade para testar mês a mês</p>
                </div>

                <div className="pt-2 border-t border-slate-100">
                  <span className="text-3xl font-black text-slate-900">{formatarReais(PLANOS.mensal.valor)}</span>
                  <span className="text-xs text-slate-500">/mês no Pix</span>
                  <span className="text-[11px] text-slate-500 block mt-0.5">ou {formatarReais(PLANOS.mensal.valorCartao)} no cartão</span>
                </div>

                <ul className="space-y-2 text-xs text-slate-700 pt-2 border-t border-slate-100">
                  {[
                    "Acesso total à plataforma",
                    "Anamnese completa com 56 parâmetros",
                    "Consulta individual por videochamada",
                    "Devolutivas semanais via plataforma",
                    "Central de dúvidas com especialista de segunda a sexta (horário comercial)",
                    "Plano alimentar e receitas individualizadas, com foco nos interesses da criança e realidade familiar",
                    "Cancele a qualquer momento"
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <Check className="h-3.5 w-3.5 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-6">
                <Link
                  href="/pagamento?plano=mensal"
                  className="w-full py-2.5 px-4 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <span>Escolher Plano Mensal</span>
                  <ChevronRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>

            {/* PLANO TRIMESTRAL (MAIS ESCOLHIDO) */}
            <div className="bg-white rounded-3xl p-6 sm:p-7 border-2 border-[#4C6C54] shadow-xl ring-4 ring-[#4C6C54]/10 relative flex flex-col justify-between scale-[1.02] z-10">
              <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 whitespace-nowrap">
                <span className="px-3.5 py-1 rounded-full text-[11px] font-extrabold shadow-sm tracking-wide bg-[#4C6C54] text-white">
                  Mais Escolhido pelas Famílias
                </span>
              </div>

              <div className="space-y-4">
                <div>
                  <h3 className="text-base font-extrabold text-slate-900">Plano Trimestral</h3>
                  <p className="text-xs text-slate-500">Tempo ideal para consolidação das rotinas</p>
                </div>

                <div className="pt-2 border-t border-slate-100">
                  <div className="flex items-baseline gap-1">
                    <span className="text-3xl font-black text-slate-900">{formatarReais(PLANOS.trimestral.valor / 3)}</span>
                    <span className="text-xs text-slate-500">/mês no Pix</span>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-0.5">(total {formatarReais(PLANOS.trimestral.valor)} à vista)</p>
                  <p className="text-[11px] text-slate-500 mt-1">Ou <strong className="text-slate-700">{formatarReais(PLANOS.trimestral.valorCartao)}</strong> no cartão de crédito.</p>
                  <span className="inline-block mt-2 text-[11px] font-extrabold px-2 py-0.5 rounded bg-emerald-100 text-emerald-700 whitespace-nowrap">
                    10% OFF
                  </span>
                </div>

                <ul className="space-y-2 text-xs text-slate-700 pt-2 border-t border-slate-100">
                  {[
                    "Todos os benefícios do Mensal",
                    "Consulta por videochamada (encontro de alinhamento com especialista) a cada 45 dias (ou 6 semanas)",
                    "Economia de 10% no ciclo"
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <Check className="h-3.5 w-3.5 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-3.5 p-3 rounded-2xl bg-[#F4F9F5] border border-[#3D5A45]/15 text-xs text-slate-700 font-medium leading-snug">
                  ✨ <strong>Diferencial do Ciclo:</strong> Inclui acompanhamentos ao vivo por vídeo a cada 45 dias para ajuste fino da rotina.
                </div>
              </div>

              <div className="pt-6">
                <Link
                  href="/pagamento?plano=trimestral"
                  className="w-full py-3 px-4 bg-[#4C6C54] hover:bg-[#3a5340] text-white text-xs sm:text-sm font-extrabold rounded-xl shadow-md transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <span>Escolher Plano Trimestral</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            {/* PLANO ANUAL */}
            <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200 shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow">
              <div className="space-y-4">
                <div>
                  <span className="text-[10px] font-extrabold uppercase text-[#EB6D57] block">
                    Melhor Custo-Benefício
                  </span>
                  <h3 className="text-base font-extrabold text-slate-900">Plano Anual</h3>
                  <p className="text-xs text-slate-500">Consolidação dos ganhos e continuação do progresso</p>
                </div>

                <div className="pt-2 border-t border-slate-100">
                  <div className="flex items-baseline gap-1">
                    <span className="text-3xl font-black text-slate-900">{formatarReais(PLANOS.anual.valor / 12)}</span>
                    <span className="text-xs text-slate-500">/mês no Pix</span>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-0.5">(total {formatarReais(PLANOS.anual.valor)} à vista)</p>
                  <p className="text-[11px] text-slate-500 mt-1">Ou até 12x* no cartão de crédito (<strong className="text-slate-700">{formatarReais(PLANOS.anual.valorCartao)}</strong>).</p>
                  <p className="text-[10px] text-slate-400 mt-0.5">* Parcelamento sujeito aos juros da operadora.</p>
                  <span className="inline-block mt-2 text-[11px] font-extrabold px-2 py-0.5 rounded bg-emerald-100 text-emerald-700 whitespace-nowrap">
                    15% OFF
                  </span>
                </div>

                <ul className="space-y-2 text-xs text-slate-700 pt-2 border-t border-slate-100">
                  {[
                    "Todos os benefícios do Mensal",
                    "Consulta mensal por videochamada com especialista (a cada 30 dias / 4 semanas)",
                    "Menor valor mensal garantido"
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <Check className="h-3.5 w-3.5 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-3.5 p-3 rounded-2xl bg-[#F4F9F5] border border-[#3D5A45]/15 text-xs text-slate-700 font-medium leading-snug">
                  👑 <strong>Diferencial VIP:</strong> Acompanhamento VIP com consultas mensais por vídeo e suporte contínuo por 12 meses.
                </div>
              </div>

              <div className="pt-6">
                <Link
                  href="/pagamento?plano=anual"
                  className="w-full py-2.5 px-4 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <span>Escolher Plano Anual</span>
                  <ChevronRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>

          </div>

          <p className="text-center text-[11px] sm:text-xs text-slate-500 max-w-2xl mx-auto leading-relaxed">
            Garantia de 7 dias para o agendamento do atendimento e, por lei, direito de arrependimento em 7 dias com devolução integral. A assinatura renova automaticamente ao fim de cada período e você pode cancelar quando quiser. Ao assinar, você concorda com os Termos de Uso e a Política de Privacidade (links no rodapé da página).
          </p>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* 9. FOOTER INSTITUCIONAL */}
      {/* ===================================================================== */}
      <footer className="bg-white border-t border-slate-200/90 pt-12 pb-8 px-4 sm:px-6 text-xs text-slate-500">
        <div className="max-w-6xl mx-auto space-y-8">
          
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 pb-8 border-b border-slate-100">
            <div className="space-y-2">
              <div className="relative h-10 w-36">
                <Image
                  src="/logo-transparente.png"
                  alt="Nutrindo em Casa"
                  fill
                  className="object-contain object-left"
                />
              </div>
              <p className="text-[11px] text-slate-500 max-w-sm">
                Plataforma de acompanhamento e terapia alimentar infantil fundada pela Dra. Laís Leles.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-6 text-xs font-bold text-slate-600">
              <Link href="/login" className="hover:text-[#4C6C54] transition-colors">
                Área do Aluno (Login)
              </Link>
              <Link href="/pagamento?plano=trimestral" className="hover:text-[#4C6C54] transition-colors">
                Assinar Plano
              </Link>
              <a href="#metodologia" className="hover:text-[#4C6C54] transition-colors">
                Metodologia
              </a>
              <a href="#faq" className="hover:text-[#4C6C54] transition-colors">
                Dúvidas Frequentes
              </a>
              <a
                href="https://wa.me/5541984926020?text=Ol%C3%A1!%20Tenho%20d%C3%BAvidas%20sobre%20o%20m%C3%A9todo%20Nutrindo%20em%20Casa."
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#4C6C54] transition-colors flex items-center gap-1.5 text-emerald-700"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                <span>WhatsApp: (41) 98492-6020</span>
              </a>
              <Link href="/privacidade" className="hover:text-[#4C6C54] transition-colors">
                Política de Privacidade (LGPD)
              </Link>
              <Link href="/termos" className="hover:text-[#4C6C54] transition-colors">
                Termos de Uso & Garantia
              </Link>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-slate-400">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-emerald-600" />
              <span>Ambiente Seguro com tecnologia Mercado Pago e Panda Video. Proteção integral de dados LGPD.</span>
            </div>
            <span>© {new Date().getFullYear()} Nutrindo em Casa. Suporte: (41) 98492-6020</span>
          </div>

          <p className="text-center text-[10px] sm:text-[11px] text-slate-400 leading-relaxed">
            LAIS VIEIRA DE LIMA LELES LTDA • CNPJ 65.024.114/0001-17 • Rua Dom Pedro I, 1013, Água Verde, Curitiba/PR • Responsável técnica: Dra. Laís Leles (CRN-8 18878)
          </p>

        </div>
      </footer>

      {/* ===================================================================== */}
      {/* 10. BOTÃO FLUTUANTE DE DÚVIDAS VIA WHATSAPP (COMPACTO NO MOBILE) */}
      {/* ===================================================================== */}
      <div className="fixed bottom-3.5 right-3.5 sm:bottom-6 sm:right-6 z-40">
        <a
          href="https://wa.me/5541984926020?text=Ol%C3%A1!%20Tenho%20d%C3%BAvidas%20sobre%20o%20m%C3%A9todo%20Nutrindo%20em%20Casa."
          target="_blank"
          rel="noopener noreferrer"
          className="group flex items-center gap-2.5 bg-emerald-600 hover:bg-emerald-700 text-white p-2.5 sm:px-4 sm:py-3 rounded-full shadow-2xl transition-all duration-300 hover:scale-105 active:scale-95 border border-emerald-400/40"
          title="Fale com a nossa equipe via WhatsApp: (41) 98492-6020"
        >
          {/* ÍCONE COM BADGE PULSANTE */}
          <div className="relative flex items-center justify-center">
            <span className="absolute -top-1 -right-1 flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-amber-400"></span>
            </span>
            <MessageCircle className="h-5 w-5 fill-white/20 stroke-white" />
          </div>

          <div className="hidden sm:block text-left pr-1">
            <span className="text-[10px] font-bold text-emerald-100 block uppercase leading-none">
              Dúvidas sobre o método?
            </span>
            <span className="text-xs font-extrabold leading-tight block">
              Fale com a equipe • (41) 98492-6020
            </span>
          </div>
        </a>
      </div>

    </div>
  );
}

// Ícone auxiliar de prancheta
function ClipboardCheckIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect width="8" height="4" x="8" y="2" rx="1" ry="1"/>
      <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/>
      <path d="m9 14 2 2 4-4"/>
    </svg>
  );
}