import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  AlertCircle,
  CheckCircle,
  Clock,
  Download,
  FileX,
  Loader2,
  Plus,
  Printer,
  Receipt,
  Upload,
  X,
  XCircle,
  Zap,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useState } from "react";
import { toast } from "sonner";
import DocumentInput from "../components/DocumentInput";
import { sampleClientes } from "../data/sampleData";
import { useCriarNotaFiscal, useListarClientes } from "../hooks/useQueries";
import { StatusNotaFiscal, TipoNota } from "../types/domain";
import { validarCNPJ } from "../utils/validacoes";

type Modo = "manual" | "semiAuto" | "auto";
type SEFAZStatus = "autorizada" | "fora_prazo" | "denegada" | "sem_protocolo";

const statusConfig: Record<
  StatusNotaFiscal,
  { label: string; color: string; icon: React.FC<{ className?: string }> }
> = {
  [StatusNotaFiscal.autorizada]: {
    label: "Autorizada",
    color: "bg-success/10 text-success border-success/20",
    icon: CheckCircle,
  },
  [StatusNotaFiscal.pendente]: {
    label: "Pendente",
    color: "bg-warning/10 text-warning border-warning/20",
    icon: Clock,
  },
  [StatusNotaFiscal.atrasada]: {
    label: "Atrasada",
    color: "bg-danger/10 text-danger border-danger/20",
    icon: AlertCircle,
  },
  [StatusNotaFiscal.rejeitada]: {
    label: "Rejeitada",
    color: "bg-muted text-muted-foreground border-border",
    icon: XCircle,
  },
  [StatusNotaFiscal.cancelada]: {
    label: "Cancelada",
    color: "bg-muted text-muted-foreground border-border",
    icon: X,
  },
};

const sefazStatusConfig: Record<
  SEFAZStatus,
  { label: string; color: string; dot: string }
> = {
  autorizada: {
    label: "Autorizada",
    color: "bg-success/10 text-success border-success/20",
    dot: "bg-success",
  },
  fora_prazo: {
    label: "Fora do Prazo",
    color: "bg-warning/10 text-warning border-warning/20",
    dot: "bg-warning",
  },
  denegada: {
    label: "Denegada",
    color: "bg-danger/10 text-danger border-danger/20",
    dot: "bg-danger",
  },
  sem_protocolo: {
    label: "Sem Protocolo",
    color: "bg-muted text-muted-foreground border-border",
    dot: "bg-muted-foreground",
  },
};

const SAMPLE_NOTAS = [
  {
    id: BigInt(1),
    numero: "NF-001234",
    clienteId: BigInt(1),
    razaoSocial: "Posto Gasolina Alfa",
    valor: BigInt(250000),
    status: StatusNotaFiscal.autorizada,
    tipoNota: TipoNota.nfe,
    dataEmissao:
      BigInt(Date.now() - 5 * 24 * 60 * 60 * 1000) * BigInt(1_000_000),
    cnpjPrestador: "11222333000181",
    cnpjTomador: "22333444000195",
    descricao: "Fornecimento de combustivel",
  },
  {
    id: BigInt(2),
    numero: "NF-001235",
    clienteId: BigInt(2),
    razaoSocial: "Clinica Dental Sorriso",
    valor: BigInt(1200000),
    status: StatusNotaFiscal.pendente,
    tipoNota: TipoNota.nfse,
    dataEmissao:
      BigInt(Date.now() - 3 * 24 * 60 * 60 * 1000) * BigInt(1_000_000),
    cnpjPrestador: "22333444000195",
    cnpjTomador: "33444555000109",
    descricao: "Servicos odontologicos",
  },
  {
    id: BigInt(3),
    numero: "NF-001236",
    clienteId: BigInt(3),
    razaoSocial: "Padaria Central",
    valor: BigInt(350000),
    status: StatusNotaFiscal.atrasada,
    tipoNota: TipoNota.nfse,
    dataEmissao:
      BigInt(Date.now() - 35 * 24 * 60 * 60 * 1000) * BigInt(1_000_000),
    cnpjPrestador: "33444555000109",
    cnpjTomador: "44555666000172",
    descricao: "Venda de paes e confeitaria",
  },
  {
    id: BigInt(4),
    numero: "NF-001237",
    clienteId: BigInt(5),
    razaoSocial: "Oficina do Paulo",
    valor: BigInt(480000),
    status: StatusNotaFiscal.rejeitada,
    tipoNota: TipoNota.nfe,
    dataEmissao:
      BigInt(Date.now() - 10 * 24 * 60 * 60 * 1000) * BigInt(1_000_000),
    cnpjPrestador: "44555666000172",
    cnpjTomador: "55666777000148",
    descricao: "Servicos de manutencao veicular",
  },
  {
    id: BigInt(5),
    numero: "NF-001238",
    clienteId: BigInt(6),
    razaoSocial: "TechSolutions LTDA",
    valor: BigInt(2500000),
    status: StatusNotaFiscal.autorizada,
    tipoNota: TipoNota.nfse,
    dataEmissao:
      BigInt(Date.now() - 1 * 24 * 60 * 60 * 1000) * BigInt(1_000_000),
    cnpjPrestador: "55666777000148",
    cnpjTomador: "66777888000127",
    descricao: "Desenvolvimento de software",
  },
];

