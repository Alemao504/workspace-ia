import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface NotaFiscal {
    id: Id;
    dataEmissao: Time;
    status: StatusNotaFiscal;
    cnpjPrestador: string;
    descricao: string;
    valor: bigint;
    cnpjTomador: string;
    dataVencimento?: Time;
    numero: string;
    clienteId: Id;
    tipoNota: TipoNota;
}
export type Verified = string;
export type Time = bigint;
export interface ProcessamentoCNPJ {
    cnpj: string;
    dadosReceita: string;
    validadoEm: Time;
}
export interface ObrigacaoFiscal {
    id: Id;
    status: StatusObrigacaoFiscal;
    valor: bigint;
    competencia: string;
    tipo: TipoObrigacao;
    dataVencimento: Time;
    codigoPagamento?: string;
    clienteId: Id;
}
export interface ObrigacaoFiscalInput {
    status: StatusObrigacaoFiscal;
    valor: bigint;
    competencia: string;
    tipo: TipoObrigacao;
    dataVencimento: Time;
    codigoPagamento?: string;
    clienteId: Id;
}
export interface ClienteInput {
    status: StatusCliente;
    tipoPessoa: TipoPessoa;
    email: string;
    regimeTributario: RegimeTributario;
    cpfCnpj: {
        __kind__: "cpf";
        cpf: Verified;
    } | {
        __kind__: "cnpj";
        cnpj: Verified;
    };
    saudeFinanceira: SaudeFinanceira;
    razaoSocial: string;
    endereco: string;
    telefone: string;
}
export interface AlertaInput {
    titulo: string;
    descricao: string;
    tipo: TipoAlerta;
    severity: Severity;
    clienteId: Id;
}
export interface Alerta {
    id: Id;
    resolvido: boolean;
    titulo: string;
    descricao: string;
    createdAt: Time;
    tipo: TipoAlerta;
    severity: Severity;
    clienteId: Id;
}
export type Id = bigint;
export interface Cliente {
    id: Id;
    status: StatusCliente;
    tipoPessoa: TipoPessoa;
    dataCreatedAt: Time;
    faturamentoMesAtual: bigint;
    email: string;
    ultimaAcao: Time;
    regimeTributario: RegimeTributario;
    faturamentoAnoAtual: bigint;
    cpfCnpj: {
        __kind__: "cpf";
        cpf: Verified;
    } | {
        __kind__: "cnpj";
        cnpj: Verified;
    };
    saudeFinanceira: SaudeFinanceira;
    razaoSocial: string;
    endereco: string;
    telefone: string;
    limiteAnualRegime: bigint;
}
export interface NotaFiscalInput {
    dataEmissao: Time;
    status: StatusNotaFiscal;
    cnpjPrestador: string;
    descricao: string;
    valor: bigint;
    cnpjTomador: string;
    dataVencimento?: Time;
    numero: string;
    clienteId: Id;
    tipoNota: TipoNota;
}
export interface UserProfile {
    name: string;
    role: string;
    email: string;
}
export enum RegimeTributario {
    mei = "mei",
    irpf = "irpf",
    lucroPresumido = "lucroPresumido",
    simplesNacional = "simplesNacional",
    lucroReal = "lucroReal"
}
export enum SaudeFinanceira {
    alerta = "alerta",
    critico = "critico",
    regular = "regular"
}
export enum Severity {
    aviso = "aviso",
    info = "info",
    critico = "critico"
}
export enum StatusCliente {
    prontoParaProcessar = "prontoParaProcessar",
    emProcessamento = "emProcessamento",
    finalizado = "finalizado",
    aguardandoDocumentos = "aguardandoDocumentos"
}
export enum StatusNotaFiscal {
    cancelada = "cancelada",
    atrasada = "atrasada",
    pendente = "pendente",
    autorizada = "autorizada",
    rejeitada = "rejeitada"
}
export enum StatusObrigacaoFiscal {
    atrasada = "atrasada",
    pendente = "pendente",
    paga = "paga",
    processando = "processando"
}
export enum TipoAlerta {
    limiteProximo = "limiteProximo",
    notaAtrasada = "notaAtrasada",
    documentoFaltante = "documentoFaltante",
    reformaTributaria = "reformaTributaria",
    erroProcessamento = "erroProcessamento",
    impostoVencido = "impostoVencido"
}
export enum TipoNota {
    cte = "cte",
    nfe = "nfe",
    nfse = "nfse"
}
export enum TipoObrigacao {
    cbs = "cbs",
    das = "das",
    gps = "gps",
    ibs = "ibs",
    iss = "iss",
    pis = "pis",
    csll = "csll",
    darf = "darf",
    fgts = "fgts",
    inss = "inss",
    irpj = "irpj",
    sefip = "sefip",
    esocial = "esocial",
    cofins = "cofins"
}
export enum TipoPessoa {
    pf = "pf",
    pj = "pj"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    atualizarCliente(id: Id, cliente: Cliente): Promise<void>;
    atualizarNotaFiscal(id: Id, nota: NotaFiscal): Promise<void>;
    atualizarObrigacaoFiscal(id: Id, obrigacao: ObrigacaoFiscal): Promise<void>;
    buscarClientePorId(id: Id): Promise<Cliente | null>;
    buscarNotaFiscalPorId(id: Id): Promise<NotaFiscal | null>;
    buscarObrigacaoFiscalPorId(id: Id): Promise<ObrigacaoFiscal | null>;
    buscarProcessamentoCNPJ(cnpj: string): Promise<ProcessamentoCNPJ | null>;
    criarAlerta(input: AlertaInput): Promise<Id>;
    criarCliente(clienteInput: ClienteInput): Promise<Id>;
    criarNotaFiscal(input: NotaFiscalInput): Promise<Id>;
    criarObrigacaoFiscal(input: ObrigacaoFiscalInput): Promise<Id>;
    filtrarClientesPorStatus(status: StatusCliente): Promise<Array<Cliente>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isAuthorizedAsAdmin(): Promise<boolean>;
    isCallerAdmin(): Promise<boolean>;
    listarAlertas(): Promise<Array<Alerta>>;
    listarAlertasPorCliente(clienteId: Id): Promise<Array<Alerta>>;
    listarClientes(): Promise<Array<Cliente>>;
    listarNotasAtrasadas(): Promise<Array<NotaFiscal>>;
    listarNotasPorCliente(clienteId: Id): Promise<Array<NotaFiscal>>;
    listarObrigacoesAtrasadas(): Promise<Array<ObrigacaoFiscal>>;
    listarObrigacoesPorCliente(clienteId: Id): Promise<Array<ObrigacaoFiscal>>;
    pesquisarClientesPorNome(nome: string): Promise<Array<Cliente>>;
    resolverAlerta(id: Id): Promise<void>;
    salvarProcessamentoCNPJ(cnpj: string, dadosReceita: string): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
}
