// ─── Domain Types for N.I.N.A Workspace: AI ───────────────────────────────────
// These types are used throughout the app for localStorage-based data management

export type TipoPessoa = "pj" | "pf";

export const RegimeTributario = {
  simplesNacional: "simplesNacional",
  lucroPresumido: "lucroPresumido",
  lucroReal: "lucroReal",
  mei: "mei",
  irpf: "irpf",
} as const;
export type RegimeTributario =
  (typeof RegimeTributario)[keyof typeof RegimeTributario];

export const SaudeFinanceira = {
  regular: "regular",
  alerta: "alerta",
  critico: "critico",
} as const;
export type SaudeFinanceira =
  (typeof SaudeFinanceira)[keyof typeof SaudeFinanceira];

export const StatusCliente = {
  prontoParaProcessar: "prontoParaProcessar",
  aguardandoDocumentos: "aguardandoDocumentos",
  finalizado: "finalizado",
  inadimplente: "inadimplente",
  inativo: "inativo",
  emProcessamento: "emProcessamento",
} as const;
export type StatusCliente = (typeof StatusCliente)[keyof typeof StatusCliente];

export type CpfCnpj =
  | { __kind__: "cpf"; cpf: string }
  | { __kind__: "cnpj"; cnpj: string };

export interface Cliente {
  id: bigint;
  razaoSocial: string;
  tipoPessoa: TipoPessoa;
  cpfCnpj: CpfCnpj;
  regimeTributario: RegimeTributario;
  saudeFinanceira: SaudeFinanceira;
  status: StatusCliente;
  faturamentoMesAtual: bigint;
  faturamentoAnoAtual: bigint;
  limiteAnualRegime: bigint;
  email: string;
  telefone: string;
  endereco: string;
  dataCreatedAt: bigint;
  ultimaAcao: bigint;
}

export interface ClienteInput {
  razaoSocial: string;
  tipoPessoa: TipoPessoa;
  cpfCnpj: CpfCnpj;
  regimeTributario: RegimeTributario;
  email: string;
  telefone: string;
  endereco: string;
}

// StatusNotaFiscal — exported as both a const object (for runtime use) and a type
export const StatusNotaFiscal = {
  autorizada: "autorizada",
  pendente: "pendente",
  atrasada: "atrasada",
  rejeitada: "rejeitada",
  cancelada: "cancelada",
} as const;
export type StatusNotaFiscal =
  (typeof StatusNotaFiscal)[keyof typeof StatusNotaFiscal];

// TipoNota — exported as both a const object (for runtime use) and a type
export const TipoNota = {
  nfe: "nfe",
  nfse: "nfse",
  cte: "cte",
  nfce: "nfce",
  mdfe: "mdfe",
} as const;
export type TipoNota = (typeof TipoNota)[keyof typeof TipoNota];

export interface NotaFiscal {
  id: bigint;
  clienteId: bigint;
  numero: string;
  serie: string;
  dataEmissao: bigint;
  dataVencimento: bigint;
  valorTotal: bigint;
  status: StatusNotaFiscal;
  tipoNota: TipoNota;
  chaveAcesso: string;
  tomadorNome: string;
  tomadorCnpj: string;
  descricao: string;
}

export interface NotaFiscalInput {
  clienteId: bigint;
  numero: string;
  serie: string;
  dataVencimento: bigint;
  valorTotal: bigint;
  tipoNota: TipoNota;
  tomadorNome: string;
  tomadorCnpj: string;
  descricao: string;
}

export type StatusObrigacao =
  | "pendente"
  | "concluida"
  | "atrasada"
  | "cancelada";
export type TipoObrigacao =
  | "das"
  | "darf"
  | "gps"
  | "fgts"
  | "dirf"
  | "decred"
  | "sped"
  | "ecf"
  | "efd"
  | "eSocial"
  | "outro";

export interface ObrigacaoFiscal {
  id: bigint;
  clienteId: bigint;
  tipo: TipoObrigacao;
  descricao: string;
  dataVencimento: bigint;
  valor: bigint;
  status: StatusObrigacao;
  competencia: string;
}

export interface ObrigacaoFiscalInput {
  clienteId: bigint;
  tipo: TipoObrigacao;
  descricao: string;
  dataVencimento: bigint;
  valor: bigint;
  competencia: string;
}

export type NivelAlerta = "info" | "aviso" | "critico";

export interface Alerta {
  id: bigint;
  clienteId: bigint;
  nivel: NivelAlerta;
  titulo: string;
  mensagem: string;
  createdAt: bigint;
  resolvido: boolean;
}

export interface AlertaInput {
  clienteId: bigint;
  nivel: NivelAlerta;
  titulo: string;
  mensagem: string;
}
