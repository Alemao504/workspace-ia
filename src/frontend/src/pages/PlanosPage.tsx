import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  CalendarCheck,
  CheckCircle2,
  Crown,
  Shield,
  Star,
  Zap,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { useAppContext } from "../contexts/AppContext";

const planos = [
  {
    key: "basico",
    nome: "Básico",
    icon: Zap,
    preco: 197,
    precoAnual: 158,
    cor: "border-border",
    corBtn: "outline",
    popular: false,
    descricao: "Ideal para escritórios iniciantes",
    recursos: [
      "Até 10 clientes",
      "IRPF 2026",
      "Simples Nacional",
      "Documentos básicos",
      "Backup local (.zip)",
      "Suporte por e-mail",
    ],
  },
  {
    key: "profissional",
    nome: "Profissional",
    icon: Star,
    preco: 397,
    precoAnual: 318,
    cor: "border-blue-500 ring-2 ring-blue-200",
    corBtn: "default" as const,
    popular: true,
    descricao: "O mais escolhido pelos contadores",
    recursos: [
      "Até 50 clientes",
      "Todos os módulos fiscais",
      "Lucro Presumido + IBS/CBS",
      "N.I.N.A básica",
      "Backup Google Drive",
      "NF-e, CT-e, MDF-e",
      "SPED ECD + ECF",
      "Suporte prioritário",
    ],
  },
  {
    key: "master",
    nome: "Master",
    icon: Crown,
    preco: 697,
    precoAnual: 558,
    cor: "border-border",
    corBtn: "outline" as const,
    popular: false,
    descricao: "Tudo incluído, sem limites",
    recursos: [
      "Clientes ilimitados",
      "Todos os módulos",
      "N.I.N.A completa",
      "Suporte remoto",
      "Backup central",
      "Centro de Conhecimento",
      "Portal do Cliente",
      "Suporte 24/7",
    ],
  },
];

export default function PlanosPage() {
  const [anual, setAnual] = useState(false);
  const { setCurrentPage } = useAppContext();

  return (
    <div className="p-6 space-y-8 bg-background min-h-full">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-foreground">
          Planos de Assinatura
        </h1>
        <p className="text-muted-foreground mt-1">
          Escolha o plano ideal para o seu escritório
        </p>
      </div>

      {/* Current plan */}
      <Card className="rounded-xl border-green-200 bg-green-50">
        <CardContent className="p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <CalendarCheck className="w-5 h-5 text-green-600" />
            <div>
              <p className="font-semibold text-green-900">
                Plano atual: Profissional
              </p>
              <p className="text-sm text-green-700">
                Ativo até 03/05/2026 · Renovação automática
              </p>
            </div>
          </div>
          <Badge className="bg-green-600 text-white border-0">Ativo</Badge>
        </CardContent>
      </Card>

      {/* Toggle mensal/anual */}
      <div className="flex items-center justify-center gap-4">
        <span
          className={`text-sm font-medium ${!anual ? "text-foreground" : "text-muted-foreground"}`}
        >
          Mensal
        </span>
        <Switch
          data-ocid="planos.switch"
          checked={anual}
          onCheckedChange={setAnual}
        />
        <span
          className={`text-sm font-medium ${anual ? "text-foreground" : "text-muted-foreground"}`}
        >
          Anual
          <Badge className="ml-2 bg-green-100 text-green-700 border-0 text-xs">
            20% off
          </Badge>
        </span>
      </div>

      {/* Plan cards */}
      <div className="grid grid-cols-3 gap-6">
        {planos.map((plano, idx) => {
          const Icon = plano.icon;
          const preco = anual ? plano.precoAnual : plano.preco;
          return (
            <motion.div
              key={plano.key}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.07 }}
            >
              <Card
                data-ocid={`planos.card.${idx + 1}`}
                className={`rounded-2xl h-full flex flex-col relative ${plano.cor}`}
              >
                {plano.popular && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <Badge className="bg-blue-600 text-white border-0 px-3 py-0.5 text-xs">
                      ⭐ Mais Popular
                    </Badge>
                  </div>
                )}
                <CardHeader className="pt-8 pb-4">
                  <div
                    className={`flex items-center justify-center w-12 h-12 rounded-xl mb-3 ${plano.popular ? "bg-blue-100" : "bg-gray-100"}`}
                  >
                    <Icon
                      className={`w-6 h-6 ${plano.popular ? "text-blue-600" : "text-gray-600"}`}
                    />
                  </div>
                  <CardTitle className="text-xl">{plano.nome}</CardTitle>
                  <p className="text-sm text-muted-foreground">
                    {plano.descricao}
                  </p>
                  <div className="mt-3">
                    <span className="text-3xl font-bold text-foreground">
                      R${preco}
                    </span>
                    <span className="text-muted-foreground text-sm">/mês</span>
                    {anual && (
                      <p className="text-xs text-green-600 mt-0.5">
                        Cobrado anualmente (R${preco * 12})
                      </p>
                    )}
                  </div>
                </CardHeader>
                <CardContent className="flex-1 flex flex-col">
                  <ul className="space-y-2.5 flex-1 mb-6">
                    {plano.recursos.map((recurso) => (
                      <li
                        key={recurso}
                        className="flex items-center gap-2.5 text-sm text-foreground"
                      >
                        <CheckCircle2 className="w-4 h-4 text-green-500 flex-shrink-0" />
                        {recurso}
                      </li>
                    ))}
                  </ul>
                  <Button
                    data-ocid={`planos.primary_button.${idx + 1}`}
                    variant={plano.popular ? "default" : "outline"}
                    className="w-full"
                    onClick={() => setCurrentPage("pagamentos")}
                  >
                    Assinar Agora
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>

      {/* Guarantee */}
      <div className="flex items-center justify-center gap-3 py-4 bg-gray-50 rounded-xl border border-border">
        <Shield className="w-6 h-6 text-green-600" />
        <p className="text-sm text-gray-700 font-medium">
          Garantia de 30 dias ou seu dinheiro de volta. Sem perguntas.
        </p>
      </div>
    </div>
  );
}
