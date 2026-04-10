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
  AlignCenter,
  AlignJustify,
  AlignLeft,
  AlignRight,
  Bold,
  Download,
  FolderOpen,
  Italic,
  List,
  ListOrdered,
  Printer,
  Save,
  Underline,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";

type Mode = "manual" | "semi" | "auto";

const INITIAL_CONTENT = `<h2 style="text-align:center;font-weight:bold;">RELATÓRIO CONTÁBIL - 1º TRIMESTRE 2026</h2>
<p style="text-align:center;">Marcos Silva Consultoria ME | CNPJ: 23.456.789/0001-55</p>
<p style="text-align:center;">Período: Janeiro a Março de 2026</p>
<hr style="margin: 16px 0;"/>
<p><strong>1. APRESENTAÇÃO</strong></p>
<p>O presente relatório contábil refere-se às operações realizadas pela empresa Marcos Silva Consultoria ME, no período compreendido entre 01 de janeiro e 31 de março de 2026, elaborado em conformidade com as normas contábeis vigentes do Conselho Federal de Contabilidade (CFC) e legislação tributária aplicável.</p>
<p>&nbsp;</p>
<p><strong>2. RECEITAS AUFERIDAS</strong></p>
<p>No período em análise, a empresa apurou as seguintes receitas brutas de serviços prestados:</p>
<ul>
<li>Janeiro/2026: R$ 18.500,00</li>
<li>Fevereiro/2026: R$ 21.200,00</li>
<li>Março/2026: R$ 24.800,00</li>
</ul>
<p><strong>Total de Receitas Brutas: R$ 64.500,00</strong></p>
<p>&nbsp;</p>
<p><strong>3. OBRIGAÇÕES TRIBUTÁRIAS</strong></p>
<p>A empresa está enquadrada no regime Simples Nacional - Anexo III, com alíquota efetiva de 6,0% sobre a receita bruta. As guias DAS foram emitidas e pagas tempestivamente dentro dos prazos legais.</p>
<p>&nbsp;</p>
<p><strong>4. CONSIDERAÇÕES FINAIS</strong></p>
<p>A escrituração contábil foi realizada de acordo com as normas vigentes. Não foram identificadas irregularidades ou pendências fiscais. Recomenda-se manter os documentos comprobatórios arquivados pelo prazo mínimo de 5 anos.</p>
<p>&nbsp;</p>
<p style="margin-top: 48px; text-align:right;">São Paulo, 10 de abril de 2026</p>
<p style="text-align:right;">_________________________________</p>
<p style="text-align:right;">Contador Responsável | CRC/SP 123.456</p>`;

const VERSIONS = [
  { id: 1, label: "Versão 3 (atual)", date: "10/04/2026 16:30", current: true },
  { id: 2, label: "Versão 2", date: "05/04/2026 10:00", current: false },
  {
    id: 3,
    label: "Versão 1 (rascunho)",
    date: "01/04/2026 09:00",
    current: false,
  },
];

