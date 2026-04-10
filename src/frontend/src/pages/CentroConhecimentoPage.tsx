import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  AlertCircle,
  BookOpen,
  Brain,
  FileText,
  Heart,
  Library,
  Plus,
  RefreshCw,
  Scale,
  Upload,
} from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";

type Biblioteca = {
  id: string;
  nome: string;
  tipo: "tecnica" | "etica" | "personalidade" | "custom";
  descricao: string;
  pdfs: string[];
  cor: string;
  iconeColor: string;
  bgColor: string;
  documentos: number;
  ultimaAtualizacao: string;
};

const INITIAL_BIBLIOTECAS: Biblioteca[] = [
  {
    id: "tecnica",
    nome: "Biblioteca Técnica",
    tipo: "tecnica",
    descricao:
      "Leis tributárias, tabelas IRPF/CSLL, manuais da Receita Federal, PDFs oficiais",
    pdfs: [
      "Tabela IRPF 2026.pdf",
      "Manual NF-e v4.0.pdf",
      "Resolução CFC 1.670.pdf",
      "Instrução Normativa RFB 2.180.pdf",
      "Tabela Simples Nacional 2026.pdf",
    ],
    cor: "border-blue-200",
    iconeColor: "text-blue-600",
    bgColor: "bg-blue-50",
    documentos: 5,
    ultimaAtualizacao: "Hoje, 09:30",
  },
  {
    id: "etica",
    nome: "Biblioteca de Ética",
    tipo: "etica",
    descricao:
      "Código de Ética do CFC, normas profissionais, condutas esperadas para contadores",
    pdfs: [
      "Código de Ética CFC.pdf",
      "Resolução CFC 803-96.pdf",
      "Normas Profissionais NBC PA 01.pdf",
      "Guia de Conduta Profissional 2026.pdf",
    ],
    cor: "border-emerald-200",
    iconeColor: "text-emerald-600",
    bgColor: "bg-emerald-50",
    documentos: 4,
    ultimaAtualizacao: "Ontem, 16:45",
  },
  {
    id: "personalidade",
    nome: "Biblioteca de Personalidade",
    tipo: "personalidade",
    descricao:
      "Frases, tom de voz, exemplos de como a IA se comunica, humor leve sobre contabilidade",
    pdfs: [
      "Frases da IA v1.pdf",
      "Guia de Personalidade.pdf",
      "Tom de Voz Contábil.pdf",
    ],
    cor: "border-pink-200",
    iconeColor: "text-pink-600",
    bgColor: "bg-pink-50",
    documentos: 3,
    ultimaAtualizacao: "01/04/2026",
  },
];

function BibliotecaIcon({ tipo }: { tipo: Biblioteca["tipo"] }) {
  if (tipo === "tecnica") return <BookOpen className="w-6 h-6" />;
  if (tipo === "etica") return <Scale className="w-6 h-6" />;
  if (tipo === "personalidade") return <Heart className="w-6 h-6" />;
  return <Library className="w-6 h-6" />;
}

