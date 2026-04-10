import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  AlertCircle,
  CheckCircle,
  Database,
  Download,
  FileText,
  Loader2,
  Printer,
  Upload,
  X,
  Zap,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";

type Modo = "manual" | "semiAuto" | "auto";
type TipoSPED = "ECD" | "ECF" | "EFD";

interface ArquivoSPED {
  id: string;
  tipo: TipoSPED;
  empresa: string;
  cnpj: string;
  periodo: string;
  registros: number;
  tamanho: string;
  geradoEm: string;
  status: "gerado" | "validado" | "transmitido" | "pendente";
}

const ARQUIVOS_DEMO: ArquivoSPED[] = [
  {
    id: "1",
    tipo: "ECD",
    empresa: "TechSolutions LTDA",
    cnpj: "55.666.777/0001-48",
    periodo: "01/2026",
    registros: 1842,
    tamanho: "487 KB",
    geradoEm: "2026-04-01",
    status: "transmitido",
  },
  {
    id: "2",
    tipo: "ECF",
    empresa: "TechSolutions LTDA",
    cnpj: "55.666.777/0001-48",
    periodo: "2025",
    registros: 3210,
    tamanho: "1.2 MB",
    geradoEm: "2026-03-28",
    status: "validado",
  },
  {
    id: "3",
    tipo: "ECD",
    empresa: "Padaria Central",
    cnpj: "33.444.555/0001-09",
    periodo: "01/2026",
    registros: 924,
    tamanho: "218 KB",
    geradoEm: "2026-04-02",
    status: "gerado",
  },
  {
    id: "4",
    tipo: "EFD",
    empresa: "Posto Gasolina Alfa",
    cnpj: "11.222.333/0001-81",
    periodo: "03/2026",
    registros: 2150,
    tamanho: "890 KB",
    geradoEm: "2026-04-03",
    status: "pendente",
  },
];

const BLOCOS_ECD = [
  {
    bloco: "Bloco 0",
    descricao: "Abertura, Identificação e Referências",
    registros: 15,
  },
  {
    bloco: "Bloco I",
    descricao: "Informações do Plano de Contas",
    registros: 248,
  },
  {
    bloco: "Bloco J",
    descricao: "Balanços e Demonstrações Contábeis",
    registros: 180,
  },
  {
    bloco: "Bloco K",
    descricao: "Controle da Produção e do Estoque",
    registros: 89,
  },
  { bloco: "Bloco 9", descricao: "Encerramento do Arquivo", registros: 1 },
];

const STATUS_CFG = {
  gerado: {
    label: "Gerado",
    classes: "bg-blue-50 text-blue-700 border-blue-200",
  },
  validado: {
    label: "Validado",
    classes: "bg-yellow-50 text-yellow-700 border-yellow-200",
  },
  transmitido: {
    label: "Transmitido",
    classes: "bg-green-50 text-green-700 border-green-200",
  },
  pendente: {
    label: "Pendente",
    classes: "bg-gray-50 text-gray-500 border-gray-200",
  },
};

