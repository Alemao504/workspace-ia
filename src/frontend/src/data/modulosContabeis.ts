export interface ModuloContabil {
  id: string;
  label: string;
  icon: string;
  page: string | null;
  regimes: string[] | null;
  tipoPessoa?: string[];
  descricao: string;
  funcionalidades: string[];
  corIcon: string;
}

export const MODULOS_CONTABEIS: ModuloContabil[] = [
  {
    id: "irpf",
    label: "IRPF",
    icon: "FileText",
    page: "irpf",
    regimes: ["irpf"],
    tipoPessoa: ["pf"],
    descricao:
      "Declaração e cálculo do Imposto de Renda Pessoa Física, tabela 2026.",
    funcionalidades: [
      "Cálculo pela tabela progressiva 2026",
      "Declaração simplificada e completa",
      "Deduções: dependentes, saúde, educação",
      "Geração de DARF e relatório PDF",
      "Importação de informe de rendimentos",
    ],
    corIcon: "text-blue-500",
  },
  {
    id: "simplesNacional",
    label: "Simples Nacional",
    icon: "Building2",
    page: "empresas",
    regimes: ["simplesNacional", "mei"],
    descricao: "Cálculo do DAS mensal com apuração por Anexo Simples Nacional.",
    funcionalidades: [
      "DAS real com Anexos I a V",
      "Sublimites estaduais automáticos",
      "Alerta de proximidade ao limite anual",
      "Geração de guia DAS para pagamento",
      "Histórico de competências e apurações",
    ],
    corIcon: "text-emerald-500",
  },
  {
    id: "lucroPresumido",
    label: "Lucro Presumido / IBS-CBS",
    icon: "BarChart3",
    page: "empresas",
    regimes: ["lucroPresumido", "lucroReal"],
    descricao:
      "Apuração pelo Lucro Presumido com IBS/CBS da Reforma Tributária 2026.",
    funcionalidades: [
      "IRPJ e CSLL pelo Lucro Presumido",
      "PIS, COFINS, IPI apuração mensal",
      "IBS e CBS conforme Reforma 2026",
      "DARF automático por tributo",
      "Comparativo Simples vs. Presumido",
    ],
    corIcon: "text-violet-500",
  },
  {
    id: "notas",
    label: "Notas Fiscais NF-e",
    icon: "Receipt",
    page: "notas",
    regimes: null,
    descricao: "Emissão, controle e monitoramento de NF-e com semáforo SEFAZ.",
    funcionalidades: [
      "Upload e parsing de XML NF-e",
      "Semáforo SEFAZ: Autorizada / Rejeitada / Pendente",
      "Emissão assistida por IA",
      "Exportação e impressão de DANFE",
      "Consulta de situação em tempo real",
    ],
    corIcon: "text-amber-500",
  },
  {
    id: "cte",
    label: "CT-e e MDF-e",
    icon: "Truck",
    page: null,
    regimes: null,
    descricao:
      "Conhecimento de Transporte Eletrônico e Manifesto de Documentos Fiscais.",
    funcionalidades: [
      "Upload e parsing de XML CT-e",
      "Manifesto MDF-e por viagem",
      "Controle de carga e romaneio",
      "Integração com transportadoras",
      "Transmissão preparada para SEFAZ",
    ],
    corIcon: "text-orange-500",
  },
  {
    id: "folha",
    label: "Folha de Pagamento",
    icon: "Users",
    page: "folha",
    regimes: null,
    descricao:
      "Processamento completo de folha: FGTS, INSS, IRRF, férias e 13º salário.",
    funcionalidades: [
      "Cálculo INSS, IRRF, FGTS mensal",
      "Férias proporcionais e 13º salário",
      "Horas extras e adicionais",
      "Geração de contracheque PDF",
      "eSocial e GFIP automáticos",
    ],
    corIcon: "text-cyan-500",
  },
  {
    id: "sped",
    label: "SPED ECD / ECF",
    icon: "Database",
    page: "sped",
    regimes: null,
    descricao:
      "Geração do SPED Contábil (ECD) e Fiscal (ECF) no layout Receita Federal.",
    funcionalidades: [
      "Geração de arquivo ECD (.txt)",
      "ECF com tabela de apuração",
      "Validação prévia de leiaute",
      "Importação e exportação de dados",
      "Histórico de transmissões",
    ],
    corIcon: "text-indigo-500",
  },
  {
    id: "obrigacoes",
    label: "Obrigações Acessórias",
    icon: "ClipboardList",
    page: "obrigacoes",
    regimes: null,
    descricao:
      "Controle de DCTF, EFD, DIRF, RAIS, CAGED com calendário automático.",
    funcionalidades: [
      "Calendário automático de vencimentos",
      "DCTF, EFD-Contribuições, DIRF",
      "RAIS e CAGED mensal",
      "Alertas 15 dias antes do prazo",
      "Geração de GNRE e DARE",
    ],
    corIcon: "text-red-500",
  },
  {
    id: "conciliacao",
    label: "Conciliação Bancária",
    icon: "ArrowLeftRight",
    page: null,
    regimes: null,
    descricao:
      "Importação de extrato OFX e conciliação automática com lançamentos.",
    funcionalidades: [
      "Importação de extrato OFX/CSV",
      "Conciliação automática por valor e data",
      "Painel de divergências por lançamento",
      "Relatório de saldo conciliado",
      "Integração com Open Banking (futuro)",
    ],
    corIcon: "text-teal-500",
  },
  {
    id: "livros",
    label: "Livros Contábeis",
    icon: "BookOpen",
    page: "livros",
    regimes: null,
    descricao:
      "Geração de Razão, Diário, Balancete, Balanço Patrimonial e DRE.",
    funcionalidades: [
      "Livro Razão por conta contábil",
      "Diário com lançamentos numerados",
      "Balancete mensal e anual",
      "Balanço Patrimonial e DRE",
      "Exportação em PDF e Excel",
    ],
    corIcon: "text-lime-600",
  },
  {
    id: "escritaFiscal",
    label: "Escrita Fiscal",
    icon: "FileSpreadsheet",
    page: "escritaFiscal",
    regimes: null,
    descricao: "Lançamentos de entradas e saídas com apuração de impostos.",
    funcionalidades: [
      "Lançamentos de entrada e saída",
      "Apuração de ICMS, IPI, PIS/COFINS",
      "Livro Fiscal Digital",
      "Geração de EFD automatizada",
      "Conciliação com emissão de notas",
    ],
    corIcon: "text-pink-500",
  },
  {
    id: "certificado",
    label: "Certificado Digital",
    icon: "Shield",
    page: null,
    regimes: null,
    descricao:
      "Gestão de certificados A1/A3 para assinatura e transmissão SEFAZ.",
    funcionalidades: [
      "Upload de certificado A1 (.pfx/.p12)",
      "Leitura de token A3 via componente local",
      "Alerta de vencimento com 30 dias",
      "Assinatura de NF-e e documentos",
      "Transmissão homologada para SEFAZ",
    ],
    corIcon: "text-green-600",
  },
  {
    id: "auditoria",
    label: "Auditoria Eletrônica",
    icon: "FileSearch",
    page: "auditoria",
    regimes: null,
    descricao:
      "Varredura automática de inconsistências e auditoria eletrônica.",
    funcionalidades: [
      "Varredura de inconsistências fiscais",
      "Cruzamento de informações NF x SPED",
      "Relatório de riscos tributários",
      "Histórico de auditorias por período",
      "IA Daial aponta divergências",
    ],
    corIcon: "text-rose-500",
  },
];

export type ModoOperacao = "manual" | "semi-auto" | "auto";

export const MODO_LABELS: Record<ModoOperacao, string> = {
  manual: "Manual",
  "semi-auto": "Semi-Auto",
  auto: "Auto",
};
