import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { sampleClientes } from "../data/sampleData";
import type {
  Alerta,
  AlertaInput,
  Cliente,
  ClienteInput,
  NotaFiscal,
  NotaFiscalInput,
  ObrigacaoFiscal,
  ObrigacaoFiscalInput,
  StatusCliente,
} from "../types/domain";

// ─── localStorage helpers ──────────────────────────────────────────────────────

const LS = {
  clientes: "nina_clientes",
  notas: "nina_notas",
  obrigacoes: "nina_obrigacoes",
  alertas: "nina_alertas",
} as const;

function lsGet<T>(key: string): T[] {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T[]) : [];
  } catch {
    return [];
  }
}

function lsSet<T>(key: string, data: T[]): void {
  localStorage.setItem(key, JSON.stringify(data));
}

function nextId(items: { id: string }[]): bigint {
  const max = items.reduce((m, i) => Math.max(m, Number(i.id)), 0);
  return BigInt(max + 1);
}

// ─── Serialization helpers (bigint <-> string for JSON) ──────────────────────

type Serialized<T> = { [K in keyof T]: T[K] extends bigint ? string : T[K] };

function serializeCliente(c: Cliente): Serialized<Cliente> {
  return {
    ...c,
    id: c.id.toString(),
    faturamentoMesAtual: c.faturamentoMesAtual.toString(),
    faturamentoAnoAtual: c.faturamentoAnoAtual.toString(),
    limiteAnualRegime: c.limiteAnualRegime.toString(),
    dataCreatedAt: c.dataCreatedAt.toString(),
    ultimaAcao: c.ultimaAcao.toString(),
  } as unknown as Serialized<Cliente>;
}

function deserializeCliente(c: Record<string, unknown>): Cliente {
  return {
    ...(c as unknown as Cliente),
    id: BigInt(c.id as string),
    faturamentoMesAtual: BigInt(c.faturamentoMesAtual as string),
    faturamentoAnoAtual: BigInt(c.faturamentoAnoAtual as string),
    limiteAnualRegime: BigInt(c.limiteAnualRegime as string),
    dataCreatedAt: BigInt(c.dataCreatedAt as string),
    ultimaAcao: BigInt(c.ultimaAcao as string),
  };
}

function serializeNota(n: NotaFiscal): Record<string, unknown> {
  return {
    ...n,
    id: n.id.toString(),
    clienteId: n.clienteId.toString(),
    dataEmissao: n.dataEmissao.toString(),
    dataVencimento: n.dataVencimento.toString(),
    valorTotal: n.valorTotal.toString(),
  };
}

function deserializeNota(n: Record<string, unknown>): NotaFiscal {
  return {
    ...(n as unknown as NotaFiscal),
    id: BigInt(n.id as string),
    clienteId: BigInt(n.clienteId as string),
    dataEmissao: BigInt(n.dataEmissao as string),
    dataVencimento: BigInt(n.dataVencimento as string),
    valorTotal: BigInt(n.valorTotal as string),
  };
}

function serializeObrigacao(o: ObrigacaoFiscal): Record<string, unknown> {
  return {
    ...o,
    id: o.id.toString(),
    clienteId: o.clienteId.toString(),
    dataVencimento: o.dataVencimento.toString(),
    valor: o.valor.toString(),
  };
}

function deserializeObrigacao(o: Record<string, unknown>): ObrigacaoFiscal {
  return {
    ...(o as unknown as ObrigacaoFiscal),
    id: BigInt(o.id as string),
    clienteId: BigInt(o.clienteId as string),
    dataVencimento: BigInt(o.dataVencimento as string),
    valor: BigInt(o.valor as string),
  };
}

function serializeAlerta(a: Alerta): Record<string, unknown> {
  return {
    ...a,
    id: a.id.toString(),
    clienteId: a.clienteId.toString(),
    createdAt: a.createdAt.toString(),
  };
}

function deserializeAlerta(a: Record<string, unknown>): Alerta {
  return {
    ...(a as unknown as Alerta),
    id: BigInt(a.id as string),
    clienteId: BigInt(a.clienteId as string),
    createdAt: BigInt(a.createdAt as string),
  };
}

// ─── Clientes ─────────────────────────────────────────────────────────────────

function getAllClientes(): Cliente[] {
  const raw = lsGet<Record<string, unknown>>(LS.clientes);
  if (raw.length === 0) {
    // seed with sample data on first load
    const serialized = sampleClientes.map(
      (c) => serializeCliente(c) as unknown as Record<string, unknown>,
    );
    lsSet(LS.clientes, serialized);
    return sampleClientes;
  }
  return raw.map(deserializeCliente);
}

