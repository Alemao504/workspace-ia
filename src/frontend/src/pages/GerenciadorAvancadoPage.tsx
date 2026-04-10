import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Building2,
  ChevronDown,
  ChevronRight,
  File,
  FileSpreadsheet,
  FileText,
  Image,
  Search,
  Upload,
  User,
} from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";
type Mode = "manual" | "semi" | "auto";
const EMPRESAS = [
  {
    id: "1",
    name: "Ana Ferreira",
    cnpj: "12.345.678/0001-99",
    files: 18,
    updated: "10/03/2026",
    color: "bg-pink-100 text-pink-700",
  },
  {
    id: "2",
    name: "Bruno Costa",
    cnpj: "98.765.432/0001-11",
    files: 25,
    updated: "08/03/2026",
    color: "bg-blue-100 text-blue-700",
  },
  {
    id: "3",
    name: "Marcos Silva",
    cnpj: "23.456.789/0001-55",
    files: 41,
    updated: "12/03/2026",
    color: "bg-green-100 text-green-700",
  },
  {
    id: "4",
    name: "Oficina do Carlos",
    cnpj: "34.567.890/0001-22",
    files: 19,
    updated: "07/03/2026",
    color: "bg-orange-100 text-orange-700",
  },
  {
    id: "5",
    name: "Tech Soluções Ltda",
    cnpj: "45.678.901/0001-33",
    files: 67,
    updated: "13/03/2026",
    color: "bg-purple-100 text-purple-700",
  },
  {
    id: "6",
    name: "Vera Lúcia ME",
    cnpj: "56.789.012/0001-44",
    files: 12,
    updated: "05/03/2026",
    color: "bg-teal-100 text-teal-700",
  },
];
const ALFABETICO = [
  {
    letra: "A",
    itens: [
      "Alvará de Funcionamento - Oficina.pdf",
      "Ana_Ferreira_IRPF_2025.pdf",
      "Apólice de Seguro Tech.pdf",
    ],
  },
  {
    letra: "B",
    itens: [
      "Balanço Patrimonial 2024 Tech.pdf",
      "Bruno_DARF_Mar2025.pdf",
      "Bruno_NF_001.xml",
    ],
  },
  {
    letra: "C",
    itens: [
      "CAGED_Abr2025_Marcos.txt",
      "CNPJ_Cartão_Oficina.pdf",
      "Contrato_Prest_Serviços_Ana.pdf",
    ],
  },
  {
    letra: "D",
    itens: ["DCTF_Jan2025_Tech.xml", "DIRF_2024_Tech.pdf", "DRE_2024_Tech.pdf"],
  },
  {
    letra: "E",
    itens: [
      "ECD_2024_Tech.txt",
      "ECF_2024_Tech.txt",
      "EFD_Jan2025.txt",
      "Extrato_BB_Jan2025.ofx",
    ],
  },
  {
    letra: "F",
    itens: [
      "Folha_Fev2025_Marcos.pdf",
      "Folha_Jan2025_Marcos.pdf",
      "Funcionário_Carlos.pdf",
    ],
  },
  { letra: "G", itens: ["GFIP_Jan2025_Marcos.xml"] },
  { letra: "I", itens: ["IRPF_2025_Bruno.pdf"] },
  {
    letra: "N",
    itens: ["NF_001_Ana.xml", "NF_Marcos_101.xml", "Nota_Bruno_001.xml"],
  },
  { letra: "R", itens: ["RAIS_2024_Tech.pdf", "Relatório_Contábil_Q1.docx"] },
];
const TIPOS = [
  {
    tipo: "PDF",
    cor: "bg-red-100 text-red-700",
    icon: FileText,
    count: 47,
    files: [
      "Balanço_Patrimonial_2024.pdf",
      "DRE_2024.pdf",
      "IRPF_2025_Bruno.pdf",
      "Folha_Jan2025.pdf",
      "Alvará.pdf",
    ],
  },
  {
    tipo: "XML",
    cor: "bg-blue-100 text-blue-700",
    icon: FileSpreadsheet,
    count: 23,
    files: [
      "NF_001_Ana.xml",
      "NF_Marcos_101.xml",
      "GFIP_Jan2025.xml",
      "DCTF_Jan2025.xml",
    ],
  },
  {
    tipo: "OFX",
    cor: "bg-green-100 text-green-700",
    icon: FileSpreadsheet,
    count: 8,
    files: [
      "Extrato_BB_Jan2025.ofx",
      "Extrato_Itaú_Fev2025.ofx",
      "Extrato_Santander.ofx",
    ],
  },
  {
    tipo: "DOCX",
    cor: "bg-indigo-100 text-indigo-700",
    icon: File,
    count: 12,
    files: [
      "Relatório_Q1.docx",
      "Declaração_Renda.docx",
      "Contrato_Social.docx",
    ],
  },
  {
    tipo: "IMG",
    cor: "bg-yellow-100 text-yellow-700",
    icon: Image,
    count: 6,
    files: ["Foto_Fachada.jpg", "RG_Carlos.jpg", "CNH_Fernanda.jpg"],
  },
];
export default function GerenciadorAvancadoPage() {
  const [mode, setMode] = useState<Mode>("manual");
  const [expandedTipo, setExpandedTipo] = useState<string | null>(null);
  const [ocrState, setOcrState] = useState<"idle" | "processing" | "done">(
    "idle",
  );
  const [searchQuery, setSearchQuery] = useState("");
  const lettersRef = useRef<Record<string, HTMLDivElement | null>>({});
  const scrollToLetter = (letter: string) => {
    lettersRef.current[letter]?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };
  const runOCR = () => {
    setOcrState("processing");
    setTimeout(() => setOcrState("done"), 2000);
  };
  return (
    <div className="flex flex-col h-full bg-white">
      <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
        <div>
          <h1 className="text-xl font-bold text-gray-900">
            Gerenciador Avançado
          </h1>
          <p className="text-sm text-gray-500 mt-0.5">
            Visualização avançada de documentos com OCR e busca inteligente
          </p>
        </div>
        <div className="flex rounded-lg border border-gray-200 overflow-hidden text-sm">
          {(["manual", "semi", "auto"] as Mode[]).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMode(m)}
              className={[
                "px-3 py-1.5 font-medium transition-colors",
                mode === m
                  ? "bg-blue-600 text-white"
                  : "bg-white text-gray-600 hover:bg-gray-50",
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
      <div className="flex-1 overflow-hidden p-6">
        <Tabs defaultValue="empresa" className="flex flex-col h-full">
          <TabsList className="mb-4">
            <TabsTrigger value="empresa">Por Empresa</TabsTrigger>
            <TabsTrigger value="nome">Por Nome</TabsTrigger>
            <TabsTrigger value="tipo">Por Tipo</TabsTrigger>
            <TabsTrigger value="ocr">OCR / Busca</TabsTrigger>
          </TabsList>
          <TabsContent value="empresa" className="flex-1 overflow-y-auto">
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
              {EMPRESAS.map((emp) => (
                <div
                  key={emp.id}
                  className="rounded-xl border border-gray-200 p-4 hover:shadow-md transition-shadow cursor-pointer"
                  onClick={() =>
                    toast.info(`Abrindo documentos de ${emp.name}`)
                  }
                  onKeyDown={(e) => {
                    if (e.key === "Enter")
                      toast.info(`Abrindo documentos de ${emp.name}`);
                  }}
                >
                  <div className="flex items-center gap-3 mb-3">
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold ${emp.color}`}
                    >
                      {emp.name.charAt(0)}
                    </div>
                    <div>
                      <div className="font-semibold text-gray-900 text-sm">
                        {emp.name}
                      </div>
                      <div className="text-xs text-gray-500">{emp.cnpj}</div>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">
                      <strong>{emp.files}</strong> arquivos
                    </span>
                    <span className="text-xs text-gray-400">{emp.updated}</span>
                  </div>
                </div>
              ))}
            </div>
          </TabsContent>
          <TabsContent
            value="nome"
            className="flex-1 overflow-hidden flex gap-4"
          >
            <div className="flex-1 overflow-y-auto">
              {ALFABETICO.map(({ letra, itens }) => (
                <div
                  key={letra}
                  ref={(el) => {
                    lettersRef.current[letra] = el;
                  }}
                  className="mb-4"
                >
                  <div className="sticky top-0 bg-blue-50 text-blue-700 font-bold text-sm px-3 py-1.5 rounded-lg mb-2">
                    {letra}
                  </div>
                  {itens.map((item) => (
                    <div
                      key={item}
                      className="flex items-center gap-2 px-3 py-2 rounded hover:bg-gray-50 cursor-pointer"
                      onClick={() => toast.info(`Abrindo: ${item}`)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") toast.info(`Abrindo: ${item}`);
                      }}
                    >
                      <FileText className="w-4 h-4 text-gray-400 flex-shrink-0" />
                      <span className="text-sm text-gray-800">{item}</span>
                    </div>
                  ))}
                </div>
              ))}
            </div>
            <div className="flex flex-col gap-0.5">
              {"ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("").map((l) => (
                <button
                  key={l}
                  type="button"
                  onClick={() => scrollToLetter(l)}
                  className="w-6 h-5 text-xs text-blue-600 hover:bg-blue-50 rounded font-medium"
                >
                  {l}
                </button>
              ))}
            </div>
          </TabsContent>
          <TabsContent value="tipo" className="flex-1 overflow-y-auto">
            <div className="space-y-3">
              {TIPOS.map(({ tipo, cor, icon: Icon, count, files }) => (
                <div
                  key={tipo}
                  className="border border-gray-200 rounded-xl overflow-hidden"
                >
                  <button
                    type="button"
                    className="w-full flex items-center gap-3 px-4 py-3 bg-gray-50 hover:bg-gray-100 transition-colors"
                    onClick={() =>
                      setExpandedTipo(expandedTipo === tipo ? null : tipo)
                    }
                  >
                    <span
                      className={`px-2 py-0.5 rounded text-xs font-semibold ${cor}`}
                    >
                      {tipo}
                    </span>
                    <Icon className="w-4 h-4 text-gray-500" />
                    <span className="text-sm font-medium text-gray-700">
                      {count} arquivos
                    </span>
                    <span className="ml-auto">
                      {expandedTipo === tipo ? (
                        <ChevronDown className="w-4 h-4" />
                      ) : (
                        <ChevronRight className="w-4 h-4" />
                      )}
                    </span>
                  </button>
                  {expandedTipo === tipo && (
                    <div className="divide-y divide-gray-100">
                      {files.map((f) => (
                        <div
                          key={f}
                          className="flex items-center gap-2 px-6 py-2.5 hover:bg-gray-50 cursor-pointer"
                          onClick={() => toast.info(`Abrindo: ${f}`)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") toast.info(`Abrindo: ${f}`);
                          }}
                        >
                          <Icon className="w-4 h-4 text-gray-400" />
                          <span className="text-sm text-gray-800">{f}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </TabsContent>
          <TabsContent value="ocr" className="flex-1 overflow-y-auto space-y-6">
            <div className="grid grid-cols-2 gap-6">
              <div className="space-y-4">
                <h3 className="font-semibold text-gray-800">
                  OCR - Reconhecimento de Texto
                </h3>
                <label className="block cursor-pointer">
                  <div className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center hover:border-blue-400 hover:bg-blue-50/30 transition-colors">
                    <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                    <p className="text-sm font-medium text-gray-600">
                      Solte um PDF ou imagem aqui
                    </p>
                    <p className="text-xs text-gray-400 mt-1">
                      PNG, JPG, PDF até 10MB
                    </p>
                    <input
                      type="file"
                      className="hidden"
                      accept=".pdf,.jpg,.jpeg,.png"
                      onChange={runOCR}
                    />
                  </div>
                </label>
                {ocrState === "processing" && (
                  <div className="rounded-lg bg-yellow-50 border border-yellow-200 p-4">
                    <div className="flex items-center gap-3">
                      <div className="w-4 h-4 rounded-full border-2 border-yellow-400 border-t-transparent animate-spin" />
                      <span className="text-sm font-medium text-yellow-700">
                        Processando OCR...
                      </span>
                    </div>
                  </div>
                )}
                {ocrState === "done" && (
                  <div className="rounded-xl border border-green-200 bg-green-50 p-4 space-y-3">
                    <p className="text-sm font-semibold text-green-800">
                      ✅ OCR concluído com sucesso!
                    </p>
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <div className="bg-white rounded-lg p-2.5 border border-green-100">
                        <div className="text-xs text-gray-500 mb-0.5">
                          CNPJ encontrado
                        </div>
                        <div className="font-mono font-bold text-blue-700">
                          23.456.789/0001-55
                        </div>
                      </div>
                      <div className="bg-white rounded-lg p-2.5 border border-green-100">
                        <div className="text-xs text-gray-500 mb-0.5">
                          Empresa reconhecida
                        </div>
                        <div className="font-bold text-gray-800">
                          Marcos Silva
                        </div>
                      </div>
                      <div className="bg-white rounded-lg p-2.5 border border-green-100">
                        <div className="text-xs text-gray-500 mb-0.5">
                          Tipo de documento
                        </div>
                        <div className="font-bold text-orange-700">NF-e</div>
                      </div>
                      <div className="bg-white rounded-lg p-2.5 border border-green-100">
                        <div className="text-xs text-gray-500 mb-0.5">
                          Pasta sugerida
                        </div>
                        <div className="font-bold text-purple-700">
                          Marcos Silva / 2026 / NF-e
                        </div>
                      </div>
                    </div>
                    <Button
                      size="sm"
                      className="bg-green-600 hover:bg-green-700 text-white w-full"
                      onClick={() =>
                        toast.success("Arquivo salvo na pasta sugerida!")
                      }
                    >
                      Salvar na pasta sugerida
                    </Button>
                  </div>
                )}
              </div>
              <div className="space-y-4">
                <h3 className="font-semibold text-gray-800">
                  Busca por CNPJ / CPF / Nome
                </h3>
                <div className="relative">
                  <Search className="w-4 h-4 absolute left-3 top-3 text-gray-400" />
                  <Input
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Digite CNPJ, CPF ou nome..."
                    className="pl-9"
                  />
                </div>
                {searchQuery && (
                  <div className="space-y-2">
                    {[
                      "NF_Marcos_101.xml",
                      "Folha_Jan2025_Marcos.pdf",
                      "GFIP_Jan2025_Marcos.xml",
                    ]
                      .filter(() => Math.random() > 0.1)
                      .map((f) => (
                        <div
                          key={f}
                          className="flex items-center gap-2 p-3 rounded-lg border border-gray-200 hover:bg-gray-50 cursor-pointer"
                          onClick={() => toast.info(`Abrindo: ${f}`)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") toast.info(`Abrindo: ${f}`);
                          }}
                        >
                          <FileText className="w-4 h-4 text-gray-400" />
                          <div>
                            <div className="text-sm font-medium text-gray-800">
                              {f}
                            </div>
                            <div className="text-xs text-gray-500">
                              Marcos Silva / 2025 / NF-e
                            </div>
                          </div>
                        </div>
                      ))}
                  </div>
                )}
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
