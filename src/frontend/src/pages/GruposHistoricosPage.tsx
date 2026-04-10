import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Pencil,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

type Tipo = "Padrão" | "Personalizado";

interface HistoricoContabil {
  id: string;
  codigo: string;
  descricao: string;
  tipo: Tipo;
}

const STORAGE_KEY = "nina_grupos_historicos";
const PAGE_SIZE = 20;

const SAMPLE_DATA: HistoricoContabil[] = [
  {
    id: "1",
    codigo: "001",
    descricao: "Recebimento de clientes",
    tipo: "Padrão",
  },
  {
    id: "2",
    codigo: "002",
    descricao: "Pagamento a fornecedores",
    tipo: "Padrão",
  },
  {
    id: "3",
    codigo: "003",
    descricao: "Pagamento de salários e encargos",
    tipo: "Padrão",
  },
  {
    id: "4",
    codigo: "004",
    descricao: "Retirada de pró-labore dos sócios",
    tipo: "Padrão",
  },
  {
    id: "5",
    codigo: "005",
    descricao: "Transferência entre contas bancárias",
    tipo: "Padrão",
  },
  { id: "6", codigo: "006", descricao: "Pagamento de aluguel", tipo: "Padrão" },
  {
    id: "7",
    codigo: "007",
    descricao: "Pagamento de energia elétrica",
    tipo: "Padrão",
  },
  {
    id: "8",
    codigo: "008",
    descricao: "Pagamento de telefone e internet",
    tipo: "Padrão",
  },
  { id: "9", codigo: "009", descricao: "Recolhimento de FGTS", tipo: "Padrão" },
  {
    id: "10",
    codigo: "010",
    descricao: "Recolhimento de INSS patronal",
    tipo: "Padrão",
  },
  {
    id: "11",
    codigo: "011",
    descricao: "Recolhimento de ISS sobre serviços",
    tipo: "Padrão",
  },
  {
    id: "12",
    codigo: "012",
    descricao: "Pagamento de DAS – Simples Nacional",
    tipo: "Padrão",
  },
  {
    id: "13",
    codigo: "013",
    descricao: "Recolhimento de DARF – IRPJ/CSLL",
    tipo: "Padrão",
  },
  {
    id: "14",
    codigo: "014",
    descricao: "Depósito de capital social",
    tipo: "Padrão",
  },
  {
    id: "15",
    codigo: "015",
    descricao: "Aporte de capital pelos sócios",
    tipo: "Padrão",
  },
  {
    id: "16",
    codigo: "016",
    descricao: "Pagamento de prestação de serviços",
    tipo: "Padrão",
  },
  {
    id: "17",
    codigo: "017",
    descricao: "Recebimento de rendimentos de aplicações",
    tipo: "Padrão",
  },
  {
    id: "18",
    codigo: "018",
    descricao: "Pagamento de encargos bancários",
    tipo: "Padrão",
  },
  {
    id: "19",
    codigo: "019",
    descricao: "Compra de material de consumo",
    tipo: "Padrão",
  },
  {
    id: "20",
    codigo: "020",
    descricao: "Compra de ativo imobilizado",
    tipo: "Padrão",
  },
  {
    id: "21",
    codigo: "021",
    descricao: "Depreciação de bens do ativo imobilizado",
    tipo: "Padrão",
  },
  {
    id: "22",
    codigo: "022",
    descricao: "Ajuste de diferença de caixa",
    tipo: "Personalizado",
  },
  {
    id: "23",
    codigo: "023",
    descricao: "Estorno de lançamento incorreto",
    tipo: "Personalizado",
  },
  {
    id: "24",
    codigo: "024",
    descricao: "Provisão para férias e 13º salário",
    tipo: "Padrão",
  },
  {
    id: "25",
    codigo: "025",
    descricao: "Baixa de crédito por inadimplência",
    tipo: "Personalizado",
  },
];

function loadFromStorage(): HistoricoContabil[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw) as HistoricoContabil[];
  } catch {
    /* ignore */
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(SAMPLE_DATA));
  return SAMPLE_DATA;
}