interface NotaXML {
  id: string;
  arquivo: string;
  chave: string;
  numero: string;
  serie: string;
  emitente: string;
  cnpjEmitente: string;
  destinatario: string;
  valor: number;
  icms: number;
  pis: number;
  cofins: number;
  dataEmissao: string;
  sefazStatus: SEFAZStatus;
  xmlContent: string;
}

function parseXMLNFe(xmlText: string, filename: string): NotaXML {
  const parser = new DOMParser();
  const doc = parser.parseFromString(xmlText, "text/xml");
  const getText = (selector: string): string => {
    const parts = selector.split("/").filter(Boolean);
    let node: Element | Document = doc;
    for (const part of parts) {
      const found = (node as Element).getElementsByTagName
        ? (node as Element).getElementsByTagName(part)[0]
        : null;
      if (!found) return "";
      node = found;
    }
    return (node as Element).textContent?.trim() ?? "";
  };

  const cStat = getText("cStat");
  let sefazStatus: SEFAZStatus = "sem_protocolo";
  if (cStat === "100") sefazStatus = "autorizada";
  else if (cStat === "150") sefazStatus = "fora_prazo";
  else if (["204", "205", "301", "302"].includes(cStat))
    sefazStatus = "denegada";
  else if (cStat) sefazStatus = "fora_prazo";

  const chave = getText("chNFe") || getText("Id") || `DEMO-${Date.now()}`;

  return {
    id: `xml-${Date.now()}-${Math.random()}`,
    arquivo: filename,
    chave: chave.replace(/^NFe/, ""),
    numero: getText("nNF") || "---",
    serie: getText("serie") || "1",
    emitente: getText("xNome") || "Emitente Desconhecido",
    cnpjEmitente: getText("CNPJ") || "---",
    destinatario: getText("xFant") || getText("xNome") || "Destinatario",
    valor: Number.parseFloat(getText("vNF")) || 0,
    icms: Number.parseFloat(getText("vICMS")) || 0,
    pis: Number.parseFloat(getText("vPIS")) || 0,
    cofins: Number.parseFloat(getText("vCOFINS")) || 0,
    dataEmissao: getText("dhEmi") || new Date().toISOString(),
    sefazStatus,
    xmlContent: `${xmlText.slice(0, 300)}...`,
  };
}

function SEFAZBadge({ status }: { status: SEFAZStatus }) {
  const cfg = sefazStatusConfig[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full border font-medium ${cfg.color}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
      {cfg.label}
    </span>
  );
}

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

