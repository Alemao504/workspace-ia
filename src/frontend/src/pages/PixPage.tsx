import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
  CheckCircle2,
  Clock,
  Copy,
  Info,
  QrCode,
  Settings2,
  XCircle,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

const cobrancas = [
  {
    id: 1,
    pagador: "Marcos Pereira — Oficina Boa Vista",
    valor: "R$ 397,00",
    status: "Pago",
    data: "03/04/2026",
  },
  {
    id: 2,
    pagador: "Fernanda Lima — FerLima ME",
    valor: "R$ 197,00",
    status: "Pago",
    data: "02/04/2026",
  },
  {
    id: 3,
    pagador: "João Batista — JB Transportes",
    valor: "R$ 397,00",
    status: "Pendente",
    data: "01/04/2026",
  },
  {
    id: 4,
    pagador: "Bruna Machado — Clínica Saúde Viva",
    valor: "R$ 697,00",
    status: "Pago",
    data: "28/03/2026",
  },
  {
    id: 5,
    pagador: "Carlos Eduardo — CE Construções",
    valor: "R$ 397,00",
    status: "Expirado",
    data: "25/03/2026",
  },
];

const statusConfig = {
  Pago: { color: "bg-green-100 text-green-700", icon: CheckCircle2 },
  Pendente: { color: "bg-yellow-100 text-yellow-700", icon: Clock },
  Expirado: { color: "bg-red-100 text-red-700", icon: XCircle },
};

