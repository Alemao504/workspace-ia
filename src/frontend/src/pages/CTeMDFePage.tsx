import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  AlertCircle,
  CheckCircle,
  Clock,
  Download,
  FileText,
  Loader2,
  Printer,
  Truck,
  Upload,
  X,
  XCircle,
  Zap,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useState } from "react";
import { toast } from "sonner";

type Modo = "manual" | "semiAuto" | "auto";
type SEFAZStatus = "autorizado" | "pendente" | "rejeitado" | "cancelado";

const sefazCores: Record<
  SEFAZStatus,
  { label: string; classes: string; dot: string }
> = {
  autorizado: {
    label: "Autorizado",
    classes: "bg-green-50 text-green-700 border-green-200",
    dot: "bg-green-500",
  },
  pendente: {
    label: "Pendente",
    classes: "bg-yellow-50 text-yellow-700 border-yellow-200",
    dot: "bg-yellow-500",
  },
  rejeitado: {
    label: "Rejeitado",
    classes: "bg-red-50 text-red-700 border-red-200",
    dot: "bg-red-500",
  },
  cancelado: {
    label: "Cancelado",
    classes: "bg-gray-50 text-gray-500 border-gray-200",
    dot: "bg-gray-400",
  },
};

interface DocTransporte {
  id: string;
  tipo: "cte" | "mdfe";
  numero: string;
  chave: string;
  emitente: string;
  remetente?: string;
  destinatario?: string;
  uf?: string;
  valor: number;
  peso?: number;
  dataEmissao: string;
  sefaz: SEFAZStatus;
  arquivo: string;
}

const DOCS_DEMO: DocTransporte[] = [
  {
    id: "1",
    tipo: "cte",
    numero: "CT-000456",
    chave: "35260411222333000181570010000004561000045610",
    emitente: "Transportadora Veloz LTDA",
    remetente: "Distribuidora ABC",
    destinatario: "Supermercado Central",
    valor: 8500,
    peso: 2400,
    dataEmissao: "2026-04-01",
    sefaz: "autorizado",
    arquivo: "cte_000456.xml",
  },
  {
    id: "2",
    tipo: "cte",
    numero: "CT-000457",
    chave: "35260411222333000181570010000004571000045710",
    emitente: "Logística Rápida SA",
    remetente: "Fábrica XYZ",
    destinatario: "Cliente Final",
    valor: 3200,
    peso: 800,
    dataEmissao: "2026-04-02",
    sefaz: "pendente",
    arquivo: "cte_000457.xml",
  },
  {
    id: "3",
    tipo: "mdfe",
    numero: "MDF-000089",
    chave: "35260411222333000181580010000000891000008910",
    emitente: "Cargas Brasil LTDA",
    uf: "SP→PR→SC",
    valor: 42000,
    peso: 18000,
    dataEmissao: "2026-04-01",
    sefaz: "autorizado",
    arquivo: "mdfe_000089.xml",
  },
  {
    id: "4",
    tipo: "mdfe",
    numero: "MDF-000090",
    chave: "35260411222333000181580010000000901000009010",
    emitente: "Cargas Brasil LTDA",
    uf: "SP→RJ",
    valor: 28000,
    peso: 12000,
    dataEmissao: "2026-04-02",
    sefaz: "pendente",
    arquivo: "mdfe_000090.xml",
  },
];

