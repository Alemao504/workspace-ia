import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Copy,
  Edit2,
  Filter,
  RefreshCw,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";

// ─── Types ───────────────────────────────────────────────────────────────────

interface Lancamento {
  id: string;
  data: string; // YYYY-MM-DD
  nLote: string;
  nLancamento: string;
  contaDebitoCode: string;
  contaDebitoName: string;
  contaCreditoCode: string;
  contaCreditoName: string;
  valor: number;
  historico: string;
  origem: "Manual" | "Importação" | "Automático";
  editadoAposImportacao?: boolean;
  centroCusto?: string;
  consolidacao: "Normal" | "Consolidado";
}

interface Filters {
  dataInicial: string;
  dataFinal: string;
  referencia: string;
  contaDebito: string;
  contaCredito: string;
  origem: string;
  movimentacaoConta: string;
  consolidacao: "Normal" | "Consolidado" | "Todos";
  centroCusto: string;
}

// ─── Sample Data ─────────────────────────────────────────────────────────────

const CONTAS = [
  { code: "1.1.1.01", name: "Caixa" },
  { code: "1.1.1.02", name: "Banco Bradesco C/C" },
  { code: "1.1.1.03", name: "Banco Itaú C/C" },
  { code: "1.1.2.01", name: "Contas a Receber" },
  { code: "1.1.2.02", name: "Estoques" },
  { code: "1.2.1.01", name: "Imobilizado" },
  { code: "2.1.1.01", name: "Fornecedores" },
  { code: "2.1.1.02", name: "Salários a Pagar" },
  { code: "2.1.1.03", name: "INSS a Recolher" },
  { code: "2.1.1.04", name: "FGTS a Recolher" },
  { code: "2.1.1.05", name: "IRPJ a Recolher" },
  { code: "3.1.1.01", name: "Receita de Vendas" },
  { code: "4.1.1.01", name: "Custo das Mercadorias" },
  { code: "4.2.1.01", name: "Despesas Administrativas" },
  { code: "4.2.1.02", name: "Despesas com Pessoal" },
  { code: "4.2.1.03", name: "Despesas Financeiras" },
];

const CENTROS_CUSTO = [
  "ADM - Administração",
  "VND - Vendas",
  "PRD - Produção",
  "FIN - Financeiro",
  "RH - Recursos Humanos",
];

function gerarSampleLancamentos(): Lancamento[] {
  const origens: Array<"Manual" | "Importação" | "Automático"> = [
    "Manual",
    "Importação",
    "Automático",
  ];
  const historicos = [
    "Pagamento de fornecedor referente NF 12345",
    "Recebimento de cliente – duplicata 001/2026",
    "Recolhimento INSS competência março/2026",
    "Recolhimento FGTS competência março/2026",
    "Folha de pagamento – março/2026",
    "Compra de material de escritório",
    "Recebimento de vendas à vista",
    "Pagamento de aluguel – abril/2026",
    "Provisão de férias – funcionários",
    "Amortização de empréstimo bancário",
    "Recolhimento IRPJ trimestre 1/2026",
    "Venda de mercadoria NF 98765",
    "Transferência bancária Bradesco → Itaú",
    "Depreciação ativo imobilizado março/2026",
    "Despesa com energia elétrica fev/2026",
  ];

  return Array.from({ length: 15 }, (_, i) => {
    const debitoIdx = Math.floor(Math.random() * CONTAS.length);
    let creditoIdx = Math.floor(Math.random() * CONTAS.length);
    while (creditoIdx === debitoIdx) {
      creditoIdx = Math.floor(Math.random() * CONTAS.length);
    }
    const day = String(i + 1).padStart(2, "0");
    const month = i < 10 ? "03" : "04";
    return {
      id: `lanc-${i + 1}`,
      data: `2026-${month}-${day}`,
      nLote: String(1000 + Math.floor(i / 3)).padStart(4, "0"),
      nLancamento: String(i + 1).padStart(5, "0"),
      contaDebitoCode: CONTAS[debitoIdx].code,
      contaDebitoName: CONTAS[debitoIdx].name,
      contaCreditoCode: CONTAS[creditoIdx].code,
      contaCreditoName: CONTAS[creditoIdx].name,
      valor: Math.round((Math.random() * 50000 + 500) * 100) / 100,
      historico: historicos[i],
      origem: origens[i % 3],
      editadoAposImportacao: i % 5 === 0 && origens[i % 3] === "Importação",
      centroCusto: CENTROS_CUSTO[i % CENTROS_CUSTO.length],
      consolidacao: i % 4 === 0 ? "Consolidado" : "Normal",
    };
  });
}

