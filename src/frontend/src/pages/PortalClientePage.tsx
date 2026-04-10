import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Download,
  Eye,
  FileCheck,
  FileText,
  LogOut,
  PenLine,
  Shield,
  User,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { useAppContext } from "../contexts/AppContext";

const documentos = [
  {
    id: 1,
    nome: "NF-e 001/2026 — Oficina Boa Vista",
    tipo: "NF-e",
    data: "02/04/2026",
    cor: "bg-blue-100 text-blue-700",
  },
  {
    id: 2,
    nome: "Balancete Março 2026",
    tipo: "Contábil",
    data: "01/04/2026",
    cor: "bg-purple-100 text-purple-700",
  },
  {
    id: 3,
    nome: "Folha de Pagamento Mar/2026",
    tipo: "Folha",
    data: "31/03/2026",
    cor: "bg-green-100 text-green-700",
  },
  {
    id: 4,
    nome: "DRE 1º Trimestre 2026",
    tipo: "DRE",
    data: "01/04/2026",
    cor: "bg-orange-100 text-orange-700",
  },
  {
    id: 5,
    nome: "Declaração IRPF 2026",
    tipo: "IRPF",
    data: "28/03/2026",
    cor: "bg-red-100 text-red-700",
  },
  {
    id: 6,
    nome: "SPED Fiscal Fev/2026",
    tipo: "SPED",
    data: "25/03/2026",
    cor: "bg-slate-100 text-slate-700",
  },
  {
    id: 7,
    nome: "Guia DAS Mar/2026",
    tipo: "DAS",
    data: "20/03/2026",
    cor: "bg-teal-100 text-teal-700",
  },
  {
    id: 8,
    nome: "Recibo de Honorários Mar/2026",
    tipo: "Recibo",
    data: "15/03/2026",
    cor: "bg-pink-100 text-pink-700",
  },
];

const pendentesAssinatura = [
  {
    id: 1,
    nome: "Contrato de Prestação de Serviços 2026",
    descricao:
      "Contrato anual de serviços contábeis — vigência 01/01/2026 a 31/12/2026. Favor assinar para confirmar continuidade.",
  },
  {
    id: 2,
    nome: "Declaração de Conformidade IRPF 2026",
    descricao:
      "Declaração de que todas as informações fornecidas para cálculo do Imposto de Renda são verdadeiras e completas.",
  },
];

const historico = [
  {
    id: 1,
    acao: "Baixou",
    doc: "Guia DAS Mar/2026",
    data: "03/04/2026 09:15",
    icon: Download,
    cor: "text-blue-500",
  },
  {
    id: 2,
    acao: "Assinou",
    doc: "Contrato de Serviços 2025",
    data: "01/04/2026 14:32",
    icon: PenLine,
    cor: "text-green-500",
  },
  {
    id: 3,
    acao: "Visualizou",
    doc: "Balancete Fevereiro 2026",
    data: "28/03/2026 11:05",
    icon: Eye,
    cor: "text-purple-500",
  },
  {
    id: 4,
    acao: "Baixou",
    doc: "Folha Fevereiro 2026",
    data: "25/03/2026 16:20",
    icon: Download,
    cor: "text-blue-500",
  },
  {
    id: 5,
    acao: "Visualizou",
    doc: "NF-e 002/2026",
    data: "20/03/2026 10:45",
    icon: Eye,
    cor: "text-purple-500",
  },
];

function LoginPortal({ onLogin }: { onLogin: () => void }) {
  const { setCurrentPage } = useAppContext();
  const [email, setEmail] = useState("");
  const [cpf, setCpf] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = () => {
    if (!email || !cpf) {
      toast.error("Preencha e-mail e CPF para acessar o portal.");
      return;
    }
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      onLogin();
      toast.success("Bem-vindo ao Portal do Cliente!");
    }, 1000);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 flex items-center justify-center p-6">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-blue-600 mb-4">
            <User className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">
            Portal do Cliente
          </h1>
          <p className="text-gray-500 mt-1">
            Acesse seus documentos e assine eletronicamente
          </p>
        </div>
        <Card className="rounded-2xl border-border shadow-lg">
          <CardContent className="p-6 space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="portal-email">E-mail</Label>
              <Input
                id="portal-email"
                data-ocid="portal.input"
                type="email"
                placeholder="seu@email.com.br"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="portal-cpf">CPF</Label>
              <Input
                id="portal-cpf"
                data-ocid="portal.input"
                placeholder="000.000.000-00"
                value={cpf}
                onChange={(e) => setCpf(e.target.value)}
              />
            </div>
            <Button
              data-ocid="portal.primary_button"
              className="w-full mt-2"
              onClick={handleLogin}
              disabled={loading}
            >
              {loading ? "Entrando..." : "Entrar como Cliente"}
            </Button>
            <p className="text-xs text-center text-gray-400 mt-2">
              Use: <strong>marcos@email.com</strong> / CPF:{" "}
              <strong>123.456.789-00</strong>
            </p>
          </CardContent>
        </Card>
        <div className="text-center mt-6">
          <button
            type="button"
            data-ocid="portal.link"
            onClick={() => setCurrentPage("dashboard")}
            className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-blue-600 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Acesso para contadores: voltar ao sistema
          </button>
        </div>
      </motion.div>
    </div>
  );
}

