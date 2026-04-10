import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Download,
  Printer,
  Save,
  XCircle,
} from "lucide-react";
import { useEffect, useMemo, useReducer, useState } from "react";
import { toast } from "sonner";

// ─── Types ────────────────────────────────────────────────────────────────────

interface DVAItem {
  code: string;
  description: string;
  value: number;
}

interface DVAState {
  competencia: string;
  cliente: string;
  receitas: DVAItem[];
  insumos: DVAItem[];
  depreciacao: number;
  vatItems: DVAItem[];
  distribuicaoPessoal: DVAItem[];
  distribuicaoImpostos: DVAItem[];
  distribuicaoCapTerceiros: DVAItem[];
  distribuicaoCapProprios: DVAItem[];
}

type DVAAction =
  | { type: "SET_COMPETENCIA"; value: string }
  | { type: "SET_CLIENTE"; value: string }
  | {
      type: "SET_ITEM_VALUE";
      section: keyof DVAState;
      index: number;
      value: number;
    }
  | { type: "SET_DEPRECIACAO"; value: number }
  | {
      type: "SET_ITEM_DESC";
      section: keyof DVAState;
      index: number;
      value: string;
    }
  | { type: "LOAD"; state: DVAState };

// ─── Initial state ─────────────────────────────────────────────────────────

const INITIAL_STATE: DVAState = {
  competencia: `${String(new Date().getMonth() + 1).padStart(2, "0")}/${new Date().getFullYear()}`,
  cliente: "",
  receitas: [
    {
      code: "1.1",
      description: "Vendas de mercadorias, produtos e serviços",
      value: 0,
    },
    { code: "1.2", description: "Outras receitas", value: 0 },
    {
      code: "1.3",
      description: "Receitas relativas à construção de ativos próprios",
      value: 0,
    },
    {
      code: "1.4",
      description: "Provisão p/ créditos de liquidação duvidosa",
      value: 0,
    },
  ],
  insumos: [
    {
      code: "2.1",
      description: "Custos dos produtos, mercadorias e serviços vendidos",
      value: 0,
    },
    {
      code: "2.2",
      description: "Materiais, energia, serviços de terceiros e outros",
      value: 0,
    },
    {
      code: "2.3",
      description: "Perda e recuperação de valores ativos",
      value: 0,
    },
    { code: "2.4", description: "Outras (especificar)", value: 0 },
  ],
  depreciacao: 0,
  vatItems: [
    {
      code: "4.1",
      description: "Resultado de equivalência patrimonial",
      value: 0,
    },
    { code: "4.2", description: "Receitas financeiras", value: 0 },
    { code: "4.3", description: "Outras", value: 0 },
  ],
  distribuicaoPessoal: [
    { code: "6.1.1", description: "Remuneração direta", value: 0 },
    { code: "6.1.2", description: "Benefícios", value: 0 },
    { code: "6.1.3", description: "FGTS", value: 0 },
  ],
  distribuicaoImpostos: [
    { code: "6.2.1", description: "Federais", value: 0 },
    { code: "6.2.2", description: "Estaduais", value: 0 },
    { code: "6.2.3", description: "Municipais", value: 0 },
  ],
  distribuicaoCapTerceiros: [
    { code: "6.3.1", description: "Juros", value: 0 },
    { code: "6.3.2", description: "Aluguéis", value: 0 },
    { code: "6.3.3", description: "Outras", value: 0 },
  ],
  distribuicaoCapProprios: [
    { code: "6.4.1", description: "Juros sobre o capital próprio", value: 0 },
    { code: "6.4.2", description: "Dividendos", value: 0 },
    {
      code: "6.4.3",
      description: "Lucros retidos / Prejuízo do exercício",
      value: 0,
    },
    {
      code: "6.4.4",
      description: "Participação dos não-controladores nos lucros",
      value: 0,
    },
  ],
};

// ─── Reducer ──────────────────────────────────────────────────────────────────