function SEFAZBadge({ status }: { status: SEFAZStatus }) {
  const cfg = sefazCores[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full border font-medium ${cfg.classes}`}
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

function parseXMLTransporte(xmlText: string, filename: string): DocTransporte {
  const tipo: "cte" | "mdfe" = filename.toLowerCase().includes("mdf")
    ? "mdfe"
    : "cte";
  const parser = new DOMParser();
  const doc = parser.parseFromString(xmlText, "text/xml");
  const get = (tag: string) =>
    doc.getElementsByTagName(tag)[0]?.textContent?.trim() ?? "";
  return {
    id: `xml-${Date.now()}-${Math.random()}`,
    tipo,
    numero: get(tipo === "cte" ? "nCT" : "nMDF") || "---",
    chave: get(tipo === "cte" ? "chCTe" : "chMDFe") || `DEMO-${Date.now()}`,
    emitente: get("xNome") || "Emitente Desconhecido",
    remetente: get("xNomeRem") || undefined,
    destinatario: get("xNomeDest") || undefined,
    valor: Number.parseFloat(get("vTPrest") || get("vCarga")) || 0,
    peso: Number.parseFloat(get("qCarga")) || undefined,
    dataEmissao:
      get("dhEmi")?.slice(0, 10) || new Date().toISOString().slice(0, 10),
    sefaz: "pendente",
    arquivo: filename,
  };
}

function DropzoneImport({ tipo }: { tipo: "cte" | "mdfe" | "todos" }) {
  const [docs, setDocs] = useState<DocTransporte[]>([]);
  const [dragging, setDragging] = useState(false);
  const [processando, setProcessando] = useState(false);
  const [detalhe, setDetalhe] = useState<DocTransporte | null>(null);

  const processarArquivos = useCallback(
    async (files: FileList | null) => {
      if (!files || files.length === 0) return;
      setProcessando(true);
      const novos: DocTransporte[] = [];
      for (const file of Array.from(files)) {
        if (!file.name.endsWith(".xml")) {
          toast.error(`${file.name} não é XML`);
          continue;
        }
        const text = await file.text();
        novos.push(parseXMLTransporte(text, file.name));
      }
      if (novos.length === 0) {
        // Adiciona demo
        const demo = DOCS_DEMO.filter(
          (d) => tipo === "todos" || d.tipo === tipo,
        )[0];
        if (demo) novos.push({ ...demo, id: `demo-${Date.now()}` });
      }
      setDocs((prev) => [...prev, ...novos]);
      setProcessando(false);
      toast.success(`${novos.length} documento(s) importado(s)`);
    },
    [tipo],
  );

  const label =
    tipo === "cte" ? "CT-e" : tipo === "mdfe" ? "MDF-e" : "CT-e / MDF-e";

  return (
    <div className="space-y-5">
      <div
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          processarArquivos(e.dataTransfer.files);
        }}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onClick={() => document.getElementById(`file-${tipo}`)?.click()}
        onKeyDown={(e) =>
          e.key === "Enter" && document.getElementById(`file-${tipo}`)?.click()
        }
        className={`border-2 border-dashed rounded-xl p-10 text-center cursor-pointer transition-all ${
          dragging
            ? "border-primary bg-primary/5"
            : "border-border hover:border-primary/50 hover:bg-muted/20"
        }`}
      >
        <input
          id={`file-${tipo}`}
          type="file"
          multiple
          accept=".xml"
          className="hidden"
          onChange={(e) => processarArquivos(e.target.files)}
        />
        {processando ? (
          <div className="flex flex-col items-center gap-3">
            <Loader2 className="w-10 h-10 text-primary animate-spin" />
            <p className="text-sm text-muted-foreground">Processando XMLs...</p>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-3">
            <Upload className="w-10 h-10 text-muted-foreground" />
            <div>
              <p className="text-sm font-semibold">
                Arraste arquivos {label} aqui
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                ou clique para selecionar .xml da SEFAZ
              </p>
            </div>
          </div>
        )}
      </div>

      {docs.length > 0 && (
        <div className="bg-card border border-border rounded-xl overflow-hidden">
          <div className="px-5 py-3 border-b border-border bg-muted/40 flex items-center justify-between">
            <h3 className="font-semibold text-sm">
              {docs.length} documento(s) importado(s)
            </h3>
            <button
              type="button"
              onClick={() => setDocs([])}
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
                    "Tipo",
                    "Número",
                    "Arquivo",
                    "Emitente",
                    "Valor",
                    "Data",
                    "SEFAZ",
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
                {docs.map((d) => (
                  <tr
                    key={d.id}
                    className="border-b border-border/40 hover:bg-muted/20 transition-colors"
                  >
                    <td className="px-4 py-3">
                      <span
                        className={`text-xs px-2 py-0.5 rounded-full font-bold uppercase border ${
                          d.tipo === "cte"
                            ? "bg-blue-50 text-blue-700 border-blue-200"
                            : "bg-orange-50 text-orange-700 border-orange-200"
                        }`}
                      >
                        {d.tipo}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm font-medium">
                      {d.numero}
                    </td>
                    <td className="px-4 py-3 text-xs font-mono truncate max-w-[120px]">
                      {d.arquivo}
                    </td>
                    <td className="px-4 py-3 text-sm truncate max-w-[160px]">
                      {d.emitente}
                    </td>
                    <td className="px-4 py-3 text-sm font-semibold">
                      {d.valor.toLocaleString("pt-BR", {
                        style: "currency",
                        currency: "BRL",
                      })}
                    </td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">
                      {new Date(d.dataEmissao).toLocaleDateString("pt-BR")}
                    </td>
                    <td className="px-4 py-3">
                      <SEFAZBadge status={d.sefaz} />
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => setDetalhe(d)}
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

      <AnimatePresence>
        {detalhe && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-card border border-border rounded-xl p-6 max-w-md w-full mx-4 shadow-xl"
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold">
                  Detalhes — {detalhe.tipo.toUpperCase()}
                </h3>
                <button type="button" onClick={() => setDetalhe(null)}>
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="space-y-2 text-sm">
                {[
                  { label: "Número", val: detalhe.numero },
                  { label: "Chave", val: `${detalhe.chave.slice(0, 26)}...` },
                  { label: "Emitente", val: detalhe.emitente },
                  detalhe.remetente
                    ? { label: "Remetente", val: detalhe.remetente }
                    : null,
                  detalhe.destinatario
                    ? { label: "Destinatário", val: detalhe.destinatario }
                    : null,
                  detalhe.uf ? { label: "Rota UF", val: detalhe.uf } : null,
                  {
                    label: "Valor",
                    val: detalhe.valor.toLocaleString("pt-BR", {
                      style: "currency",
                      currency: "BRL",
                    }),
                  },
                  detalhe.peso
                    ? {
                        label: "Peso (kg)",
                        val: detalhe.peso.toLocaleString("pt-BR"),
                      }
                    : null,
                  {
                    label: "Emissão",
                    val: new Date(detalhe.dataEmissao).toLocaleDateString(
                      "pt-BR",
                    ),
                  },
                ]
                  .filter(Boolean)
                  .map(
                    (item) =>
                      item && (
                        <div key={item.label} className="flex justify-between">
                          <span className="text-muted-foreground">
                            {item.label}:
                          </span>
                          <span className="font-medium">{item.val}</span>
                        </div>
                      ),
                  )}
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">Status SEFAZ:</span>
                  <SEFAZBadge status={detalhe.sefaz} />
                </div>
              </div>
              <div className="flex gap-2 mt-5">
                <button
                  type="button"
                  onClick={() => {
                    toast.success("Documento baixado (simulado)");
                    setDetalhe(null);
                  }}
                  className="flex-1 flex items-center justify-center gap-1.5 text-xs py-2 rounded-lg border border-border hover:bg-muted"
                >
                  <Download className="w-3.5 h-3.5" /> Baixar XML
                </button>
                <button
                  type="button"
                  onClick={() => {
                    toast.success("DAMAL gerado (simulado)");
                    setDetalhe(null);
                  }}
                  className="flex-1 flex items-center justify-center gap-1.5 text-xs py-2 rounded-lg border border-border hover:bg-muted"
                >
                  <Printer className="w-3.5 h-3.5" /> Imprimir
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

function ListaDocsDemo({ tipo }: { tipo: "cte" | "mdfe" }) {
  const docs = DOCS_DEMO.filter((d) => d.tipo === tipo);
  const [modo, setModo] = useState<Modo>("manual");
  const [aprovacao, setAprovacao] = useState<DocTransporte | null>(null);
  const [processando, setProcessando] = useState<string | null>(null);
  const [processados, setProcessados] = useState<string[]>([]);

  const processar = async () => {
    const pendentes = docs.filter((d) => !processados.includes(d.id));
    for (const doc of pendentes) {
      setProcessando(doc.id);
      await new Promise((r) => setTimeout(r, 1000));
      setProcessados((prev) => [...prev, doc.id]);
      setProcessando(null);
      if (modo === "semiAuto") {
        setAprovacao(doc);
        break;
      }
    }
    if (modo === "auto")
      toast.success("Todos os documentos processados pela Daial");
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <ModoSelector modo={modo} setModo={setModo} />
        {modo !== "manual" && (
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
        )}
      </div>

      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border bg-muted/40">
              {[
                "Número",
                "Emitente",
                tipo === "cte" ? "Remetente→Destino" : "Rota UF",
                "Valor",
                "Peso (kg)",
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
            {docs.map((d) => (
              <tr
                key={d.id}
                className={`border-b border-border/40 transition-colors ${
                  processados.includes(d.id)
                    ? "bg-green-50/40"
                    : "hover:bg-muted/20"
                }`}
              >
                <td className="px-4 py-3 text-sm font-medium">
                  <div className="flex items-center gap-2">
                    {processando === d.id && (
                      <Loader2 className="w-3.5 h-3.5 text-primary animate-spin" />
                    )}
                    {processados.includes(d.id) && (
                      <CheckCircle className="w-3.5 h-3.5 text-green-500" />
                    )}
                    {!processando && !processados.includes(d.id) && (
                      <Clock className="w-3.5 h-3.5 text-muted-foreground" />
                    )}
                    {d.numero}
                  </div>
                </td>
                <td className="px-4 py-3 text-sm truncate max-w-[140px]">
                  {d.emitente}
                </td>
                <td className="px-4 py-3 text-xs text-muted-foreground">
                  {tipo === "cte" ? `${d.remetente} → ${d.destinatario}` : d.uf}
                </td>
                <td className="px-4 py-3 text-sm font-semibold">
                  {d.valor.toLocaleString("pt-BR", {
                    style: "currency",
                    currency: "BRL",
                  })}
                </td>
                <td className="px-4 py-3 text-sm">
                  {d.peso?.toLocaleString("pt-BR")}
                </td>
                <td className="px-4 py-3 text-xs text-muted-foreground">
                  {new Date(d.dataEmissao).toLocaleDateString("pt-BR")}
                </td>
                <td className="px-4 py-3">
                  <SEFAZBadge status={d.sefaz} />
                </td>
                <td className="px-4 py-3">
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => toast.success("XML baixado (simulado)")}
                      className="text-xs text-primary hover:underline"
                    >
                      XML
                    </button>
                    <button
                      type="button"
                      onClick={() => toast.success("DAMAL impresso (simulado)")}
                      className="text-xs text-muted-foreground hover:text-foreground"
                    >
                      DAMAL
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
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
                  N.I.N.A — Aprovação Necessária
                </p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  <strong>{aprovacao.numero}</strong> está pronto. OK ou Editar?
                </p>
                <div className="flex gap-2 mt-3">
                  <button
                    type="button"
                    onClick={() => {
                      toast.success(`${aprovacao.numero} aprovado!`);
                      setAprovacao(null);
                    }}
                    className="flex-1 text-xs py-1.5 rounded-lg bg-green-600 text-white font-medium hover:bg-green-700"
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

export default function CTeMDFePage() {
  return (
    <div className="p-6 space-y-5 bg-background min-h-full">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-orange-50 flex items-center justify-center">
          <Truck className="w-5 h-5 text-orange-600" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-foreground">CT-e e MDF-e</h1>
          <p className="text-sm text-muted-foreground">
            Conhecimento de Transporte e Manifesto de Documentos Fiscais
          </p>
        </div>
      </div>

      <Tabs defaultValue="cte">
        <TabsList>
          <TabsTrigger value="cte">CT-e</TabsTrigger>
          <TabsTrigger value="mdfe">MDF-e</TabsTrigger>
          <TabsTrigger value="importar">Importar XML</TabsTrigger>
          <TabsTrigger value="info">Transmissão SEFAZ</TabsTrigger>
        </TabsList>

        <TabsContent value="cte" className="mt-5">
          <div className="mb-4 rounded-xl border border-blue-100 bg-blue-50 px-4 py-3 flex items-center gap-2">
            <FileText className="w-4 h-4 text-blue-600 flex-shrink-0" />
            <p className="text-sm text-blue-700">
              <strong>CT-e</strong> — Conhecimento de Transporte Eletrônico.
              Documento obrigatório para transporte de mercadorias.
            </p>
          </div>
          <ListaDocsDemo tipo="cte" />
        </TabsContent>

        <TabsContent value="mdfe" className="mt-5">
          <div className="mb-4 rounded-xl border border-orange-100 bg-orange-50 px-4 py-3 flex items-center gap-2">
            <Truck className="w-4 h-4 text-orange-600 flex-shrink-0" />
            <p className="text-sm text-orange-700">
              <strong>MDF-e</strong> — Manifesto de Documentos Fiscais
              Eletrônico. Obrigatório para transportadoras com múltiplas cargas
              por viagem.
            </p>
          </div>
          <ListaDocsDemo tipo="mdfe" />
        </TabsContent>

        <TabsContent value="importar" className="mt-5">
          <DropzoneImport tipo="todos" />
        </TabsContent>

        <TabsContent value="info" className="mt-5">
          <div className="space-y-4">
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-5">
              <div className="flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-amber-800">
                    Transmissão real para SEFAZ requer Python local
                  </p>
                  <p className="text-sm text-amber-700 mt-1">
                    A assinatura e transmissão de CT-e/MDF-e exige certificado
                    digital A1/A3 e biblioteca NFePHP rodando no servidor Python
                    local.
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[
                {
                  icon: CheckCircle,
                  cor: "text-green-500",
                  titulo: "Funciona agora",
                  items: [
                    "Importação de XML",
                    "Leitura e parsing de dados",
                    "Semáforo de status SEFAZ",
                    "Exportação e impressão DAMAL",
                    "Fluxo semi-automático com N.I.N.A",
                  ],
                },
                {
                  icon: XCircle,
                  cor: "text-red-500",
                  titulo: "Precisa de Python local",
                  items: [
                    "Assinar XML com certificado A1",
                    "Enviar para webservice SEFAZ",
                    "Receber protocolos de autorização",
                    "Cancelamento eletrônico",
                    "Inutilização de numeração",
                  ],
                },
              ].map(({ icon: Icon, cor, titulo, items }) => (
                <div
                  key={titulo}
                  className="bg-card border border-border rounded-xl p-5"
                >
                  <div className="flex items-center gap-2 mb-3">
                    <Icon className={`w-4 h-4 ${cor}`} />
                    <h3 className="font-semibold text-sm">{titulo}</h3>
                  </div>
                  <ul className="space-y-1.5">
                    {items.map((item) => (
                      <li
                        key={item}
                        className="text-sm text-muted-foreground flex items-center gap-2"
                      >
                        <span className="w-1 h-1 rounded-full bg-muted-foreground/60 flex-shrink-0" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