function ImportarXMLPanel() {
  const [notasXML, setNotasXML] = useState<NotaXML[]>([]);
  const [dragging, setDragging] = useState(false);
  const [processando, setProcessando] = useState(false);
  const [xmlViewer, setXmlViewer] = useState<NotaXML | null>(null);

  const processarArquivos = useCallback(async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setProcessando(true);
    const novas: NotaXML[] = [];
    for (const file of Array.from(files)) {
      if (!file.name.endsWith(".xml")) {
        toast.error(`${file.name} n\u00e3o é um XML`);
        continue;
      }
      const text = await file.text();
      novas.push(parseXMLNFe(text, file.name));
    }
    if (novas.length === 0) {
      // Simular demo quando nao ha xml real
      const demoNota: NotaXML = {
        id: `demo-${Date.now()}`,
        arquivo: "nfe_demo.xml",
        chave: "35260411222333000181550010000012341000012340",
        numero: "1234",
        serie: "1",
        emitente: "Empresa Demo Ltda",
        cnpjEmitente: "11.222.333/0001-81",
        destinatario: "Cliente Teste",
        valor: 1500.0,
        icms: 270.0,
        pis: 9.75,
        cofins: 45.0,
        dataEmissao: new Date().toISOString(),
        sefazStatus: "autorizada",
        xmlContent: "<nfeProc>...</nfeProc>",
      };
      novas.push(demoNota);
    }
    setNotasXML((prev) => [...prev, ...novas]);
    setProcessando(false);
    toast.success(`${novas.length} arquivo(s) importado(s)`);
  }, []);

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragging(false);
      processarArquivos(e.dataTransfer.files);
    },
    [processarArquivos],
  );

  const formatMoeda = (v: number) =>
    v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

  return (
    <div className="space-y-5">
      {/* Dropzone */}
      <div
        onDrop={onDrop}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        className={`border-2 border-dashed rounded-xl p-10 text-center transition-all cursor-pointer ${
          dragging
            ? "border-primary bg-primary/5"
            : "border-border hover:border-primary/50 hover:bg-muted/20"
        }`}
        onClick={() => document.getElementById("xml-file-input")?.click()}
        onKeyDown={(e) =>
          e.key === "Enter" &&
          document.getElementById("xml-file-input")?.click()
        }
      >
        <input
          id="xml-file-input"
          type="file"
          multiple
          accept=".xml"
          className="hidden"
          onChange={(e) => processarArquivos(e.target.files)}
        />
        {processando ? (
          <div className="flex flex-col items-center gap-3">
            <Loader2 className="w-10 h-10 text-primary animate-spin" />
            <p className="text-sm font-medium text-muted-foreground">
              Processando XMLs...
            </p>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-3">
            <Upload className="w-10 h-10 text-muted-foreground" />
            <div>
              <p className="text-sm font-semibold text-foreground">
                Arraste XMLs de NF-e aqui
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                ou clique para selecionar arquivos .xml
              </p>
            </div>
            <p className="text-xs text-muted-foreground">
              Aceita NF-e, CT-e, MDF-e em formato XML da SEFAZ
            </p>
          </div>
        )}
      </div>

      {/* Lista de XMLs importados */}
      {notasXML.length > 0 && (
        <div className="bg-card border border-border rounded-xl overflow-hidden">
          <div className="px-5 py-3 border-b border-border bg-muted/40 flex items-center justify-between">
            <h3 className="font-semibold">
              {notasXML.length} nota(s) importada(s)
            </h3>
            <button
              type="button"
              onClick={() => setNotasXML([])}
              className="text-xs text-muted-foreground hover:text-foreground"
            >
              Limpar
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  {[
                    "Arquivo",
                    "Número",
                    "Emitente",
                    "Valor",
                    "ICMS",
                    "PIS/COFINS",
                    "Emissão",
                    "SEFAZ",
                    "Ações",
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
                {notasXML.map((n) => (
                  <tr
                    key={n.id}
                    className="border-b border-border/40 hover:bg-muted/20 transition-colors"
                  >
                    <td className="px-4 py-3">
                      <div className="text-xs font-mono text-foreground truncate max-w-[120px]">
                        {n.arquivo}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm font-medium">
                      NF-{n.numero}
                    </td>
                    <td className="px-4 py-3 text-sm truncate max-w-[140px]">
                      {n.emitente}
                    </td>
                    <td className="px-4 py-3 text-sm font-semibold">
                      {formatMoeda(n.valor)}
                    </td>
                    <td className="px-4 py-3 text-sm text-warning">
                      {formatMoeda(n.icms)}
                    </td>
                    <td className="px-4 py-3 text-sm">
                      {formatMoeda(n.pis + n.cofins)}
                    </td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">
                      {new Date(n.dataEmissao).toLocaleDateString("pt-BR")}
                    </td>
                    <td className="px-4 py-3">
                      <SEFAZBadge status={n.sefazStatus} />
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => setXmlViewer(n)}
                        className="text-xs text-primary hover:underline"
                      >
                        Detalhes
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal detalhes XML */}
      <AnimatePresence>
        {xmlViewer && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-card border border-border rounded-xl p-6 max-w-lg w-full mx-4 shadow-lg"
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold">Detalhes NF-e</h3>
                <button type="button" onClick={() => setXmlViewer(null)}>
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="space-y-2 text-sm">
                {[
                  { label: "Arquivo", val: xmlViewer.arquivo },
                  {
                    label: "Chave NF-e",
                    val: `${xmlViewer.chave.slice(0, 30)}...`,
                  },
                  {
                    label: "Número/Série",
                    val: `${xmlViewer.numero}/${xmlViewer.serie}`,
                  },
                  { label: "Emitente", val: xmlViewer.emitente },
                  { label: "CNPJ Emitente", val: xmlViewer.cnpjEmitente },
                  { label: "Valor Total", val: formatMoeda(xmlViewer.valor) },
                  { label: "ICMS", val: formatMoeda(xmlViewer.icms) },
                  { label: "PIS", val: formatMoeda(xmlViewer.pis) },
                  { label: "COFINS", val: formatMoeda(xmlViewer.cofins) },
                ].map(({ label, val }) => (
                  <div key={label} className="flex justify-between">
                    <span className="text-muted-foreground">{label}:</span>
                    <span className="font-medium">{val}</span>
                  </div>
                ))}
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">Status SEFAZ:</span>
                  <SEFAZBadge status={xmlViewer.sefazStatus} />
                </div>
              </div>
              <div className="mt-4">
                <div className="text-xs font-medium mb-1 text-muted-foreground">
                  Prévia XML:
                </div>
                <pre className="bg-muted/40 rounded-lg p-3 text-xs font-mono overflow-x-auto max-h-24">
                  {xmlViewer.xmlContent}
                </pre>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

function ProcessamentoIAPanel({ modo }: { modo: Modo }) {
  const [fila, setFila] = useState<
    Array<{ id: string; nome: string; status: "aguardando" | "pronto" }>
  >([
    { id: "1", nome: "NF-001239 - Padaria Central", status: "aguardando" },
    { id: "2", nome: "NF-001240 - TechSolutions", status: "aguardando" },
    { id: "3", nome: "NF-001241 - Posto Alfa", status: "aguardando" },
  ]);
  const [processando, setProcessando] = useState<string | null>(null);
  const [aprovacao, setAprovacao] = useState<{
    id: string;
    nome: string;
  } | null>(null);

  const processar = async () => {
    const pendentes = fila.filter((f) => f.status === "aguardando");
    for (const item of pendentes) {
      setProcessando(item.id);
      await new Promise((r) => setTimeout(r, 1200));
      setFila((prev) =>
        prev.map((f) =>
          f.id === item.id ? { ...f, status: "pronto" as const } : f,
        ),
      );
      setProcessando(null);
      if (modo === "semiAuto") {
        setAprovacao({ id: item.id, nome: item.nome });
        await new Promise((r) => setTimeout(r, 100));
        break;
      }
    }
    if (modo === "auto") toast.success("Fila processada pela Daial");
  };

  return (
    <div className="space-y-4">
      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <div className="px-5 py-3 border-b border-border bg-muted/40 flex items-center justify-between">
          <h3 className="font-semibold">Fila de Processamento N.I.N.A</h3>
          <button
            type="button"
            onClick={processar}
            disabled={!!processando}
            className="flex items-center gap-2 px-3 py-1.5 text-xs rounded-lg bg-violet-100 text-violet-700 border border-violet-200 hover:bg-violet-200 disabled:opacity-60"
          >
            {processando ? (
              <Loader2 className="w-3 h-3 animate-spin" />
            ) : (
              <Zap className="w-3 h-3" />
            )}
            {modo === "semiAuto" ? "N.I.N.A Processar" : "Processar Tudo"}
          </button>
        </div>
        <div className="divide-y divide-border">
          {fila.map((item) => (
            <div key={item.id} className="px-5 py-3 flex items-center gap-3">
              {processando === item.id ? (
                <Loader2 className="w-4 h-4 text-primary animate-spin" />
              ) : item.status === "pronto" ? (
                <CheckCircle className="w-4 h-4 text-success" />
              ) : (
                <Clock className="w-4 h-4 text-muted-foreground" />
              )}
              <span
                className={`text-sm ${item.status === "pronto" ? "line-through text-muted-foreground" : ""}`}
              >
                {item.nome}
              </span>
              {item.status === "pronto" && (
                <span className="ml-auto text-xs text-success">Pronto</span>
              )}
            </div>
          ))}
        </div>
      </div>

      <AnimatePresence>
        {aprovacao && (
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
                  N.I.N.A — Aprovacao Necessária
                </p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  <strong>{aprovacao.nome}</strong> está pronto. OK ou Editar?
                </p>
                <div className="flex gap-2 mt-3">
                  <button
                    type="button"
                    onClick={() => {
                      toast.success(`${aprovacao.nome} aprovado!`);
                      setAprovacao(null);
                    }}
                    className="flex-1 text-xs py-1.5 rounded-lg bg-success text-white font-medium hover:bg-success/90"
                  >
                    OK
                  </button>
                  <button
                    type="button"
                    onClick={() => setAprovacao(null)}
                    className="flex-1 text-xs py-1.5 rounded-lg border border-border hover:bg-muted"
                  >
                    Editar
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

function NovaNotaForm({
  clientes: allClientes,
  onClose,
}: { clientes: typeof sampleClientes; onClose: () => void }) {
  const criarNota = useCriarNotaFiscal();
  const [form, setForm] = useState({
    clienteId: "",
    numero: "",
    descricao: "",
    valor: "",
    tipoNota: TipoNota.nfse as TipoNota,
    cnpjPrestador: "",
    cnpjTomador: "",
    dataEmissao: new Date().toISOString().slice(0, 10),
    dataVencimento: "",
  });

  const cnpjPresValid =
    form.cnpjPrestador.replace(/\D/g, "").length === 14
      ? validarCNPJ(form.cnpjPrestador)
      : null;
  const cnpjTomValid =
    form.cnpjTomador.replace(/\D/g, "").length === 14
      ? validarCNPJ(form.cnpjTomador)
      : null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cnpjPresValid === false || cnpjTomValid === false) {
      toast.error("Corrija os CNPJs invalidos");
      return;
    }
    const valor = Math.round(
      Number.parseFloat(form.valor.replace(/[^0-9,]/g, "").replace(",", ".")) *
        100,
    );
    if (Number.isNaN(valor) || valor <= 0) {
      toast.error("Valor invalido");
      return;
    }
    try {
      await criarNota.mutateAsync({
        clienteId: BigInt(form.clienteId),
        numero: form.numero,
        serie: "1",
        descricao: form.descricao,
        valorTotal: BigInt(valor),
        tipoNota: form.tipoNota,
        tomadorNome: "",
        tomadorCnpj: form.cnpjTomador.replace(/\D/g, ""),
        dataVencimento: form.dataVencimento
          ? BigInt(new Date(form.dataVencimento).getTime()) * BigInt(1_000_000)
          : 0n,
      });
      toast.success("Nota fiscal criada!");
      onClose();
    } catch {
      toast.error("Erro ao criar nota fiscal");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <span className="block text-sm font-medium mb-1.5">Cliente</span>
          <Select
            value={form.clienteId}
            onValueChange={(v) => setForm((p) => ({ ...p, clienteId: v }))}
          >
            <SelectTrigger
              data-ocid="notas.form.cliente.select"
              aria-label="Selecionar cliente"
            >
              <SelectValue placeholder="Selecionar cliente" />
            </SelectTrigger>
            <SelectContent>
              {allClientes.map((c) => (
                <SelectItem key={c.id.toString()} value={c.id.toString()}>
                  {c.razaoSocial}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div>
          <label
            htmlFor="nota-numero"
            className="block text-sm font-medium mb-1.5"
          >
            Numero
          </label>
          <input
            id="nota-numero"
            type="text"
            value={form.numero}
            onChange={(e) => setForm((p) => ({ ...p, numero: e.target.value }))}
            placeholder="NF-000001"
            required
            className="w-full px-3 py-2 text-sm border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-ring/30"
            data-ocid="notas.form.numero.input"
          />
        </div>
        <div className="col-span-2">
          <label
            htmlFor="nota-descricao"
            className="block text-sm font-medium mb-1.5"
          >
            Descricao
          </label>
          <input
            id="nota-descricao"
            type="text"
            value={form.descricao}
            onChange={(e) =>
              setForm((p) => ({ ...p, descricao: e.target.value }))
            }
            placeholder="Descricao do servico"
            required
            className="w-full px-3 py-2 text-sm border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-ring/30"
            data-ocid="notas.form.descricao.input"
          />
        </div>
        <div>
          <label
            htmlFor="nota-valor"
            className="block text-sm font-medium mb-1.5"
          >
            Valor (R$)
          </label>
          <input
            id="nota-valor"
            type="text"
            value={form.valor}
            onChange={(e) => setForm((p) => ({ ...p, valor: e.target.value }))}
            placeholder="0,00"
            required
            className="w-full px-3 py-2 text-sm border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-ring/30"
            data-ocid="notas.form.valor.input"
          />
        </div>
        <div>
          <span className="block text-sm font-medium mb-1.5">Tipo</span>
          <Select
            value={form.tipoNota}
            onValueChange={(v) =>
              setForm((p) => ({ ...p, tipoNota: v as TipoNota }))
            }
          >
            <SelectTrigger
              data-ocid="notas.form.tipo.select"
              aria-label="Tipo de nota"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={TipoNota.nfse}>NFS-e (Servico)</SelectItem>
              <SelectItem value={TipoNota.nfe}>NF-e (Comercio)</SelectItem>
              <SelectItem value={TipoNota.cte}>CT-e (Transporte)</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div>
          <DocumentInput
            label="CNPJ Prestador"
            tipo="cnpj"
            value={form.cnpjPrestador}
            onChange={(v) => setForm((p) => ({ ...p, cnpjPrestador: v }))}
            required
            data-ocid="notas.form.cnpj_prestador.input"
          />
        </div>
        <div>
          <DocumentInput
            label="CNPJ Tomador"
            tipo="cnpj"
            value={form.cnpjTomador}
            onChange={(v) => setForm((p) => ({ ...p, cnpjTomador: v }))}
            required
            data-ocid="notas.form.cnpj_tomador.input"
          />
        </div>
        <div>
          <label
            htmlFor="nota-data-emissao"
            className="block text-sm font-medium mb-1.5"
          >
            Data de Emissao
          </label>
          <input
            id="nota-data-emissao"
            type="date"
            value={form.dataEmissao}
            onChange={(e) =>
              setForm((p) => ({ ...p, dataEmissao: e.target.value }))
            }
            className="w-full px-3 py-2 text-sm border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-ring/30"
            data-ocid="notas.form.data_emissao.input"
          />
        </div>
        <div>
          <label
            htmlFor="nota-data-vencimento"
            className="block text-sm font-medium mb-1.5"
          >
            Data de Vencimento (opcional)
          </label>
          <input
            id="nota-data-vencimento"
            type="date"
            value={form.dataVencimento}
            onChange={(e) =>
              setForm((p) => ({ ...p, dataVencimento: e.target.value }))
            }
            className="w-full px-3 py-2 text-sm border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-ring/30"
            data-ocid="notas.form.data_vencimento.input"
          />
        </div>
      </div>
      <div className="flex justify-end gap-3 pt-2">
        <button
          type="button"
          onClick={onClose}
          data-ocid="notas.form.cancel.button"
          className="px-4 py-2 text-sm border border-border rounded-lg hover:bg-muted"
        >
          Cancelar
        </button>
        <button
          type="submit"
          disabled={criarNota.isPending}
          data-ocid="notas.form.submit.button"
          className="px-4 py-2 text-sm bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 disabled:opacity-50"
        >
          {criarNota.isPending ? "Salvando..." : "Criar Nota Fiscal"}
        </button>
      </div>
    </form>
  );
}

export default function NotasPage() {
  const { data: clientesBackend } = useListarClientes();
  const clientes =
    clientesBackend && clientesBackend.length > 0
      ? clientesBackend
      : sampleClientes;
  const [open, setOpen] = useState(false);
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [filterCliente, setFilterCliente] = useState<string>("all");
  const [modo, setModo] = useState<Modo>("manual");

  const notas = SAMPLE_NOTAS;
  const filtered = notas.filter((n) => {
    if (filterStatus !== "all" && n.status !== filterStatus) return false;
    if (filterCliente !== "all" && n.clienteId.toString() !== filterCliente)
      return false;
    return true;
  });

  const exportarCSV = () => {
    const header = "Numero,Cliente,Descricao,Tipo,Valor,Status,Emissao";
    const rows = filtered.map(
      (n) =>
        `${n.numero},${n.razaoSocial},${n.descricao},${n.tipoNota},${(Number(n.valor) / 100).toFixed(2)},${n.status},${new Date(Number(n.dataEmissao) / 1_000_000).toLocaleDateString("pt-BR")}`,
    );
    const csv = [header, ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "notas_fiscais.csv";
    a.click();
    URL.revokeObjectURL(url);
    toast.success("CSV exportado!");
  };

  return (
    <div className="p-6 space-y-4 animate-fade-in bg-background min-h-full">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-warning/10 flex items-center justify-center">
            <Receipt className="w-5 h-5 text-warning" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-foreground">Notas Fiscais</h1>
            <p className="text-sm text-muted-foreground">
              {notas.length} notas no sistema
            </p>
          </div>
        </div>
        <ModoSelector modo={modo} setModo={setModo} />
      </div>

      <Tabs defaultValue="notas">
        <TabsList className="mb-5">
          <TabsTrigger value="notas">Notas</TabsTrigger>
          <TabsTrigger value="importar">Importar XML</TabsTrigger>
          <TabsTrigger value="ia">Processamento IA</TabsTrigger>
        </TabsList>

        <TabsContent value="notas">
          <div className="space-y-4">
            <div className="flex gap-3 flex-wrap">
              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger
                  className="w-44"
                  data-ocid="notas.filter_status.select"
                  aria-label="Filtrar por status"
                >
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos os status</SelectItem>
                  {Object.entries(statusConfig).map(([k, v]) => (
                    <SelectItem key={k} value={k}>
                      {v.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={filterCliente} onValueChange={setFilterCliente}>
                <SelectTrigger
                  className="w-52"
                  data-ocid="notas.filter_cliente.select"
                  aria-label="Filtrar por cliente"
                >
                  <SelectValue placeholder="Cliente" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos os clientes</SelectItem>
                  {clientes.map((c) => (
                    <SelectItem key={c.id.toString()} value={c.id.toString()}>
                      {c.razaoSocial}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <div className="flex gap-2 ml-auto">
                {modo === "manual" && (
                  <button
                    type="button"
                    onClick={exportarCSV}
                    className="flex items-center gap-1.5 text-xs px-3 py-2 rounded-lg border border-border hover:bg-muted"
                  >
                    <Download className="w-3.5 h-3.5" /> Exportar CSV
                  </button>
                )}
                {modo === "manual" && (
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="flex items-center gap-1.5 text-xs px-3 py-2 rounded-lg border border-border hover:bg-muted"
                  >
                    <Printer className="w-3.5 h-3.5" /> Imprimir
                  </button>
                )}
                <Dialog open={open} onOpenChange={setOpen}>
                  <DialogTrigger asChild>
                    <button
                      type="button"
                      className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium hover:bg-primary/90"
                      data-ocid="notas.nova.open_modal_button"
                    >
                      <Plus className="w-4 h-4" /> Nova Nota
                    </button>
                  </DialogTrigger>
                  <DialogContent
                    className="max-w-2xl"
                    data-ocid="notas.nova.dialog"
                  >
                    <DialogHeader>
                      <DialogTitle>Nova Nota Fiscal</DialogTitle>
                    </DialogHeader>
                    <NovaNotaForm
                      clientes={clientes}
                      onClose={() => setOpen(false)}
                    />
                  </DialogContent>
                </Dialog>
              </div>
            </div>

            <div className="bg-card border border-border rounded-xl overflow-hidden shadow-sm">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border bg-muted/40">
                    {[
                      "Numero",
                      "Cliente",
                      "Descricao",
                      "Tipo",
                      "Valor",
                      "Status",
                      "Emissao",
                    ].map((h) => (
                      <th
                        key={h}
                        className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide"
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtered.length === 0 ? (
                    <tr>
                      <td
                        colSpan={7}
                        className="text-center py-12 text-muted-foreground text-sm"
                        data-ocid="notas.empty_state"
                      >
                        <FileX className="w-8 h-8 mx-auto mb-2 text-muted-foreground/40" />
                        Nenhuma nota fiscal encontrada
                      </td>
                    </tr>
                  ) : (
                    filtered.map((nota, idx) => {
                      const sc = statusConfig[nota.status];
                      const Icon = sc.icon;
                      return (
                        <tr
                          key={nota.id.toString()}
                          data-ocid={`notas.item.${idx + 1}`}
                          className="border-b border-border/40 hover:bg-muted/20 transition-colors cursor-pointer"
                        >
                          <td className="px-4 py-3 text-sm font-mono">
                            {nota.numero}
                          </td>
                          <td className="px-4 py-3 text-sm">
                            {nota.razaoSocial}
                          </td>
                          <td className="px-4 py-3 text-sm text-muted-foreground max-w-[180px] truncate">
                            {nota.descricao}
                          </td>
                          <td className="px-4 py-3">
                            <span className="text-xs px-2 py-0.5 rounded-full bg-muted border border-border uppercase font-medium">
                              {nota.tipoNota}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-sm font-semibold">
                            {(Number(nota.valor) / 100).toLocaleString(
                              "pt-BR",
                              { style: "currency", currency: "BRL" },
                            )}
                          </td>
                          <td className="px-4 py-3">
                            <span
                              className={`inline-flex items-center gap-1.5 text-xs px-2 py-0.5 rounded-full border font-medium ${sc.color}`}
                            >
                              <Icon className="w-3 h-3" />
                              {sc.label}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-xs text-muted-foreground">
                            {new Date(
                              Number(nota.dataEmissao) / 1_000_000,
                            ).toLocaleDateString("pt-BR")}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="importar">
          <ImportarXMLPanel />
        </TabsContent>

        <TabsContent value="ia">
          <ProcessamentoIAPanel modo={modo} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