export function useListarClientes() {
  return useQuery<Cliente[]>({
    queryKey: ["clientes"],
    queryFn: () => getAllClientes(),
  });
}

export function useBuscarClientePorId(id: bigint | null) {
  return useQuery<Cliente | null>({
    queryKey: ["cliente", id?.toString()],
    queryFn: () => {
      if (id === null) return null;
      return getAllClientes().find((c) => c.id === id) ?? null;
    },
    enabled: id !== null,
  });
}

export function usePesquisarClientes(nome: string) {
  return useQuery<Cliente[]>({
    queryKey: ["clientes", "search", nome],
    queryFn: () => {
      if (!nome.trim()) return [];
      const q = nome.toLowerCase();
      return getAllClientes().filter((c) =>
        c.razaoSocial.toLowerCase().includes(q),
      );
    },
    enabled: nome.trim().length > 0,
  });
}

export function useFiltrarClientesPorStatus(status: StatusCliente | null) {
  return useQuery<Cliente[]>({
    queryKey: ["clientes", "status", status],
    queryFn: () => {
      if (!status) return [];
      return getAllClientes().filter((c) => c.status === status);
    },
    enabled: status !== null,
  });
}

export function useCriarCliente() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: ClienteInput): Promise<Cliente> => {
      const clientes = getAllClientes();
      const raw = lsGet<Record<string, unknown>>(LS.clientes);
      const newId = nextId(raw.map((r) => ({ id: String(r.id) })));
      const now = BigInt(Date.now()) * BigInt(1_000_000);
      const cliente: Cliente = {
        ...input,
        id: newId,
        status: "aguardandoDocumentos",
        saudeFinanceira: "regular",
        faturamentoMesAtual: 0n,
        faturamentoAnoAtual: 0n,
        limiteAnualRegime: 0n,
        dataCreatedAt: now,
        ultimaAcao: now,
      };
      const updated = [
        ...clientes.map(
          (c) => serializeCliente(c) as unknown as Record<string, unknown>,
        ),
        serializeCliente(cliente) as unknown as Record<string, unknown>,
      ];
      lsSet(LS.clientes, updated);
      return cliente;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["clientes"] });
    },
  });
}

export function useAtualizarCliente() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      cliente,
    }: { id: bigint; cliente: Cliente }): Promise<void> => {
      const clientes = getAllClientes();
      const updated = clientes.map((c) =>
        c.id === id ? { ...cliente, id } : c,
      );
      lsSet(
        LS.clientes,
        updated.map(
          (c) => serializeCliente(c) as unknown as Record<string, unknown>,
        ),
      );
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["clientes"] });
    },
  });
}

// ─── Notas Fiscais ─────────────────────────────────────────────────────────────

function getAllNotas(): NotaFiscal[] {
  return lsGet<Record<string, unknown>>(LS.notas).map(deserializeNota);
}

export function useListarNotasPorCliente(clienteId: bigint | null) {
  return useQuery<NotaFiscal[]>({
    queryKey: ["notas", clienteId?.toString()],
    queryFn: () => {
      if (clienteId === null) return [];
      return getAllNotas().filter((n) => n.clienteId === clienteId);
    },
    enabled: clienteId !== null,
  });
}

export function useListarNotasAtrasadas() {
  return useQuery<NotaFiscal[]>({
    queryKey: ["notas", "atrasadas"],
    queryFn: () => getAllNotas().filter((n) => n.status === "atrasada"),
  });
}

export function useCriarNotaFiscal() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: NotaFiscalInput): Promise<NotaFiscal> => {
      const notas = getAllNotas();
      const raw = lsGet<Record<string, unknown>>(LS.notas);
      const newId = nextId(raw.map((r) => ({ id: String(r.id) })));
      const now = BigInt(Date.now()) * BigInt(1_000_000);
      const nota: NotaFiscal = {
        ...input,
        id: newId,
        serie: input.serie ?? "1",
        dataEmissao: now,
        status: "pendente",
        chaveAcesso: "",
        tomadorNome: input.tomadorNome ?? "",
        tomadorCnpj: input.tomadorCnpj ?? "",
      };
      lsSet(
        LS.notas,
        [...notas, nota].map((n) => serializeNota(n)),
      );
      return nota;
    },
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: ["notas"] });
      qc.invalidateQueries({ queryKey: ["notas", vars.clienteId.toString()] });
    },
  });
}

