import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Check,
  ClipboardCopy,
  Info,
  Plus,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { useCallback, useRef, useState } from "react";
import { toast } from "sonner";

// ─── Plano de Contas ────────────────────────────────────────────────────────
const PLANO_CONTAS = [
  { codigo: "1.1.1.01", nome: "Caixa" },
  { codigo: "1.1.1.02", nome: "Banco" },
  { codigo: "1.1.2.01", nome: "Clientes" },
  { codigo: "1.1.2.02", nome: "Duplicatas a Receber" },
  { codigo: "1.1.3.01", nome: "Estoque de Mercadorias" },
  { codigo: "1.1.4.01", nome: "Adiantamentos a Fornecedores" },
  { codigo: "1.2.1.01", nome: "Imobilizado" },
  { codigo: "1.2.1.02", nome: "Depreciação Acumulada" },
  { codigo: "2.1.1.01", nome: "Fornecedores" },
  { codigo: "2.1.1.02", nome: "Salários a Pagar" },
  { codigo: "2.1.1.03", nome: "INSS a Recolher" },
  { codigo: "2.1.1.04", nome: "FGTS a Recolher" },
  { codigo: "2.1.1.05", nome: "IRRF a Recolher" },
  { codigo: "2.1.2.01", nome: "Empréstimos a Curto Prazo" },
  { codigo: "2.2.1.01", nome: "Financiamentos a Longo Prazo" },
  { codigo: "3.1.1.01", nome: "Receita Serviços" },
  { codigo: "3.1.1.02", nome: "Receita Vendas" },
  { codigo: "3.2.1.01", nome: "Despesa Aluguel" },
  { codigo: "3.2.2.01", nome: "Despesa Salários" },
  { codigo: "3.2.2.02", nome: "Encargos Sociais" },
  { codigo: "3.2.3.01", nome: "Material Escritório" },
  { codigo: "3.2.3.02", nome: "Despesas Financeiras" },
  { codigo: "4.1.1.01", nome: "CSLL" },
  { codigo: "4.1.1.02", nome: "IRPJ" },
  { codigo: "4.1.1.03", nome: "PIS/COFINS" },
];

const LANCAMENTOS_PADRAO = [
  { codigo: "LP-001", descricao: "Recebimento de clientes" },
  { codigo: "LP-002", descricao: "Pagamento de fornecedores" },
  { codigo: "LP-003", descricao: "Recolhimento de tributos" },
  { codigo: "LP-004", descricao: "Pagamento de salários" },
  { codigo: "LP-005", descricao: "Venda de mercadorias" },
];

// ─── Types ──────────────────────────────────────────────────────────────────
interface LinhaLancamento {
  id: string;
  lote: string;
  lancamentoPadrao: string;
  data: string;
  debito: string;
  credito: string;
  historico: string;
  valor: string;
}

function hoje(): string {
  return new Date().toISOString().split("T")[0];
}

function novaLinha(lote = "1"): LinhaLancamento {
  return {
    id: crypto.randomUUID(),
    lote,
    lancamentoPadrao: "",
    data: hoje(),
    debito: "",
    credito: "",
    historico: "",
    valor: "",
  };
}

function linhasIniciais(): LinhaLancamento[] {
  return Array.from({ length: 5 }, () => novaLinha());
}

// ─── Autocomplete ────────────────────────────────────────────────────────────
interface AutocompleteProps {
  value: string;
  onChange: (v: string) => void;
  onBlur?: () => void;
  onTab?: () => void;
  placeholder?: string;
  dataOcid?: string;
}

