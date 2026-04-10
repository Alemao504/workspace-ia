import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Bot,
  ChevronDown,
  ChevronRight,
  Download,
  Edit2,
  Eye,
  File,
  FileSpreadsheet,
  FileText,
  Folder,
  FolderOpen,
  Grid,
  Image,
  List,
  MoreVertical,
  Plus,
  Search,
  Trash2,
  Upload,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

type FileType = "pdf" | "xml" | "ofx" | "docx" | "img";
type Mode = "manual" | "semi" | "auto";

const FILE_BADGES: Record<FileType, { label: string; color: string }> = {
  pdf: { label: "PDF", color: "bg-red-100 text-red-700" },
  xml: { label: "XML", color: "bg-blue-100 text-blue-700" },
  ofx: { label: "OFX", color: "bg-green-100 text-green-700" },
  docx: { label: "DOCX", color: "bg-indigo-100 text-indigo-700" },
  img: { label: "IMG", color: "bg-yellow-100 text-yellow-700" },
};

const FILE_ICON_MAP: Record<FileType, React.FC<{ className?: string }>> = {
  pdf: FileText,
  xml: FileSpreadsheet,
  ofx: FileSpreadsheet,
  docx: File,
  img: Image,
};

interface FileItem {
  name: string;
  type: FileType;
  size: string;
  date: string;
}

interface FolderNode {
  id: string;
  name: string;
  children?: FolderNode[];
  files?: FileItem[];
}