function saveToStorage(data: HistoricoContabil[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

interface FormState {
  codigo: string;
  descricao: string;
  tipo: Tipo;
}

const emptyForm: FormState = { codigo: "", descricao: "", tipo: "Padrão" };

export default function GruposHistoricosPage() {
  const [historicos, setHistoricos] = useState<HistoricoContabil[]>(() =>
    loadFromStorage(),
  );
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [errors, setErrors] = useState<Partial<FormState>>({});

  // Delete confirm state
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    if (!q) return historicos;
    return historicos.filter(
      (h) =>
        h.codigo.toLowerCase().includes(q) ||
        h.descricao.toLowerCase().includes(q),
    );
  }, [historicos, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageStart = (currentPage - 1) * PAGE_SIZE;
  const pageEnd = Math.min(pageStart + PAGE_SIZE, filtered.length);
  const pageItems = filtered.slice(pageStart, pageEnd);

  // Reset to page 1 when search changes
  // biome-ignore lint/correctness/useExhaustiveDependencies: intentional reset on search change
  useEffect(() => {
    setPage(1);
  }, [search]);

  function openAdd() {
    setEditingId(null);
    setForm(emptyForm);
    setErrors({});
    setModalOpen(true);
  }

  function openEdit(h: HistoricoContabil) {
    setEditingId(h.id);
    setForm({ codigo: h.codigo, descricao: h.descricao, tipo: h.tipo });
    setErrors({});
    setModalOpen(true);
  }

  function closeModal() {
    setModalOpen(false);
    setEditingId(null);
    setForm(emptyForm);
    setErrors({});
  }

  function validate(): boolean {
    const newErrors: Partial<FormState> = {};
    if (!form.codigo.trim()) {
      newErrors.codigo = "Código é obrigatório";
    } else if (form.codigo.trim().length > 10) {
      newErrors.codigo = "Máximo 10 caracteres";
    } else {
      const duplicate = historicos.find(
        (h) =>
          h.codigo.toUpperCase() === form.codigo.trim().toUpperCase() &&
          h.id !== editingId,
      );
      if (duplicate) newErrors.codigo = "Código já existe";
    }
    if (!form.descricao.trim()) {
      newErrors.descricao = "Descrição é obrigatória";
    } else if (form.descricao.trim().length > 200) {
      newErrors.descricao = "Máximo 200 caracteres";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  function handleSave() {
    if (!validate()) return;
    const codigoFinal = form.codigo.trim().toUpperCase();
    let updated: HistoricoContabil[];
    if (editingId) {
      updated = historicos.map((h) =>
        h.id === editingId
          ? {
              ...h,
              codigo: codigoFinal,
              descricao: form.descricao.trim(),
              tipo: form.tipo,
            }
          : h,
      );
      toast.success("Histórico atualizado com sucesso");
    } else {
      const newItem: HistoricoContabil = {
        id: Date.now().toString(),
        codigo: codigoFinal,
        descricao: form.descricao.trim(),
        tipo: form.tipo,
      };
      updated = [...historicos, newItem];
      toast.success("Histórico incluído com sucesso");
    }
    setHistoricos(updated);
    saveToStorage(updated);
    closeModal();
  }

  function handleDelete(id: string) {
    const updated = historicos.filter((h) => h.id !== id);
    setHistoricos(updated);
    saveToStorage(updated);
    setDeleteId(null);
    toast.success("Histórico excluído");
  }

  return (
    <div className="p-6 space-y-6 page-enter">
      {/* Header */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-info-tint flex items-center justify-center">
            <BookOpen className="w-5 h-5 text-info" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-foreground leading-tight">
              Grupos &rsaquo; Históricos
            </h1>
            <p className="text-sm text-muted-foreground">
              Gerenciamento de históricos contábeis
            </p>
          </div>
        </div>
        <Button
          data-ocid="historicos.add"
          onClick={openAdd}
          className="flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          Incluir
        </Button>
      </div>

      {/* Search + count */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            data-ocid="historicos.search"
            placeholder="Buscar por código ou descrição..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <span className="text-sm text-muted-foreground whitespace-nowrap">
          {filtered.length === 0
            ? "Nenhum registro encontrado"
            : `Exibindo ${pageStart + 1}–${pageEnd} de ${filtered.length} registros`}
        </span>
      </div>

      {/* Table */}
      <div className="rounded-lg border border-border bg-card overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/40">
              <TableHead className="w-32 font-semibold">Código</TableHead>
              <TableHead className="font-semibold">Descrição</TableHead>
              <TableHead className="w-36 font-semibold">Tipo</TableHead>
              <TableHead className="w-28 text-center font-semibold">
                Ações
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {pageItems.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} className="text-center py-12">
                  <div className="flex flex-col items-center gap-2 text-muted-foreground">
                    <BookOpen className="w-8 h-8 opacity-40" />
                    <p className="font-medium">Nenhum histórico encontrado</p>
                    <p className="text-sm">
                      {search
                        ? "Tente uma busca diferente"
                        : "Clique em '+ Incluir' para adicionar"}
                    </p>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              pageItems.map((h) => (
                <TableRow
                  key={h.id}
                  className="hover:bg-muted/20 transition-colors"
                  data-ocid={`historicos.row.${h.id}`}
                >
                  <TableCell className="font-mono font-semibold text-sm text-foreground">
                    {h.codigo}
                  </TableCell>
                  <TableCell className="text-sm text-foreground">
                    {h.descricao}
                  </TableCell>
                  <TableCell>
                    {h.tipo === "Padrão" ? (
                      <Badge className="bg-info-tint text-info border border-info/20 hover:bg-info-tint">
                        Padrão
                      </Badge>
                    ) : (
                      <Badge className="bg-success-tint text-success border border-success/20 hover:bg-success-tint">
                        Personalizado
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center justify-center gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 hover:bg-info-tint hover:text-info"
                        onClick={() => openEdit(h)}
                        aria-label="Editar histórico"
                        data-ocid={`historicos.edit.${h.id}`}
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 hover:bg-danger-tint hover:text-danger"
                        onClick={() => setDeleteId(h.id)}
                        aria-label="Excluir histórico"
                        data-ocid={`historicos.delete.${h.id}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between gap-4 pt-1">
          <span className="text-sm text-muted-foreground">
            Página {currentPage} de {totalPages}
          </span>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="icon"
              className="h-8 w-8"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              aria-label="Página anterior"
              data-ocid="historicos.pagination.prev"
            >
              <ChevronLeft className="w-4 h-4" />
            </Button>
            {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => {
              const pg =
                totalPages <= 7
                  ? i + 1
                  : currentPage <= 4
                    ? i + 1
                    : currentPage >= totalPages - 3
                      ? totalPages - 6 + i
                      : currentPage - 3 + i;
              if (pg < 1 || pg > totalPages) return null;
              return (
                <Button
                  key={pg}
                  variant={pg === currentPage ? "default" : "outline"}
                  size="icon"
                  className="h-8 w-8 text-xs"
                  onClick={() => setPage(pg)}
                  aria-label={`Ir para página ${pg}`}
                  data-ocid={`historicos.pagination.${pg}`}
                >
                  {pg}
                </Button>
              );
            })}
            <Button
              variant="outline"
              size="icon"
              className="h-8 w-8"
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              aria-label="Próxima página"
              data-ocid="historicos.pagination.next"
            >
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      )}

      {/* Add/Edit Modal */}
      <Dialog
        open={modalOpen}
        onOpenChange={(open) => {
          if (!open) closeModal();
        }}
      >
        <DialogContent className="sm:max-w-md" data-ocid="historicos.modal">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-info" />
              {editingId ? "Editar Histórico" : "Incluir Histórico"}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4 py-2">
            {/* Código */}
            <div className="space-y-1.5">
              <Label htmlFor="modal-codigo">
                Código <span className="text-danger">*</span>
              </Label>
              <Input
                id="modal-codigo"
                data-ocid="historicos.form.codigo"
                value={form.codigo}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    codigo: e.target.value.toUpperCase().slice(0, 10),
                  }))
                }
                maxLength={10}
                placeholder="Ex.: 001"
                className={errors.codigo ? "border-danger" : ""}
              />
              {errors.codigo && (
                <p className="text-xs text-danger">{errors.codigo}</p>
              )}
              <p className="text-xs text-muted-foreground">
                Máximo 10 caracteres. Convertido para maiúsculas.
              </p>
            </div>

            {/* Descrição */}
            <div className="space-y-1.5">
              <Label htmlFor="modal-descricao">
                Descrição <span className="text-danger">*</span>
              </Label>
              <Input
                id="modal-descricao"
                data-ocid="historicos.form.descricao"
                value={form.descricao}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    descricao: e.target.value.slice(0, 200),
                  }))
                }
                maxLength={200}
                placeholder="Ex.: Recebimento de clientes"
                className={errors.descricao ? "border-danger" : ""}
              />
              {errors.descricao && (
                <p className="text-xs text-danger">{errors.descricao}</p>
              )}
              <p className="text-xs text-muted-foreground">
                {form.descricao.length}/200 caracteres
              </p>
            </div>

            {/* Tipo */}
            <div className="space-y-1.5">
              <Label htmlFor="modal-tipo">Tipo</Label>
              <Select
                value={form.tipo}
                onValueChange={(v) =>
                  setForm((f) => ({ ...f, tipo: v as Tipo }))
                }
              >
                <SelectTrigger id="modal-tipo" data-ocid="historicos.form.tipo">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Padrão">Padrão</SelectItem>
                  <SelectItem value="Personalizado">Personalizado</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-border">
            <Button
              variant="outline"
              onClick={closeModal}
              data-ocid="historicos.form.fechar"
            >
              Fechar
            </Button>
            <Button onClick={handleSave} data-ocid="historicos.form.salvar">
              Salvar
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete Confirm Dialog */}
      <Dialog
        open={!!deleteId}
        onOpenChange={(open) => {
          if (!open) setDeleteId(null);
        }}
      >
        <DialogContent
          className="sm:max-w-sm"
          data-ocid="historicos.delete.modal"
        >
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-danger">
              <Trash2 className="w-5 h-5" />
              Confirmar Exclusão
            </DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground py-2">
            Tem certeza que deseja excluir este histórico? Esta ação não pode
            ser desfeita.
          </p>
          <div className="flex justify-end gap-2 pt-2 border-t border-border">
            <Button
              variant="outline"
              onClick={() => setDeleteId(null)}
              data-ocid="historicos.delete.cancel"
            >
              Cancelar
            </Button>
            <Button
              variant="destructive"
              onClick={() => deleteId && handleDelete(deleteId)}
              data-ocid="historicos.delete.confirm"
            >
              Excluir
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