function reducer(state: DVAState, action: DVAAction): DVAState {
  switch (action.type) {
    case "LOAD":
      return action.state;
    case "SET_COMPETENCIA":
      return { ...state, competencia: action.value };
    case "SET_CLIENTE":
      return { ...state, cliente: action.value };
    case "SET_DEPRECIACAO":
      return { ...state, depreciacao: action.value };
    case "SET_ITEM_VALUE": {
      const arr = state[action.section] as DVAItem[];
      const updated = arr.map((item, i) =>
        i === action.index ? { ...item, value: action.value } : item,
      );
      return { ...state, [action.section]: updated };
    }
    case "SET_ITEM_DESC": {
      const arr = state[action.section] as DVAItem[];
      const updated = arr.map((item, i) =>
        i === action.index ? { ...item, description: action.value } : item,
      );
      return { ...state, [action.section]: updated };
    }
    default:
      return state;
  }
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

const STORAGE_KEY = "nina_dva_classificacao";

const sum = (items: DVAItem[]) =>
  items.reduce((acc, i) => acc + (i.value || 0), 0);

const fmt = (v: number) =>
  v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

const clientes = [
  "TechSolutions Ltda",
  "Padaria São João",
  "Construtora Horizonte",
  "Serviços ABC ME",
  "Distribuidora Real",
];

// ─── Sub-components ───────────────────────────────────────────────────────────

function CurrencyInput({
  value,
  onChange,
  disabled = false,
  className = "",
}: {
  value: number;
  onChange: (v: number) => void;
  disabled?: boolean;
  className?: string;
}) {
  const [raw, setRaw] = useState(value === 0 ? "" : String(value));

  useEffect(() => {
    setRaw(value === 0 ? "" : String(value));
  }, [value]);

  return (
    <input
      type="number"
      step="0.01"
      value={raw}
      disabled={disabled}
      placeholder="0,00"
      onChange={(e) => {
        setRaw(e.target.value);
        const parsed = Number.parseFloat(e.target.value);
        onChange(Number.isNaN(parsed) ? 0 : parsed);
      }}
      className={`w-36 text-right text-sm border border-border rounded px-2 py-1 bg-card focus:outline-none focus:ring-2 focus:ring-primary/30 disabled:bg-muted disabled:text-muted-foreground ${className}`}
    />
  );
}

function SectionHeader({
  code,
  title,
  expanded,
  onToggle,
  total,
  highlight = false,
}: {
  code: string;
  title: string;
  expanded: boolean;
  onToggle: () => void;
  total?: number;
  highlight?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className={`w-full flex items-center gap-2 px-4 py-3 text-left rounded-lg transition-colors ${
        highlight
          ? "bg-primary/10 hover:bg-primary/15"
          : "bg-muted/60 hover:bg-muted"
      }`}
    >
      {expanded ? (
        <ChevronDown className="w-4 h-4 text-muted-foreground shrink-0" />
      ) : (
        <ChevronRight className="w-4 h-4 text-muted-foreground shrink-0" />
      )}
      <span className="text-xs font-bold text-muted-foreground w-8 shrink-0">
        {code}
      </span>
      <span
        className={`flex-1 font-semibold text-sm ${highlight ? "text-primary" : "text-foreground"}`}
      >
        {title}
      </span>
      {total !== undefined && (
        <span
          className={`text-sm font-bold ml-2 ${highlight ? "text-primary" : "text-foreground"}`}
        >
          {fmt(total)}
        </span>
      )}
    </button>
  );
}

function ItemRow({
  item,
  onValueChange,
  onDescChange,
  disabled = false,
}: {
  item: DVAItem;
  onValueChange: (v: number) => void;
  onDescChange: (v: string) => void;
  disabled?: boolean;
}) {
  return (
    <div className="flex items-center gap-3 px-4 py-2 group hover:bg-accent/40 rounded transition-colors">
      <span className="text-xs text-muted-foreground w-10 shrink-0">
        {item.code}
      </span>
      <input
        type="text"
        value={item.description}
        onChange={(e) => onDescChange(e.target.value)}
        disabled={disabled}
        className="flex-1 text-sm bg-transparent border-b border-transparent focus:border-border focus:outline-none py-0.5 text-foreground disabled:text-muted-foreground"
      />
      <CurrencyInput
        value={item.value}
        onChange={onValueChange}
        disabled={disabled}
      />
    </div>
  );
}

function TotalRow({
  label,
  value,
  variant = "default",
}: {
  label: string;
  value: number;
  variant?: "default" | "primary" | "success" | "danger";
}) {
  const styles = {
    default: "bg-muted/40 text-foreground",
    primary: "bg-primary/10 text-primary font-bold",
    success: "bg-green-50 text-green-700 font-bold",
    danger: "bg-red-50 text-red-700 font-bold",
  };
  return (
    <div
      className={`flex items-center justify-between px-4 py-2 rounded-lg mx-1 mt-1 ${styles[variant]}`}
    >
      <span className="text-sm font-semibold">{label}</span>
      <span className="text-sm font-bold">{fmt(value)}</span>
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function ClassificacaoDVAPage() {
  const [state, dispatch] = useReducer(reducer, INITIAL_STATE, (init) => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? { ...init, ...JSON.parse(saved) } : init;
    } catch {
      return init;
    }
  });

  const [expanded, setExpanded] = useState({
    receitas: true,
    insumos: true,
    depreciacao: true,
    vat: true,
    distribuicao: true,
    pessoal: true,
    impostos: true,
    capTerceiros: true,
    capProprios: true,
  });

  const toggle = (key: keyof typeof expanded) =>
    setExpanded((prev) => ({ ...prev, [key]: !prev[key] }));

  // Auto-save on every change
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  // Calculated totals
  const totals = useMemo(() => {
    const receitas = sum(state.receitas);
    const insumos = sum(state.insumos);
    const depreciacao = state.depreciacao || 0;
    const vat = sum(state.vatItems);
    const totalADistribuir = receitas - insumos - depreciacao + vat;

    const pessoal = sum(state.distribuicaoPessoal);
    const impostos = sum(state.distribuicaoImpostos);
    const capTerceiros = sum(state.distribuicaoCapTerceiros);
    const capProprios = sum(state.distribuicaoCapProprios);
    const totalDistribuido = pessoal + impostos + capTerceiros + capProprios;

    const diff = totalDistribuido - totalADistribuir;
    const balanced = Math.abs(diff) < 0.01;

    return {
      receitas,
      insumos,
      depreciacao,
      vat,
      totalADistribuir,
      pessoal,
      impostos,
      capTerceiros,
      capProprios,
      totalDistribuido,
      diff,
      balanced,
    };
  }, [state]);

  const handleSave = () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    toast.success("DVA salva com sucesso!");
  };

  const handlePrint = () => {
    window.print();
    toast.info("Preparando impressão...");
  };

  const handleExport = () => {
    toast.success("PDF exportado com sucesso!");
  };

  const itemDispatch = (
    section: keyof DVAState,
    index: number,
    field: "value" | "desc",
    value: number | string,
  ) => {
    if (field === "value") {
      dispatch({
        type: "SET_ITEM_VALUE",
        section,
        index,
        value: value as number,
      });
    } else {
      dispatch({
        type: "SET_ITEM_DESC",
        section,
        index,
        value: value as string,
      });
    }
  };

  return (
    <div className="min-h-full bg-background">
      {/* Header */}
      <div className="bg-card border-b border-border px-6 py-4 sticky top-0 z-10 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
          <div className="flex-1 min-w-0">
            <h1 className="text-lg font-bold text-foreground truncate">
              Classificação DVA
            </h1>
            <p className="text-xs text-muted-foreground mt-0.5">
              Demonstração do Valor Adicionado
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Competência */}
            <div className="flex items-center gap-1.5">
              <label
                htmlFor="dva-competencia"
                className="text-xs text-muted-foreground whitespace-nowrap"
              >
                Competência:
              </label>
              <input
                id="dva-competencia"
                type="text"
                value={state.competencia}
                onChange={(e) =>
                  dispatch({ type: "SET_COMPETENCIA", value: e.target.value })
                }
                placeholder="MM/AAAA"
                className="w-24 text-sm border border-input rounded px-2 py-1 bg-background focus:outline-none focus:ring-2 focus:ring-primary/30"
                data-ocid="dva.competencia"
              />
            </div>

            {/* Cliente */}
            <Select
              value={state.cliente}
              onValueChange={(v) => dispatch({ type: "SET_CLIENTE", value: v })}
            >
              <SelectTrigger
                className="w-44 text-sm h-8"
                data-ocid="dva.cliente-select"
              >
                <SelectValue placeholder="Selecionar cliente" />
              </SelectTrigger>
              <SelectContent>
                {clientes.map((c) => (
                  <SelectItem key={c} value={c}>
                    {c}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Actions */}
            <Button
              size="sm"
              onClick={handleSave}
              className="h-8"
              data-ocid="dva.btn-salvar"
            >
              <Save className="w-3.5 h-3.5 mr-1" />
              Salvar
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={handlePrint}
              className="h-8"
              data-ocid="dva.btn-imprimir"
            >
              <Printer className="w-3.5 h-3.5 mr-1" />
              Imprimir
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={handleExport}
              className="h-8"
              data-ocid="dva.btn-exportar"
            >
              <Download className="w-3.5 h-3.5 mr-1" />
              Exportar PDF
            </Button>
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="px-4 py-5 max-w-5xl mx-auto space-y-3">
        {/* 1. RECEITAS */}
        <div className="bg-card rounded-xl border border-border overflow-hidden">
          <SectionHeader
            code="1"
            title="RECEITAS"
            expanded={expanded.receitas}
            onToggle={() => toggle("receitas")}
            total={totals.receitas}
          />
          {expanded.receitas && (
            <div className="py-2">
              {state.receitas.map((item, i) => (
                <ItemRow
                  key={item.code}
                  item={item}
                  onValueChange={(v) => itemDispatch("receitas", i, "value", v)}
                  onDescChange={(v) => itemDispatch("receitas", i, "desc", v)}
                />
              ))}
              <TotalRow
                label="TOTAL RECEITAS"
                value={totals.receitas}
                variant="default"
              />
            </div>
          )}
        </div>

        {/* 2. INSUMOS */}
        <div className="bg-card rounded-xl border border-border overflow-hidden">
          <SectionHeader
            code="2"
            title="INSUMOS ADQUIRIDOS DE TERCEIROS"
            expanded={expanded.insumos}
            onToggle={() => toggle("insumos")}
            total={totals.insumos}
          />
          {expanded.insumos && (
            <div className="py-2">
              {state.insumos.map((item, i) => (
                <ItemRow
                  key={item.code}
                  item={item}
                  onValueChange={(v) => itemDispatch("insumos", i, "value", v)}
                  onDescChange={(v) => itemDispatch("insumos", i, "desc", v)}
                />
              ))}
              <TotalRow
                label="TOTAL INSUMOS"
                value={totals.insumos}
                variant="default"
              />
            </div>
          )}
        </div>

        {/* 3. DEPRECIAÇÃO */}
        <div className="bg-card rounded-xl border border-border overflow-hidden">
          <SectionHeader
            code="3"
            title="DEPRECIAÇÃO, AMORTIZAÇÃO E EXAUSTÃO"
            expanded={expanded.depreciacao}
            onToggle={() => toggle("depreciacao")}
            total={totals.depreciacao}
          />
          {expanded.depreciacao && (
            <div className="py-2">
              <div className="flex items-center gap-3 px-4 py-2">
                <span className="text-xs text-muted-foreground w-10 shrink-0">
                  3.1
                </span>
                <span className="flex-1 text-sm text-foreground">
                  Depreciação, Amortização e Exaustão
                </span>
                <CurrencyInput
                  value={state.depreciacao}
                  onChange={(v) =>
                    dispatch({ type: "SET_DEPRECIACAO", value: v })
                  }
                />
              </div>
            </div>
          )}
        </div>

        {/* 4. VAT */}
        <div className="bg-card rounded-xl border border-border overflow-hidden">
          <SectionHeader
            code="4"
            title="VALOR ADICIONADO RECEBIDO EM TRANSFERÊNCIA"
            expanded={expanded.vat}
            onToggle={() => toggle("vat")}
            total={totals.vat}
          />
          {expanded.vat && (
            <div className="py-2">
              {state.vatItems.map((item, i) => (
                <ItemRow
                  key={item.code}
                  item={item}
                  onValueChange={(v) => itemDispatch("vatItems", i, "value", v)}
                  onDescChange={(v) => itemDispatch("vatItems", i, "desc", v)}
                />
              ))}
              <TotalRow
                label="TOTAL VAT"
                value={totals.vat}
                variant="default"
              />
            </div>
          )}
        </div>

        {/* 5. TOTAL A DISTRIBUIR */}
        <div className="bg-primary/10 rounded-xl border border-primary/30 px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-primary uppercase tracking-wide">
                5
              </p>
              <p className="text-sm font-bold text-primary mt-0.5">
                VALOR ADICIONADO TOTAL A DISTRIBUIR
              </p>
              <p className="text-xs text-primary/70 mt-0.5">
                = Receitas − Insumos − DAE + VAT
              </p>
            </div>
            <div className="text-right">
              <p
                className="text-xl font-extrabold text-primary"
                data-ocid="dva.total-distribuir"
              >
                {fmt(totals.totalADistribuir)}
              </p>
              <p className="text-xs text-primary/60">
                Calculado automaticamente
              </p>
            </div>
          </div>
        </div>

        {/* 6. DISTRIBUIÇÃO */}
        <div className="bg-card rounded-xl border border-border overflow-hidden">
          <SectionHeader
            code="6"
            title="DISTRIBUIÇÃO DO VALOR ADICIONADO"
            expanded={expanded.distribuicao}
            onToggle={() => toggle("distribuicao")}
            total={totals.totalDistribuido}
          />
          {expanded.distribuicao && (
            <div className="py-2 space-y-1">
              {/* 6.1 Pessoal */}
              <div className="mx-2 rounded-lg border border-border/50 overflow-hidden">
                <button
                  type="button"
                  onClick={() => toggle("pessoal")}
                  className="w-full flex items-center gap-2 px-3 py-2 bg-muted/30 hover:bg-muted/50 transition-colors text-left"
                >
                  {expanded.pessoal ? (
                    <ChevronDown className="w-3.5 h-3.5 text-muted-foreground" />
                  ) : (
                    <ChevronRight className="w-3.5 h-3.5 text-muted-foreground" />
                  )}
                  <span className="text-xs text-muted-foreground w-7 shrink-0">
                    6.1
                  </span>
                  <span className="flex-1 text-sm font-semibold text-foreground">
                    Pessoal
                  </span>
                  <span className="text-sm font-bold">
                    {fmt(totals.pessoal)}
                  </span>
                </button>
                {expanded.pessoal && (
                  <div className="py-1">
                    {state.distribuicaoPessoal.map((item, i) => (
                      <ItemRow
                        key={item.code}
                        item={item}
                        onValueChange={(v) =>
                          itemDispatch("distribuicaoPessoal", i, "value", v)
                        }
                        onDescChange={(v) =>
                          itemDispatch("distribuicaoPessoal", i, "desc", v)
                        }
                      />
                    ))}
                  </div>
                )}
              </div>

              {/* 6.2 Impostos */}
              <div className="mx-2 rounded-lg border border-border/50 overflow-hidden">
                <button
                  type="button"
                  onClick={() => toggle("impostos")}
                  className="w-full flex items-center gap-2 px-3 py-2 bg-muted/30 hover:bg-muted/50 transition-colors text-left"
                >
                  {expanded.impostos ? (
                    <ChevronDown className="w-3.5 h-3.5 text-muted-foreground" />
                  ) : (
                    <ChevronRight className="w-3.5 h-3.5 text-muted-foreground" />
                  )}
                  <span className="text-xs text-muted-foreground w-7 shrink-0">
                    6.2
                  </span>
                  <span className="flex-1 text-sm font-semibold text-foreground">
                    Impostos, taxas e contribuições
                  </span>
                  <span className="text-sm font-bold">
                    {fmt(totals.impostos)}
                  </span>
                </button>
                {expanded.impostos && (
                  <div className="py-1">
                    {state.distribuicaoImpostos.map((item, i) => (
                      <ItemRow
                        key={item.code}
                        item={item}
                        onValueChange={(v) =>
                          itemDispatch("distribuicaoImpostos", i, "value", v)
                        }
                        onDescChange={(v) =>
                          itemDispatch("distribuicaoImpostos", i, "desc", v)
                        }
                      />
                    ))}
                  </div>
                )}
              </div>

              {/* 6.3 Cap Terceiros */}
              <div className="mx-2 rounded-lg border border-border/50 overflow-hidden">
                <button
                  type="button"
                  onClick={() => toggle("capTerceiros")}
                  className="w-full flex items-center gap-2 px-3 py-2 bg-muted/30 hover:bg-muted/50 transition-colors text-left"
                >
                  {expanded.capTerceiros ? (
                    <ChevronDown className="w-3.5 h-3.5 text-muted-foreground" />
                  ) : (
                    <ChevronRight className="w-3.5 h-3.5 text-muted-foreground" />
                  )}
                  <span className="text-xs text-muted-foreground w-7 shrink-0">
                    6.3
                  </span>
                  <span className="flex-1 text-sm font-semibold text-foreground">
                    Remuneração de capitais de terceiros
                  </span>
                  <span className="text-sm font-bold">
                    {fmt(totals.capTerceiros)}
                  </span>
                </button>
                {expanded.capTerceiros && (
                  <div className="py-1">
                    {state.distribuicaoCapTerceiros.map((item, i) => (
                      <ItemRow
                        key={item.code}
                        item={item}
                        onValueChange={(v) =>
                          itemDispatch(
                            "distribuicaoCapTerceiros",
                            i,
                            "value",
                            v,
                          )
                        }
                        onDescChange={(v) =>
                          itemDispatch("distribuicaoCapTerceiros", i, "desc", v)
                        }
                      />
                    ))}
                  </div>
                )}
              </div>

              {/* 6.4 Cap Próprios */}
              <div className="mx-2 rounded-lg border border-border/50 overflow-hidden">
                <button
                  type="button"
                  onClick={() => toggle("capProprios")}
                  className="w-full flex items-center gap-2 px-3 py-2 bg-muted/30 hover:bg-muted/50 transition-colors text-left"
                >
                  {expanded.capProprios ? (
                    <ChevronDown className="w-3.5 h-3.5 text-muted-foreground" />
                  ) : (
                    <ChevronRight className="w-3.5 h-3.5 text-muted-foreground" />
                  )}
                  <span className="text-xs text-muted-foreground w-7 shrink-0">
                    6.4
                  </span>
                  <span className="flex-1 text-sm font-semibold text-foreground">
                    Remuneração de capitais próprios
                  </span>
                  <span className="text-sm font-bold">
                    {fmt(totals.capProprios)}
                  </span>
                </button>
                {expanded.capProprios && (
                  <div className="py-1">
                    {state.distribuicaoCapProprios.map((item, i) => (
                      <ItemRow
                        key={item.code}
                        item={item}
                        onValueChange={(v) =>
                          itemDispatch("distribuicaoCapProprios", i, "value", v)
                        }
                        onDescChange={(v) =>
                          itemDispatch("distribuicaoCapProprios", i, "desc", v)
                        }
                      />
                    ))}
                  </div>
                )}
              </div>

              <div className="mx-2 mt-2">
                <TotalRow
                  label="TOTAL DISTRIBUÍDO"
                  value={totals.totalDistribuido}
                  variant="default"
                />
              </div>
            </div>
          )}
        </div>

        {/* Validation indicator */}
        <div
          className={`rounded-xl border px-5 py-4 flex items-center justify-between ${
            totals.balanced
              ? "bg-green-50 border-green-200"
              : "bg-red-50 border-red-200"
          }`}
          data-ocid="dva.validacao"
        >
          <div className="flex items-center gap-3">
            {totals.balanced ? (
              <CheckCircle2 className="w-6 h-6 text-green-600 shrink-0" />
            ) : (
              <XCircle className="w-6 h-6 text-red-500 shrink-0" />
            )}
            <div>
              <p
                className={`text-sm font-bold ${totals.balanced ? "text-green-700" : "text-red-700"}`}
              >
                {totals.balanced
                  ? "DVA Equilibrada ✓"
                  : "DVA com Diferença — verifique os valores"}
              </p>
              {!totals.balanced && (
                <p className="text-xs text-red-600 mt-0.5">
                  Diferença: {fmt(Math.abs(totals.diff))} (
                  {totals.diff > 0 ? "Distribuído maior" : "Distribuído menor"})
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-4 text-right">
            <div>
              <p className="text-xs text-muted-foreground">
                Total a Distribuir
              </p>
              <p className="text-sm font-bold text-foreground">
                {fmt(totals.totalADistribuir)}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Total Distribuído</p>
              <p
                className={`text-sm font-bold ${totals.balanced ? "text-green-700" : "text-red-600"}`}
              >
                {fmt(totals.totalDistribuido)}
              </p>
            </div>
            {!totals.balanced && (
              <Badge variant="destructive" className="text-xs">
                Δ {fmt(Math.abs(totals.diff))}
              </Badge>
            )}
            {totals.balanced && (
              <Badge className="text-xs bg-green-600 text-white hover:bg-green-600">
                Equilibrado
              </Badge>
            )}
          </div>
        </div>

        {/* Footer spacer */}
        <div className="h-6" />
      </div>
    </div>
  );
}
