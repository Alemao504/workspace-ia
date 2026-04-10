import type React from "react";
import { createContext, useContext, useState } from "react";

export type PageType =
  | "dashboard"
  | "irpf"
  | "empresas"
  | "simplesnacional"
  | "lucropresumido"
  | "notas"
  | "ctemdfe"
  | "certificado"
  | "clientes"
  | "clienteDetalhe"
  | "clienteModulo"
  | "relatorios"
  | "configuracoes"
  | "escritaFiscal"
  | "obrigacoes"
  | "livros"
  | "balanco"
  | "sped"
  | "folha"
  | "auditoria"
  | "backup"
  | "esocialDarf"
  | "conciliacao"
  | "gerenciadorDocs"
  | "gerenciadorAvancado"
  | "editorPDF"
  | "editorWord"
  | "daialGIB"
  | "daialSemiAuto"
  | "daialVoz"
  | "daialAprendizado"
  | "centroConhecimento"
  | "portalCliente"
  | "planos"
  | "pagamentos"
  | "pix"
  | "administracao"
  | "agenda"
  | "painelMaster"
  | "painelFlags"
  | "painelCupons"
  | "painelHardware"
  | "painelSuporte"
  | "painelBackup"
  | "painelRemoto"
  | "workflowLote"
  | "painelConfig"
  | "monitoramentoCND"
  | "auditoriaIA"
  | "automacaoIA"
  | "notificacoes"
  | "whiteLabel"
  | "ajuda"
  | "lancamentoNormal"
  | "lancamentoMassa"
  | "consultaLancamentos"
  | "dashboardContabil"
  | "classificacaoDVA"
  | "gruposHistoricos"
  | "tabelasSimples"
  | "emissaoNFSe"
  | "lancamentoPadrao";

// ─── Interfaces de domínio contábil ───────────────────────────────────────────

export interface LancamentoContabil {
  id: string;
  data: string;
  nLote: string;
  nLancamento: string;
  contaDebito: string;
  contaCredito: string;
  centroCustoDebito: string;
  centroCustoCredito: string;
  historicoPadrao: string;
  historicoVariavel: string;
  valor: number;
  origem: "manual" | "importacao" | "ia";
  createdAt: string;
}

export interface GrupoHistorico {
  id: string;
  codigo: string;
  descricao: string;
  tipo: "receita" | "despesa" | "neutro";
}

export interface NFSeRascunho {
  id: string;
  status: "rascunho" | "enviado" | "cancelado" | "erro";
  prestadorCNPJ: string;
  tomadorNome: string;
  tomadorCNPJ: string;
  descricaoServico: string;
  valorServico: number;
  aliquota: number;
  issqn: number;
  createdAt: string;
}

// ─── Helpers de localStorage ──────────────────────────────────────────────────

const LS_KEYS = {
  lancamentos: "nina_lancamentos_contabeis",
  gruposHistoricos: "nina_grupos_historicos",
  nfseRascunhos: "nina_nfse_rascunhos",
} as const;

function lsGet<T>(key: string): T[] {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T[]) : [];
  } catch {
    return [];
  }
}

function lsSave<T extends { id: string }>(key: string, item: T): void {
  const list = lsGet<T>(key);
  const idx = list.findIndex((i) => i.id === item.id);
  if (idx >= 0) list[idx] = item;
  else list.push(item);
  localStorage.setItem(key, JSON.stringify(list));
}

function lsDelete(key: string, id: string): void {
  const list = lsGet<{ id: string }>(key).filter((i) => i.id !== id);
  localStorage.setItem(key, JSON.stringify(list));
}

// Lançamentos contábeis
export const getLancamentos = (): LancamentoContabil[] =>
  lsGet<LancamentoContabil>(LS_KEYS.lancamentos);

export const saveLancamento = (item: LancamentoContabil): void =>
  lsSave<LancamentoContabil>(LS_KEYS.lancamentos, item);

export const deleteLancamento = (id: string): void =>
  lsDelete(LS_KEYS.lancamentos, id);

// Grupos de históricos
export const getGruposHistoricos = (): GrupoHistorico[] =>
  lsGet<GrupoHistorico>(LS_KEYS.gruposHistoricos);

export const saveGrupoHistorico = (item: GrupoHistorico): void =>
  lsSave<GrupoHistorico>(LS_KEYS.gruposHistoricos, item);

export const deleteGrupoHistorico = (id: string): void =>
  lsDelete(LS_KEYS.gruposHistoricos, id);

// NFS-e rascunhos
export const getNFSeRascunhos = (): NFSeRascunho[] =>
  lsGet<NFSeRascunho>(LS_KEYS.nfseRascunhos);

export const saveNFSeRascunho = (item: NFSeRascunho): void =>
  lsSave<NFSeRascunho>(LS_KEYS.nfseRascunhos, item);

export const deleteNFSeRascunho = (id: string): void =>
  lsDelete(LS_KEYS.nfseRascunhos, id);

interface AppContextType {
  currentPage: PageType;
  setCurrentPage: (page: PageType) => void;
  activeClientId: bigint | null;
  setActiveClientId: (id: bigint | null) => void;
  activeModulo: string | null;
  setActiveModulo: (m: string | null) => void;
  navigateTo: (page: PageType, clientId?: bigint | null) => void;
}

const AppContext = createContext<AppContextType | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [currentPage, setCurrentPage] = useState<PageType>("dashboard");
  const [activeClientId, setActiveClientId] = useState<bigint | null>(null);
  const [activeModulo, setActiveModulo] = useState<string | null>(null);

  const navigateTo = (page: PageType, clientId?: bigint | null) => {
    setCurrentPage(page);
    if (clientId !== undefined) {
      setActiveClientId(clientId);
    }
  };

  return (
    <AppContext.Provider
      value={{
        currentPage,
        setCurrentPage,
        activeClientId,
        setActiveClientId,
        activeModulo,
        setActiveModulo,
        navigateTo,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useAppContext must be used within AppProvider");
  return ctx;
}
