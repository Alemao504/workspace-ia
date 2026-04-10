import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Download,
  Eraser,
  FolderOpen,
  Highlighter,
  Pen,
  Printer,
  Redo2,
  Save,
  Scissors,
  StickyNote,
  Type,
  Undo2,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";

type Mode = "manual" | "semi" | "auto";
type Annotation = "highlight" | "text" | "note" | "draw" | "erase" | null;

const VERSIONS = [
  {
    id: 1,
    label: "Versão 3 (atual)",
    date: "12/03/2026 14:32",
    size: "245 KB",
    current: true,
  },
  {
    id: 2,
    label: "Versão 2",
    date: "05/03/2026 09:15",
    size: "232 KB",
    current: false,
  },
  {
    id: 3,
    label: "Versão 1 (original)",
    date: "20/02/2026 16:00",
    size: "215 KB",
    current: false,
  },
];

export default function EditorPDFPage() {
  const [mode, setMode] = useState<Mode>("manual");
  const [selectedPage, setSelectedPage] = useState(1);
  const [zoom, setZoom] = useState("100");
  const [annotation, setAnnotation] = useState<Annotation>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const zoomOptions = ["50", "75", "100", "125", "150"];

  return (
    <div className="flex flex-col h-full bg-background">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-3 border-b border-border">
        <h1 className="text-xl font-bold text-foreground">Editor de PDF</h1>
        <div className="flex rounded-lg border border-border overflow-hidden text-sm">
          {(["manual", "semi", "auto"] as Mode[]).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMode(m)}
              className={[
                "px-3 py-1.5 font-medium transition-colors",
                mode === m
                  ? "bg-blue-600 text-white"
                  : "bg-card text-muted-foreground hover:bg-muted",
              ].join(" ")}
            >
              {m === "manual"
                ? "Manual"
                : m === "semi"
                  ? "Semi-Auto"
                  : "Automático"}
            </button>
          ))}
        </div>
      </div>

      {/* Toolbar */}
      <div className="flex items-center gap-2 px-4 py-2 border-b border-border bg-muted/40 flex-wrap">
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf"
          className="hidden"
          onChange={() => toast.success("PDF carregado!")}
        />
        <Button
          size="sm"
          variant="outline"
          onClick={() => fileInputRef.current?.click()}
        >
          <FolderOpen className="w-4 h-4 mr-1" /> Abrir
        </Button>
        <Button
          size="sm"
          variant="outline"
          onClick={() => toast.success("PDF salvo!")}
        >
          <Save className="w-4 h-4 mr-1" /> Salvar
        </Button>
        <Button
          size="sm"
          variant="outline"
          onClick={() => toast.success("Nova versão salva!")}
        >
          <Save className="w-4 h-4 mr-1" /> Salvar Versão
        </Button>
        <Button size="sm" variant="outline" onClick={() => window.print()}>
          <Printer className="w-4 h-4 mr-1" /> Imprimir
        </Button>
        <Button
          size="sm"
          variant="outline"
          onClick={() => toast.success("PDF exportado!")}
        >
          <Download className="w-4 h-4 mr-1" /> Exportar
        </Button>
        <Button
          size="sm"
          variant="outline"
          onClick={() => toast.info("Selecione as páginas para extrair")}
        >
          <Scissors className="w-4 h-4 mr-1" /> Extrair Páginas
        </Button>
        <div className="h-4 w-px bg-gray-300" />
        <Button
          size="sm"
          variant="ghost"
          onClick={() => toast.info("Desfazer")}
        >
          <Undo2 className="w-4 h-4" />
        </Button>
        <Button size="sm" variant="ghost" onClick={() => toast.info("Refazer")}>
          <Redo2 className="w-4 h-4" />
        </Button>
        <div className="h-4 w-px bg-gray-300" />
        {[
          {
            key: "highlight" as Annotation,
            icon: Highlighter,
            label: "Destacar",
          },
          { key: "text" as Annotation, icon: Type, label: "Texto" },
          { key: "note" as Annotation, icon: StickyNote, label: "Nota" },
          { key: "draw" as Annotation, icon: Pen, label: "Desenhar" },
          { key: "erase" as Annotation, icon: Eraser, label: "Apagar" },
        ].map(({ key, icon: Icon, label }) => (
          <Button
            key={key ?? "null"}
            size="sm"
            variant={annotation === key ? "default" : "outline"}
            onClick={() => setAnnotation(annotation === key ? null : key)}
            className={annotation === key ? "bg-blue-600 text-white" : ""}
          >
            <Icon className="w-4 h-4 mr-1" /> {label}
          </Button>
        ))}
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Page Thumbnails */}
        <div className="w-36 flex-shrink-0 border-r border-gray-100 overflow-y-auto bg-gray-50 p-3 space-y-3">
          {[1, 2, 3, 4, 5].map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => {
                setSelectedPage(p);
                toast.info(`Página ${p} selecionada`);
              }}
              className={[
                "w-full rounded-lg border-2 overflow-hidden transition-all",
                selectedPage === p
                  ? "border-blue-500 shadow-md"
                  : "border-gray-200 hover:border-gray-300",
              ].join(" ")}
            >
              <div className="bg-white w-full aspect-[3/4] flex flex-col items-center justify-center gap-1 p-2">
                <div className="w-full h-1.5 bg-gray-200 rounded" />
                <div className="w-3/4 h-1 bg-gray-200 rounded" />
                <div className="w-full h-0.5 bg-gray-100 rounded" />
                <div className="w-full h-0.5 bg-gray-100 rounded" />
                <div className="w-2/3 h-0.5 bg-gray-100 rounded" />
                <div className="mt-1 w-full h-3 bg-gray-100 rounded" />
                <div className="w-full h-3 bg-gray-100 rounded" />
              </div>
              <div className="bg-gray-50 py-1 text-xs text-gray-500 text-center">
                {p}
              </div>
            </button>
          ))}
        </div>

        {/* Main PDF Viewer */}
        <div className="flex-1 overflow-auto bg-gray-200 flex items-start justify-center p-6">
          <div
            className="bg-white shadow-xl rounded"
            style={{
              width: `${(Number.parseInt(zoom) / 100) * 680}px`,
              minHeight: 900,
              padding: 48,
            }}
          >
            {/* Simulated PDF Content */}
            <div className="text-center mb-8">
              <div className="text-2xl font-bold text-gray-900">
                NOTA FISCAL ELETRÔNICA
              </div>
              <div className="text-sm text-gray-500 mt-1">
                Número: 000.001.234 | Série: 001
              </div>
            </div>
            <div className="grid grid-cols-2 gap-6 mb-6 text-sm">
              <div>
                <p className="font-semibold text-gray-700 mb-1">EMITENTE</p>
                <p className="text-gray-600">Tech Soluções Ltda</p>
                <p className="text-gray-600">CNPJ: 45.678.901/0001-33</p>
                <p className="text-gray-600">Rua das Inovações, 500</p>
                <p className="text-gray-600">São Paulo - SP, 01310-100</p>
              </div>
              <div>
                <p className="font-semibold text-gray-700 mb-1">DESTINATÁRIO</p>
                <p className="text-gray-600">Marcos Silva ME</p>
                <p className="text-gray-600">CNPJ: 23.456.789/0001-55</p>
                <p className="text-gray-600">Av. Paulista, 1000</p>
                <p className="text-gray-600">São Paulo - SP, 01310-100</p>
              </div>
            </div>
            <table className="w-full text-sm mb-6 border border-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="text-left p-2 border border-gray-200">
                    Descrição
                  </th>
                  <th className="text-right p-2 border border-gray-200">Qtd</th>
                  <th className="text-right p-2 border border-gray-200">Un</th>
                  <th className="text-right p-2 border border-gray-200">
                    Vl. Unitário
                  </th>
                  <th className="text-right p-2 border border-gray-200">
                    Total
                  </th>
                </tr>
              </thead>
              <tbody>
                {[
                  {
                    desc: "Consultoria Tributária Mensal",
                    qty: 1,
                    un: "SV",
                    unit: "R$ 2.500,00",
                    total: "R$ 2.500,00",
                  },
                  {
                    desc: "Escrituração Contábil",
                    qty: 1,
                    un: "SV",
                    unit: "R$ 1.200,00",
                    total: "R$ 1.200,00",
                  },
                  {
                    desc: "Elaboração SPED ECD",
                    qty: 1,
                    un: "SV",
                    unit: "R$ 800,00",
                    total: "R$ 800,00",
                  },
                  {
                    desc: "Folha de Pagamento (5 func.)",
                    qty: 1,
                    un: "SV",
                    unit: "R$ 600,00",
                    total: "R$ 600,00",
                  },
                  {
                    desc: "Obrigações Acessórias DCTF/EFD",
                    qty: 1,
                    un: "SV",
                    unit: "R$ 450,00",
                    total: "R$ 450,00",
                  },
                ].map((row) => (
                  <tr key={row.desc} className="border-b border-gray-100">
                    <td className="p-2 border border-gray-200">{row.desc}</td>
                    <td className="p-2 text-right border border-gray-200">
                      {row.qty}
                    </td>
                    <td className="p-2 text-right border border-gray-200">
                      {row.un}
                    </td>
                    <td className="p-2 text-right border border-gray-200">
                      {row.unit}
                    </td>
                    <td className="p-2 text-right border border-gray-200 font-medium">
                      {row.total}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="flex justify-end mb-8">
              <div className="text-right space-y-1 text-sm">
                <div className="text-gray-600">
                  Subtotal: <strong>R$ 5.550,00</strong>
                </div>
                <div className="text-gray-600">
                  ISS (5%): <strong>R$ 277,50</strong>
                </div>
                <div className="text-lg font-bold text-gray-900">
                  Total: R$ 5.550,00
                </div>
              </div>
            </div>
            <div className="border-t border-gray-200 pt-6 mt-4 grid grid-cols-2 gap-8 text-sm">
              <div className="text-center">
                <div className="border-t border-gray-400 pt-2 mt-8">
                  Assinatura do Emitente
                </div>
              </div>
              <div className="text-center">
                <div className="border-t border-gray-400 pt-2 mt-8">
                  Assinatura do Destinatário
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Panel */}
        <div className="w-56 flex-shrink-0 border-l border-gray-100 overflow-y-auto bg-gray-50/50 p-4 space-y-4">
          <div>
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
              Propriedades
            </p>
            <div className="space-y-2 text-xs text-gray-700">
              <div>
                <span className="text-gray-400">Título:</span> NF 001.234
              </div>
              <div>
                <span className="text-gray-400">Autor:</span> N.I.N.A Workspace:
                AI
              </div>
              <div>
                <span className="text-gray-400">Páginas:</span> 5
              </div>
              <div>
                <span className="text-gray-400">Tamanho:</span> 245 KB
              </div>
              <div>
                <span className="text-gray-400">Criado:</span> 20/02/2026
              </div>
            </div>
          </div>
          <div className="border-t border-gray-200 pt-4">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
              Histórico
            </p>
            <div className="space-y-2">
              {VERSIONS.map((v) => (
                <div
                  key={v.id}
                  className="rounded-lg border border-border bg-card p-2.5"
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-semibold text-gray-700">
                      {v.label}
                    </span>
                    {v.current && (
                      <span className="text-xs bg-green-100 text-green-700 px-1.5 py-0.5 rounded">
                        Atual
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-gray-400">{v.date}</div>
                  {!v.current && (
                    <button
                      type="button"
                      className="mt-1.5 text-xs text-blue-600 hover:underline"
                      onClick={() => toast.info(`Restaurando ${v.label}...`)}
                    >
                      Restaurar
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Status Bar */}
      <div className="flex items-center justify-between px-4 py-2 border-t border-gray-100 bg-gray-50 text-xs text-gray-500">
        <span>Página {selectedPage} de 5</span>
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="ghost"
            className="h-6 w-6 p-0"
            onClick={() =>
              setZoom((z) => String(Math.max(50, Number.parseInt(z) - 25)))
            }
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </Button>
          <Select value={zoom} onValueChange={setZoom}>
            <SelectTrigger className="h-6 w-20 text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {zoomOptions.map((z) => (
                <SelectItem key={z} value={z}>
                  {z}%
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button
            size="sm"
            variant="ghost"
            className="h-6 w-6 p-0"
            onClick={() =>
              setZoom((z) => String(Math.min(150, Number.parseInt(z) + 25)))
            }
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </Button>
        </div>
        <span>
          N.I.N.A Workspace: AI |{" "}
          {annotation ? `Ferramenta: ${annotation}` : "Modo visualização"}
        </span>
      </div>
    </div>
  );
}