const LS_KEY = "nina_lancamentos_v1";

function loadFromLS(): Lancamento[] {
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (raw) return JSON.parse(raw) as Lancamento[];
  } catch {}
  const sample = gerarSampleLancamentos();
  localStorage.setItem(LS_KEY, JSON.stringify(sample));
  return sample;
}

function saveToLS(data: Lancamento[]) {
  localStorage.setItem(LS_KEY, JSON.stringify(data));
}

// ─── Autocomplete Input ───────────────────────────────────────────────────────

function AutocompleteContaInput({
  id,
  value,
  onChange,
  placeholder,
}: {
  id: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const matches = useMemo(() => {
    if (!value.trim()) return CONTAS.slice(0, 8);
    const q = value.toLowerCase();
    return CONTAS.filter(
      (c) =>
        c.code.toLowerCase().includes(q) || c.name.toLowerCase().includes(q),
    ).slice(0, 8);
  }, [value]);

  useEffect(() => {
    function handler(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node))
        setOpen(false);
    }
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  return (
    <div ref={ref} className="relative">
      <Input
        id={id}
        value={value}
        onChange={(e) => {
          onChange(e.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        placeholder={placeholder ?? "Código ou nome da conta"}
        autoComplete="off"
      />
      {open && matches.length > 0 && (
        <div className="absolute z-50 top-full mt-1 left-0 right-0 bg-card border border-border rounded-lg shadow-lg overflow-hidden">
          {matches.map((c) => (
            <button
              key={c.code}
              type="button"
              className="w-full text-left px-3 py-2 text-sm hover:bg-accent transition-colors flex items-center gap-2"
              onMouseDown={() => {
                onChange(`${c.code} – ${c.name}`);
                setOpen(false);
              }}
            >
              <span className="font-mono text-xs text-muted-foreground w-24 shrink-0">
                {c.code}
              </span>
              <span className="truncate">{c.name}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Edit Modal ───────────────────────────────────────────────────────────────

function EditModal({
  lanc,
  onSave,
  onClose,
}: {
  lanc: Lancamento;
  onSave: (updated: Lancamento) => void;
  onClose: () => void;
}) {
  const [form, setForm] = useState<Lancamento>({ ...lanc });

  function set<K extends keyof Lancamento>(k: K, v: Lancamento[K]) {
    setForm((prev) => ({ ...prev, [k]: v }));
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
      role="presentation"
      onClick={(e) => e.target === e.currentTarget && onClose()}
      onKeyDown={(e) => e.key === "Escape" && onClose()}
    >
      <div className="bg-card rounded-xl shadow-2xl border border-border w-full max-w-xl">
        <div className="flex items-center justify-between px-5 py-4 border-b border-border">
          <h3 className="font-semibold text-base">
            Editar Lançamento #{form.nLancamento}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="text-muted-foreground hover:text-foreground"
            aria-label="Fechar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-5 grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <Label htmlFor="e-data">Data</Label>
            <Input
              id="e-data"
              type="date"
              value={form.data}
              onChange={(e) => set("data", e.target.value)}
            />
          </div>
          <div className="space-y-1">
            <Label htmlFor="e-valor">Valor (R$)</Label>
            <Input
              id="e-valor"
              type="number"
              step="0.01"
              min="0"
              value={form.valor}
              onChange={(e) => set("valor", Number.parseFloat(e.target.value))}
            />
          </div>
          <div className="space-y-1 col-span-2">
            <Label htmlFor="e-historico">Histórico</Label>
            <Input
              id="e-historico"
              value={form.historico}
              onChange={(e) => set("historico", e.target.value)}
            />
          </div>
          <div className="space-y-1">
            <Label htmlFor="e-debito">Conta Débito</Label>
            <Input
              id="e-debito"
              value={form.contaDebitoCode}
              onChange={(e) => set("contaDebitoCode", e.target.value)}
            />
          </div>
          <div className="space-y-1">
            <Label htmlFor="e-credito">Conta Crédito</Label>
            <Input
              id="e-credito"
              value={form.contaCreditoCode}
              onChange={(e) => set("contaCreditoCode", e.target.value)}
            />
          </div>
          <div className="space-y-1">
            <Label htmlFor="e-origem">Origem</Label>
            <Select
              value={form.origem}
              onValueChange={(v) =>
                set("origem", v as "Manual" | "Importação" | "Automático")
              }
            >
              <SelectTrigger id="e-origem">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {["Manual", "Importação", "Automático"].map((o) => (
                  <SelectItem key={o} value={o}>
                    {o}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1">
            <Label htmlFor="e-cc">Centro de Custo</Label>
            <Select
              value={form.centroCusto ?? ""}
              onValueChange={(v) => set("centroCusto", v)}
            >
              <SelectTrigger id="e-cc">
                <SelectValue placeholder="Selecionar..." />
              </SelectTrigger>
              <SelectContent>
                {CENTROS_CUSTO.map((cc) => (
                  <SelectItem key={cc} value={cc}>
                    {cc}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        <div className="flex justify-end gap-3 px-5 py-4 border-t border-border">
          <Button variant="outline" onClick={onClose}>
            Cancelar
          </Button>
          <Button
            onClick={() => {
              onSave({ ...form, editadoAposImportacao: true });
              onClose();
            }}
          >
            Salvar alterações
          </Button>
        </div>
      </div>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

const ITEMS_PER_PAGE = 10;
const EMPTY_FILTERS: Filters = {
  dataInicial: "",
  dataFinal: "",
  referencia: "",
  contaDebito: "",
  contaCredito: "",
  origem: "Todos",
  movimentacaoConta: "Todas",
  consolidacao: "Todos",
  centroCusto: "Todos",
};

export default function ConsultaLancamentosPage() {
  const [lancamentos, setLancamentos] = useState<Lancamento[]>(() =>
    loadFromLS(),
  );
  const [filters, setFilters] = useState<Filters>(EMPTY_FILTERS);
  const [page, setPage] = useState(1);
  const [selectedRow, setSelectedRow] = useState<Lancamento | null>(null);
  const [editTarget, setEditTarget] = useState<Lancamento | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [consulted, setConsulted] = useState(false);

  function setFilter<K extends keyof Filters>(k: K, v: Filters[K]) {
    setFilters((prev) => ({ ...prev, [k]: v }));
  }

  // ── Apply filters ──
  const filtered = useMemo(() => {
    if (!consulted) return lancamentos;

    return lancamentos.filter((l) => {
      if (filters.dataInicial && l.data < filters.dataInicial) return false;
      if (filters.dataFinal && l.data > filters.dataFinal) return false;

      if (filters.referencia) {
        const [mm, yyyy] = filters.referencia.split("/");
        if (mm && yyyy) {
          const ref = `${yyyy}-${mm.padStart(2, "0")}`;
          if (!l.data.startsWith(ref)) return false;
        }
      }

      if (filters.contaDebito) {
        const q = filters.contaDebito.toLowerCase();
        if (
          !l.contaDebitoCode.toLowerCase().includes(q) &&
          !l.contaDebitoName.toLowerCase().includes(q)
        )
          return false;
      }
      if (filters.contaCredito) {
        const q = filters.contaCredito.toLowerCase();
        if (
          !l.contaCreditoCode.toLowerCase().includes(q) &&
          !l.contaCreditoName.toLowerCase().includes(q)
        )
          return false;
      }
      if (filters.origem !== "Todos" && l.origem !== filters.origem)
        return false;
      if (
        filters.movimentacaoConta !== "Todas" &&
        filters.movimentacaoConta !== ""
      ) {
        const q = filters.movimentacaoConta.toLowerCase();
        if (
          !l.contaDebitoCode.toLowerCase().includes(q) &&
          !l.contaCreditoCode.toLowerCase().includes(q)
        )
          return false;
      }
      if (
        filters.consolidacao !== "Todos" &&
        l.consolidacao !== filters.consolidacao
      )
        return false;
      if (
        filters.centroCusto !== "Todos" &&
        filters.centroCusto !== "" &&
        l.centroCusto !== filters.centroCusto
      )
        return false;

      return true;
    });
  }, [lancamentos, filters, consulted]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / ITEMS_PER_PAGE));
  const paginated = filtered.slice(
    (page - 1) * ITEMS_PER_PAGE,
    page * ITEMS_PER_PAGE,
  );

  const totalDebito = filtered.reduce((s, l) => s + l.valor, 0);
  const totalCredito = filtered.reduce((s, l) => s + l.valor, 0);

  function handleConsultar() {
    setConsulted(true);
    setPage(1);
    setSelectedRow(null);
  }

  function handleLimpar() {
    setFilters(EMPTY_FILTERS);
    setConsulted(false);
    setPage(1);
    setSelectedRow(null);
  }

  function handleCopy(l: Lancamento) {
    const text = `${l.data} | ${l.nLancamento} | D: ${l.contaDebitoCode} ${l.contaDebitoName} | C: ${l.contaCreditoCode} ${l.contaCreditoName} | R$ ${l.valor.toFixed(2)} | ${l.historico}`;
    navigator.clipboard.writeText(text).then(() => toast.success("Copiado!"));
  }

  function handleDelete(id: string) {
    const updated = lancamentos.filter((l) => l.id !== id);
    setLancamentos(updated);
    saveToLS(updated);
    setDeleteConfirm(null);
    if (selectedRow?.id === id) setSelectedRow(null);
    toast.success("Lançamento excluído.");
  }

  function handleSaveEdit(updated: Lancamento) {
    const next = lancamentos.map((l) => (l.id === updated.id ? updated : l));
    setLancamentos(next);
    saveToLS(next);
    if (selectedRow?.id === updated.id) setSelectedRow(updated);
    toast.success("Lançamento atualizado.");
  }

  const fmtDate = (d: string) => {
    const [y, m, day] = d.split("-");
    return `${day}/${m}/${y}`;
  };
  const fmtCurrency = (v: number) =>
    v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

  const origColors: Record<string, string> = {
    Manual: "bg-info-tint text-info border-info",
    Importação: "bg-purple-tint text-purple border-purple",
    Automático: "bg-success-tint text-success border-success",
  };

  return (
    <div className="p-6 space-y-5 page-enter">
      {/* ── Header ── */}
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
          <Search className="w-5 h-5 text-primary" />
        </div>
        <div>
          <h1 className="text-xl font-bold">Consulta de Lançamentos</h1>
          <p className="text-sm text-muted-foreground">
            Pesquise e gerencie os lançamentos contábeis do período
          </p>
        </div>
      </div>

      {/* ── Filter Card ── */}
      <Card className="p-5 space-y-4 card-cascade">
        <div className="flex items-center gap-2 mb-1">
          <Filter className="w-4 h-4 text-muted-foreground" />
          <span className="font-semibold text-sm">Filtros de Consulta</span>
        </div>

        {/* Row 1: dates + reference */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="space-y-1">
            <Label htmlFor="dataInicial">Data Inicial</Label>
            <Input
              id="dataInicial"
              type="date"
              value={filters.dataInicial}
              onChange={(e) => setFilter("dataInicial", e.target.value)}
              data-ocid="filter.data-inicial"
            />
          </div>
          <div className="space-y-1">
            <Label htmlFor="dataFinal">Data Final</Label>
            <Input
              id="dataFinal"
              type="date"
              value={filters.dataFinal}
              onChange={(e) => setFilter("dataFinal", e.target.value)}
              data-ocid="filter.data-final"
            />
          </div>
          <div className="space-y-1">
            <Label htmlFor="referencia">
              Referência{" "}
              <span className="text-muted-foreground font-normal">
                (MM/AAAA)
              </span>
            </Label>
            <Input
              id="referencia"
              placeholder="03/2026"
              maxLength={7}
              value={filters.referencia}
              onChange={(e) => {
                let v = e.target.value.replace(/\D/g, "");
                if (v.length > 2) v = `${v.slice(0, 2)}/${v.slice(2, 6)}`;
                setFilter("referencia", v);
              }}
              data-ocid="filter.referencia"
            />
          </div>
          <div className="space-y-1">
            <Label htmlFor="origem">Origem do Lançamento</Label>
            <Select
              value={filters.origem}
              onValueChange={(v) => setFilter("origem", v)}
            >
              <SelectTrigger id="origem" data-ocid="filter.origem">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {["Todos", "Manual", "Importação", "Automático"].map((o) => (
                  <SelectItem key={o} value={o}>
                    {o}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Row 2: accounts */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1">
            <Label htmlFor="contaDebito">Conta Débito</Label>
            <AutocompleteContaInput
              id="contaDebito"
              value={filters.contaDebito}
              onChange={(v) => setFilter("contaDebito", v)}
              placeholder="Código ou nome da conta débito"
            />
          </div>
          <div className="space-y-1">
            <Label htmlFor="contaCredito">Conta Crédito</Label>
            <AutocompleteContaInput
              id="contaCredito"
              value={filters.contaCredito}
              onChange={(v) => setFilter("contaCredito", v)}
              placeholder="Código ou nome da conta crédito"
            />
          </div>
        </div>

        {/* Row 3: advanced filters */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-1">
            <Label htmlFor="movConta">Consulta Movimentação-Conta</Label>
            <Select
              value={filters.movimentacaoConta}
              onValueChange={(v) => setFilter("movimentacaoConta", v)}
            >
              <SelectTrigger
                id="movConta"
                data-ocid="filter.movimentacao-conta"
              >
                <SelectValue placeholder="Todas as contas" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Todas">Todas as contas</SelectItem>
                {CONTAS.map((c) => (
                  <SelectItem key={c.code} value={c.code}>
                    {c.code} – {c.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1">
            <Label htmlFor="centroCusto">Centro de Custo</Label>
            <Select
              value={filters.centroCusto}
              onValueChange={(v) => setFilter("centroCusto", v)}
            >
              <SelectTrigger id="centroCusto" data-ocid="filter.centro-custo">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Todos">Todos</SelectItem>
                {CENTROS_CUSTO.map((cc) => (
                  <SelectItem key={cc} value={cc}>
                    {cc}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1">
            <Label>Consolidação</Label>
            <div className="flex items-center gap-4 h-9">
              {(["Todos", "Normal", "Consolidado"] as const).map((opt) => (
                <label
                  key={opt}
                  className="flex items-center gap-1.5 text-sm cursor-pointer"
                >
                  <input
                    type="radio"
                    name="consolidacao"
                    value={opt}
                    checked={filters.consolidacao === opt}
                    onChange={() => setFilter("consolidacao", opt)}
                    className="accent-primary"
                    data-ocid={`filter.consolidacao-${opt.toLowerCase()}`}
                  />
                  {opt}
                </label>
              ))}
            </div>
          </div>
        </div>

        {/* Buttons */}
        <div className="flex items-center gap-3 pt-1">
          <Button
            onClick={handleConsultar}
            className="gap-2"
            data-ocid="btn.consultar"
          >
            <Search className="w-4 h-4" />
            Consultar
          </Button>
          <Button
            variant="outline"
            onClick={handleLimpar}
            className="gap-2"
            data-ocid="btn.limpar-filtros"
          >
            <RefreshCw className="w-4 h-4" />
            Limpar Filtros
          </Button>
        </div>
      </Card>

      {/* ── Results ── */}
      <Card className="overflow-hidden card-cascade">
        {/* Table header */}
        <div className="flex items-center justify-between px-5 py-3 border-b border-border bg-muted/30">
          <span className="text-sm font-medium">
            {consulted ? (
              <>
                <span className="font-bold text-primary">
                  {filtered.length}
                </span>{" "}
                lançamento{filtered.length !== 1 ? "s" : ""} encontrado
                {filtered.length !== 1 ? "s" : ""}
              </>
            ) : (
              <>
                <span className="font-bold text-primary">
                  {lancamentos.length}
                </span>{" "}
                lançamentos no período
              </>
            )}
          </span>
          <span className="text-xs text-muted-foreground">
            Página {page} de {totalPages}
          </span>
        </div>

        {/* Scrollable table */}
        <div className="overflow-x-auto">
          <table className="w-full text-sm min-w-[900px]">
            <thead>
              <tr className="bg-muted/20 border-b border-border">
                {[
                  "Data",
                  "Nº Lote",
                  "Nº Lançamento",
                  "Conta Débito",
                  "Conta Crédito",
                  "Valor (R$)",
                  "Histórico",
                  "Origem",
                  "Ações",
                ].map((h) => (
                  <th
                    key={h}
                    className="px-3 py-2.5 text-left font-semibold text-xs uppercase tracking-wide text-muted-foreground whitespace-nowrap"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {paginated.length === 0 ? (
                <tr>
                  <td
                    colSpan={9}
                    className="text-center py-12 text-muted-foreground"
                    data-ocid="table.empty-state"
                  >
                    <Search className="w-8 h-8 mx-auto mb-2 opacity-30" />
                    <p>
                      Nenhum lançamento encontrado para os filtros informados.
                    </p>
                    <p className="text-xs mt-1">
                      Ajuste os filtros e clique em Consultar.
                    </p>
                  </td>
                </tr>
              ) : (
                paginated.map((l) => (
                  <tr
                    key={l.id}
                    onClick={() =>
                      setSelectedRow((prev) => (prev?.id === l.id ? null : l))
                    }
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ")
                        setSelectedRow((prev) =>
                          prev?.id === l.id ? null : l,
                        );
                    }}
                    tabIndex={0}
                    className={`border-b border-border/50 cursor-pointer transition-colors ${
                      selectedRow?.id === l.id
                        ? "bg-primary/5 border-l-2 border-l-primary"
                        : "hover:bg-muted/20"
                    } ${l.editadoAposImportacao ? "bg-warning-tint/30" : ""}`}
                    data-ocid="table.row"
                  >
                    <td className="px-3 py-2.5 whitespace-nowrap font-mono text-xs">
                      {fmtDate(l.data)}
                    </td>
                    <td className="px-3 py-2.5 font-mono text-xs text-muted-foreground">
                      {l.nLote}
                    </td>
                    <td className="px-3 py-2.5 font-mono text-xs">
                      #{l.nLancamento}
                    </td>
                    <td className="px-3 py-2.5">
                      <div className="font-mono text-xs text-muted-foreground">
                        {l.contaDebitoCode}
                      </div>
                      <div className="text-xs truncate max-w-[130px]">
                        {l.contaDebitoName}
                      </div>
                    </td>
                    <td className="px-3 py-2.5">
                      <div className="font-mono text-xs text-muted-foreground">
                        {l.contaCreditoCode}
                      </div>
                      <div className="text-xs truncate max-w-[130px]">
                        {l.contaCreditoName}
                      </div>
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono text-xs font-semibold whitespace-nowrap">
                      {fmtCurrency(l.valor)}
                    </td>
                    <td className="px-3 py-2.5 max-w-[200px]">
                      <span
                        className="text-xs line-clamp-2"
                        title={l.historico}
                      >
                        {l.historico}
                      </span>
                    </td>
                    <td className="px-3 py-2.5">
                      <Badge
                        variant="outline"
                        className={`text-xs ${origColors[l.origem] ?? ""}`}
                      >
                        {l.origem}
                      </Badge>
                      {l.editadoAposImportacao && (
                        <span className="block mt-0.5">
                          <span className="inline-block w-2 h-2 rounded-full bg-yellow-400 mr-1" />
                          <span className="text-[10px] text-warning">
                            editado
                          </span>
                        </span>
                      )}
                    </td>
                    <td className="px-3 py-2.5">
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          title="Copiar"
                          aria-label="Copiar lançamento"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleCopy(l);
                          }}
                          className="p-1.5 rounded hover:bg-accent text-muted-foreground hover:text-foreground transition-colors"
                          data-ocid="action.copiar"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          title="Editar"
                          aria-label="Editar lançamento"
                          onClick={(e) => {
                            e.stopPropagation();
                            setEditTarget(l);
                          }}
                          className="p-1.5 rounded hover:bg-accent text-muted-foreground hover:text-foreground transition-colors"
                          data-ocid="action.editar"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        {deleteConfirm === l.id ? (
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDelete(l.id);
                              }}
                              className="px-2 py-0.5 text-[10px] bg-destructive text-destructive-foreground rounded font-medium"
                              data-ocid="action.confirmar-exclusao"
                            >
                              Confirmar
                            </button>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setDeleteConfirm(null);
                              }}
                              className="p-1 rounded hover:bg-accent text-muted-foreground"
                              aria-label="Cancelar exclusão"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            title="Excluir"
                            aria-label="Excluir lançamento"
                            onClick={(e) => {
                              e.stopPropagation();
                              setDeleteConfirm(l.id);
                            }}
                            className="p-1.5 rounded hover:bg-danger-tint text-muted-foreground hover:text-danger transition-colors"
                            data-ocid="action.excluir"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
            {/* Totals footer */}
            {filtered.length > 0 && (
              <tfoot>
                <tr className="bg-muted/30 border-t-2 border-border font-semibold">
                  <td
                    colSpan={5}
                    className="px-3 py-2.5 text-xs text-muted-foreground uppercase tracking-wide"
                  >
                    Totais ({filtered.length} lançamentos)
                  </td>
                  <td className="px-3 py-2.5 text-right font-mono text-xs">
                    <div className="text-success">
                      {fmtCurrency(totalDebito)}
                    </div>
                    <div className="text-[10px] text-muted-foreground">
                      Déb: {fmtCurrency(totalDebito)}
                    </div>
                    <div className="text-[10px] text-muted-foreground">
                      Cré: {fmtCurrency(totalCredito)}
                    </div>
                  </td>
                  <td colSpan={3} />
                </tr>
              </tfoot>
            )}
          </table>
        </div>

        {/* Pagination */}
        {filtered.length > ITEMS_PER_PAGE && (
          <div className="flex items-center justify-between px-5 py-3 border-t border-border bg-muted/10">
            <span className="text-xs text-muted-foreground">
              Mostrando {(page - 1) * ITEMS_PER_PAGE + 1}–
              {Math.min(page * ITEMS_PER_PAGE, filtered.length)} de{" "}
              {filtered.length}
            </span>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                data-ocid="pagination.prev"
              >
                ← Anterior
              </Button>
              {Array.from({ length: totalPages }, (_, i) => i + 1)
                .filter(
                  (p) => p === 1 || p === totalPages || Math.abs(p - page) <= 1,
                )
                .reduce<(number | "…")[]>((acc, p, idx, arr) => {
                  if (idx > 0 && (p as number) - (arr[idx - 1] as number) > 1)
                    acc.push("…");
                  acc.push(p);
                  return acc;
                }, [])
                .map((p) =>
                  p === "…" ? (
                    <span
                      key={`ellipsis-before-${p}`}
                      className="text-muted-foreground text-xs"
                    >
                      …
                    </span>
                  ) : (
                    <button
                      type="button"
                      key={p}
                      onClick={() => setPage(p as number)}
                      className={`w-8 h-8 rounded text-xs font-medium transition-colors ${
                        page === p
                          ? "bg-primary text-primary-foreground"
                          : "hover:bg-accent text-foreground"
                      }`}
                      data-ocid={`pagination.page-${p}`}
                    >
                      {p}
                    </button>
                  ),
                )}
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                data-ocid="pagination.next"
              >
                Próxima →
              </Button>
            </div>
          </div>
        )}
      </Card>

      {/* ── Legend ── */}
      <div className="flex items-center gap-2 text-xs text-muted-foreground">
        <span className="w-2.5 h-2.5 rounded-full bg-yellow-400 shrink-0" />
        <span>Lançamento editado após importação</span>
      </div>

      {/* ── Description Section ── */}
      {selectedRow && (
        <Card className="p-5 space-y-4 card-cascade border-primary/30">
          <h3 className="font-semibold text-sm">
            Detalhes do Lançamento selecionado — #{selectedRow.nLancamento}
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1">
              <Label className="text-xs text-muted-foreground">
                Descrição Conta Débito
              </Label>
              <textarea
                readOnly
                rows={3}
                value={`Conta: ${selectedRow.contaDebitoCode}\nNome: ${selectedRow.contaDebitoName}\nNatureza: Devedora\nGrupo: ${selectedRow.contaDebitoCode.split(".")[0] === "1" ? "Ativo" : selectedRow.contaDebitoCode.split(".")[0] === "2" ? "Passivo" : "Resultado"}`}
                className="w-full rounded-lg border border-border bg-muted/30 px-3 py-2 text-xs font-mono resize-none focus:outline-none text-foreground"
                data-ocid="descricao.conta-debito"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs text-muted-foreground">
                Descrição Conta Crédito
              </Label>
              <textarea
                readOnly
                rows={3}
                value={`Conta: ${selectedRow.contaCreditoCode}\nNome: ${selectedRow.contaCreditoName}\nNatureza: Credora\nGrupo: ${selectedRow.contaCreditoCode.split(".")[0] === "1" ? "Ativo" : selectedRow.contaCreditoCode.split(".")[0] === "2" ? "Passivo" : "Resultado"}`}
                className="w-full rounded-lg border border-border bg-muted/30 px-3 py-2 text-xs font-mono resize-none focus:outline-none text-foreground"
                data-ocid="descricao.conta-credito"
              />
            </div>
          </div>
        </Card>
      )}

      {/* ── Edit Modal ── */}
      {editTarget && (
        <EditModal
          lanc={editTarget}
          onSave={handleSaveEdit}
          onClose={() => setEditTarget(null)}
        />
      )}
    </div>
  );
}