export default function EditorWordPage() {
  const [mode, setMode] = useState<Mode>("manual");
  const [fileName, setFileName] = useState("Relatorio_Contabil_Q1_2026.docx");
  const [wordCount, setWordCount] = useState(0);
  const [versions, setVersions] = useState(VERSIONS);
  const editorRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editorRef.current) {
      editorRef.current.innerHTML = INITIAL_CONTENT;
      updateWordCount();
    }
  }, []);

  const updateWordCount = useCallback(() => {
    if (editorRef.current) {
      const text = editorRef.current.innerText || "";
      setWordCount(text.split(/\s+/).filter(Boolean).length);
    }
  }, []);

  const exec = (cmd: string, val?: string) => {
    document.execCommand(cmd, false, val);
    editorRef.current?.focus();
  };

  const saveVersion = () => {
    const now = new Date();
    const dateStr = `${now.toLocaleDateString("pt-BR")} ${now.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}`;
    const newVer = {
      id: versions.length + 1,
      label: `Versão ${versions.length + 1} (atual)`,
      date: dateStr,
      current: true,
    };
    setVersions((v) => [newVer, ...v.map((x) => ({ ...x, current: false }))]);
    toast.success("Nova versão salva!");
  };

  return (
    <div className="flex flex-col h-full bg-background">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-3 border-b border-border">
        <div className="flex items-center gap-3">
          <Input
            value={fileName}
            onChange={(e) => setFileName(e.target.value)}
            className="h-8 text-sm font-medium w-80 border-gray-200"
          />
        </div>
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

      {/* File Actions Toolbar */}
      <div className="flex items-center gap-2 px-4 py-2 border-b border-border bg-muted/40">
        <input
          ref={fileInputRef}
          type="file"
          accept=".docx,.doc,.txt"
          className="hidden"
          onChange={() => toast.success("Arquivo aberto!")}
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
          onClick={() => toast.success("Salvo!")}
        >
          <Save className="w-4 h-4 mr-1" /> Salvar
        </Button>
        <Button size="sm" variant="outline" onClick={saveVersion}>
          <Save className="w-4 h-4 mr-1" /> Salvar Versão
        </Button>
        <Button size="sm" variant="outline" onClick={() => window.print()}>
          <Printer className="w-4 h-4 mr-1" /> Imprimir
        </Button>
        <Button
          size="sm"
          variant="outline"
          onClick={() => toast.success("Exportado como .docx!")}
        >
          <Download className="w-4 h-4 mr-1" /> Exportar .docx
        </Button>
      </div>

      {/* Formatting Toolbar */}
      <div className="flex items-center gap-1 px-4 py-1.5 border-b border-border bg-card flex-wrap">
        <Button
          size="sm"
          variant="ghost"
          className="h-7 w-7 p-0 font-bold"
          onClick={() => exec("bold")}
        >
          <Bold className="w-3.5 h-3.5" />
        </Button>
        <Button
          size="sm"
          variant="ghost"
          className="h-7 w-7 p-0 italic"
          onClick={() => exec("italic")}
        >
          <Italic className="w-3.5 h-3.5" />
        </Button>
        <Button
          size="sm"
          variant="ghost"
          className="h-7 w-7 p-0 underline"
          onClick={() => exec("underline")}
        >
          <Underline className="w-3.5 h-3.5" />
        </Button>
        <div className="h-4 w-px bg-gray-200 mx-1" />
        <Select
          defaultValue="Calibri"
          onValueChange={(v) => exec("fontName", v)}
        >
          <SelectTrigger className="h-7 w-32 text-xs">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {["Arial", "Calibri", "Courier New", "Times New Roman"].map((f) => (
              <SelectItem key={f} value={f} className="text-xs">
                {f}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select defaultValue="12" onValueChange={(v) => exec("fontSize", v)}>
          <SelectTrigger className="h-7 w-16 text-xs">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {[
              "8",
              "10",
              "11",
              "12",
              "14",
              "16",
              "18",
              "20",
              "24",
              "28",
              "32",
              "36",
              "48",
              "72",
            ].map((s) => (
              <SelectItem key={s} value={s} className="text-xs">
                {s}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <div className="h-4 w-px bg-gray-200 mx-1" />
        <Button
          size="sm"
          variant="ghost"
          className="h-7 w-7 p-0"
          onClick={() => exec("justifyLeft")}
        >
          <AlignLeft className="w-3.5 h-3.5" />
        </Button>
        <Button
          size="sm"
          variant="ghost"
          className="h-7 w-7 p-0"
          onClick={() => exec("justifyCenter")}
        >
          <AlignCenter className="w-3.5 h-3.5" />
        </Button>
        <Button
          size="sm"
          variant="ghost"
          className="h-7 w-7 p-0"
          onClick={() => exec("justifyRight")}
        >
          <AlignRight className="w-3.5 h-3.5" />
        </Button>
        <Button
          size="sm"
          variant="ghost"
          className="h-7 w-7 p-0"
          onClick={() => exec("justifyFull")}
        >
          <AlignJustify className="w-3.5 h-3.5" />
        </Button>
        <div className="h-4 w-px bg-gray-200 mx-1" />
        <Button
          size="sm"
          variant="ghost"
          className="h-7 w-7 p-0"
          onClick={() => exec("insertUnorderedList")}
        >
          <List className="w-3.5 h-3.5" />
        </Button>
        <Button
          size="sm"
          variant="ghost"
          className="h-7 w-7 p-0"
          onClick={() => exec("insertOrderedList")}
        >
          <ListOrdered className="w-3.5 h-3.5" />
        </Button>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Editor Main Area */}
        <div className="flex-1 overflow-auto bg-gray-100 p-8">
          <div
            ref={editorRef}
            contentEditable
            suppressContentEditableWarning
            onInput={updateWordCount}
            className="bg-white shadow-lg mx-auto p-12 outline-none text-gray-800 text-sm leading-relaxed"
            style={{ maxWidth: 794, minHeight: 600 }}
          />
        </div>

        {/* Right Sidebar */}
        <div className="w-56 flex-shrink-0 border-l border-border overflow-y-auto bg-muted/30 p-4 space-y-4">
          <div>
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
              Estatísticas
            </p>
            <div className="space-y-1.5 text-xs text-foreground">
              <div className="flex justify-between">
                <span className="text-gray-400">Palavras:</span>{" "}
                <strong>{wordCount}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Caracteres:</span>{" "}
                <strong>~{wordCount * 5}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Páginas est.:</span>{" "}
                <strong>{Math.max(1, Math.ceil(wordCount / 300))}</strong>
              </div>
            </div>
          </div>
          <div className="border-t border-gray-200 pt-4">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
              Histórico
            </p>
            <div className="space-y-2">
              {versions.map((v) => (
                <div
                  key={v.id}
                  className="rounded-lg border border-border bg-card p-2.5"
                >
                  <div className="flex items-center justify-between mb-0.5">
                    <span className="text-xs font-semibold text-foreground truncate">
                      {v.label}
                    </span>
                    {v.current && (
                      <span className="text-xs bg-green-100 text-green-700 px-1.5 py-0.5 rounded flex-shrink-0 ml-1">
                        OK
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-gray-400">{v.date}</div>
                  {!v.current && (
                    <button
                      type="button"
                      className="mt-1 text-xs text-blue-600 hover:underline"
                      onClick={() => toast.info(`Restaurando ${v.label}...`)}
                    >
                      Restaurar
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
          <div className="border-t border-gray-200 pt-4">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
              Comentários
            </p>
            <div className="rounded-lg border border-yellow-200 bg-yellow-50 p-2.5">
              <div className="text-xs font-medium text-yellow-800">
                Contador João
              </div>
              <div className="text-xs text-yellow-700 mt-0.5">
                Verificar alíquota ISS do item 3.
              </div>
              <div className="text-xs text-yellow-500 mt-1">
                10/04/2026 14:20
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Status Bar */}
      <div className="flex items-center justify-between px-4 py-1.5 border-t border-gray-100 bg-gray-50 text-xs text-gray-500">
        <span>{wordCount} palavras</span>
        <span>N.I.N.A Workspace: AI | Editor de Word</span>
        <span>
          Modo:{" "}
          {mode === "manual"
            ? "Manual"
            : mode === "semi"
              ? "Semi-Automático"
              : "Automático"}
        </span>
      </div>
    </div>
  );
}
