import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  AlertCircle,
  CalendarDays,
  CheckCircle2,
  CreditCard,
  Download,
  ShieldCheck,
  Smartphone,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

const historicoCobrancas = [
  {
    id: 1,
    data: "03/03/2026",
    descricao: "WORKSPACE IA — Profissional (Mar/2026)",
    valor: "R$ 397,00",
    status: "Pago",
  },
  {
    id: 2,
    data: "03/02/2026",
    descricao: "WORKSPACE IA — Profissional (Fev/2026)",
    valor: "R$ 397,00",
    status: "Pago",
  },
  {
    id: 3,
    data: "03/01/2026",
    descricao: "WORKSPACE IA — Profissional (Jan/2026)",
    valor: "R$ 397,00",
    status: "Pago",
  },
  {
    id: 4,
    data: "03/12/2025",
    descricao: "WORKSPACE IA — Profissional (Dez/2025)",
    valor: "R$ 397,00",
    status: "Pago",
  },
  {
    id: 5,
    data: "03/11/2025",
    descricao: "WORKSPACE IA — Profissional (Nov/2025)",
    valor: "R$ 397,00",
    status: "Pago",
  },
];

function formatarCartao(valor: string) {
  return valor
    .replace(/\D/g, "")
    .substring(0, 16)
    .replace(/(\d{4})/g, "$1 ")
    .trim();
}

function formatarExpiry(valor: string) {
  return valor
    .replace(/\D/g, "")
    .substring(0, 4)
    .replace(/(\d{2})(\d)/, "$1/$2");
}