function AssinarModal({
  doc,
  open,
  onClose,
  onSigned,
}: {
  doc: { nome: string };
  open: boolean;
  onClose: () => void;
  onSigned: () => void;
}) {
  const [senha, setSenha] = useState("");
  const [aceito, setAceito] = useState(false);
  const [signing, setSigning] = useState(false);

  const handleSign = () => {
    if (!senha || !aceito) {
      toast.error("Preencha a senha e aceite os termos para assinar.");
      return;
    }
    setSigning(true);
    setTimeout(() => {
      setSigning(false);
      onSigned();
      toast.success("Documento assinado com sucesso!");
      onClose();
    }, 1200);
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent data-ocid="portal.dialog" className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-blue-600" />
            Confirmar Assinatura Eletrônica
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-2">
          <div className="rounded-lg bg-blue-50 border border-blue-100 p-3">
            <p className="text-sm font-medium text-blue-800">{doc.nome}</p>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="sign-senha">Senha de confirmação</Label>
            <Input
              id="sign-senha"
              data-ocid="portal.input"
              type="password"
              placeholder="Sua senha de acesso"
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
            />
          </div>
          <div className="flex items-start gap-2">
            <Checkbox
              id="sign-aceito"
              data-ocid="portal.checkbox"
              checked={aceito}
              onCheckedChange={(v) => setAceito(v === true)}
            />
            <Label
              htmlFor="sign-aceito"
              className="text-sm leading-relaxed text-gray-600 cursor-pointer"
            >
              Concordo com os termos e declaro que as informações são
              verdadeiras e que esta assinatura eletrônica tem validade
              jurídica.
            </Label>
          </div>
        </div>
        <DialogFooter>
          <Button
            data-ocid="portal.cancel_button"
            variant="outline"
            onClick={onClose}
          >
            Cancelar
          </Button>
          <Button
            data-ocid="portal.confirm_button"
            onClick={handleSign}
            disabled={signing}
          >
            {signing ? "Assinando..." : "Assinar"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function ClienteDashboard({ onLogout }: { onLogout: () => void }) {
  const [signDoc, setSignDoc] = useState<{ id: number; nome: string } | null>(
    null,
  );
  const [assinados, setAssinados] = useState<number[]>([]);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-border px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-blue-600 flex items-center justify-center">
            <User className="w-5 h-5 text-white" />
          </div>
          <div>
            <p className="font-semibold text-gray-900">Marcos Pereira</p>
            <p className="text-xs text-gray-500">
              Oficina Boa Vista — CNPJ 12.345.678/0001-90
            </p>
          </div>
        </div>
        <Button
          data-ocid="portal.secondary_button"
          variant="outline"
          size="sm"
          onClick={onLogout}
          className="gap-2"
        >
          <LogOut className="w-4 h-4" />
          Sair
        </Button>
      </div>

      <div className="p-6 space-y-6 max-w-4xl mx-auto">
        {/* Summary cards */}
        <div className="grid grid-cols-3 gap-4">
          {[
            {
              label: "Documentos disponíveis",
              value: "8",
              icon: FileText,
              color: "text-blue-600",
              bg: "bg-blue-50",
            },
            {
              label: "Pendentes de assinatura",
              value: `${pendentesAssinatura.length - assinados.length}`,
              icon: FileCheck,
              color: "text-orange-600",
              bg: "bg-orange-50",
            },
            {
              label: "Último acesso",
              value: "Hoje",
              icon: Clock,
              color: "text-green-600",
              bg: "bg-green-50",
            },
          ].map((c) => (
            <Card key={c.label} className="rounded-xl border-border">
              <CardContent className="p-4 flex items-center gap-4">
                <div
                  className={`w-10 h-10 rounded-lg ${c.bg} flex items-center justify-center`}
                >
                  <c.icon className={`w-5 h-5 ${c.color}`} />
                </div>
                <div>
                  <p className="text-xl font-bold text-gray-900">{c.value}</p>
                  <p className="text-xs text-gray-500">{c.label}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Tabs */}
        <Tabs defaultValue="documentos">
          <TabsList data-ocid="portal.tab">
            <TabsTrigger value="documentos">Meus Documentos</TabsTrigger>
            <TabsTrigger value="assinatura">
              Pendentes de Assinatura
              {pendentesAssinatura.length - assinados.length > 0 && (
                <Badge className="ml-2 bg-orange-500 text-white text-[10px] px-1.5 py-0">
                  {pendentesAssinatura.length - assinados.length}
                </Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="historico">Histórico</TabsTrigger>
          </TabsList>

          <TabsContent value="documentos" className="mt-4">
            <Card className="rounded-xl border-border">
              <CardContent className="p-0">
                <div className="divide-y divide-border">
                  {documentos.map((doc, idx) => (
                    <div
                      key={doc.id}
                      data-ocid={`portal.item.${idx + 1}`}
                      className="flex items-center justify-between px-5 py-4 hover:bg-gray-50 transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <FileText className="w-4 h-4 text-gray-400" />
                        <div>
                          <p className="text-sm font-medium text-gray-900">
                            {doc.nome}
                          </p>
                          <p className="text-xs text-gray-400">{doc.data}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span
                          className={`text-xs font-medium px-2.5 py-0.5 rounded-full ${doc.cor}`}
                        >
                          {doc.tipo}
                        </span>
                        <Button
                          data-ocid={`portal.secondary_button.${idx + 1}`}
                          variant="outline"
                          size="sm"
                          className="gap-1.5"
                          onClick={() =>
                            toast.success(`Download de "${doc.nome}" iniciado!`)
                          }
                        >
                          <Download className="w-3.5 h-3.5" />
                          Download
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="assinatura" className="mt-4">
            <div className="space-y-4">
              {pendentesAssinatura.map((doc, idx) => {
                const jaAssinado = assinados.includes(doc.id);
                return (
                  <Card
                    key={doc.id}
                    data-ocid={`portal.card.${idx + 1}`}
                    className={`rounded-xl border-border ${jaAssinado ? "opacity-60" : ""}`}
                  >
                    <CardContent className="p-5">
                      <div className="flex items-start justify-between gap-4">
                        <div className="space-y-1 flex-1">
                          <div className="flex items-center gap-2">
                            {jaAssinado ? (
                              <CheckCircle2 className="w-4 h-4 text-green-500" />
                            ) : (
                              <PenLine className="w-4 h-4 text-orange-500" />
                            )}
                            <p className="font-semibold text-gray-900">
                              {doc.nome}
                            </p>
                          </div>
                          <p className="text-sm text-gray-500 leading-relaxed">
                            {doc.descricao}
                          </p>
                        </div>
                        {jaAssinado ? (
                          <Badge className="bg-green-100 text-green-700 border-0">
                            Assinado
                          </Badge>
                        ) : (
                          <Button
                            data-ocid={`portal.primary_button.${idx + 1}`}
                            size="sm"
                            className="gap-2 flex-shrink-0"
                            onClick={() => setSignDoc(doc)}
                          >
                            <PenLine className="w-3.5 h-3.5" />
                            Assinar Eletronicamente
                          </Button>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </TabsContent>

          <TabsContent value="historico" className="mt-4">
            <Card className="rounded-xl border-border">
              <CardContent className="p-5">
                <div className="space-y-4">
                  {historico.map((item, idx) => {
                    const Icon = item.icon;
                    return (
                      <div
                        key={item.id}
                        data-ocid={`portal.item.${idx + 1}`}
                        className="flex items-center gap-4"
                      >
                        <div className="flex items-center justify-center w-8 h-8 rounded-full bg-gray-100">
                          <Icon className={`w-4 h-4 ${item.cor}`} />
                        </div>
                        <div className="flex-1">
                          <p className="text-sm text-gray-900">
                            <span className="font-medium">{item.acao}</span> —{" "}
                            {item.doc}
                          </p>
                          <p className="text-xs text-gray-400">{item.data}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {signDoc && (
        <AssinarModal
          doc={signDoc}
          open={!!signDoc}
          onClose={() => setSignDoc(null)}
          onSigned={() => setAssinados((prev) => [...prev, signDoc.id])}
        />
      )}
    </div>
  );
}

export default function PortalClientePage() {
  const [loggedIn, setLoggedIn] = useState(false);

  return (
    <AnimatePresence mode="wait">
      {!loggedIn ? (
        <motion.div
          key="login"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <LoginPortal onLogin={() => setLoggedIn(true)} />
        </motion.div>
      ) : (
        <motion.div
          key="dashboard"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <ClienteDashboard onLogout={() => setLoggedIn(false)} />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
