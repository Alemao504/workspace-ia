import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import {
  BookOpen,
  ChevronDown,
  CreditCard,
  DollarSign,
  FileText,
  Plus,
  Search,
  X,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { useAppContext } from "../contexts/AppContext";

// ── Plano de Contas ─────────────────────────────────────────────────────────
interface Conta {
  codigo: string;
  descricao: string;
}

const PLANO_CONTAS: Conta[] = [
  { codigo: "1.1.1", descricao: "Caixa" },
  { codigo: "1.1.2", descricao: "Banco Conta Movimento" },
  { codigo: "1.1.3", descricao: "Clientes" },
  { codigo: "1.1.4", descricao: "Adiantamentos a Clientes" },
  { codigo: "1.1.5", descricao: "Impostos a Recuperar" },
  { codigo: "1.2.1", descricao: "Estoques de Mercadorias" },
  { codigo: "1.2.2", descricao: "Estoques de Matéria-Prima" },
  { codigo: "1.3.1", descricao: "Imobilizado — Máquinas e Equipamentos" },
  { codigo: "1.3.2", descricao: "Imobilizado — Veículos" },
  { codigo: "1.3.3", descricao: "Imobilizado — Móveis e Utensílios" },
  { codigo: "1.4.1", descricao: "Intangível — Software" },
  { codigo: "2.1.1", descricao: "Fornecedores" },
  { codigo: "2.1.2", descricao: "Salários a Pagar" },
  { codigo: "2.1.3", descricao: "INSS a Recolher" },
  { codigo: "2.1.4", descricao: "FGTS a Recolher" },
  { codigo: "2.1.5", descricao: "ICMS a Recolher" },
  { codigo: "2.1.6", descricao: "PIS e COFINS a Recolher" },
  { codigo: "2.2.1", descricao: "Empréstimos Bancários" },
  { codigo: "2.2.2", descricao: "Financiamentos a Longo Prazo" },
  { codigo: "3.1.1", descricao: "Receita de Vendas de Mercadorias" },
  { codigo: "3.1.2", descricao: "Receita de Prestação de Serviços" },
  { codigo: "3.1.3", descricao: "Receita de Comissões" },
  { codigo: "3.2.1", descricao: "Receitas Financeiras" },
  { codigo: "3.2.2", descricao: "Receitas de Variação Cambial" },
  { codigo: "4.1.1", descricao: "Custo das Mercadorias Vendidas" },
  { codigo: "4.1.2", descricao: "Custo dos Serviços Prestados" },
  { codigo: "4.2.1", descricao: "Despesas com Pessoal" },
  { codigo: "4.2.2", descricao: "Despesas Administrativas" },
  { codigo: "4.2.3", descricao: "Despesas com Aluguel" },
  { codigo: "4.2.4", descricao: "Despesas com Energia e Água" },
  { codigo: "4.3.1", descricao: "Despesas Financeiras" },
  { codigo: "4.3.2", descricao: "Despesas com Juros e Multas" },
];

const CENTROS_CUSTO = [
  "Administrativo",
  "Comercial",
  "Financeiro",
  "Operacional",
  "RH e Pessoal",
  "Tecnologia",
  "Marketing",
  "Produção",
];

const HISTORICOS_PADRAO = [
  "Venda de mercadorias a vista",
  "Compra de mercadorias a prazo",
  "Pagamento de fornecedor",
  "Recebimento de cliente",
  "Pagamento de salários",
  "Recolhimento de impostos",
  "Depreciação de imobilizado",
  "Receita de serviços prestados",
  "Pagamento de despesas administrativas",
  "Transferência bancária",
  "Devolução de mercadoria",
  "Ajuste de estoque",
];

// ── Types ────────────────────────────────────────────────────────────────────
interface FormData {
  formula: string;
  configuracao: string;
  nLote: string;
  nLancamento: string;
  data: string;
  referencia: string;
  lancamentoPadrao: string;
  contaDebito: string;
  centroCustoDebito: string;
  contaCredito: string;
  centroCustoCredito: string;
  historicoPadrao: string;
  historicoVariavel: string;
  valor: string;
}

const today = new Date().toISOString().split("T")[0];
const mesRef = `${String(new Date().getMonth() + 1).padStart(2, "0")}/${new Date().getFullYear()}`;

const emptyForm = (): FormData => ({
  formula: "Um débito para um crédito",
  configuracao: "",
  nLote: String(Math.floor(Math.random() * 900) + 100),
  nLancamento: String(Math.floor(Math.random() * 9000) + 1000),
  data: today,
  referencia: mesRef,
  lancamentoPadrao: "",
  contaDebito: "",
  centroCustoDebito: "",
  contaCredito: "",
  centroCustoCredito: "",
  historicoPadrao: "",
  historicoVariavel: "",
  valor: "",
});

// ── Autocomplete Component ────────────────────────────────────────────────────
interface AutocompleteContaProps {
  id: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  "data-ocid"?: string;
}

function AutocompleteConta({
  id,
  value,
  onChange,
  placeholder = "Código ou descrição...",
  "data-ocid": dataOcid,
}: AutocompleteContaProps) {
  const [query, setQuery] = useState(value);
  const [open, setOpen] = useState(false);
  const [highlighted, setHighlighted] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  const filtered =
    query.length >= 2
      ? PLANO_CONTAS.filter(
          (c) =>
            c.codigo.toLowerCase().includes(query.toLowerCase()) ||
            c.descricao.toLowerCase().includes(query.toLowerCase()),
        ).slice(0, 8)
      : [];

  // Sync external value resets
  useEffect(() => {
    setQuery(value);
  }, [value]);

  const select = useCallback(
    (conta: Conta) => {
      const label = `${conta.codigo} - ${conta.descricao}`;
      setQuery(label);
      onChange(label);
      setOpen(false);
    },
    [onChange],
  );

  const handleKey = (e: React.KeyboardEvent) => {
    if (!open) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlighted((h) => Math.min(h + 1, filtered.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlighted((h) => Math.max(h - 1, 0));
    } else if (e.key === "Enter" && filtered[highlighted]) {
      e.preventDefault();
      select(filtered[highlighted]);
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  };

  // Close on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  return (
    <div ref={containerRef} className="relative">
      <div className="relative">
        <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground pointer-events-none" />
        <Input
          id={id}
          data-ocid={dataOcid}
          className="pl-8 pr-8 h-9 text-sm font-mono"
          placeholder={placeholder}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            onChange(e.target.value);
            setOpen(true);
            setHighlighted(0);
          }}
          onFocus={() => query.length >= 2 && setOpen(true)}
          onKeyDown={handleKey}
          autoComplete="off"
        />
        {query && (
          <button
            type="button"
            className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            onClick={() => {
              setQuery("");
              onChange("");
            }}
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
      {open && filtered.length > 0 && (
        <ul className="absolute z-50 mt-1 w-full max-h-52 overflow-y-auto rounded-md border border-border bg-card shadow-lg">
          {filtered.map((conta, i) => (
            <li key={conta.codigo}>
              <button
                type="button"
                className={`w-full text-left px-3 py-2 text-xs transition-colors ${
                  i === highlighted
                    ? "bg-primary text-primary-foreground"
                    : "hover:bg-accent"
                }`}
                onMouseDown={(e) => {
                  e.preventDefault();
                  select(conta);
                }}
                onMouseEnter={() => setHighlighted(i)}
              >
                <span className="font-mono font-semibold">{conta.codigo}</span>
                <span className="text-muted-foreground ml-2">
                  {conta.descricao}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

// ── Saldo Modal ───────────────────────────────────────────────────────────────
interface SaldoModalProps {
  conta: string;
  open: boolean;
  onClose: () => void;
}

function SaldoModal({ conta, open, onClose }: SaldoModalProps) {
  const num = conta
    ? (conta.charCodeAt(0) * 1234 + conta.charCodeAt(2) * 567) % 150000
    : 0;
  const saldoFicticio = num.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-base">
            <DollarSign className="w-4 h-4 text-emerald-600" />
            Saldo da Conta
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-3">
          <div className="bg-muted rounded-lg p-3">
            <p className="text-xs text-muted-foreground mb-1">Conta</p>
            <p className="text-sm font-mono font-semibold">
              {conta || "Nenhuma conta selecionada"}
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-3">
              <p className="text-xs text-emerald-600 mb-1">Saldo Devedor</p>
              <p className="text-base font-mono font-bold text-emerald-700">
                {saldoFicticio}
              </p>
            </div>
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
              <p className="text-xs text-blue-600 mb-1">Saldo Credor</p>
              <p className="text-base font-mono font-bold text-blue-700">
                R$ 0,00
              </p>
            </div>
          </div>
          <p className="text-xs text-muted-foreground text-center">
            Referência: {mesRef}
          </p>
        </div>
        <div className="flex justify-end">
          <Button size="sm" variant="outline" onClick={onClose}>
            Fechar
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// ── Currency Input helper ────────────────────────────────────────────────────
function formatCurrency(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (!digits) return "";
  const num = Number.parseInt(digits, 10) / 100;
  return num.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

// ── Main Page ────────────────────────────────────────────────────────────────
export default function LancamentoNormalPage() {
  const { setCurrentPage } = useAppContext();
  const [form, setForm] = useState<FormData>(emptyForm());
  const [saldoTarget, setSaldoTarget] = useState<"debito" | "credito" | null>(
    null,
  );
  const [errors, setErrors] = useState<Partial<Record<keyof FormData, string>>>(
    {},
  );

  const set = (field: keyof FormData, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const validate = (): boolean => {
    const newErrors: Partial<Record<keyof FormData, string>> = {};
    if (!form.nLote) newErrors.nLote = "Obrigatório";
    if (!form.nLancamento) newErrors.nLancamento = "Obrigatório";
    if (!form.data) newErrors.data = "Obrigatório";
    if (!form.referencia) newErrors.referencia = "Obrigatório";
    if (!form.contaDebito) newErrors.contaDebito = "Selecione a conta débito";
    if (!form.contaCredito)
      newErrors.contaCredito = "Selecione a conta crédito";
    if (!form.valor) newErrors.valor = "Informe o valor";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSalvar = () => {
    if (!validate()) {
      toast.error("Preencha os campos obrigatórios antes de salvar.");
      return;
    }
    const id = `lanc_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    const lancamentos: FormData[] = JSON.parse(
      localStorage.getItem("lancamentos_normais") || "[]",
    );
    lancamentos.push({ ...form, configuracao: id });
    localStorage.setItem("lancamentos_normais", JSON.stringify(lancamentos));
    toast.success("Lançamento salvo com sucesso!");
    setForm(emptyForm());
  };

  const handleNovo = () => {
    setForm(emptyForm());
    setErrors({});
    toast.info("Formulário limpo para novo lançamento.");
  };

  const handleFechar = () => {
    const hasData =
      form.contaDebito ||
      form.contaCredito ||
      form.valor ||
      form.historicoVariavel;
    if (hasData) {
      if (!window.confirm("Deseja sair sem salvar?")) return;
    }
    setCurrentPage("dashboardContabil" as never);
  };

  const saldoConta =
    saldoTarget === "debito" ? form.contaDebito : form.contaCredito;

  return (
    <div className="bg-background min-h-screen p-4 md:p-6 space-y-4">
      {/* ── Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center shadow-sm">
            <BookOpen className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-foreground leading-tight">
              Lançamento Normal
            </h1>
            <p className="text-xs text-muted-foreground mt-0.5">
              Diário contábil — partidas dobradas
            </p>
          </div>
        </div>
        <Badge
          variant="outline"
          className="self-start sm:self-auto bg-blue-50 border-blue-200 text-blue-700 text-xs px-3 py-1"
        >
          <FileText className="w-3 h-3 mr-1.5" />
          Origem: Manual
        </Badge>
      </div>

      {/* ── Form Card ── */}
      <Card className="border border-border shadow-sm">
        <CardHeader className="pb-3 pt-4 px-5">
          <CardTitle className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
            Identificação do Lançamento
          </CardTitle>
        </CardHeader>
        <CardContent className="px-5 pb-5 space-y-5">
          {/* Row 1: Fórmula + Configuração */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="formula" className="text-xs font-medium">
                Fórmula <span className="text-destructive">*</span>
              </Label>
              <Select
                value={form.formula}
                onValueChange={(v) => set("formula", v)}
              >
                <SelectTrigger
                  id="formula"
                  data-ocid="lanc.formula.select"
                  className="h-9 text-sm"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Um débito para um crédito">
                    Um débito para um crédito
                  </SelectItem>
                  <SelectItem value="Um débito para vários créditos">
                    Um débito para vários créditos
                  </SelectItem>
                  <SelectItem value="Vários débitos para um crédito">
                    Vários débitos para um crédito
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="configuracao" className="text-xs font-medium">
                Configuração{" "}
                <span className="text-muted-foreground">(opcional)</span>
              </Label>
              <Input
                id="configuracao"
                data-ocid="lanc.configuracao.input"
                className="h-9 text-sm"
                placeholder="Descrição da configuração"
                value={form.configuracao}
                onChange={(e) => set("configuracao", e.target.value)}
              />
            </div>
          </div>

          {/* Row 2: Nº Lote + Nº Lançamento + Data + Referência */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="nLote" className="text-xs font-medium">
                Nº Lote <span className="text-destructive">*</span>
              </Label>
              <Input
                id="nLote"
                type="number"
                data-ocid="lanc.lote.input"
                className={`h-9 text-sm font-mono ${errors.nLote ? "border-destructive" : ""}`}
                value={form.nLote}
                onChange={(e) => set("nLote", e.target.value)}
              />
              {errors.nLote && (
                <p className="text-xs text-destructive">{errors.nLote}</p>
              )}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="nLancamento" className="text-xs font-medium">
                Nº Lançamento <span className="text-destructive">*</span>
              </Label>
              <Input
                id="nLancamento"
                type="number"
                data-ocid="lanc.numero.input"
                className={`h-9 text-sm font-mono ${errors.nLancamento ? "border-destructive" : ""}`}
                value={form.nLancamento}
                onChange={(e) => set("nLancamento", e.target.value)}
              />
              {errors.nLancamento && (
                <p className="text-xs text-destructive">{errors.nLancamento}</p>
              )}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="data" className="text-xs font-medium">
                Data do Lançamento <span className="text-destructive">*</span>
              </Label>
              <Input
                id="data"
                type="date"
                data-ocid="lanc.data.input"
                className={`h-9 text-sm ${errors.data ? "border-destructive" : ""}`}
                value={form.data}
                onChange={(e) => set("data", e.target.value)}
              />
              {errors.data && (
                <p className="text-xs text-destructive">{errors.data}</p>
              )}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="referencia" className="text-xs font-medium">
                Referência (MM/AAAA) <span className="text-destructive">*</span>
              </Label>
              <Input
                id="referencia"
                data-ocid="lanc.referencia.input"
                className={`h-9 text-sm font-mono ${errors.referencia ? "border-destructive" : ""}`}
                placeholder="04/2026"
                maxLength={7}
                value={form.referencia}
                onChange={(e) => {
                  let v = e.target.value.replace(/[^\d/]/g, "");
                  if (v.length === 2 && !v.includes("/")) v = `${v}/`;
                  set("referencia", v);
                }}
              />
              {errors.referencia && (
                <p className="text-xs text-destructive">{errors.referencia}</p>
              )}
            </div>
          </div>

          {/* Row 3: Lançamento Padrão */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="lancamentoPadrao" className="text-xs font-medium">
                Lançamento Padrão{" "}
                <span className="text-muted-foreground">(opcional)</span>
              </Label>
              <Select
                value={form.lancamentoPadrao}
                onValueChange={(v) => set("lancamentoPadrao", v)}
              >
                <SelectTrigger
                  id="lancamentoPadrao"
                  data-ocid="lanc.padrao.select"
                  className="h-9 text-sm"
                >
                  <SelectValue placeholder="Selecionar modelo" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Nenhum</SelectItem>
                  <SelectItem value="venda_av">
                    Venda de Mercadorias à Vista
                  </SelectItem>
                  <SelectItem value="compra_ap">
                    Compra de Mercadorias a Prazo
                  </SelectItem>
                  <SelectItem value="pag_forn">
                    Pagamento a Fornecedor
                  </SelectItem>
                  <SelectItem value="rec_cli">
                    Recebimento de Cliente
                  </SelectItem>
                  <SelectItem value="pag_sal">Pagamento de Salários</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <Separator />

          {/* ── Partidas ── */}
          <p className="text-sm font-semibold text-foreground">
            Partidas Contábeis
          </p>

          {/* Débito */}
          <div className="rounded-lg border border-blue-200 bg-blue-50/40 p-4 space-y-3">
            <p className="text-xs font-semibold text-blue-700 uppercase tracking-wide">
              Débito
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="contaDebito" className="text-xs font-medium">
                  Conta Débito <span className="text-destructive">*</span>
                </Label>
                <div className="flex gap-2">
                  <div className="flex-1">
                    <AutocompleteConta
                      id="contaDebito"
                      data-ocid="lanc.conta_debito.input"
                      value={form.contaDebito}
                      onChange={(v) => set("contaDebito", v)}
                      placeholder="Digite código ou nome..."
                    />
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className="h-9 px-2.5 text-xs shrink-0 border-blue-300 text-blue-700 hover:bg-blue-100"
                    data-ocid="lanc.saldo_debito.button"
                    onClick={() => setSaldoTarget("debito")}
                    title="Ver saldo da conta"
                  >
                    <CreditCard className="w-3.5 h-3.5 mr-1" />
                    Saldo
                  </Button>
                </div>
                {errors.contaDebito && (
                  <p className="text-xs text-destructive">
                    {errors.contaDebito}
                  </p>
                )}
              </div>
              <div className="space-y-1.5">
                <Label
                  htmlFor="centroCustoDebito"
                  className="text-xs font-medium"
                >
                  Centro de Custo{" "}
                  <span className="text-muted-foreground">(opcional)</span>
                </Label>
                <Select
                  value={form.centroCustoDebito}
                  onValueChange={(v) => set("centroCustoDebito", v)}
                >
                  <SelectTrigger
                    id="centroCustoDebito"
                    data-ocid="lanc.cc_debito.select"
                    className="h-9 text-sm"
                  >
                    <SelectValue placeholder="Selecionar" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">Nenhum</SelectItem>
                    {CENTROS_CUSTO.map((cc) => (
                      <SelectItem key={cc} value={cc}>
                        {cc}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          {/* Crédito */}
          <div className="rounded-lg border border-orange-200 bg-orange-50/40 p-4 space-y-3">
            <p className="text-xs font-semibold text-orange-700 uppercase tracking-wide">
              Crédito
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="contaCredito" className="text-xs font-medium">
                  Conta Crédito <span className="text-destructive">*</span>
                </Label>
                <div className="flex gap-2">
                  <div className="flex-1">
                    <AutocompleteConta
                      id="contaCredito"
                      data-ocid="lanc.conta_credito.input"
                      value={form.contaCredito}
                      onChange={(v) => set("contaCredito", v)}
                      placeholder="Digite código ou nome..."
                    />
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className="h-9 px-2.5 text-xs shrink-0 border-orange-300 text-orange-700 hover:bg-orange-100"
                    data-ocid="lanc.saldo_credito.button"
                    onClick={() => setSaldoTarget("credito")}
                    title="Ver saldo da conta"
                  >
                    <CreditCard className="w-3.5 h-3.5 mr-1" />
                    Saldo
                  </Button>
                </div>
                {errors.contaCredito && (
                  <p className="text-xs text-destructive">
                    {errors.contaCredito}
                  </p>
                )}
              </div>
              <div className="space-y-1.5">
                <Label
                  htmlFor="centroCustoCredito"
                  className="text-xs font-medium"
                >
                  Centro de Custo{" "}
                  <span className="text-muted-foreground">(opcional)</span>
                </Label>
                <Select
                  value={form.centroCustoCredito}
                  onValueChange={(v) => set("centroCustoCredito", v)}
                >
                  <SelectTrigger
                    id="centroCustoCredito"
                    data-ocid="lanc.cc_credito.select"
                    className="h-9 text-sm"
                  >
                    <SelectValue placeholder="Selecionar" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">Nenhum</SelectItem>
                    {CENTROS_CUSTO.map((cc) => (
                      <SelectItem key={cc} value={cc}>
                        {cc}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          <Separator />

          {/* ── Histórico ── */}
          <p className="text-sm font-semibold text-foreground">Histórico</p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="historicoPadrao" className="text-xs font-medium">
                Histórico Padrão{" "}
                <span className="text-muted-foreground">(opcional)</span>
              </Label>
              <Select
                value={form.historicoPadrao}
                onValueChange={(v) => set("historicoPadrao", v)}
              >
                <SelectTrigger
                  id="historicoPadrao"
                  data-ocid="lanc.hist_padrao.select"
                  className="h-9 text-sm"
                >
                  <SelectValue placeholder="Selecionar histórico" />
                  <ChevronDown className="w-4 h-4 opacity-50" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Nenhum</SelectItem>
                  {HISTORICOS_PADRAO.map((h) => (
                    <SelectItem key={h} value={h}>
                      {h}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label
                htmlFor="historicoVariavel"
                className="text-xs font-medium"
              >
                Histórico Variável / Complemento{" "}
                <span className="text-muted-foreground">(opcional)</span>
              </Label>
              <Textarea
                id="historicoVariavel"
                data-ocid="lanc.hist_variavel.input"
                className="text-sm resize-none min-h-[36px] h-9"
                placeholder="Texto livre de complemento..."
                rows={1}
                value={form.historicoVariavel}
                onChange={(e) => set("historicoVariavel", e.target.value)}
              />
            </div>
          </div>

          <Separator />

          {/* ── Valor ── */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-end">
            <div className="space-y-1.5">
              <Label htmlFor="valor" className="text-xs font-medium">
                Valor <span className="text-destructive">*</span>
              </Label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm font-mono text-muted-foreground">
                  R$
                </span>
                <Input
                  id="valor"
                  data-ocid="lanc.valor.input"
                  className={`h-9 pl-8 text-sm font-mono text-right ${errors.valor ? "border-destructive" : ""}`}
                  placeholder="0,00"
                  value={form.valor}
                  onChange={(e) => set("valor", formatCurrency(e.target.value))}
                />
              </div>
              {errors.valor && (
                <p className="text-xs text-destructive">{errors.valor}</p>
              )}
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-medium">
                Origem do Lançamento
              </Label>
              <div className="h-9 flex items-center">
                <Badge className="bg-muted text-muted-foreground border border-border font-mono text-xs px-3 py-1">
                  Manual
                </Badge>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* ── Action Buttons ── */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pb-4">
        <Button
          data-ocid="lanc.salvar.primary_button"
          className="bg-blue-600 hover:bg-blue-700 text-white gap-2 h-10"
          onClick={handleSalvar}
        >
          <FileText className="w-4 h-4" />
          Salvar Lançamento
        </Button>
        <Button
          variant="outline"
          data-ocid="lanc.novo.outline_button"
          className="gap-2 h-10"
          onClick={handleNovo}
        >
          <Plus className="w-4 h-4" />
          Novo
        </Button>
        <Button
          variant="secondary"
          data-ocid="lanc.fechar.secondary_button"
          className="gap-2 h-10 sm:ml-auto"
          onClick={handleFechar}
        >
          <X className="w-4 h-4" />
          Fechar
        </Button>
      </div>

      {/* ── Saldo Modal ── */}
      <SaldoModal
        conta={saldoConta}
        open={saldoTarget !== null}
        onClose={() => setSaldoTarget(null)}
      />
    </div>
  );
}