function ContaAutocomplete({
  value,
  onChange,
  onBlur,
  onTab,
  placeholder = "Código da conta",
  dataOcid,
}: AutocompleteProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState(value);
  const inputRef = useRef<HTMLInputElement>(null);

  const filtered = query.trim()
    ? PLANO_CONTAS.filter(
        (c) =>
          c.codigo.includes(query) ||
          c.nome.toLowerCase().includes(query.toLowerCase()),
      ).slice(0, 8)
    : [];

  const handleSelect = (codigo: string) => {
    setQuery(codigo);
    onChange(codigo);
    setOpen(false);
    inputRef.current?.blur();
  };

  return (
    <div className="relative">
      <input
        ref={inputRef}
        data-ocid={dataOcid}
        className="w-full h-8 px-2 text-xs border border-border rounded bg-background focus:outline-none focus:ring-1 focus:ring-ring font-mono"
        placeholder={placeholder}
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          onChange(e.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(query.length > 0)}
        onBlur={() => {
          setTimeout(() => setOpen(false), 150);
          onBlur?.();
        }}
        onKeyDown={(e) => {
          if (e.key === "Tab") {
            setOpen(false);
            onTab?.();
          }
          if (e.key === "Escape") setOpen(false);
        }}
      />
      {open && filtered.length > 0 && (
        <div className="absolute z-50 top-full left-0 mt-0.5 w-64 bg-card border border-border rounded shadow-lg max-h-48 overflow-y-auto">
          {filtered.map((c) => (
            <button
              key={c.codigo}
              type="button"
              className="w-full text-left px-2 py-1.5 hover:bg-accent text-xs flex gap-2"
              onMouseDown={() => handleSelect(c.codigo)}
            >
              <span className="font-mono text-primary font-semibold w-20 shrink-0">
                {c.codigo}
              </span>
              <span className="text-muted-foreground truncate">{c.nome}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Currency formatter ───────────────────────────────────────────────────────
function formatCurrency(raw: string): string {
  const num = Number.parseFloat(raw.replace(",", "."));
  if (Number.isNaN(num)) return raw;
  return num.toLocaleString("pt-BR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

// ─── Main Component ───────────────────────────────────────────────────────────
export default function LancamentoEmMassaPage() {
  const [linhas, setLinhas] = useState<LinhaLancamento[]>(linhasIniciais);
  const [showCsvInfo, setShowCsvInfo] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const rowRefs = useRef<Record<string, Record<string, HTMLElement | null>>>(
    {},
  );

  const updateLinha = useCallback(
    (id: string, field: keyof LinhaLancamento, value: string) => {
      setLinhas((prev) =>
        prev.map((l) => (l.id === id ? { ...l, [field]: value } : l)),
      );
    },
    [],
  );

  const addLinha = () => {
    setLinhas((prev) => [...prev, novaLinha()]);
  };

  const copyLinha = (id: string) => {
    setLinhas((prev) => {
      const idx = prev.findIndex((l) => l.id === id);
      if (idx === -1) return prev;
      const clone = { ...prev[idx], id: crypto.randomUUID() };
      const next = [...prev];
      next.splice(idx + 1, 0, clone);
      return next;
    });
    toast.success("Linha duplicada");
  };

  const deleteLinha = (id: string) => {
    const linha = linhas.find((l) => l.id === id);
    const hasData =
      linha &&
      (linha.debito || linha.credito || linha.historico || linha.valor);
    if (hasData) {
      if (!confirm("Esta linha tem dados. Deseja excluir mesmo assim?")) return;
    }
    setLinhas((prev) => {
      const next = prev.filter((l) => l.id !== id);
      return next.length === 0 ? [novaLinha()] : next;
    });
  };

  const handleSalvar = () => {
    const validas = linhas.filter(
      (l) => l.debito.trim() && l.credito.trim() && l.valor.trim(),
    );
    if (validas.length === 0) {
      toast.error("Preencha ao menos uma linha com Débito, Crédito e Valor");
      return;
    }

    const existentes: object[] = JSON.parse(
      localStorage.getItem("lancamentosContabeis") || "[]",
    );

    const novos = validas.map((l) => ({
      id: crypto.randomUUID(),
      data: l.data || hoje(),
      historico: l.historico || "(Sem histórico)",
      contaDebito: l.debito,
      contaCredito: l.credito,
      valor: Number.parseFloat(l.valor.replace(",", ".")) || 0,
      lote: l.lote || "1",
      lancamentoPadrao: l.lancamentoPadrao,
      criadoEm: new Date().toISOString(),
    }));

    localStorage.setItem(
      "lancamentosContabeis",
      JSON.stringify([...existentes, ...novos]),
    );

    toast.success(`${novos.length} lançamento(s) salvo(s) com sucesso`);
    setLinhas(linhasIniciais());
  };

  const handleImportCsv = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const text = ev.target?.result as string;
      const lines = text.split("\n").filter((l) => l.trim());
      const novas: LinhaLancamento[] = lines.map((line) => {
        const parts = line.split(";");
        return {
          id: crypto.randomUUID(),
          lote: "1",
          lancamentoPadrao: "",
          data: parts[0]?.trim() || hoje(),
          debito: parts[1]?.trim() || "",
          credito: parts[2]?.trim() || "",
          historico: parts[3]?.trim() || "",
          valor: parts[4]?.trim() || "",
        };
      });
      setLinhas((prev) => [
        ...prev.filter((l) => l.debito || l.credito || l.historico || l.valor),
        ...novas,
      ]);
      toast.success(`${novas.length} linha(s) importada(s) do CSV`);
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  return (
    <div className="h-full flex flex-col bg-background">
      {/* Header */}
      <div className="bg-card border-b border-border px-4 py-3 flex items-center justify-between gap-3 flex-wrap">
        <div>
          <h1 className="text-base font-semibold text-foreground">
            Lançamentos em Massa
          </h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            Entrada simplificada de múltiplos lançamentos contábeis
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {/* CSV import info */}
          <div className="relative">
            <Button
              variant="outline"
              size="sm"
              className="gap-1.5 text-xs"
              onClick={() => setShowCsvInfo((p) => !p)}
              data-ocid="btn-csv-info"
            >
              <Upload className="w-3.5 h-3.5" />
              Importar CSV
            </Button>
            {showCsvInfo && (
              <div className="absolute right-0 top-full mt-1 z-50 bg-card border border-border rounded-lg shadow-lg p-3 w-72 text-xs">
                <div className="flex items-start gap-2 mb-2">
                  <Info className="w-3.5 h-3.5 text-primary mt-0.5 shrink-0" />
                  <span className="font-medium text-foreground">
                    Formato do CSV
                  </span>
                  <button
                    type="button"
                    className="ml-auto text-muted-foreground hover:text-foreground"
                    onClick={() => setShowCsvInfo(false)}
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
                <code className="block bg-muted px-2 py-1.5 rounded font-mono text-[11px] text-foreground mb-2">
                  Data;Debito;Credito;Historico;Valor
                </code>
                <p className="text-muted-foreground mb-2">
                  Separador: ponto e vírgula (;). Uma linha por lançamento. Sem
                  cabeçalho.
                </p>
                <Button
                  size="sm"
                  className="w-full text-xs h-7"
                  onClick={() => {
                    setShowCsvInfo(false);
                    fileInputRef.current?.click();
                  }}
                  data-ocid="btn-upload-csv"
                >
                  <Upload className="w-3 h-3 mr-1" />
                  Selecionar arquivo CSV
                </Button>
              </div>
            )}
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv,.txt"
              className="hidden"
              onChange={handleImportCsv}
            />
          </div>

          <Button
            variant="outline"
            size="sm"
            className="gap-1.5 text-xs border-green-600 text-green-700 hover:bg-green-50"
            onClick={addLinha}
            data-ocid="btn-add-linha"
          >
            <Plus className="w-3.5 h-3.5" />
            Adicionar Linha
          </Button>

          <Button
            variant="outline"
            size="sm"
            className="text-xs"
            onClick={() => setLinhas(linhasIniciais())}
            data-ocid="btn-fechar"
          >
            <X className="w-3.5 h-3.5 mr-1" />
            Fechar
          </Button>

          <Button
            size="sm"
            className="gap-1.5 text-xs bg-primary text-primary-foreground"
            onClick={handleSalvar}
            data-ocid="btn-salvar"
          >
            <Check className="w-3.5 h-3.5" />
            Salvar
          </Button>
        </div>
      </div>

      {/* Table */}
      <div className="flex-1 overflow-auto px-4 py-3">
        <div className="min-w-[900px]">
          {/* Column headers */}
          <div className="grid grid-cols-[28px_52px_110px_110px_120px_120px_1fr_100px_56px] gap-1 px-1 mb-1">
            {[
              "#",
              "L",
              "LP",
              "Data",
              "Débito",
              "Crédito",
              "Histórico",
              "Valor",
              "",
            ].map((h) => (
              <span
                key={h}
                className="text-[10px] font-semibold uppercase text-muted-foreground tracking-wide"
              >
                {h}
              </span>
            ))}
          </div>

          {/* Rows */}
          <div className="space-y-0.5">
            {linhas.map((linha, idx) => (
              <LinhaRow
                key={linha.id}
                linha={linha}
                numero={idx + 1}
                onUpdate={updateLinha}
                onCopy={copyLinha}
                onDelete={deleteLinha}
                onAddBelow={() => {
                  setLinhas((prev) => {
                    const next = [...prev];
                    next.splice(idx + 1, 0, novaLinha());
                    return next;
                  });
                }}
                rowRefs={rowRefs}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Footer summary */}
      <div className="bg-card border-t border-border px-4 py-2 flex items-center justify-between text-xs text-muted-foreground">
        <span>
          {linhas.length} linha(s) &bull;{" "}
          {linhas.filter((l) => l.debito && l.credito && l.valor).length}{" "}
          válida(s)
        </span>
        <span>
          Total:{" "}
          <strong className="text-foreground">
            R${" "}
            {linhas
              .reduce(
                (acc, l) =>
                  acc + (Number.parseFloat(l.valor.replace(",", ".")) || 0),
                0,
              )
              .toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
          </strong>
        </span>
      </div>
    </div>
  );
}

// ─── LinhaRow ─────────────────────────────────────────────────────────────────
interface LinhaRowProps {
  linha: LinhaLancamento;
  numero: number;
  onUpdate: (id: string, field: keyof LinhaLancamento, value: string) => void;
  onCopy: (id: string) => void;
  onDelete: (id: string) => void;
  onAddBelow: () => void;
  rowRefs: React.MutableRefObject<
    Record<string, Record<string, HTMLElement | null>>
  >;
}

function LinhaRow({
  linha,
  numero,
  onUpdate,
  onCopy,
  onDelete,
  onAddBelow,
}: LinhaRowProps) {
  const isValid = linha.debito && linha.credito && linha.valor;

  return (
    <div
      className={`grid grid-cols-[28px_52px_110px_110px_120px_120px_1fr_100px_56px] gap-1 px-1 py-0.5 rounded transition-colors ${
        isValid ? "bg-green-50/40" : "hover:bg-muted/40"
      }`}
      data-ocid={`lancamento-row-${numero}`}
    >
      {/* # */}
      <span className="flex items-center justify-center text-[10px] text-muted-foreground font-mono">
        {numero}
      </span>

      {/* Lote */}
      <Input
        className="h-8 text-xs font-mono px-2"
        value={linha.lote}
        onChange={(e) => onUpdate(linha.id, "lote", e.target.value)}
        data-ocid={`lote-${numero}`}
      />

      {/* Lançamento Padrão */}
      <Select
        value={linha.lancamentoPadrao || "none"}
        onValueChange={(v) =>
          onUpdate(linha.id, "lancamentoPadrao", v === "none" ? "" : v)
        }
      >
        <SelectTrigger className="h-8 text-xs" data-ocid={`lp-${numero}`}>
          <SelectValue placeholder="LP..." />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="none">—</SelectItem>
          {LANCAMENTOS_PADRAO.map((lp) => (
            <SelectItem key={lp.codigo} value={lp.codigo}>
              <span className="font-mono text-xs">{lp.codigo}</span>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {/* Data */}
      <input
        type="date"
        className="h-8 px-2 text-xs border border-border rounded bg-background focus:outline-none focus:ring-1 focus:ring-ring w-full"
        value={linha.data}
        onChange={(e) => onUpdate(linha.id, "data", e.target.value)}
        data-ocid={`data-${numero}`}
      />

      {/* Débito */}
      <ContaAutocomplete
        value={linha.debito}
        onChange={(v) => onUpdate(linha.id, "debito", v)}
        placeholder="Cód. débito"
        dataOcid={`debito-${numero}`}
      />

      {/* Crédito */}
      <ContaAutocomplete
        value={linha.credito}
        onChange={(v) => onUpdate(linha.id, "credito", v)}
        placeholder="Cód. crédito"
        dataOcid={`credito-${numero}`}
      />

      {/* Histórico */}
      <input
        className="h-8 px-2 text-xs border border-border rounded bg-background focus:outline-none focus:ring-1 focus:ring-ring w-full min-w-0"
        value={linha.historico}
        onChange={(e) => onUpdate(linha.id, "historico", e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            onAddBelow();
          }
        }}
        placeholder="Descrição do lançamento"
        data-ocid={`historico-${numero}`}
      />

      {/* Valor */}
      <input
        className="h-8 px-2 text-xs border border-border rounded bg-background focus:outline-none focus:ring-1 focus:ring-ring w-full font-mono text-right"
        value={linha.valor}
        onChange={(e) => onUpdate(linha.id, "valor", e.target.value)}
        onBlur={(e) => {
          const fmt = formatCurrency(e.target.value);
          if (fmt !== e.target.value) onUpdate(linha.id, "valor", fmt);
        }}
        placeholder="0,00"
        data-ocid={`valor-${numero}`}
      />

      {/* Ações */}
      <div className="flex items-center gap-0.5">
        <button
          type="button"
          title="Duplicar linha"
          className="p-1 rounded hover:bg-accent text-muted-foreground hover:text-foreground transition-colors"
          onClick={() => onCopy(linha.id)}
          data-ocid={`copy-row-${numero}`}
        >
          <ClipboardCopy className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          title="Excluir linha"
          className="p-1 rounded hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors"
          onClick={() => onDelete(linha.id)}
          data-ocid={`delete-row-${numero}`}
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