export default function CentroConhecimentoPage() {
  const [bibliotecas, setBibliotecas] =
    useState<Biblioteca[]>(INITIAL_BIBLIOTECAS);
  const [uploadingId, setUploadingId] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [novaLib, setNovaLib] = useState({
    nome: "",
    descricao: "",
    tipo: "custom" as Biblioteca["tipo"],
  });
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [activeUploadLib, setActiveUploadLib] = useState<string | null>(null);

  const handleUploadClick = (libId: string) => {
    setActiveUploadLib(libId);
    fileInputRef.current?.click();
  };

  const handleFileChange = () => {
    if (!activeUploadLib) return;
    setUploadingId(activeUploadLib);
    setUploadProgress(0);
    let prog = 0;
    const iv = setInterval(() => {
      prog += 20;
      setUploadProgress(prog);
      if (prog >= 100) {
        clearInterval(iv);
        setBibliotecas((prev) =>
          prev.map((b) =>
            b.id === activeUploadLib
              ? {
                  ...b,
                  pdfs: [...b.pdfs, `Documento_${Date.now()}.pdf`],
                  documentos: b.documentos + 1,
                  ultimaAtualizacao: "Agora",
                }
              : b,
          ),
        );
        setUploadingId(null);
        setActiveUploadLib(null);
        toast.success("📄 PDF indexado com sucesso na biblioteca!");
      }
    }, 300);
  };

  const handleCriarBiblioteca = () => {
    if (!novaLib.nome.trim()) {
      toast.error("Informe um nome para a biblioteca");
      return;
    }
    const nova: Biblioteca = {
      id: `custom_${Date.now()}`,
      nome: novaLib.nome,
      tipo: novaLib.tipo,
      descricao: novaLib.descricao || "Biblioteca personalizada",
      pdfs: [],
      cor: "border-violet-200",
      iconeColor: "text-violet-600",
      bgColor: "bg-violet-50",
      documentos: 0,
      ultimaAtualizacao: "Agora",
    };
    setBibliotecas((prev) => [...prev, nova]);
    setNovaLib({ nome: "", descricao: "", tipo: "custom" });
    toast.success(`✅ Biblioteca "${nova.nome}" criada com sucesso!`);
  };

  const totalDocs = bibliotecas.reduce((s, b) => s + b.documentos, 0);
  const tokensUsados = totalDocs * 3800;

  return (
    <div className="p-6 space-y-6 bg-white min-h-full">
      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf"
        className="hidden"
        onChange={handleFileChange}
      />

      {/* Header */}
      <div className="flex items-start gap-4">
        <div className="flex items-center justify-center w-14 h-14 rounded-2xl bg-blue-50 flex-shrink-0">
          <Library className="w-7 h-7 text-blue-600" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            Centro de Conhecimento — Memória da IA
          </h1>
          <p className="text-muted-foreground mt-1">
            Gerencie as bibliotecas de PDFs que alimentam a inteligência da IA
          </p>
        </div>
      </div>

      {/* Memory metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          {
            label: "Total de documentos indexados",
            value: String(totalDocs),
            icon: FileText,
            color: "text-blue-600",
            bg: "bg-blue-50",
          },
          {
            label: "Tokens de memória usados",
            value: `${tokensUsados.toLocaleString("pt-BR")} / 100.000`,
            icon: Brain,
            color: "text-violet-600",
            bg: "bg-violet-50",
          },
          {
            label: "Última sincronização",
            value: "Hoje, 09:30",
            icon: RefreshCw,
            color: "text-emerald-600",
            bg: "bg-emerald-50",
          },
        ].map(({ label, value, icon: Icon, color, bg }) => (
          <Card key={label} className="rounded-xl border border-border">
            <CardContent className="p-4 flex items-center gap-3">
              <div
                className={`w-10 h-10 rounded-xl ${bg} flex items-center justify-center flex-shrink-0`}
              >
                <Icon className={`w-5 h-5 ${color}`} />
              </div>
              <div className="min-w-0">
                <div className="text-sm font-bold text-foreground truncate">
                  {value}
                </div>
                <div className="text-xs text-muted-foreground">{label}</div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Token usage bar */}
      <Card className="rounded-xl border border-border">
        <CardContent className="p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-foreground">
              Uso de memória
            </span>
            <span className="text-xs text-muted-foreground">
              {((tokensUsados / 100000) * 100).toFixed(1)}%
            </span>
          </div>
          <Progress value={(tokensUsados / 100000) * 100} className="h-2" />
        </CardContent>
      </Card>

      {/* Libraries */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {bibliotecas.map((bib, idx) => (
          <Card
            key={bib.id}
            className={`rounded-xl border ${bib.cor}`}
            data-ocid={`conhecimento.library.item.${idx + 1}`}
          >
            <CardHeader className="pb-2">
              <div className="flex items-center gap-3">
                <div
                  className={`w-10 h-10 rounded-xl ${bib.bgColor} flex items-center justify-center flex-shrink-0`}
                >
                  <span className={bib.iconeColor}>
                    <BibliotecaIcon tipo={bib.tipo} />
                  </span>
                </div>
                <div>
                  <CardTitle className="text-sm font-bold">
                    {bib.nome}
                  </CardTitle>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {bib.documentos} documentos indexados
                  </p>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-xs text-muted-foreground">{bib.descricao}</p>

              {/* PDF list */}
              <div className="space-y-1.5">
                {bib.pdfs.map((pdf) => (
                  <div key={pdf} className="flex items-center gap-2 text-xs">
                    <FileText
                      className={`w-3 h-3 flex-shrink-0 ${bib.iconeColor}`}
                    />
                    <span className="text-foreground truncate">{pdf}</span>
                  </div>
                ))}
              </div>

              {/* Upload progress */}
              {uploadingId === bib.id && (
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">
                    Indexando PDF...
                  </p>
                  <Progress value={uploadProgress} className="h-1.5" />
                </div>
              )}

              <div className="flex items-center justify-between pt-1">
                <span className="text-xs text-muted-foreground">
                  Atualizado: {bib.ultimaAtualizacao}
                </span>
                <Button
                  size="sm"
                  variant="outline"
                  className="h-7 text-xs"
                  onClick={() => handleUploadClick(bib.id)}
                  disabled={uploadingId === bib.id}
                  data-ocid={`conhecimento.upload_button.${idx + 1}`}
                >
                  <Upload className="w-3 h-3 mr-1" /> Adicionar PDF
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* How Daial uses memory */}
      <Card className="rounded-xl border border-border">
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Brain className="w-4 h-4 text-violet-500" />
            Como a IA usa a memória
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-3 flex-wrap text-sm">
            <div className="rounded-lg bg-gray-50 border border-border px-4 py-2.5 text-center">
              <p className="text-xs font-semibold text-foreground">
                💬 Pergunta do Contador
              </p>
              <p className="text-xs text-muted-foreground mt-0.5">
                'Qual a alíquota de ISS?'
              </p>
            </div>
            <span className="text-muted-foreground text-xs">→</span>
            <div className="rounded-lg bg-blue-50 border border-blue-200 px-4 py-2.5 text-center">
              <p className="text-xs font-semibold text-blue-700">
                🔍 É pergunta técnica?
              </p>
              <p className="text-xs text-blue-600 mt-0.5">
                Sim → Biblioteca Técnica
              </p>
            </div>
            <span className="text-muted-foreground text-xs">→</span>
            <div className="rounded-lg bg-emerald-50 border border-emerald-200 px-4 py-2.5 text-center">
              <p className="text-xs font-semibold text-emerald-700">
                ✅ Resposta precisa
              </p>
              <p className="text-xs text-emerald-600 mt-0.5">
                'ISS entre 2% e 5%...'
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3 flex-wrap text-sm mt-3">
            <div className="rounded-lg bg-gray-50 border border-border px-4 py-2.5 text-center">
              <p className="text-xs font-semibold text-foreground">
                💬 Comunicação
              </p>
              <p className="text-xs text-muted-foreground mt-0.5">
                'Bom dia, Paulo!'
              </p>
            </div>
            <span className="text-muted-foreground text-xs">→</span>
            <div className="rounded-lg bg-pink-50 border border-pink-200 px-4 py-2.5 text-center">
              <p className="text-xs font-semibold text-pink-700">
                💬 É comunicação?
              </p>
              <p className="text-xs text-pink-600 mt-0.5">
                Sim → Biblioteca Personalidade
              </p>
            </div>
            <span className="text-muted-foreground text-xs">→</span>
            <div className="rounded-lg bg-violet-50 border border-violet-200 px-4 py-2.5 text-center">
              <p className="text-xs font-semibold text-violet-700">
                😊 Tom adequado
              </p>
              <p className="text-xs text-violet-600 mt-0.5">
                Resposta com personalidade
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Create new library */}
      <Card className="rounded-xl border border-border">
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Plus className="w-4 h-4 text-violet-500" />
            Criar Nova Biblioteca
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label className="text-sm">Nome da biblioteca</Label>
              <Input
                placeholder="Ex: Manual da Prefeitura SP"
                value={novaLib.nome}
                onChange={(e) =>
                  setNovaLib((n) => ({ ...n, nome: e.target.value }))
                }
                data-ocid="conhecimento.lib_name.input"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-sm">Tipo</Label>
              <Select
                value={novaLib.tipo}
                onValueChange={(v) =>
                  setNovaLib((n) => ({ ...n, tipo: v as Biblioteca["tipo"] }))
                }
              >
                <SelectTrigger data-ocid="conhecimento.lib_type.select">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="tecnica">Técnica</SelectItem>
                  <SelectItem value="etica">Ética</SelectItem>
                  <SelectItem value="personalidade">Personalidade</SelectItem>
                  <SelectItem value="custom">Personalizada</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-1.5">
            <Label className="text-sm">Descrição</Label>
            <Textarea
              placeholder="Descreva o conteúdo desta biblioteca..."
              value={novaLib.descricao}
              onChange={(e) =>
                setNovaLib((n) => ({ ...n, descricao: e.target.value }))
              }
              className="h-20 resize-none"
              data-ocid="conhecimento.lib_desc.textarea"
            />
          </div>
          <Button
            onClick={handleCriarBiblioteca}
            className="bg-violet-600 hover:bg-violet-700"
            data-ocid="conhecimento.create_lib.primary_button"
          >
            <Plus className="w-4 h-4 mr-2" /> Criar Biblioteca
          </Button>
        </CardContent>
      </Card>

      {/* Tech note */}
      <Card className="rounded-xl border border-amber-200 bg-amber-50">
        <CardContent className="p-4 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-amber-800">Nota técnica</p>
            <p className="text-xs text-amber-700 mt-1">
              A indexação completa de PDFs requer Ollama + ChromaDB rodando
              localmente. Os documentos acima são pré-carregados como base de
              conhecimento. Configure o servidor local no Painel Master para
              ativar a busca semântica completa.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