function ModoSelector({
  modo,
  setModo,
}: { modo: Modo; setModo: (m: Modo) => void }) {
  return (
    <div className="flex gap-2">
      {(["manual", "semiAuto", "auto"] as Modo[]).map((m) => (
        <button
          type="button"
          key={m}
          onClick={() => setModo(m)}
          className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all border ${
            modo === m
              ? "bg-primary text-primary-foreground border-primary"
              : "border-border text-muted-foreground hover:border-primary/40"
          }`}
        >
          {m === "manual"
            ? "Manual"
            : m === "semiAuto"
              ? "Semi-Auto"
              : "Automático"}
        </button>
      ))}
    </div>
  );
}

function StatusBadge({ status }: { status: ArquivoSPED["status"] }) {
  const cfg = STATUS_CFG[status];
  return (
    <span
      className={`text-xs px-2.5 py-1 rounded-full border font-medium ${cfg.classes}`}
    >
      {cfg.label}
    </span>
  );
}

function GerarSPED({ tipo, modo }: { tipo: TipoSPED; modo: Modo }) {
  const [gerando, setGerando] = useState(false);
  const [arquivo, setArquivo] = useState<ArquivoSPED | null>(null);
  const [aprovacao, setAprovacao] = useState(false);
  const [empresa, setEmpresa] = useState("TechSolutions LTDA");
  const [periodo, setPeriodo] = useState("04/2026");

  const gerar = async () => {
    setGerando(true);
    await new Promise((r) => setTimeout(r, 1500));
    setGerando(false);
    const novo: ArquivoSPED = {
      id: `gen-${Date.now()}`,
      tipo,
      empresa,
      cnpj: "55.666.777/0001-48",
      periodo,
      registros: Math.floor(Math.random() * 2000) + 500,
      tamanho: `${Math.floor(Math.random() * 900) + 100} KB`,
      geradoEm: new Date().toISOString().slice(0, 10),
      status: "gerado",
    };
    if (modo === "semiAuto") {
      setArquivo(novo);
      setAprovacao(true);
      return;
    }
    setArquivo(novo);
    toast.success(`SPED ${tipo} gerado com sucesso!`);
  };

  const baixar = () => {
    if (!arquivo) return;
    const conteudo = `|0000|${tipo}|${arquivo.empresa}|${arquivo.cnpj}|${arquivo.periodo}|\n|0990|${arquivo.registros}|\n|9999|${arquivo.registros}|`;
    const blob = new Blob([conteudo], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `sped_${tipo.toLowerCase()}_${arquivo.periodo.replace("/", "-")}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success(`Arquivo SPED ${tipo} baixado!`);
  };

  return (
    <div className="space-y-5">
      {/* Formulário */}
      <div className="bg-card border border-border rounded-xl p-5 space-y-4">
        <h3 className="font-semibold text-sm">Gerar SPED {tipo}</h3>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="sped-empresa"
              className="block text-xs font-medium mb-1.5 text-muted-foreground"
            >
              Empresa
            </label>
            <select
              id="sped-empresa"
              value={empresa}
              onChange={(e) => setEmpresa(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-ring/30"
            >
              <option>TechSolutions LTDA</option>
              <option>Posto Gasolina Alfa</option>
              <option>Padaria Central</option>
              <option>Clínica Dental Sorriso</option>
            </select>
          </div>
          <div>
            <label
              htmlFor="sped-periodo"
              className="block text-xs font-medium mb-1.5 text-muted-foreground"
            >
              {tipo === "ECF" ? "Ano Exercício" : "Período (MM/AAAA)"}
            </label>
            <input
              id="sped-periodo"
              value={periodo}
              onChange={(e) => setPeriodo(e.target.value)}
              placeholder={tipo === "ECF" ? "2026" : "04/2026"}
              className="w-full px-3 py-2 text-sm border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-ring/30"
            />
          </div>
        </div>
        <button
          type="button"
          onClick={gerar}
          disabled={gerando}
          className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium hover:bg-primary/90 disabled:opacity-60"
        >
          {gerando ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Zap className="w-4 h-4" />
          )}
          {gerando ? "Gerando arquivo..." : `Gerar SPED ${tipo}`}
        </button>
      </div>

      {/* Blocos do arquivo */}
      {tipo === "ECD" && (
        <div className="bg-card border border-border rounded-xl overflow-hidden">
          <div className="px-5 py-3 bg-muted/40 border-b border-border">
            <h3 className="font-semibold text-sm">Estrutura de Blocos — ECD</h3>
          </div>
          {BLOCOS_ECD.map((b) => (
            <div
              key={b.bloco}
              className="px-5 py-3 flex items-center justify-between border-b border-border/40 last:border-0 hover:bg-muted/20"
            >
              <div className="flex items-center gap-3">
                <span className="text-xs font-mono font-bold bg-blue-100 text-blue-700 px-2 py-0.5 rounded">
                  {b.bloco}
                </span>
                <span className="text-sm">{b.descricao}</span>
              </div>
              <span className="text-xs text-muted-foreground">
                {b.registros} registros
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Arquivo gerado */}
      {arquivo && (
        <div className="bg-green-50 border border-green-200 rounded-xl p-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <CheckCircle className="w-5 h-5 text-green-600" />
              <div>
                <p className="font-semibold text-sm text-green-800">
                  SPED {tipo} gerado!
                </p>
                <p className="text-xs text-green-700">
                  {arquivo.registros} registros • {arquivo.tamanho} •{" "}
                  {new Date(arquivo.geradoEm).toLocaleDateString("pt-BR")}
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={baixar}
                className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg bg-green-600 text-white hover:bg-green-700"
              >
                <Download className="w-3 h-3" /> Baixar .txt
              </button>
              <button
                type="button"
                onClick={() => toast.success("Imprimindo (simulado)")}
                className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg border border-green-300 text-green-700 hover:bg-green-100"
              >
                <Printer className="w-3 h-3" /> Imprimir
              </button>
            </div>
          </div>
        </div>
      )}

      <AnimatePresence>
        {aprovacao && arquivo && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="fixed bottom-8 right-8 z-50 bg-card border border-border rounded-xl p-4 shadow-lg max-w-sm"
          >
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-full bg-violet-100 flex items-center justify-center flex-shrink-0">
                <Zap className="w-4 h-4 text-violet-600" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium">
                  N.I.N.A — SPED {tipo} pronto
                </p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {arquivo.registros} registros para {arquivo.empresa}. Baixar
                  agora?
                </p>
                <div className="flex gap-2 mt-3">
                  <button
                    type="button"
                    onClick={() => {
                      setAprovacao(false);
                      baixar();
                    }}
                    className="flex-1 text-xs py-1.5 rounded-lg bg-green-600 text-white font-medium hover:bg-green-700"
                  >
                    OK, Baixar
                  </button>
                  <button
                    type="button"
                    onClick={() => setAprovacao(false)}
                    className="flex-1 text-xs py-1.5 rounded-lg border border-border hover:bg-muted"
                  >
                    Revisar
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function HistoricoSPED() {
  const [arquivos, setArquivos] = useState<ArquivoSPED[]>(ARQUIVOS_DEMO);

  return (
    <div className="space-y-4">
      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <div className="px-5 py-3 bg-muted/40 border-b border-border flex items-center justify-between">
          <h3 className="font-semibold text-sm">Histórico de Arquivos SPED</h3>
          <button
            type="button"
            onClick={() => toast.success("Importando arquivo SPED (simulado)")}
            className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg border border-border hover:bg-muted"
          >
            <Upload className="w-3 h-3" /> Importar
          </button>
        </div>
        <table className="w-full">
          <thead>
            <tr className="border-b border-border">
              {[
                "Tipo",
                "Empresa",
                "Período",
                "Registros",
                "Tamanho",
                "Gerado em",
                "Status",
                "",
              ].map((h) => (
                <th
                  key={h}
                  className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wide"
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {arquivos.map((arq) => (
              <tr
                key={arq.id}
                className="border-b border-border/40 hover:bg-muted/20"
              >
                <td className="px-4 py-3">
                  <span
                    className={`text-xs font-bold px-2 py-0.5 rounded border ${
                      arq.tipo === "ECD"
                        ? "bg-blue-50 text-blue-700 border-blue-200"
                        : arq.tipo === "ECF"
                          ? "bg-violet-50 text-violet-700 border-violet-200"
                          : "bg-orange-50 text-orange-700 border-orange-200"
                    }`}
                  >
                    {arq.tipo}
                  </span>
                </td>
                <td className="px-4 py-3 text-sm truncate max-w-[140px]">
                  {arq.empresa}
                </td>
                <td className="px-4 py-3 text-sm font-mono">{arq.periodo}</td>
                <td className="px-4 py-3 text-sm">
                  {arq.registros.toLocaleString("pt-BR")}
                </td>
                <td className="px-4 py-3 text-xs text-muted-foreground">
                  {arq.tamanho}
                </td>
                <td className="px-4 py-3 text-xs text-muted-foreground">
                  {new Date(arq.geradoEm).toLocaleDateString("pt-BR")}
                </td>
                <td className="px-4 py-3">
                  <StatusBadge status={arq.status} />
                </td>
                <td className="px-4 py-3">
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        toast.success("Arquivo baixado (simulado)")
                      }
                      className="text-xs text-primary hover:underline"
                    >
                      Baixar
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setArquivos((prev) =>
                          prev.filter((a) => a.id !== arq.id),
                        )
                      }
                      className="text-xs text-muted-foreground hover:text-foreground"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 flex items-start gap-3">
        <AlertCircle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
        <div className="text-sm text-amber-700">
          <strong>Transmissão para SPED:</strong> O arquivo .txt gerado deve ser
          validado no <strong>PVA da Receita Federal</strong> e transmitido pelo
          e-CAC. A transmissão automática exige Python local com certificado
          digital A1.
        </div>
      </div>
    </div>
  );
}

export default function SpedPage() {
  const [modo, setModo] = useState<Modo>("manual");

  return (
    <div className="p-6 space-y-5 bg-background min-h-full">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-violet-50 flex items-center justify-center">
            <Database className="w-5 h-5 text-violet-600" />
          </div>
          <div>
            <h1 className="text-xl font-bold">SPED Contábil e Fiscal</h1>
            <p className="text-sm text-muted-foreground">
              ECD, ECF e EFD — geração de arquivos para Receita Federal
            </p>
          </div>
        </div>
        <ModoSelector modo={modo} setModo={setModo} />
      </div>

      <Tabs defaultValue="ecd">
        <TabsList>
          <TabsTrigger value="ecd">ECD — Escrituração Contábil</TabsTrigger>
          <TabsTrigger value="ecf">ECF — Escrituração Fiscal</TabsTrigger>
          <TabsTrigger value="efd">EFD — Contribuições</TabsTrigger>
          <TabsTrigger value="historico">Histórico</TabsTrigger>
        </TabsList>

        <TabsContent value="ecd" className="mt-5">
          <div className="mb-4 rounded-xl border border-blue-100 bg-blue-50 px-4 py-3 flex items-center gap-2">
            <FileText className="w-4 h-4 text-blue-600" />
            <p className="text-sm text-blue-700">
              <strong>ECD:</strong> Escrituração Contábil Digital. Substitui os
              livros Diário e Razão em papel. Entrega anual.
            </p>
          </div>
          <GerarSPED tipo="ECD" modo={modo} />
        </TabsContent>

        <TabsContent value="ecf" className="mt-5">
          <div className="mb-4 rounded-xl border border-violet-100 bg-violet-50 px-4 py-3 flex items-center gap-2">
            <FileText className="w-4 h-4 text-violet-600" />
            <p className="text-sm text-violet-700">
              <strong>ECF:</strong> Escrituração Contábil Fiscal. Apuração do
              IRPJ e CSLL. Entrega anual (até julho).
            </p>
          </div>
          <GerarSPED tipo="ECF" modo={modo} />
        </TabsContent>

        <TabsContent value="efd" className="mt-5">
          <div className="mb-4 rounded-xl border border-orange-100 bg-orange-50 px-4 py-3 flex items-center gap-2">
            <FileText className="w-4 h-4 text-orange-600" />
            <p className="text-sm text-orange-700">
              <strong>EFD Contribuições:</strong> Apuração de PIS/COFINS.
              Entrega mensal.
            </p>
          </div>
          <GerarSPED tipo="EFD" modo={modo} />
        </TabsContent>

        <TabsContent value="historico" className="mt-5">
          <HistoricoSPED />
        </TabsContent>
      </Tabs>
    </div>
  );
}
