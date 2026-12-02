/**
 * Textos dos documentos legais da plataforma e a lista dos documentos de aceite obrigatório.
 * ATENÇÃO: ao alterar qualquer texto daqui (ou dos Termos de Uso em app/termos), suba TERMOS_VERSAO em lib/termos.ts:
 * todos os clientes voltam a ver a tela de aceite no próximo acesso.
 *
 * Em cada seção, um texto simples é um parágrafo e uma lista de textos é uma lista com marcadores.
 * Trechos entre ** ** aparecem em negrito.
 */

export type Bloco = string | string[];

export interface SecaoDocumento {
  titulo: string;
  blocos: Bloco[];
}

export interface DocumentoLegal {
  titulo: string;
  tituloPagina: string;
  descricaoPagina: string;
  selo: string;
  introducao?: string[];
  secoes: SecaoDocumento[];
  rodape?: string;
}

/** Os documentos que o cliente precisa ler e aceitar, na ordem em que aparecem na tela de aceite. */
export const DOCUMENTOS_ACEITE = [
  {
    id: "termos",
    titulo: "Termos de Uso e Contratação",
    descricao: "Regras de contratação, pagamentos, renovação automática, cancelamentos e utilização da plataforma.",
    href: "/termos",
    frase: "termos de uso e contratação",
  },
  {
    id: "privacidade",
    titulo: "Política de Privacidade",
    descricao: "Como coletamos, utilizamos, armazenamos e protegemos seus dados e os dados da criança.",
    href: "/privacidade",
    frase: "política de privacidade",
  },
  {
    id: "tcle",
    titulo: "TCLE de Telenutrição",
    descricao: "Informações sobre o atendimento nutricional online, suas possibilidades e limitações.",
    href: "/tcle-telenutricao",
    frase: "TCLE de telenutrição",
  },
  {
    id: "consentimento",
    titulo: "Consentimento para dados da criança",
    descricao: "Autorização, como responsável legal, para o tratamento dos dados pessoais e de saúde da criança.",
    href: "/consentimento-dados",
    frase: "consentimento para tratamento dos dados pessoais da criança",
  },
] as const;

export type IdDocumento = (typeof DOCUMENTOS_ACEITE)[number]["id"];