export function useAtualizarNotaFiscal() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      nota,
    }: { id: bigint; nota: NotaFiscal }): Promise<void> => {
      const notas = getAllNotas();
      const updated = notas.map((n) => (n.id === id ? { ...nota, id } : n));
      lsSet(
        LS.notas,
        updated.map((n) => serializeNota(n)),
      );
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["notas"] });
    },
  });
}

// ─── Obrigações Fiscais ────────────────────────────────────────────────────────

function getAllObrigacoes(): ObrigacaoFiscal[] {
  return lsGet<Record<string, unknown>>(LS.obrigacoes).map(
    deserializeObrigacao,
  );
}

export function useListarObrigacoesAtrasadas() {
  return useQuery<ObrigacaoFiscal[]>({
    queryKey: ["obrigacoes", "atrasadas"],
    queryFn: () => getAllObrigacoes().filter((o) => o.status === "atrasada"),
  });
}

export function useListarObrigacoesPorCliente(clienteId: bigint | null) {
  return useQuery<ObrigacaoFiscal[]>({
    queryKey: ["obrigacoes", clienteId?.toString()],
    queryFn: () => {
      if (clienteId === null) return [];
      return getAllObrigacoes().filter((o) => o.clienteId === clienteId);
    },
    enabled: clienteId !== null,
  });
}

export function useCriarObrigacaoFiscal() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (
      input: ObrigacaoFiscalInput,
    ): Promise<ObrigacaoFiscal> => {
      const obrigacoes = getAllObrigacoes();
      const raw = lsGet<Record<string, unknown>>(LS.obrigacoes);
      const newId = nextId(raw.map((r) => ({ id: String(r.id) })));
      const obrigacao: ObrigacaoFiscal = {
        ...input,
        id: newId,
        status: "pendente",
      };
      lsSet(
        LS.obrigacoes,
        [...obrigacoes, obrigacao].map((o) => serializeObrigacao(o)),
      );
      return obrigacao;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["obrigacoes"] });
    },
  });
}

// ─── Alertas ───────────────────────────────────────────────────────────────────

function getAllAlertas(): Alerta[] {
  return lsGet<Record<string, unknown>>(LS.alertas).map(deserializeAlerta);
}

export function useListarAlertas() {
  return useQuery<Alerta[]>({
    queryKey: ["alertas"],
    queryFn: () => getAllAlertas(),
  });
}

export function useListarAlertasPorCliente(clienteId: bigint | null) {
  return useQuery<Alerta[]>({
    queryKey: ["alertas", clienteId?.toString()],
    queryFn: () => {
      if (clienteId === null) return [];
      return getAllAlertas().filter((a) => a.clienteId === clienteId);
    },
    enabled: clienteId !== null,
  });
}

export function useCriarAlerta() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: AlertaInput): Promise<Alerta> => {
      const alertas = getAllAlertas();
      const raw = lsGet<Record<string, unknown>>(LS.alertas);
      const newId = nextId(raw.map((r) => ({ id: String(r.id) })));
      const alerta: Alerta = {
        ...input,
        id: newId,
        createdAt: BigInt(Date.now()) * BigInt(1_000_000),
        resolvido: false,
      };
      lsSet(
        LS.alertas,
        [...alertas, alerta].map((a) => serializeAlerta(a)),
      );
      return alerta;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["alertas"] });
    },
  });
}

export function useResolverAlerta() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: bigint): Promise<void> => {
      const alertas = getAllAlertas();
      const updated = alertas.map((a) =>
        a.id === id ? { ...a, resolvido: true } : a,
      );
      lsSet(
        LS.alertas,
        updated.map((a) => serializeAlerta(a)),
      );
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["alertas"] });
    },
  });
}

// ─── CNPJ Cache (localStorage) ────────────────────────────────────────────────

export function useBuscarProcessamentoCNPJ(cnpj: string | null) {
  return useQuery({
    queryKey: ["cnpj-cache", cnpj],
    queryFn: () => {
      if (!cnpj) return null;
      const raw = localStorage.getItem(`nina_cnpj_${cnpj}`);
      return raw ? JSON.parse(raw) : null;
    },
    enabled: cnpj !== null,
  });
}

export function useSalvarProcessamentoCNPJ() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      cnpj,
      dadosReceita,
    }: {
      cnpj: string;
      dadosReceita: string;
    }): Promise<void> => {
      localStorage.setItem(`nina_cnpj_${cnpj}`, dadosReceita);
    },
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: ["cnpj-cache", vars.cnpj] });
    },
  });
}
