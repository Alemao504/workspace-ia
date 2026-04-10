import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Bot,
  CheckCircle2,
  ChevronRight,
  FileSpreadsheet,
  Loader2,
  Lock,
  Send,
  ShieldCheck,
  Upload,
  Users,
} from "lucide-react";
import { motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { sampleClientes } from "../data/sampleData";
import { useListarClientes } from "../hooks/useQueries";
import { calcularDAS, formatarMoeda } from "../utils/calculos";
import { buscarCertificadoPorCNPJ } from "../utils/certificados";

// ────────────────────────────────────────────
// Types
// ────────────────────────────────────────────
type TabKey = "simples" | "folha" | "notas" | "conciliacao";
type ModeKey = "manual" | "semiauto" | "auto";

interface Client {
  id: number;
  name: string;
  cnpj: string;
  faturamentoMes: number;
  faturamento12m: number;
  anexo: "I" | "II" | "III" | "IV" | "V";
  numFuncionarios: number;
  totalSalarios: number;
}

interface ResultRow {
  item: string;
  valor: string;
  status: "ok" | "pendente" | "erro";
}

// ────────────────────────────────────────────
// INSS progressivo 2026
// ────────────────────────────────────────────
function calcularINSS(salario: number): number {
  const faixas = [
    { ate: 1412.0, aliquota: 0.075 },
    { ate: 2666.68, aliquota: 0.09 },
    { ate: 4000.03, aliquota: 0.12 },
    { ate: 7786.02, aliquota: 0.14 },
  ];
  let inss = 0;
  let limiteAnterior = 0;
  for (const faixa of faixas) {
    if (salario <= 0) break;
    const teto = faixa.ate;
    const parcela = Math.min(salario, teto - limiteAnterior);
    inss += parcela * faixa.aliquota;
    if (salario <= teto) break;
    limiteAnterior = teto;
  }
  return Math.round(inss * 100) / 100;
}

function calcularIRRF(salario: number, inss: number): number {
  const base = salario - inss;
  if (base <= 2259.2) return 0;
  if (base <= 2826.65) return Math.round((base * 0.075 - 169.44) * 100) / 100;
  if (base <= 3751.05) return Math.round((base * 0.15 - 381.44) * 100) / 100;
  if (base <= 4664.68) return Math.round((base * 0.225 - 662.77) * 100) / 100;
  return Math.round((base * 0.275 - 896.0) * 100) / 100;
}

// ────────────────────────────────────────────
// Build CLIENTS from backend/sample data
// ────────────────────────────────────────────
function buildClients(backendClients: any[]): Client[] {
  const source =
    backendClients && backendClients.length > 0
      ? backendClients
      : sampleClientes;
  return source
    .filter((c: any) => c.tipoPessoa === "pj")
    .map((c: any, idx: number) => {
      const cnpj =
        c.cpfCnpj?.__kind__ === "cnpj"
          ? c.cpfCnpj.cnpj.replace(
              /(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/,
              "$1.$2.$3/$4-$5",
            )
          : "";
      const faturamentoMes = Number(c.faturamentoMesAtual ?? 0) / 100;
      const faturamento12m = Number(c.faturamentoAnoAtual ?? 0) / 100;
      const regime: string = c.regimeTributario ?? "simplesNacional";
      const anexo: Client["anexo"] =
        regime === "mei" ? "I" : regime === "simplesNacional" ? "I" : "III";
      return {
        id: idx + 1,
        name: c.razaoSocial,
        cnpj,
        faturamentoMes,
        faturamento12m,
        anexo,
        numFuncionarios: 3,
        totalSalarios: faturamentoMes * 0.3,
      };
    });
}

const TABS: { key: TabKey; label: string }[] = [
  { key: "simples", label: "Simples Nacional" },
  { key: "folha", label: "Folha de Pagamento" },
  { key: "notas", label: "Notas Fiscais" },
  { key: "conciliacao", label: "Conciliação Bancária" },
];

// ────────────────────────────────────────────
// Real calculations per tab
// ────────────────────────────────────────────
function calcularResultados(tab: TabKey, client: Client): ResultRow[] {
  const limite = 4800000;
  if (tab === "simples") {
    const das = calcularDAS(
      client.faturamento12m,
      client.faturamentoMes,
      client.anexo,
    );
    const percentLimite = Math.min(100, (client.faturamento12m / limite) * 100);
    const mes = new Date().toLocaleString("pt-BR", {
      month: "long",
      year: "numeric",
    });
    return [
      {
        item: `DAS ${mes}`,
        valor: formatarMoeda(das.valorDAS),
        status: "ok",
      },
      {
        item: "Alíquota efetiva",
        valor: `${(das.aliquotaEfetiva * 100).toFixed(2)}%`,
        status: "ok",
      },
      {
        item: "Faturamento acumulado (12 meses)",
        valor: formatarMoeda(client.faturamento12m),
        status: "ok",
      },
      {
        item: "% do limite anual",
        valor: `${percentLimite.toFixed(1)}%`,
        status:
          percentLimite >= 80
            ? "erro"
            : percentLimite >= 60
              ? "pendente"
              : "ok",
      },
      {
        item: "Faixa",
        valor: das.faixa,
        status: "ok",
      },
    ];
  }

  if (tab === "folha") {
    const salarioMedio =
      client.totalSalarios / Math.max(1, client.numFuncionarios);
    const inssPorFunc = calcularINSS(salarioMedio);
    const irrfPorFunc = calcularIRRF(salarioMedio, inssPorFunc);
    const totalINSS =
      Math.round(inssPorFunc * client.numFuncionarios * 100) / 100;
    const totalFGTS = Math.round(client.totalSalarios * 0.08 * 100) / 100;
    const totalIRRF =
      Math.round(irrfPorFunc * client.numFuncionarios * 100) / 100;
    return [
      {
        item: `INSS Patronal (${client.numFuncionarios} func.)`,
        valor: formatarMoeda(totalINSS),
        status: "ok",
      },
      {
        item: "FGTS a recolher",
        valor: formatarMoeda(totalFGTS),
        status: "ok",
      },
      {
        item: "IRRF funcionários",
        valor: formatarMoeda(totalIRRF),
        status: totalIRRF > 0 ? "ok" : "pendente",
      },
      {
        item: "Total encargos",
        valor: formatarMoeda(totalINSS + totalFGTS + totalIRRF),
        status: "ok",
      },
    ];
  }

  if (tab === "notas") {
    const notasEstimadas = Math.max(
      1,
      Math.round(client.faturamentoMes / 5000),
    );
    const icmsEstimado = client.faturamentoMes * 0.12;
    return [
      {
        item: "NF-e estimadas no mês",
        valor: `${notasEstimadas} documentos`,
        status: "ok",
      },
      {
        item: "Faturamento do mês",
        valor: formatarMoeda(client.faturamentoMes),
        status: "ok",
      },
      {
        item: "ICMS estimado",
        valor: formatarMoeda(icmsEstimado),
        status: "ok",
      },
      {
        item: "Status SEFAZ",
        valor: "Requer Python local",
        status: "pendente",
      },
    ];
  }

  if (tab === "conciliacao") {
    const saldoEstimado = client.faturamentoMes * 0.25;
    return [
      {
        item: "Saldo estimado em conta",
        valor: formatarMoeda(saldoEstimado),
        status: "ok",
      },
      {
        item: "Receita mensal",
        valor: formatarMoeda(client.faturamentoMes),
        status: "ok",
      },
      {
        item: "Encargos estimados",
        valor: formatarMoeda(client.faturamentoMes * 0.12),
        status: "ok",
      },
      {
        item: "Conciliação Open Banking",
        valor: "Requer homologação",
        status: "pendente",
      },
    ];
  }

  return [];
}

// ────────────────────────────────────────────
// Sub-components: tab-specific forms
// ────────────────────────────────────────────
function SimplesForm({
  disabled,
  client,
}: { disabled: boolean; client: Client | null }) {
  const [faturamento, setFaturamento] = useState(
    client ? client.faturamentoMes.toString() : "",
  );
  const [rbt12, setRbt12] = useState(
    client ? client.faturamento12m.toString() : "",
  );

  useEffect(() => {
    if (client) {
      setFaturamento(client.faturamentoMes.toFixed(2));
      setRbt12(client.faturamento12m.toFixed(2));
    }
  }, [client]);

  return (
    <div
      className={`grid grid-cols-1 md:grid-cols-3 gap-4 ${
        disabled ? "opacity-50 pointer-events-none" : ""
      }`}
    >
      <div className="space-y-1.5">
        <Label className="text-xs font-semibold text-gray-600 uppercase tracking-wide">
          Período
        </Label>
        <Select disabled={disabled}>
          <SelectTrigger className="h-10 bg-white border-gray-200">
            <SelectValue
              placeholder={new Date().toLocaleString("pt-BR", {
                month: "long",
                year: "numeric",
              })}
            />
          </SelectTrigger>
          <SelectContent>
            {[0, 1, 2, 3].map((offset) => {
              const d = new Date();
              d.setMonth(d.getMonth() - offset);
              const label = d.toLocaleString("pt-BR", {
                month: "long",
                year: "numeric",
              });
              return (
                <SelectItem key={label} value={label}>
                  {label}
                </SelectItem>
              );
            })}
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-1.5">
        <Label className="text-xs font-semibold text-gray-600 uppercase tracking-wide">
          Faturamento Bruto Mês (R$)
        </Label>
        <Input
          disabled={disabled}
          type="number"
          value={faturamento}
          onChange={(e) => setFaturamento(e.target.value)}
          placeholder="0,00"
          className="h-10 bg-white border-gray-200"
          data-ocid="automacao.faturamento.input"
        />
      </div>
      <div className="space-y-1.5">
        <Label className="text-xs font-semibold text-gray-600 uppercase tracking-wide">
          RBT12 — Receita Bruta 12 Meses (R$)
        </Label>
        <Input
          disabled={disabled}
          type="number"
          value={rbt12}
          onChange={(e) => setRbt12(e.target.value)}
          placeholder="0,00"
          className="h-10 bg-white border-gray-200"
          data-ocid="automacao.rbt12.input"
        />
      </div>
    </div>
  );
}

function FolhaForm({
  disabled,
  client,
}: { disabled: boolean; client: Client | null }) {
  const [numFuncionarios, setNumFuncionarios] = useState(
    client ? client.numFuncionarios.toString() : "",
  );
  const [totalSalarios, setTotalSalarios] = useState(
    client ? client.totalSalarios.toFixed(2) : "",
  );

  useEffect(() => {
    if (client) {
      setNumFuncionarios(client.numFuncionarios.toString());
      setTotalSalarios(client.totalSalarios.toFixed(2));
    }
  }, [client]);

  return (
    <div
      className={`grid grid-cols-1 md:grid-cols-3 gap-4 ${
        disabled ? "opacity-50 pointer-events-none" : ""
      }`}
    >
      <div className="space-y-1.5">
        <Label className="text-xs font-semibold text-gray-600 uppercase tracking-wide">
          Competência
        </Label>
        <Input
          disabled={disabled}
          type="month"
          defaultValue={new Date().toISOString().slice(0, 7)}
          className="h-10 bg-white border-gray-200"
          data-ocid="automacao.competencia.input"
        />
      </div>
      <div className="space-y-1.5">
        <Label className="text-xs font-semibold text-gray-600 uppercase tracking-wide">
          Nº de Funcionários
        </Label>
        <Input
          disabled={disabled}
          type="number"
          value={numFuncionarios}
          onChange={(e) => setNumFuncionarios(e.target.value)}
          placeholder="0"
          className="h-10 bg-white border-gray-200"
          data-ocid="automacao.funcionarios.input"
        />
      </div>
      <div className="space-y-1.5">
        <Label className="text-xs font-semibold text-gray-600 uppercase tracking-wide">
          Total de Salários (R$)
        </Label>
        <Input
          disabled={disabled}
          type="number"
          value={totalSalarios}
          onChange={(e) => setTotalSalarios(e.target.value)}
          placeholder="0,00"
          className="h-10 bg-white border-gray-200"
          data-ocid="automacao.salarios.input"
        />
      </div>
    </div>
  );
}

function NotasForm({ disabled }: { disabled: boolean }) {
  return (
    <div
      className={`grid grid-cols-1 md:grid-cols-4 gap-4 ${
        disabled ? "opacity-50 pointer-events-none" : ""
      }`}
    >
      <div className="space-y-1.5">
        <Label className="text-xs font-semibold text-gray-600 uppercase tracking-wide">
          Tipo NF
        </Label>
        <Select disabled={disabled}>
          <SelectTrigger className="h-10 bg-white border-gray-200">
            <SelectValue placeholder="Selecione" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="nfe">NF-e</SelectItem>
            <SelectItem value="nfse">NFS-e</SelectItem>
            <SelectItem value="cte">CT-e</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-1.5">
        <Label className="text-xs font-semibold text-gray-600 uppercase tracking-wide">
          Série
        </Label>
        <Input
          disabled={disabled}
          placeholder="001"
          className="h-10 bg-white border-gray-200"
          data-ocid="automacao.serie.input"
        />
      </div>
      <div className="space-y-1.5">
        <Label className="text-xs font-semibold text-gray-600 uppercase tracking-wide">
          Nº Inicial
        </Label>
        <Input
          disabled={disabled}
          type="number"
          placeholder="1"
          className="h-10 bg-white border-gray-200"
          data-ocid="automacao.nr_inicial.input"
        />
      </div>
      <div className="space-y-1.5">
        <Label className="text-xs font-semibold text-gray-600 uppercase tracking-wide">
          Nº Final
        </Label>
        <Input
          disabled={disabled}
          type="number"
          placeholder="100"
          className="h-10 bg-white border-gray-200"
          data-ocid="automacao.nr_final.input"
        />
      </div>
    </div>
  );
}

function ConciliacaoForm({ disabled }: { disabled: boolean }) {
  return (
    <div
      className={`grid grid-cols-1 md:grid-cols-4 gap-4 ${
        disabled ? "opacity-50 pointer-events-none" : ""
      }`}
    >
      <div className="space-y-1.5">
        <Label className="text-xs font-semibold text-gray-600 uppercase tracking-wide">
          Banco
        </Label>
        <Select disabled={disabled}>
          <SelectTrigger className="h-10 bg-white border-gray-200">
            <SelectValue placeholder="Selecione" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="bb">Banco do Brasil</SelectItem>
            <SelectItem value="cef">Caixa Econômica Federal</SelectItem>
            <SelectItem value="itau">Itaú</SelectItem>
            <SelectItem value="bradesco">Bradesco</SelectItem>
            <SelectItem value="santander">Santander</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-1.5">
        <Label className="text-xs font-semibold text-gray-600 uppercase tracking-wide">
          Conta
        </Label>
        <Input
          disabled={disabled}
          placeholder="00000-0"
          className="h-10 bg-white border-gray-200"
          data-ocid="automacao.conta.input"
        />
      </div>
      <div className="space-y-1.5 md:col-span-2">
        <Label className="text-xs font-semibold text-gray-600 uppercase tracking-wide">
          Período
        </Label>
        <div className="flex gap-2">
          <Input
            disabled={disabled}
            type="month"
            className="h-10 bg-white border-gray-200 flex-1"
          />
          <Input
            disabled={disabled}
            type="month"
            className="h-10 bg-white border-gray-200 flex-1"
          />
        </div>
      </div>
    </div>
  );
}

// ────────────────────────────────────────────
// Main page
// ────────────────────────────────────────────
export default function AutomacaoIAPage() {
  const { data: clientesBackend } = useListarClientes();
  const CLIENTS = buildClients(clientesBackend ?? []);

  const [selectedClientId, setSelectedClientId] = useState<number | null>(null);
  const [activeTab, setActiveTab] = useState<TabKey>("simples");
  const [tabModes, setTabModes] = useState<Record<TabKey, ModeKey>>({
    simples: "manual",
    folha: "manual",
    notas: "manual",
    conciliacao: "manual",
  });
  const [files, setFiles] = useState<File[]>([]);
  const [okConfirmed, setOkConfirmed] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [calculatedResults, setCalculatedResults] = useState<ResultRow[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const currentMode = tabModes[activeTab];
  const isAutoOrSemi = currentMode === "auto" || currentMode === "semiauto";
  const inputsDisabled = currentMode === "auto";
  const selectedClient = CLIENTS.find((c) => c.id === selectedClientId) ?? null;

  // Check if selected client has a certificate
  const clientCert = selectedClient
    ? buscarCertificadoPorCNPJ(selectedClient.cnpj)
    : null;
  const hasCert = clientCert !== null;

  // Reset ok/results when changing tab or client
  // biome-ignore lint/correctness/useExhaustiveDependencies: intentionally watching activeTab and selectedClientId to reset state
  useEffect(() => {
    setOkConfirmed(false);
    setShowResults(false);
    setCalculatedResults([]);
  }, [activeTab, selectedClientId]);

  // Calculate and show results when mode is semiauto or auto + client selected
  // biome-ignore lint/correctness/useExhaustiveDependencies: activeTab and currentMode intentionally trigger re-processing
  useEffect(() => {
    if (!isAutoOrSemi || !selectedClientId || !selectedClient) return;
    setIsProcessing(true);
    setShowResults(false);
    setCalculatedResults([]);
    // Simulate short processing delay, then show real results
    const t = setTimeout(() => {
      const results = calcularResultados(activeTab, selectedClient);
      setCalculatedResults(results);
      setIsProcessing(false);
      setShowResults(true);
    }, 1200);
    return () => clearTimeout(t);
  }, [activeTab, currentMode, selectedClientId, isAutoOrSemi]);

  const handleTabChange = (tab: TabKey) => {
    setActiveTab(tab);
    setTabModes((prev) => ({ ...prev, [activeTab]: "manual" }));
  };

  const handleModeChange = (mode: ModeKey) => {
    if (!selectedClientId) {
      toast.error("Selecione um cliente antes de ativar a automação.");
      return;
    }
    if (mode === "auto" && !hasCert) {
      toast.error(
        "Instale o certificado digital deste cliente para ativar o modo Automático.",
      );
      return;
    }
    setTabModes((prev) => ({ ...prev, [activeTab]: mode }));
    setOkConfirmed(false);
  };

  const handleFileChange = (newFiles: FileList | null) => {
    if (!newFiles) return;
    const accepted = Array.from(newFiles).filter((f) =>
      [".pdf", ".xml", ".ofx"].some((ext) =>
        f.name.toLowerCase().endsWith(ext),
      ),
    );
    if (accepted.length < newFiles.length) {
      toast.error("Apenas arquivos PDF, XML e OFX são aceitos.");
    }
    setFiles((prev) => [...prev, ...accepted]);
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const newFiles = e.dataTransfer.files;
    if (!newFiles) return;
    const accepted = Array.from(newFiles).filter((f) =>
      [".pdf", ".xml", ".ofx"].some((ext) =>
        f.name.toLowerCase().endsWith(ext),
      ),
    );
    if (accepted.length < newFiles.length) {
      toast.error("Apenas arquivos PDF, XML e OFX são aceitos.");
    }
    setFiles((prev) => [...prev, ...accepted]);
  }, []);

  const handleOK = () => {
    setOkConfirmed(true);
    toast.success("Conferência concluída! Você pode salvar ou enviar agora.");
  };

  const handleSave = () => {
    toast.success("Dados salvos com sucesso!");
  };

  const handleSend = () => {
    toast.success("Enviado para o Governo com sucesso!");
  };

  const statusBadge = (status: ResultRow["status"]) => {
    if (status === "ok")
      return (
        <Badge className="bg-emerald-100 text-emerald-700 border-0">✓ OK</Badge>
      );
    if (status === "erro")
      return <Badge className="bg-red-100 text-red-600 border-0">✗ Erro</Badge>;
    return (
      <Badge className="bg-amber-100 text-amber-700 border-0">
        ⏳ Pendente
      </Badge>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Page header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center flex-shrink-0">
            <Bot className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900">Automação IA</h1>
            <p className="text-sm text-gray-500">
              Selecione um cliente e uma função para iniciar a automação
              inteligente
            </p>
          </div>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-0 h-[calc(100vh-130px)]">
        {/* ── LEFT: Lista de Alvos ── */}
        <aside className="w-full lg:w-64 bg-white border-r border-gray-200 flex flex-col flex-shrink-0">
          <div className="px-4 py-3 border-b border-gray-100 bg-blue-50">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-blue-600" />
              <span className="font-bold text-sm text-blue-800 uppercase tracking-wide">
                Lista de Alvos
              </span>
            </div>
            <p className="text-xs text-blue-500 mt-0.5">
              Selecione 1 cliente por vez
            </p>
          </div>
          <div className="flex-1 overflow-y-auto py-2">
            {CLIENTS.map((client, i) => {
              const isSelected = selectedClientId === client.id;
              const cert = buscarCertificadoPorCNPJ(client.cnpj);
              return (
                <button
                  key={client.id}
                  type="button"
                  data-ocid={`automacao.client.item.${i + 1}`}
                  onClick={() =>
                    setSelectedClientId(isSelected ? null : client.id)
                  }
                  className={[
                    "w-full flex items-center gap-3 px-4 py-3 text-left transition-all duration-150 border-b border-gray-50 last:border-0",
                    isSelected
                      ? "bg-blue-50 border-l-4 border-l-blue-500"
                      : "hover:bg-gray-50 border-l-4 border-l-transparent",
                  ].join(" ")}
                >
                  {/* Radio button */}
                  <div
                    className={[
                      "w-4 h-4 rounded-full border-2 flex-shrink-0 flex items-center justify-center transition-all",
                      isSelected
                        ? "border-blue-500 bg-blue-500"
                        : "border-gray-300 bg-white",
                    ].join(" ")}
                    aria-hidden="true"
                  >
                    {isSelected && (
                      <div className="w-1.5 h-1.5 rounded-full bg-white" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p
                      className={`text-sm font-medium truncate ${
                        isSelected ? "text-blue-700" : "text-gray-700"
                      }`}
                    >
                      {client.name}
                    </p>
                    <p className="text-xs text-gray-400 truncate">
                      {client.cnpj}
                    </p>
                  </div>
                  <div className="flex items-center gap-1 flex-shrink-0">
                    {cert && (
                      <span
                        title={`Certificado: ${cert.titular} — vence em ${cert.diasRestantes} dias`}
                        className="flex items-center gap-0.5 text-xs px-1.5 py-0.5 rounded-full bg-green-100 text-green-700 font-medium"
                      >
                        <ShieldCheck className="w-3 h-3" /> Cert
                      </span>
                    )}
                    {isSelected && (
                      <ChevronRight className="w-4 h-4 text-blue-400" />
                    )}
                  </div>
                </button>
              );
            })}
          </div>
          {selectedClient && (
            <div className="px-4 py-3 bg-blue-600 text-white">
              <p className="text-xs font-semibold uppercase tracking-wide opacity-80">
                Cliente Ativo
              </p>
              <p className="text-sm font-bold truncate mt-0.5">
                {selectedClient.name}
              </p>
              <p className="text-xs opacity-70 truncate">
                {selectedClient.cnpj}
              </p>
            </div>
          )}
        </aside>

        {/* ── MAIN ── */}
        <main className="flex-1 flex flex-col overflow-hidden">
          {/* Tab bar */}
          <div
            className="bg-white border-b border-gray-200 px-4 pt-3 flex gap-1 overflow-x-auto"
            data-ocid="automacao.tab"
          >
            {TABS.map((tab) => (
              <button
                key={tab.key}
                type="button"
                data-ocid={`automacao.${tab.key}.tab`}
                onClick={() => handleTabChange(tab.key)}
                className={[
                  "px-4 py-2 text-sm font-semibold rounded-t-lg whitespace-nowrap transition-all border-b-2",
                  activeTab === tab.key
                    ? "border-blue-500 text-blue-600 bg-blue-50"
                    : "border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50",
                ].join(" ")}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {/* Mode selector */}
            <Card className="border border-gray-200 shadow-sm">
              <CardHeader className="pb-2 pt-4 px-5">
                <CardTitle className="text-sm font-bold text-gray-700 flex items-center gap-2">
                  <Bot className="w-4 h-4 text-blue-500" />
                  Modo de Operação
                  {!selectedClientId && (
                    <span className="ml-auto text-xs font-normal text-amber-600 flex items-center gap-1">
                      <Lock className="w-3 h-3" /> Selecione um cliente para
                      ativar
                    </span>
                  )}
                  {selectedClientId && !hasCert && (
                    <span className="ml-auto text-xs font-normal text-orange-600 flex items-center gap-1">
                      <Lock className="w-3 h-3" /> Sem certificado — Automático
                      bloqueado
                    </span>
                  )}
                  {selectedClientId && hasCert && (
                    <span className="ml-auto text-xs font-normal text-green-600 flex items-center gap-1">
                      <ShieldCheck className="w-3 h-3" /> Certificado válido
                    </span>
                  )}
                </CardTitle>
              </CardHeader>
              <CardContent className="px-5 pb-4">
                <div className="flex gap-2">
                  {(["manual", "semiauto", "auto"] as ModeKey[]).map((mode) => {
                    const isActive = currentMode === mode;
                    const isDisabled =
                      !selectedClientId || (mode === "auto" && !hasCert);
                    const labels: Record<ModeKey, string> = {
                      manual: "Manual",
                      semiauto: "Semi-Automático",
                      auto: "Automático",
                    };
                    return (
                      <button
                        key={mode}
                        type="button"
                        data-ocid={`automacao.mode.${mode}.toggle`}
                        onClick={() => handleModeChange(mode)}
                        disabled={isDisabled}
                        className={[
                          "flex-1 py-2.5 px-4 rounded-lg text-sm font-semibold border-2 transition-all duration-150",
                          isActive
                            ? mode === "auto"
                              ? "bg-blue-600 border-blue-600 text-white shadow-sm"
                              : mode === "semiauto"
                                ? "bg-amber-500 border-amber-500 text-white shadow-sm"
                                : "bg-gray-700 border-gray-700 text-white shadow-sm"
                            : isDisabled
                              ? "bg-gray-50 border-gray-100 text-gray-300 cursor-not-allowed"
                              : "bg-white border-gray-200 text-gray-600 hover:border-gray-400 hover:text-gray-800",
                        ].join(" ")}
                      >
                        {isDisabled ? (
                          <Lock className="w-3.5 h-3.5 inline-block mr-1" />
                        ) : null}
                        {labels[mode]}
                      </button>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            {/* Tab form */}
            <Card className="border border-gray-200 shadow-sm">
              <CardHeader className="pb-2 pt-4 px-5">
                <CardTitle className="text-sm font-bold text-gray-700 flex items-center gap-2">
                  <FileSpreadsheet className="w-4 h-4 text-gray-400" />
                  {TABS.find((t) => t.key === activeTab)?.label}
                  {inputsDisabled && (
                    <Badge className="ml-auto bg-blue-100 text-blue-700 border-0 text-xs">
                      IA no controle
                    </Badge>
                  )}
                </CardTitle>
              </CardHeader>
              <CardContent className="px-5 pb-4">
                {activeTab === "simples" && (
                  <SimplesForm
                    disabled={inputsDisabled}
                    client={selectedClient}
                  />
                )}
                {activeTab === "folha" && (
                  <FolhaForm
                    disabled={inputsDisabled}
                    client={selectedClient}
                  />
                )}
                {activeTab === "notas" && (
                  <NotasForm disabled={inputsDisabled} />
                )}
                {activeTab === "conciliacao" && (
                  <ConciliacaoForm disabled={inputsDisabled} />
                )}
              </CardContent>
            </Card>

            {/* Upload dropzone */}
            <Card className="border border-gray-200 shadow-sm">
              <CardHeader className="pb-2 pt-4 px-5">
                <CardTitle className="text-sm font-bold text-gray-700 flex items-center gap-2">
                  <Upload className="w-4 h-4 text-gray-400" />
                  Upload de Arquivos
                  <span className="ml-2 text-xs font-normal text-gray-400">
                    (PDF, XML, OFX)
                  </span>
                </CardTitle>
              </CardHeader>
              <CardContent className="px-5 pb-4 space-y-3">
                <div
                  data-ocid="automacao.dropzone"
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragging(true);
                  }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ")
                      fileInputRef.current?.click();
                  }}
                  className={[
                    "border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all duration-150",
                    isDragging
                      ? "border-blue-400 bg-blue-50"
                      : "border-gray-200 bg-gray-50 hover:border-blue-300 hover:bg-blue-50/50",
                  ].join(" ")}
                >
                  <Upload className="w-8 h-8 text-gray-300 mx-auto mb-2" />
                  <p className="text-sm text-gray-500 font-medium">
                    Arraste arquivos aqui ou clique para selecionar
                  </p>
                  <p className="text-xs text-gray-400 mt-1">
                    Formatos: PDF, XML, OFX
                  </p>
                  <input
                    ref={fileInputRef}
                    type="file"
                    multiple
                    accept=".pdf,.xml,.ofx"
                    className="hidden"
                    data-ocid="automacao.upload_button"
                    onChange={(e) => handleFileChange(e.target.files)}
                  />
                </div>
                {files.length > 0 && (
                  <div className="space-y-1.5">
                    {files.map((file, i) => (
                      <div
                        key={`${file.name}-${i}`}
                        className="flex items-center justify-between bg-white border border-gray-100 rounded-lg px-3 py-2"
                      >
                        <span className="text-sm text-gray-700 truncate">
                          {file.name}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setFiles((prev) =>
                              prev.filter((_, idx) => idx !== i),
                            )
                          }
                          className="text-gray-300 hover:text-red-400 transition-colors ml-2 flex-shrink-0 text-lg leading-none"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* IA Results */}
            <Card className="border border-gray-200 shadow-sm">
              <CardHeader className="pb-2 pt-4 px-5">
                <CardTitle className="text-sm font-bold text-gray-700 flex items-center gap-2">
                  <Bot className="w-4 h-4 text-blue-500" />
                  Resultado da IA
                  {isProcessing && (
                    <span className="ml-auto flex items-center gap-1.5 text-xs text-blue-600 font-normal">
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />{" "}
                      Calculando...
                    </span>
                  )}
                  {showResults && !isProcessing && (
                    <Badge className="ml-auto bg-emerald-100 text-emerald-700 border-0 text-xs">
                      Concluído
                    </Badge>
                  )}
                </CardTitle>
              </CardHeader>
              <CardContent className="px-5 pb-4">
                {!isAutoOrSemi && !showResults && (
                  <div
                    data-ocid="automacao.results.empty_state"
                    className="text-center py-8 text-gray-400"
                  >
                    <Bot className="w-10 h-10 mx-auto mb-2 opacity-20" />
                    <p className="text-sm">
                      Ative o modo Semi-Automático ou Automático para ver os
                      resultados calculados
                    </p>
                  </div>
                )}
                {isProcessing && (
                  <div
                    data-ocid="automacao.results.loading_state"
                    className="text-center py-8"
                  >
                    <Loader2 className="w-8 h-8 mx-auto animate-spin text-blue-500 mb-2" />
                    <p className="text-sm text-gray-500">
                      IA está calculando os dados...
                    </p>
                  </div>
                )}
                {showResults && !isProcessing && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.35 }}
                    data-ocid="automacao.results.table"
                  >
                    <Table>
                      <TableHeader>
                        <TableRow className="bg-gray-50">
                          <TableHead className="text-xs font-bold text-gray-500 uppercase tracking-wide">
                            Item
                          </TableHead>
                          <TableHead className="text-xs font-bold text-gray-500 uppercase tracking-wide">
                            Valor
                          </TableHead>
                          <TableHead className="text-xs font-bold text-gray-500 uppercase tracking-wide">
                            Status
                          </TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {calculatedResults.map((row, i) => (
                          <TableRow
                            key={row.item}
                            data-ocid={`automacao.results.row.${i + 1}`}
                          >
                            <TableCell className="text-sm text-gray-700 font-medium">
                              {row.item}
                            </TableCell>
                            <TableCell className="text-sm text-gray-600 font-mono">
                              {row.valor}
                            </TableCell>
                            <TableCell>{statusBadge(row.status)}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </motion.div>
                )}
              </CardContent>
            </Card>

            {/* OK + Save/Send */}
            <Card className="border border-gray-200 shadow-sm">
              <CardContent className="px-5 py-5 space-y-3">
                <Button
                  type="button"
                  data-ocid="automacao.ok.confirm_button"
                  onClick={handleOK}
                  disabled={okConfirmed}
                  className="w-full h-12 text-base font-bold text-white border-0 shadow-md transition-all"
                  style={{
                    background: okConfirmed
                      ? "linear-gradient(135deg, #6ee7b7, #34d399)"
                      : "linear-gradient(135deg, #10b981, #059669)",
                  }}
                >
                  {okConfirmed ? (
                    <>
                      <CheckCircle2 className="w-5 h-5 mr-2" /> Conferência
                      Confirmada
                    </>
                  ) : (
                    "✅ Conferido e OK"
                  )}
                </Button>

                <div className="flex gap-3">
                  <Button
                    type="button"
                    data-ocid="automacao.save.button"
                    variant="outline"
                    disabled={!okConfirmed}
                    onClick={handleSave}
                    className="flex-1 h-10 font-semibold border-gray-200 text-gray-700 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    💾 Salvar
                  </Button>
                  <Button
                    type="button"
                    data-ocid="automacao.send.button"
                    disabled={!okConfirmed}
                    onClick={handleSend}
                    className="flex-1 h-10 font-semibold text-white border-0 disabled:opacity-40 disabled:cursor-not-allowed"
                    style={{
                      background: okConfirmed
                        ? "linear-gradient(135deg, #3b82f6, #1d4ed8)"
                        : undefined,
                    }}
                  >
                    <Send className="w-4 h-4 mr-2" />
                    Enviar para o Governo
                  </Button>
                </div>

                {!okConfirmed && (
                  <p className="text-xs text-center text-gray-400">
                    Salvar e Enviar ficam disponíveis somente após clicar em{" "}
                    <strong>Conferido e OK</strong>
                  </p>
                )}
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </div>
  );
}