// ---------------------------------------------------------------------------
// POLÍTICA DE PRIVACIDADE
// ---------------------------------------------------------------------------
export const POLITICA_PRIVACIDADE: DocumentoLegal = {
  titulo: "Política de Privacidade",
  tituloPagina: "Política de Privacidade • Nutrindo em Casa",
  descricaoPagina:
    "Como o Nutrindo em Casa coleta, utiliza, armazena, compartilha e protege os dados pessoais das famílias e das crianças atendidas, conforme a LGPD.",
  selo: "Conformidade com a LGPD (Lei nº 13.709/2018)",
  introducao: [
    "Nutrindo em Casa • por Laís Leles.",
  ],
  secoes: [
    {
      titulo: "1. Apresentação",
      blocos: [
        "O Nutrindo em Casa valoriza a privacidade e a proteção dos dados pessoais de seus usuários, especialmente das crianças atendidas pela plataforma.",
        "Esta Política de Privacidade explica como coletamos, utilizamos, armazenamos, compartilhamos e protegemos informações pessoais durante a utilização da plataforma e a prestação dos serviços nutricionais.",
        "O tratamento de dados observa a Lei nº 13.709/2018 (Lei Geral de Proteção de Dados Pessoais – LGPD), as normas profissionais aplicáveis e demais disposições legais.",
      ],
    },
    {
      titulo: "2. Quem é responsável pelo tratamento dos dados?",
      blocos: [
        [
          "**Controladora:** LAIS VIEIRA DE LIMA LELES LTDA",
          "**CNPJ:** 65.024.114/0001-17",
          "**Nome fantasia:** Nutricionista Laís Leles",
          "**Endereço:** Rua Dom Pedro I, nº 1013, Cond. Green Valley, Água Verde, Curitiba/PR, CEP 80620-130.",
          "**Contato:** metodonutrindoemcasa@gmail.com.",
        ],
        "A empresa define as finalidades e os meios de tratamento dos dados necessários à operação da plataforma e à prestação dos serviços.",
        "A nutricionista responsável realiza o tratamento de informações clínicas no exercício de sua atividade profissional, observadas as normas de sigilo e documentação profissional.",
        "O canal de contato acima poderá ser utilizado para solicitações relacionadas à privacidade e à proteção de dados pessoais.",
      ],
    },
    {
      titulo: "3. Quais dados podemos coletar?",
      blocos: [
        "**3.1. Dados dos pais ou responsáveis**",
        [
          "Nome completo;",
          "CPF, quando necessário;",
          "E-mail;",
          "Telefone;",
          "Dados de cadastro e autenticação;",
          "Informações de pagamento e histórico de contratação;",
          "Registros de aceite dos documentos contratuais.",
        ],
        "**3.2. Dados da criança**",
        [
          "Nome e data de nascimento;",
          "Histórico alimentar;",
          "Preferências e dificuldades alimentares;",
          "Informações sobre seletividade alimentar;",
          "Histórico de saúde e desenvolvimento;",
          "Diagnósticos e informações clínicas fornecidas pela família;",
          "Alergias e intolerâncias;",
          "Medicamentos e tratamentos informados;",
          "Informações antropométricas;",
          "Registros de evolução e acompanhamento;",
          "Respostas de questionários e anamneses.",
        ],
        "Essas informações poderão constituir dados pessoais sensíveis, especialmente quando relacionadas à saúde.",
        "**3.3. Dados técnicos**",
        [
          "Endereço IP;",
          "Data e horário de acesso;",
          "Informações do navegador e dispositivo;",
          "Registros de autenticação;",
          "Informações necessárias à segurança e prevenção de fraudes.",
        ],
        "A coleta será limitada ao necessário para as finalidades informadas.",
      ],
    },
    {
      titulo: "4. Para que utilizamos os dados?",
      blocos: [
        "Os dados poderão ser utilizados para:",
        [
          "a) Criar e administrar contas de usuários;",
          "b) Realizar o cadastro da criança e do responsável;",
          "c) Elaborar anamneses e avaliações nutricionais;",
          "d) Realizar consultas e acompanhamento nutricional;",
          "e) Elaborar planos alimentares e orientações individualizadas;",
          "f) Registrar evolução, metas e informações clínicas;",
          "g) Disponibilizar materiais educativos e funcionalidades contratadas;",
          "h) Processar pagamentos, cobranças e renovações;",
          "i) Enviar comunicações administrativas e informações sobre o serviço;",
          "j) Atender solicitações dos titulares;",
          "k) Cumprir obrigações legais, regulatórias e profissionais;",
          "l) Proteger a segurança da plataforma e prevenir fraudes;",
          "m) Exercer direitos em processos judiciais, administrativos ou arbitrais, quando necessário.",
        ],
        "Não utilizamos dados clínicos das crianças para publicidade comportamental, comercialização de cadastros ou venda de informações pessoais.",
      ],
    },
    {
      titulo: "5. Bases legais do tratamento",
      blocos: [
        "O tratamento de dados poderá ocorrer com fundamento nas hipóteses legais previstas na LGPD, conforme a finalidade e a natureza das informações.",
        "Poderão ser utilizadas, quando aplicáveis:",
        [
          "Execução de contrato ou procedimentos preliminares relacionados à contratação;",
          "Cumprimento de obrigação legal ou regulatória;",
          "Tutela da saúde, nos procedimentos realizados por profissionais ou serviços de saúde;",
          "Consentimento específico e destacado, quando essa for a base legal adequada;",
          "Exercício regular de direitos;",
          "Proteção da vida ou da incolumidade física, nas hipóteses legalmente previstas.",
        ],
        "O tratamento de dados pessoais de crianças observará seu melhor interesse e os requisitos específicos do artigo 14 da LGPD.",
        "Quando utilizado o consentimento como base legal para dados pessoais de crianças, será solicitado consentimento específico e em destaque de pelo menos um dos pais ou responsável legal.",
        "A utilização de outras bases legais para dados de crianças e adolescentes observará a interpretação da ANPD e a prevalência do melhor interesse.",
      ],
    },
    {
      titulo: "6. Acesso às informações clínicas",
      blocos: [
        "As informações clínicas serão acessadas pela nutricionista responsável e por profissionais da equipe previamente autorizados, desde que o acesso seja necessário às atividades relacionadas ao acompanhamento.",
        "A autorização não representa acesso irrestrito a todos os dados.",
        "Serão adotadas medidas para limitar o acesso conforme as funções e responsabilidades de cada integrante da equipe.",
        "Os profissionais autorizados deverão observar o sigilo, a confidencialidade e as obrigações éticas e legais aplicáveis.",
        "Prestadores de serviços tecnológicos poderão ter acesso a informações estritamente necessárias à execução de suas atividades, conforme suas funções e obrigações de segurança e confidencialidade.",
        "O desenvolvedor da plataforma não deverá ter acesso rotineiro ao conteúdo dos prontuários ou informações clínicas. Eventual acesso técnico excepcional deverá ser limitado, justificado, controlado e registrado, quando tecnicamente possível.",
      ],
    },
    {
      titulo: "7. Fotos, vídeos e registros da criança",
      blocos: [
        "O Nutrindo em Casa reconhece a natureza especialmente protegida de imagens, vídeos e demais registros que possam identificar uma criança ou revelar informações sobre sua saúde.",
        "O envio de fotografias e vídeos de crianças para avaliação clínica deverá observar as normas profissionais aplicáveis à telenutrição.",
        "Em razão das restrições previstas na Resolução CFN nº 760/2023, a plataforma não utilizará o envio de imagens, vídeos, áudios ou capturas de tela que envolvam dados pessoais e sensíveis como forma de compartilhamento na assistência por telenutrição enquanto não houver validação regulatória específica para a funcionalidade.",
        "Os registros de evolução poderão ser realizados por meios escritos e outros formatos compatíveis com as normas profissionais.",
        "A empresa não utilizará imagens ou vídeos de crianças para publicidade, redes sociais, depoimentos ou divulgação institucional sem autorização específica e juridicamente adequada, observando sempre o melhor interesse da criança.",
      ],
    },
    {
      titulo: "8. Compartilhamento de dados",
      blocos: [
        "Os dados poderão ser compartilhados, estritamente quando necessário, com:",
        [
          "Mercado Pago, para processamento de pagamentos;",
          "Provedores de hospedagem e infraestrutura da plataforma;",
          "Serviços de e-mail e comunicação;",
          "Google, quando utilizado para autenticação, agenda e videoconferência;",
          "Profissionais autorizados da equipe assistencial;",
          "Autoridades públicas, mediante obrigação legal ou determinação válida.",
        ],
        "Os prestadores deverão utilizar os dados de acordo com suas funções e obrigações contratuais e legais.",
        "A empresa não vende dados pessoais nem disponibiliza cadastros para publicidade de terceiros.",
        "O compartilhamento internacional de dados, quando existente, observará os requisitos legais aplicáveis.",
      ],
    },
    {
      titulo: "9. Armazenamento e prazos de conservação",
      blocos: [
        "Os dados serão armazenados pelo período necessário ao cumprimento das finalidades informadas, observadas as obrigações legais, regulatórias, profissionais e contratuais.",
        "O prontuário nutricional e os documentos produzidos no atendimento serão conservados conforme as normas profissionais aplicáveis, especialmente a Resolução CFN nº 594/2017 e a legislação pertinente.",
        "Dados de pagamento, documentos fiscais e registros administrativos poderão ser conservados pelo prazo necessário ao cumprimento das obrigações legais e fiscais.",
        "Dados de cadastro, autenticação e registros técnicos serão conservados conforme sua finalidade, necessidade e prazos legais aplicáveis.",
        "Encerrada a finalidade do tratamento, os dados serão eliminados, anonimizados ou conservados nas hipóteses autorizadas pela LGPD.",
        "A exclusão da conta não implica necessariamente a eliminação imediata do prontuário ou de documentos que devam ser conservados por obrigação legal ou profissional.",
      ],
    },
    {
      titulo: "10. Segurança da informação",
      blocos: [
        "São adotadas ou deverão ser adotadas medidas técnicas e administrativas adequadas para proteger os dados contra acessos não autorizados, perda, destruição, alteração ou divulgação indevida.",
        "Entre as medidas de segurança previstas estão:",
        [
          "Controle de acesso por autenticação;",
          "Restrição de permissões conforme a função;",
          "Proteção das credenciais;",
          "Uso de conexões seguras;",
          "Rotinas de backup;",
          "Atualização de sistemas;",
          "Gestão de acessos de profissionais e prestadores;",
          "Procedimentos para identificação e tratamento de incidentes.",
        ],
        "Nenhum ambiente digital é absolutamente livre de riscos. Caso ocorra incidente de segurança que possa acarretar risco ou dano relevante aos titulares, serão adotadas as providências legais de comunicação e mitigação.",
      ],
    },
    {
      titulo: "11. Direitos dos titulares",
      blocos: [
        "O responsável legal, no exercício dos direitos da criança, poderá solicitar:",
        [
          "Confirmação da existência de tratamento;",
          "Acesso aos dados;",
          "Correção de informações incompletas ou desatualizadas;",
          "Informações sobre compartilhamento;",
          "Anonimização, bloqueio ou eliminação de dados excessivos ou tratados irregularmente;",
          "Portabilidade, quando aplicável;",
          "Eliminação de dados tratados com consentimento, ressalvadas as hipóteses legais de conservação;",
          "Revogação do consentimento, quando essa for a base legal utilizada;",
          "Informações sobre as consequências da negativa de consentimento.",
        ],
        "As solicitações poderão ser encaminhadas para metodonutrindoemcasa@gmail.com.",
        "A empresa poderá solicitar informações necessárias para confirmar a identidade e a legitimidade do solicitante, preservando a segurança dos dados da criança.",
      ],
    },
    {
      titulo: "12. Cookies e tecnologias de rastreamento",
      blocos: [
        "A plataforma poderá utilizar cookies e tecnologias semelhantes para autenticação, manutenção de sessões, segurança, funcionamento e melhoria da experiência do usuário.",
        "Cookies não essenciais, quando utilizados, deverão observar as exigências legais de transparência e escolha do usuário.",
        "As informações sobre categorias de cookies, finalidades e mecanismos de gerenciamento serão apresentadas em aviso próprio, quando aplicável.",
      ],
    },
    {
      titulo: "13. Alterações desta política",
      blocos: [
        "Esta Política poderá ser atualizada para refletir mudanças legais, técnicas ou operacionais.",
        "As alterações relevantes serão comunicadas aos usuários pelos canais disponíveis na plataforma.",
        "A versão vigente estará disponível para consulta.",
      ],
    },
    {
      titulo: "14. Contato",
      blocos: [
        "Para dúvidas, solicitações e exercício de direitos relacionados à proteção de dados:",
        [
          "**E-mail:** metodonutrindoemcasa@gmail.com",
          "**Controladora:** LAIS VIEIRA DE LIMA LELES LTDA",
          "**CNPJ:** 65.024.114/0001-17.",
        ],
        "O canal também poderá receber comunicações destinadas ao encarregado, caso formalmente indicado pela empresa.",
      ],
    },
  ],
};