export default function PagamentosPage() {
  const [cardNumber, setCardNumber] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvv, setCvv] = useState("");
  const [nome, setNome] = useState("");
  const [saving, setSaving] = useState(false);

  const handleSalvarCartao = () => {
    setSaving(true);
    setTimeout(() => {
      setSaving(false);
      toast.success("Método de pagamento atualizado via Stripe!");
    }, 1200);
  };

  const handleCancelarPlano = () => {
    toast.error("Plano cancelado. Você ainda tem acesso até 03/05/2026.");
  };

  return (
    <div className="p-6 space-y-6 bg-white min-h-full">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-foreground">
          Pagamentos e Assinatura
        </h1>
        <p className="text-muted-foreground mt-1">
          Gerencie seu plano, método de pagamento e histórico
        </p>
      </div>

      {/* Current subscription */}
      <Card className="rounded-xl border-border">
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <CalendarDays className="w-5 h-5 text-blue-600" />
            Assinatura Atual
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <p className="text-lg font-semibold">Plano Profissional</p>
                <Badge className="bg-green-100 text-green-700 border-0">
                  Ativo
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground">
                Próxima renovação: 03/05/2026 · R$ 397,00/mês
              </p>
            </div>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button
                  data-ocid="pagamentos.delete_button"
                  variant="outline"
                  size="sm"
                  className="text-red-600 border-red-200 hover:bg-red-50"
                >
                  Cancelar Plano
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent data-ocid="pagamentos.dialog">
                <AlertDialogHeader>
                  <AlertDialogTitle>Cancelar assinatura?</AlertDialogTitle>
                  <AlertDialogDescription>
                    Você perderá acesso a todos os módulos após 03/05/2026. Esta
                    ação não pode ser desfeita.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel data-ocid="pagamentos.cancel_button">
                    Manter plano
                  </AlertDialogCancel>
                  <AlertDialogAction
                    data-ocid="pagamentos.confirm_button"
                    className="bg-red-600 hover:bg-red-700"
                    onClick={handleCancelarPlano}
                  >
                    Confirmar cancelamento
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </CardContent>
      </Card>

      {/* Payment method */}
      <Card className="rounded-xl border-border">
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <CreditCard className="w-5 h-5 text-blue-600" />
            Método de Pagamento
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="cartao">
            <TabsList data-ocid="pagamentos.tab">
              <TabsTrigger value="cartao">Cartão de Crédito</TabsTrigger>
              <TabsTrigger value="googlepay">Google Pay</TabsTrigger>
            </TabsList>

            <TabsContent value="cartao" className="mt-4 space-y-4">
              {/* Security notice */}
              <div className="flex items-start gap-2.5 p-3 bg-blue-50 border border-blue-100 rounded-lg">
                <ShieldCheck className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
                <p className="text-xs text-blue-800">
                  <strong>Pagamento 100% seguro via Stripe.</strong> Nenhuma
                  informação de cartão é armazenada em nossos servidores. Todos
                  os dados são processados diretamente pelo Stripe com
                  criptografia TLS.
                </p>
              </div>

              {/* Card logos */}
              <div className="flex gap-2">
                {["VISA", "MASTER", "ELO", "AMEX"].map((brand) => (
                  <div
                    key={brand}
                    className="px-3 py-1.5 border border-border rounded text-xs font-bold text-gray-500 bg-gray-50"
                  >
                    {brand}
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2 space-y-1.5">
                  <Label>Número do cartão</Label>
                  <Input
                    data-ocid="pagamentos.input"
                    placeholder="0000 0000 0000 0000"
                    value={cardNumber}
                    onChange={(e) =>
                      setCardNumber(formatarCartao(e.target.value))
                    }
                    maxLength={19}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Validade</Label>
                  <Input
                    data-ocid="pagamentos.input"
                    placeholder="MM/AA"
                    value={expiry}
                    onChange={(e) => setExpiry(formatarExpiry(e.target.value))}
                    maxLength={5}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>CVV</Label>
                  <Input
                    data-ocid="pagamentos.input"
                    placeholder="•••"
                    type="password"
                    value={cvv}
                    onChange={(e) =>
                      setCvv(e.target.value.replace(/\D/g, "").substring(0, 4))
                    }
                    maxLength={4}
                  />
                </div>
                <div className="col-span-2 space-y-1.5">
                  <Label>Nome no cartão</Label>
                  <Input
                    data-ocid="pagamentos.input"
                    placeholder="NOME SOBRENOME"
                    value={nome}
                    onChange={(e) => setNome(e.target.value.toUpperCase())}
                  />
                </div>
              </div>
              <Button
                data-ocid="pagamentos.primary_button"
                onClick={handleSalvarCartao}
                disabled={saving}
                className="w-full"
              >
                {saving ? "Processando..." : "Salvar Cartão"}
              </Button>
            </TabsContent>

            <TabsContent value="googlepay" className="mt-4">
              <div className="flex flex-col items-center gap-4 py-8">
                <Smartphone className="w-12 h-12 text-gray-400" />
                <p className="text-sm text-muted-foreground text-center max-w-xs">
                  Pague com sua conta Google Pay. Disponível no Chrome e em
                  dispositivos Android com Google Pay configurado.
                </p>
                <button
                  type="button"
                  data-ocid="pagamentos.primary_button"
                  onClick={() =>
                    toast.info("Redirecionando para Google Pay via Stripe...")
                  }
                  className="flex items-center gap-2 px-8 py-3 bg-black text-white rounded-xl font-medium text-sm hover:bg-gray-900 transition-colors"
                >
                  <svg
                    viewBox="0 0 24 24"
                    className="w-5 h-5 fill-white"
                    aria-label="Google"
                    role="img"
                  >
                    <path d="M12 10.204v3.592h5.528c-.24 1.28-1.496 3.752-5.528 3.752-3.328 0-6.04-2.752-6.04-6.148s2.712-6.148 6.04-6.148c1.896 0 3.168.808 3.896 1.504l2.648-2.552C16.776 2.672 14.592 1.6 12 1.6 6.4 1.6 1.8 6.2 1.8 11.8s4.6 10.2 10.2 10.2c5.888 0 9.8-4.136 9.8-9.96 0-.668-.072-1.176-.16-1.688H12z" />
                  </svg>
                  Pagar com Google Pay
                </button>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* Payment history */}
      <Card className="rounded-xl border-border">
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Histórico de Cobranças</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y divide-border">
            {historicoCobrancas.map((item, idx) => (
              <div
                key={item.id}
                data-ocid={`pagamentos.item.${idx + 1}`}
                className="flex items-center justify-between px-5 py-4 hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="w-4 h-4 text-green-500" />
                  <div>
                    <p className="text-sm font-medium text-foreground">
                      {item.descricao}
                    </p>
                    <p className="text-xs text-muted-foreground">{item.data}</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-sm font-semibold text-foreground">
                    {item.valor}
                  </span>
                  <Badge className="bg-green-100 text-green-700 border-0 text-xs">
                    {item.status}
                  </Badge>
                  <Button
                    data-ocid={`pagamentos.secondary_button.${idx + 1}`}
                    variant="ghost"
                    size="sm"
                    className="h-7 px-2 gap-1.5 text-muted-foreground"
                    onClick={() =>
                      toast.success(`Nota fiscal de ${item.data} baixada!`)
                    }
                  >
                    <Download className="w-3.5 h-3.5" />
                    NF
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