export default function PixPage() {
  const [tipoChave, setTipoChave] = useState("cpf");
  const [chave, setChave] = useState("");
  const [beneficiario, setBeneficiario] = useState("");
  const [banco, setBanco] = useState("");
  const [valor, setValor] = useState("");
  const [descricao, setDescricao] = useState("");
  const [pagador, setPagador] = useState("");
  const [qrGerado, setQrGerado] = useState(false);

  const pixPayload = encodeURIComponent(
    `00020126580014BR.GOV.BCB.PIX0136${chave || "11.222.333/0001-44"}5204000053039865802BR5925${beneficiario || "ContaFacil Escritorio"}6009SAO PAULO62070503***6304ABCD`,
  );

  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${pixPayload}`;

  const handleSalvarConfig = () => {
    if (!chave || !beneficiario || !banco) {
      toast.error("Preencha todos os campos da configuração Pix.");
      return;
    }
    toast.success("Configuração Pix salva com sucesso!");
  };

  const handleGerarQR = () => {
    if (!valor || !pagador) {
      toast.error("Informe o valor e o nome do pagador.");
      return;
    }
    setQrGerado(true);
    toast.success("QR Code Pix gerado!");
  };

  const handleCopiar = () => {
    const code = `00020126580014BR.GOV.BCB.PIX0136${chave || "11.222.333/0001-44"}5204000053039865802BR5925ContaFacil6009SAO PAULO62070503***6304ABCD`;
    navigator.clipboard
      .writeText(code)
      .then(() => toast.success("Código Pix copiado!"));
  };

  return (
    <div className="p-6 space-y-6 bg-background min-h-full">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-foreground">
          Configurações Pix
        </h1>
        <p className="text-muted-foreground mt-1">
          Configure sua chave Pix e gere cobranças
        </p>
      </div>

      <div className="grid grid-cols-2 gap-6">
        {/* Config card */}
        <Card className="rounded-xl border-blue-200 bg-blue-50/40">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Settings2 className="w-5 h-5 text-blue-600" />
              Configuração da Chave Pix
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <Label>Tipo de chave</Label>
              <Select value={tipoChave} onValueChange={setTipoChave}>
                <SelectTrigger data-ocid="pix.select">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="cpf">CPF</SelectItem>
                  <SelectItem value="cnpj">CNPJ</SelectItem>
                  <SelectItem value="email">E-mail</SelectItem>
                  <SelectItem value="telefone">Telefone</SelectItem>
                  <SelectItem value="aleatoria">Chave Aleatória</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Chave Pix</Label>
              <Input
                data-ocid="pix.input"
                placeholder={
                  tipoChave === "cpf"
                    ? "000.000.000-00"
                    : tipoChave === "cnpj"
                      ? "00.000.000/0001-00"
                      : tipoChave === "email"
                        ? "seu@email.com"
                        : tipoChave === "telefone"
                          ? "+55 (00) 00000-0000"
                          : "Chave aleatória UUID"
                }
                value={chave}
                onChange={(e) => setChave(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Nome do beneficiário</Label>
              <Input
                data-ocid="pix.input"
                placeholder="Nome do escritório"
                value={beneficiario}
                onChange={(e) => setBeneficiario(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Banco</Label>
              <Input
                data-ocid="pix.input"
                placeholder="Ex: Bradesco, Itaú, Nubank"
                value={banco}
                onChange={(e) => setBanco(e.target.value)}
              />
            </div>
            <Button
              data-ocid="pix.primary_button"
              className="w-full"
              onClick={handleSalvarConfig}
            >
              Salvar Configuração
            </Button>
          </CardContent>
        </Card>

        {/* QR Code generator */}
        <Card className="rounded-xl border-border">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <QrCode className="w-5 h-5 text-blue-600" />
              Gerar Cobrança Pix
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Valor (R$)</Label>
                <Input
                  data-ocid="pix.input"
                  placeholder="0,00"
                  value={valor}
                  onChange={(e) => setValor(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label>Nome do pagador</Label>
                <Input
                  data-ocid="pix.input"
                  placeholder="Cliente"
                  value={pagador}
                  onChange={(e) => setPagador(e.target.value)}
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>Descrição</Label>
              <Input
                data-ocid="pix.input"
                placeholder="Honorários Mar/2026"
                value={descricao}
                onChange={(e) => setDescricao(e.target.value)}
              />
            </div>
            <Button
              data-ocid="pix.secondary_button"
              variant="outline"
              className="w-full"
              onClick={handleGerarQR}
            >
              Gerar QR Code
            </Button>

            {qrGerado && (
              <div className="flex flex-col items-center gap-3 pt-2">
                <div className="p-3 bg-white border-2 border-border rounded-xl shadow-sm">
                  <img
                    src={qrUrl}
                    alt="QR Code Pix"
                    className="w-40 h-40"
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = "none";
                    }}
                  />
                </div>
                <div className="text-center">
                  <p className="text-sm font-semibold text-foreground">
                    R$ {valor}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {descricao || "Cobrança Pix"} — {pagador}
                  </p>
                </div>
                <Button
                  data-ocid="pix.secondary_button"
                  variant="outline"
                  size="sm"
                  className="gap-2"
                  onClick={handleCopiar}
                >
                  <Copy className="w-3.5 h-3.5" />
                  Copiar código Pix
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent charges */}
      <Card className="rounded-xl border-border">
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Cobranças Recentes</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y divide-border">
            {cobrancas.map((c, idx) => {
              const cfg = statusConfig[c.status as keyof typeof statusConfig];
              const Icon = cfg.icon;
              return (
                <div
                  key={c.id}
                  data-ocid={`pix.item.${idx + 1}`}
                  className="flex items-center justify-between px-5 py-4 hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <Icon
                      className={`w-4 h-4 ${c.status === "Pago" ? "text-green-500" : c.status === "Pendente" ? "text-yellow-500" : "text-red-500"}`}
                    />
                    <div>
                      <p className="text-sm font-medium text-foreground">
                        {c.pagador}
                      </p>
                      <p className="text-xs text-muted-foreground">{c.data}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-semibold">{c.valor}</span>
                    <Badge className={`border-0 text-xs ${cfg.color}`}>
                      {c.status}
                    </Badge>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Info box */}
      <div className="flex items-start gap-3 p-4 bg-amber-50 border border-amber-200 rounded-xl">
        <Info className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
        <p className="text-sm text-amber-800">
          <strong>Pix automático:</strong> Para receber confirmação de pagamento
          em tempo real, integre um gateway nacional como <strong>Asaas</strong>
          , <strong>PagSeguro</strong> ou <strong>Mercado Pago</strong>. O
          sistema está pronto para integração via configuração de chaves de API.
        </p>
      </div>
    </div>
  );
}