// ---------------------------------------------------------------------------
// TCLE DE TELENUTRIÇÃO
// ---------------------------------------------------------------------------
export const TCLE_TELENUTRICAO: DocumentoLegal = {
  titulo: "Termo de Consentimento Livre e Esclarecido para Telenutrição",
  tituloPagina: "TCLE de Telenutrição • Nutrindo em Casa",
  descricaoPagina:
    "Termo de Consentimento Livre e Esclarecido para o atendimento nutricional por telenutrição na plataforma Nutrindo em Casa.",
  selo: "Atendimento nutricional online",
  introducao: ["**Profissional responsável:** Laís Leles – Nutricionista, CRN-8 18878."],
  secoes: [
    {
      titulo: "1. Objetivo do atendimento",
      blocos: [
        "Declaro que fui informado(a) de que o acompanhamento nutricional será realizado por meio de tecnologias de informação e comunicação, incluindo consultas por videoconferência, formulários digitais, recursos de acompanhamento e materiais disponibilizados na plataforma Nutrindo em Casa.",
        "O atendimento tem como objetivo avaliar e acompanhar as necessidades nutricionais e alimentares da criança, podendo envolver estratégias de terapia alimentar, seletividade alimentar e orientação familiar.",
      ],
    },
    {
      titulo: "2. Possibilidades e limitações da telenutrição",
      blocos: [
        "Declaro estar ciente de que a telenutrição permite a realização de acompanhamento nutricional remoto, mas apresenta limitações em comparação ao atendimento presencial.",
        "Entre essas limitações estão:",
        [
          "Impossibilidade de realização direta de exame físico presencial;",
          "Dependência de conexão com a internet e recursos tecnológicos;",
          "Possibilidade de falhas de áudio, vídeo ou comunicação;",
          "Necessidade de informações fornecidas pelo responsável;",
          "Impossibilidade de substituição de avaliações presenciais quando clinicamente necessárias.",
        ],
        "A nutricionista poderá recomendar atendimento presencial ou encaminhamento a outro profissional sempre que considerar necessário.",
      ],
    },
    {
      titulo: "3. Responsabilidade pelas informações",
      blocos: [
        "Comprometo-me a fornecer informações verdadeiras, completas e atualizadas sobre a saúde, alimentação, desenvolvimento, alergias, medicamentos e histórico clínico da criança.",
        "Também me comprometo a comunicar alterações relevantes durante o acompanhamento.",
        "Compreendo que informações incompletas ou incorretas podem comprometer a avaliação e as orientações profissionais.",
      ],
    },
    {
      titulo: "4. Participação da família",
      blocos: [
        "Estou ciente de que a participação do responsável é fundamental para o desenvolvimento do acompanhamento.",
        "Comprometo-me a participar das consultas, fornecer as informações solicitadas e aplicar as orientações de acordo com as possibilidades e necessidades da criança, respeitando seus limites e bem-estar.",
      ],
    },
    {
      titulo: "5. Privacidade e confidencialidade",
      blocos: [
        "Estou ciente de que as informações compartilhadas durante o atendimento serão tratadas de forma confidencial, observando o sigilo profissional e a legislação de proteção de dados.",
        "As consultas serão realizadas pelo Google Meet ou por ferramenta equivalente, sem gravação.",
        "Compreendo que não devo gravar, fotografar, capturar a tela ou reproduzir a consulta em áudio ou vídeo.",
        "A nutricionista e a equipe deverão preservar a confidencialidade das informações, conforme as normas profissionais e legais.",
      ],
    },
    {
      titulo: "6. Restrições sobre gravações e compartilhamento de imagens",
      blocos: [
        "Declaro estar ciente de que, conforme a Resolução CFN nº 760/2023, a telenutrição que envolva compartilhamento de dados pessoais e dados pessoais sensíveis não poderá ser gravada nem compartilhada em forma de áudios, imagens, vídeos ou capturas de tela, por ambas as partes.",
        "Assim, não realizarei gravações, capturas de tela ou compartilhamentos da consulta.",
        "O envio de fotografias e vídeos da criança vinculados à assistência nutricional somente poderá ocorrer se houver compatibilidade com as normas profissionais aplicáveis e validação prévia da modalidade de compartilhamento.",
        "Enquanto essa compatibilidade não estiver confirmada, utilizarei os meios escritos disponibilizados pela plataforma para os registros de evolução.",
      ],
    },
    {
      titulo: "7. Ausência de garantia de resultados",
      blocos: [
        "Compreendo que a evolução alimentar é individual e depende de diversos fatores, incluindo características da criança, contexto familiar, condições clínicas e continuidade das estratégias.",
        "A nutricionista não garante resultados específicos ou prazos determinados para mudanças no comportamento alimentar.",
      ],
    },
    {
      titulo: "8. Situações de urgência",
      blocos: [
        "Estou ciente de que a plataforma não oferece atendimento de urgência ou emergência.",
        "Em situações de engasgo, reações alérgicas graves, desidratação ou outras intercorrências importantes, deverei procurar imediatamente um serviço de saúde.",
      ],
    },
    {
      titulo: "9. Ciência e concordância",
      blocos: [
        "Declaro que recebi informações suficientes sobre a modalidade de atendimento, suas possibilidades, limitações e fragilidades.",
        "Tive oportunidade de esclarecer minhas dúvidas e concordo com a realização do acompanhamento nutricional por telenutrição, em benefício da criança identificada neste documento.",
        "Declaro que este consentimento se refere à modalidade de atendimento profissional e não substitui os documentos específicos relativos à proteção de dados pessoais.",
        [
          "**Aceite eletrônico:** ao marcar a caixa correspondente na tela de aceite, o responsável legal declara concordar com a realização do atendimento por telenutrição.",
          "**Nutricionista responsável:** Laís Leles – CRN-8 18878.",
          "**Registro eletrônico:** versão do documento, data, horário e identificação da manifestação de concordância.",
        ],
      ],
    },
  ],
};