const TREE: FolderNode[] = [
  {
    id: "ana",
    name: "Ana Ferreira",
    children: [
      {
        id: "ana-2024",
        name: "2024",
        children: [
          {
            id: "ana-2024-contratos",
            name: "Contratos",
            files: [
              {
                name: "Contrato_Prestação_Serviços.pdf",
                type: "pdf",
                size: "245 KB",
                date: "10/01/2024",
              },
              {
                name: "Contrato_Social.pdf",
                type: "pdf",
                size: "180 KB",
                date: "15/01/2024",
              },
            ],
          },
          {
            id: "ana-2024-nfe",
            name: "NF-e",
            files: [
              {
                name: "NF_001_Ana.xml",
                type: "xml",
                size: "12 KB",
                date: "05/03/2024",
              },
              {
                name: "NF_002_Ana.xml",
                type: "xml",
                size: "14 KB",
                date: "12/03/2024",
              },
            ],
          },
        ],
      },
      {
        id: "ana-2025",
        name: "2025",
        children: [
          {
            id: "ana-2025-folha",
            name: "Folha",
            files: [
              {
                name: "Folha_Jan_2025.pdf",
                type: "pdf",
                size: "98 KB",
                date: "05/01/2025",
              },
              {
                name: "Folha_Fev_2025.pdf",
                type: "pdf",
                size: "102 KB",
                date: "05/02/2025",
              },
              {
                name: "Extrato_FGTS_Jan2025.ofx",
                type: "ofx",
                size: "8 KB",
                date: "10/01/2025",
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: "bruno",
    name: "Bruno Costa",
    children: [
      {
        id: "bruno-2025",
        name: "2025",
        children: [
          {
            id: "bruno-2025-nfe",
            name: "NF-e",
            files: [
              {
                name: "Nota_Bruno_001.xml",
                type: "xml",
                size: "11 KB",
                date: "02/02/2025",
              },
              {
                name: "Nota_Bruno_002.xml",
                type: "xml",
                size: "13 KB",
                date: "18/02/2025",
              },
              {
                name: "Nota_Bruno_003.xml",
                type: "xml",
                size: "10 KB",
                date: "05/03/2025",
              },
            ],
          },
          {
            id: "bruno-2025-docs",
            name: "Documentos",
            files: [
              {
                name: "IRPF_2025_Bruno.pdf",
                type: "pdf",
                size: "320 KB",
                date: "20/04/2025",
              },
              {
                name: "Declaração_Renda.docx",
                type: "docx",
                size: "58 KB",
                date: "22/04/2025",
              },
            ],
          },
        ],
      },
      {
        id: "bruno-2026",
        name: "2026",
        children: [
          {
            id: "bruno-2026-contratos",
            name: "Contratos",
            files: [
              {
                name: "Contrato_Bruno_2026.pdf",
                type: "pdf",
                size: "200 KB",
                date: "03/01/2026",
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: "marcos",
    name: "Marcos Silva",
    children: [
      {
        id: "marcos-2025",
        name: "2025",
        children: [
          {
            id: "marcos-2025-folha",
            name: "Folha",
            files: [
              {
                name: "Funcionario_Carlos.pdf",
                type: "pdf",
                size: "95 KB",
                date: "05/01/2025",
              },
              {
                name: "Funcionario_Fernanda.pdf",
                type: "pdf",
                size: "88 KB",
                date: "05/01/2025",
              },
              {
                name: "Funcionario_Joao.pdf",
                type: "pdf",
                size: "92 KB",
                date: "05/01/2025",
              },
              {
                name: "GFIP_Jan2025.xml",
                type: "xml",
                size: "34 KB",
                date: "07/01/2025",
              },
            ],
          },
          {
            id: "marcos-2025-nfe",
            name: "NF-e",
            files: [
              {
                name: "NF_Marcos_101.xml",
                type: "xml",
                size: "15 KB",
                date: "10/01/2025",
              },
              {
                name: "NF_Marcos_102.xml",
                type: "xml",
                size: "16 KB",
                date: "24/01/2025",
              },
              {
                name: "NF_Marcos_103.xml",
                type: "xml",
                size: "14 KB",
                date: "10/02/2025",
              },
            ],
          },
        ],
      },
      {
        id: "marcos-2026",
        name: "2026",
        children: [
          {
            id: "marcos-2026-nfe",
            name: "NF-e",
            files: [
              {
                name: "NF_Marcos_2026_001.xml",
                type: "xml",
                size: "17 KB",
                date: "05/01/2026",
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: "oficina",
    name: "Oficina do Carlos",
    children: [
      {
        id: "oficina-2025",
        name: "2025",
        children: [
          {
            id: "oficina-2025-docs",
            name: "Documentos",
            files: [
              {
                name: "Alvará_Funcionamento.pdf",
                type: "pdf",
                size: "450 KB",
                date: "12/01/2025",
              },
              {
                name: "CNPJ_Cartão.pdf",
                type: "pdf",
                size: "85 KB",
                date: "12/01/2025",
              },
              {
                name: "Foto_Fachada.jpg",
                type: "img",
                size: "2.1 MB",
                date: "15/01/2025",
              },
            ],
          },
          {
            id: "oficina-2025-conciliacao",
            name: "Conciliação",
            files: [
              {
                name: "Extrato_BB_Jan2025.ofx",
                type: "ofx",
                size: "45 KB",
                date: "31/01/2025",
              },
              {
                name: "Extrato_Itaú_Fev2025.ofx",
                type: "ofx",
                size: "38 KB",
                date: "28/02/2025",
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: "tech",
    name: "Tech Soluções Ltda",
    children: [
      {
        id: "tech-2025",
        name: "2025",
        children: [
          {
            id: "tech-2025-sped",
            name: "SPED",
            files: [
              {
                name: "ECD_2024_Tech.txt",
                type: "xml",
                size: "1.2 MB",
                date: "31/03/2025",
              },
              {
                name: "ECF_2024_Tech.txt",
                type: "xml",
                size: "890 KB",
                date: "31/03/2025",
              },
              {
                name: "EFD_Jan2025_Tech.txt",
                type: "xml",
                size: "340 KB",
                date: "15/02/2025",
              },
            ],
          },
          {
            id: "tech-2025-relatorios",
            name: "Relatórios",
            files: [
              {
                name: "Balanço_Patrimonial_2024.pdf",
                type: "pdf",
                size: "520 KB",
                date: "01/04/2025",
              },
              {
                name: "DRE_2024.pdf",
                type: "pdf",
                size: "480 KB",
                date: "01/04/2025",
              },
              {
                name: "Relatório_Contábil_Q1.docx",
                type: "docx",
                size: "125 KB",
                date: "10/04/2025",
              },
            ],
          },
        ],
      },
    ],
  },
];

function FolderTreeNode({
  node,
  depth,
  selectedId,
  onSelect,
}: {
  node: FolderNode;
  depth: number;
  selectedId: string | null;
  onSelect: (id: string, node: FolderNode) => void;
}) {
  const [open, setOpen] = useState(depth < 2);
  const hasChildren = node.children && node.children.length > 0;
  const isSelected = selectedId === node.id;

  return (
    <div>
      <button
        type="button"
        onClick={() => {
          if (hasChildren) setOpen(!open);
          onSelect(node.id, node);
        }}
        className={[
          "w-full flex items-center gap-1.5 px-2 py-1.5 rounded text-sm text-left transition-colors",
          isSelected
            ? "bg-blue-50 text-blue-700 font-medium"
            : "text-gray-700 hover:bg-gray-100",
        ].join(" ")}
        style={{ paddingLeft: `${8 + depth * 16}px` }}
      >
        {hasChildren ? (
          open ? (
            <ChevronDown className="w-3 h-3 flex-shrink-0" />
          ) : (
            <ChevronRight className="w-3 h-3 flex-shrink-0" />
          )
        ) : (
          <span className="w-3" />
        )}
        {open && hasChildren ? (
          <FolderOpen className="w-4 h-4 flex-shrink-0 text-yellow-500" />
        ) : (
          <Folder className="w-4 h-4 flex-shrink-0 text-yellow-400" />
        )}
        <span className="truncate">{node.name}</span>
        {node.files && (
          <span className="ml-auto text-xs text-gray-400 flex-shrink-0">
            {node.files.length}
          </span>
        )}
      </button>
      {open && hasChildren && (
        <div>
          {node.children!.map((child) => (
            <FolderTreeNode
              key={child.id}
              node={child}
              depth={depth + 1}
              selectedId={selectedId}
              onSelect={onSelect}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default function GerenciadorDocumentosPage() {
  const [mode, setMode] = useState<Mode>("manual");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [selectedNode, setSelectedNode] = useState<FolderNode | null>(null);
  const [search, setSearch] = useState("");
  const [viewMode, setViewMode] = useState<"list" | "grid">("list");
  const [contextMenu, setContextMenu] = useState<{
    x: number;
    y: number;
    file: FileItem;
  } | null>(null);

  const files = selectedNode?.files ?? [];
  const filtered = files
    .filter((f) => f.name.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => a.name.localeCompare(b.name));

  const breadcrumb = (() => {
    if (!selectedId) return [];
    const parts: string[] = [];
    const find = (nodes: FolderNode[], id: string): boolean => {
      for (const n of nodes) {
        if (n.id === id) {
          parts.push(n.name);
          return true;
        }
        if (n.children && find(n.children, id)) {
          parts.unshift(n.name);
          return true;
        }
      }
      return false;
    };
    find(TREE, selectedId);
    return parts;
  })();

  return (
    <div
      className="flex flex-col h-full bg-background"
      onClick={() => setContextMenu(null)}
      onKeyDown={(e) => {
        if (e.key === "Escape") setContextMenu(null);
      }}
      role="presentation"
    >
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
        <div>
          <h1 className="text-xl font-bold text-gray-900">
            Gerenciador de Documentos
          </h1>
          <p className="text-sm text-gray-500 mt-0.5">
            Organize e acesse todos os arquivos dos seus clientes
          </p>
        </div>
        <div className="flex items-center gap-2">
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
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Folder Tree */}
        <div className="w-64 flex-shrink-0 border-r border-gray-100 overflow-y-auto bg-gray-50/50 p-2">
          <div className="text-xs font-semibold text-gray-400 uppercase tracking-wider px-2 py-2">
            Clientes
          </div>
          {TREE.map((node) => (
            <FolderTreeNode
              key={node.id}
              node={node}
              depth={0}
              selectedId={selectedId}
              onSelect={(id, n) => {
                setSelectedId(id);
                setSelectedNode(n);
              }}
            />
          ))}
        </div>

        {/* Main Area */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Toolbar */}
          <div className="flex items-center gap-3 px-4 py-3 border-b border-gray-100 bg-white">
            {breadcrumb.length > 0 ? (
              <div className="flex items-center gap-1 text-sm text-gray-500 flex-1">
                {breadcrumb.map((b, i) => (
                  <span key={b} className="flex items-center gap-1">
                    {i > 0 && <ChevronRight className="w-3 h-3" />}
                    <span
                      className={
                        i === breadcrumb.length - 1
                          ? "text-gray-900 font-medium"
                          : ""
                      }
                    >
                      {b}
                    </span>
                  </span>
                ))}
              </div>
            ) : (
              <span className="text-sm text-gray-400 flex-1">
                Selecione uma pasta
              </span>
            )}
            <div className="relative">
              <Search className="w-4 h-4 absolute left-2.5 top-2.5 text-gray-400" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar arquivo..."
                className="pl-8 h-8 text-sm w-48"
              />
            </div>
            <Button
              size="sm"
              variant="outline"
              onClick={() =>
                setViewMode((v) => (v === "list" ? "grid" : "list"))
              }
            >
              {viewMode === "list" ? (
                <Grid className="w-4 h-4" />
              ) : (
                <List className="w-4 h-4" />
              )}
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => toast.success("Pasta criada com sucesso!")}
            >
              <Plus className="w-4 h-4 mr-1" /> Nova Pasta
            </Button>
            <Button
              size="sm"
              onClick={() => toast.success("Arquivo enviado com sucesso!")}
              className="bg-blue-600 hover:bg-blue-700 text-white"
            >
              <Upload className="w-4 h-4 mr-1" /> Upload
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() =>
                toast.info("N.I.N.A está organizando seus documentos...")
              }
              className="border-purple-200 text-purple-700 hover:bg-purple-50"
            >
              <Bot className="w-4 h-4 mr-1" /> Daial Organizar
            </Button>
          </div>

          {/* File List */}
          <div className="flex-1 overflow-y-auto p-4">
            {filtered.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-48 text-gray-400">
                <Folder className="w-12 h-12 mb-3 text-gray-300" />
                <p className="text-sm">
                  {selectedId
                    ? "Nenhum arquivo encontrado"
                    : "Selecione uma pasta para ver os arquivos"}
                </p>
              </div>
            ) : (
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100">
                    <th className="text-left pb-2 font-semibold text-gray-500 w-8" />
                    <th className="text-left pb-2 font-semibold text-gray-500">
                      Nome
                    </th>
                    <th className="text-left pb-2 font-semibold text-gray-500 w-20">
                      Tipo
                    </th>
                    <th className="text-left pb-2 font-semibold text-gray-500 w-20">
                      Tamanho
                    </th>
                    <th className="text-left pb-2 font-semibold text-gray-500 w-28">
                      Data
                    </th>
                    <th className="pb-2 w-24" />
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((file) => {
                    const Icon = FILE_ICON_MAP[file.type];
                    const badge = FILE_BADGES[file.type];
                    return (
                      <tr
                        key={file.name}
                        className="border-b border-gray-50 hover:bg-gray-50 group cursor-pointer"
                        onContextMenu={(e) => {
                          e.preventDefault();
                          setContextMenu({ x: e.clientX, y: e.clientY, file });
                        }}
                      >
                        <td className="py-2.5 pr-2">
                          <Icon className="w-4 h-4 text-gray-400" />
                        </td>
                        <td className="py-2.5">
                          <span className="text-gray-800 font-medium">
                            {file.name}
                          </span>
                        </td>
                        <td className="py-2.5">
                          <span
                            className={`inline-block px-2 py-0.5 rounded text-xs font-semibold ${badge.color}`}
                          >
                            {badge.label}
                          </span>
                        </td>
                        <td className="py-2.5 text-gray-500">{file.size}</td>
                        <td className="py-2.5 text-gray-500">{file.date}</td>
                        <td className="py-2.5">
                          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button
                              type="button"
                              onClick={() =>
                                toast.info(`Visualizando: ${file.name}`)
                              }
                              className="p-1 rounded hover:bg-gray-200"
                            >
                              <Eye className="w-3.5 h-3.5 text-gray-500" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                toast.info(`Editando: ${file.name}`)
                              }
                              className="p-1 rounded hover:bg-gray-200"
                            >
                              <Edit2 className="w-3.5 h-3.5 text-gray-500" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                toast.success(`Download: ${file.name}`)
                              }
                              className="p-1 rounded hover:bg-gray-200"
                            >
                              <Download className="w-3.5 h-3.5 text-gray-500" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                toast.error(`Arquivo excluído: ${file.name}`)
                              }
                              className="p-1 rounded hover:bg-red-100"
                            >
                              <Trash2 className="w-3.5 h-3.5 text-red-400" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>

      {/* Context Menu */}
      {contextMenu && (
        <div
          className="fixed z-50 bg-white border border-gray-200 rounded-lg shadow-lg py-1 min-w-[160px]"
          style={{ top: contextMenu.y, left: contextMenu.x }}
          onClick={(e) => e.stopPropagation()}
          onKeyDown={(e) => e.stopPropagation()}
          role="menu"
        >
          {[
            "Abrir",
            "Renomear",
            "Mover para...",
            "Copiar para...",
            "Excluir",
          ].map((action) => (
            <button
              key={action}
              type="button"
              className={`w-full text-left px-4 py-2 text-sm hover:bg-gray-50 transition-colors ${
                action === "Excluir"
                  ? "text-red-600 hover:bg-red-50"
                  : "text-gray-700"
              }`}
              onClick={() => {
                toast.info(`${action}: ${contextMenu.file.name}`);
                setContextMenu(null);
              }}
            >
              {action}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