// ---------------------------------------------------------------------------
// CONSENTIMENTO PARA TRATAMENTO DE DADOS PESSOAIS DA CRIANÇA
// ---------------------------------------------------------------------------
export const CONSENTIMENTO_DADOS: DocumentoLegal = {
  titulo: "Termo de Ciência e Consentimento para Tratamento de Dados Pessoais",
  tituloPagina: "Consentimento para dados da criança • Nutrindo em Casa",
  descricaoPagina:
    "Autorização e consentimento do responsável legal para o tratamento dos dados pessoais da criança na plataforma Nutrindo em Casa.",
  selo: "Dados pessoais da criança (LGPD, art. 14)",
  secoes: [
    {
      titulo: "1. Identificação",
      blocos: [
        [
          "**Controladora:** LAIS VIEIRA DE LIMA LELES LTDA",
          "**CNPJ:** 65.024.114/0001-17",
          "**E-mail para assuntos de privacidade:** metodonutrindoemcasa@gmail.com.",
        ],
      ],
    },
    {
      titulo: "2. Informações sobre o tratamento",
      blocos: [
        "Declaro que fui informado(a) de que a utilização do Nutrindo em Casa poderá envolver o tratamento de dados pessoais meus e da criança sob minha responsabilidade.",
        "Esses dados poderão incluir informações cadastrais, dados de identificação, histórico alimentar, informações clínicas, diagnósticos, alergias, medicamentos, informações de saúde, respostas de anamnese, registros de evolução e informações necessárias ao acompanhamento nutricional.",
        "Reconheço que determinadas informações constituem dados pessoais sensíveis, conforme a LGPD.",
      ],
    },
    {
      titulo: "3. Finalidades",
      blocos: [
        "Os dados poderão ser utilizados para:",
        [
          "a) Cadastro e identificação da família;",
          "b) Avaliação nutricional e preenchimento de anamnese;",
          "c) Prestação de serviços de nutrição;",
          "d) Elaboração e atualização de orientações individualizadas;",
          "e) Registro e acompanhamento da evolução alimentar;",
          "f) Comunicação com o responsável;",
          "g) Cumprimento de obrigações legais e profissionais;",
          "h) Proteção da segurança da plataforma e exercício regular de direitos.",
        ],
      ],
    },
    {
      titulo: "4. Acesso pela equipe",
      blocos: [
        "Estou ciente de que as informações clínicas da criança poderão ser acessadas pela nutricionista responsável e por profissionais da equipe previamente autorizados, desde que esse acesso seja necessário às atividades assistenciais.",
        "O acesso será limitado às atribuições de cada profissional e sujeito ao dever de confidencialidade e sigilo.",
        "Os profissionais deverão utilizar as informações exclusivamente para as finalidades relacionadas ao acompanhamento, sendo vedada sua utilização pessoal, comercial ou publicitária.",
        "A identificação dos profissionais autorizados e suas respectivas funções deverá estar disponível ao responsável, conforme a estrutura efetiva da equipe.",
      ],
    },
    {
      titulo: "5. Compartilhamento com prestadores de serviços",
      blocos: [
        "Estou ciente de que dados poderão ser tratados por prestadores de serviços tecnológicos, incluindo hospedagem, processamento de pagamentos, e-mail, agenda e videoconferência, quando necessário à operação da plataforma.",
        "Esses prestadores deverão observar suas obrigações legais e contratuais de proteção de dados.",
      ],
    },
    {
      titulo: "6. Bases legais",
      blocos: [
        "O tratamento poderá ocorrer com fundamento nas bases legais aplicáveis da LGPD, incluindo execução contratual, cumprimento de obrigações legais, tutela da saúde, exercício regular de direitos e consentimento específico, quando cabível.",
        "O tratamento de dados de crianças observará o melhor interesse e as exigências do artigo 14 da LGPD.",
      ],
    },
    {
      titulo: "7. Manifestação específica de consentimento",
      blocos: [
        "Quando o consentimento for utilizado como base legal para determinada operação de tratamento, manifesto minha concordância específica, livre, informada e inequívoca, na qualidade de responsável legal, para o tratamento dos dados pessoais da criança nas finalidades claramente informadas neste documento.",
        "Estou ciente de que este consentimento não autoriza a utilização dos dados para publicidade, comercialização, divulgação de informações clínicas ou finalidades incompatíveis com o acompanhamento.",
        "A negativa ou revogação do consentimento não impedirá tratamentos que possuam outra base legal válida, desde que observados os direitos do titular e a legislação aplicável.",
      ],
    },
    {
      titulo: "8. Direitos do titular",
      blocos: [
        "Estou ciente de que poderei solicitar, conforme aplicável:",
        [
          "Acesso aos dados;",
          "Correção de informações;",
          "Informações sobre compartilhamento;",
          "Anonimização, bloqueio ou eliminação de dados excessivos ou tratados irregularmente;",
          "Portabilidade, quando aplicável;",
          "Revogação do consentimento;",
          "Eliminação de dados tratados com consentimento, ressalvadas as hipóteses legais de conservação.",
        ],
        "As solicitações poderão ser realizadas pelo e-mail metodonutrindoemcasa@gmail.com.",
        "A revogação do consentimento não invalida tratamentos realizados anteriormente de forma lícita nem impede a conservação de dados nas hipóteses legalmente autorizadas.",
      ],
    },
    {
      titulo: "9. Conservação das informações",
      blocos: [
        "Os dados serão armazenados pelo tempo necessário às finalidades do tratamento, respeitando as obrigações legais, regulatórias, profissionais e de documentação clínica.",
        "A solicitação de exclusão da conta não implicará eliminação automática de documentos que devam ser conservados por obrigação legal ou profissional.",
      ],
    },
    {
      titulo: "10. Declaração do responsável",
      blocos: [
        "Declaro que tive acesso à Política de Privacidade do Nutrindo em Casa, compreendi as informações apresentadas e pude esclarecer minhas dúvidas.",
        "Declaro que possuo legitimidade para representar a criança identificada neste documento e manifestar as autorizações cabíveis em seu benefício.",
        [
          "**Manifestação eletrônica:** ao marcar a caixa correspondente na tela de aceite, o responsável legal manifesta sua concordância com este termo.",
          "**Registro de aceite:** versão, data, horário e identificação do responsável.",
        ],
      ],
    },
  ],
  rodape:
    "Importante: este documento não substitui a Política de Privacidade, o contrato de prestação de serviços ou o TCLE de Telenutrição. Também não constitui autorização para uso de imagem, gravação ou divulgação pública da criança.",
};
