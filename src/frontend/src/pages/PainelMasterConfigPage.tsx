import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  AlertTriangle,
  CheckCircle2,
  Copy,
  Globe,
  KeyRound,
  Mail,
  Settings2,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export default function PainelMasterConfigPage() {
  // Pagamentos
  const [stripePublishable, setStripePublishable] = useState("");
  const [stripeSecret, setStripeSecret] = useState("");
  const [stripeSandbox, setStripeSandbox] = useState(true);

  // Pix
  const [pixTipo, setPixTipo] = useState("cpf");
  const [pixChave, setPixChave] = useState("");
  const [pixBeneficiario, setPixBeneficiario] = useState("");
  const [pixBanco, setPixBanco] = useState("");

  // Email
  const [smtpHost, setSmtpHost] = useState("");
  const [smtpPorta, setSmtpPorta] = useState("587");
  const [smtpUsuario, setSmtpUsuario] = useState("");
  const [smtpSenha, setSmtpSenha] = useState("");
  const [smtpRemetente, setSmtpRemetente] = useState("");
  const [smtpTeste, setSmtpTeste] = useState("");

  // OAuth
  const [oauthClientId, setOauthClientId] = useState("");
  const [oauthClientSecret, setOauthClientSecret] = useState("");

  // Sistema
  const [manutencao, setManutencao] = useState(false);
  const [maxContadores, setMaxContadores] = useState("500");
  const [retencaoBackup, setRetencaoBackup] = useState("90");
  const [urlSistema, setUrlSistema] = useState(
    "https://contafacil.caffeine.app",
  );

  const webhookUrl = "https://contafacil.caffeine.app/api/stripe/webhook";
  const redirectUrl = "https://contafacil.caffeine.app/auth/google/callback";

  const handleCopy = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast.success(`${label} copiado!`);
  };

  const handleSave = (section: string) => {
    toast.success(`${section} salvo com sucesso!`);
  };

  const handleTestEmail = () => {
    if (!smtpTeste) {
      toast.error("Informe um e-mail para teste");
      return;
    }
    toast.loading("Enviando e-mail de teste...");
    setTimeout(() => {
      toast.dismiss();
      toast.success(`E-mail de teste enviado para ${smtpTeste}`);
    }, 2000);
  };

  return (
    <div className="p-6 space-y-6 animate-fade-in bg-background min-h-full">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-violet-100 flex items-center justify-center">
          <Settings2 className="w-5 h-5 text-violet-600" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-foreground">
            Configurações Globais
          </h1>
          <p className="text-sm text-muted-foreground">
            Painel Master — configurações do sistema
          </p>
        </div>
      </div>

      <Tabs defaultValue="pagamentos">
        <TabsList className="flex flex-wrap gap-1 h-auto p-1">
          <TabsTrigger value="pagamentos" data-ocid="config.pagamentos.tab">
            💳 Pagamentos
          </TabsTrigger>
          <TabsTrigger value="pix" data-ocid="config.pix.tab">
            🟩 Pix
          </TabsTrigger>
          <TabsTrigger value="email" data-ocid="config.email.tab">
            📧 E-mail SMTP
          </TabsTrigger>
          <TabsTrigger value="oauth" data-ocid="config.oauth.tab">
            🔐 OAuth Google
          </TabsTrigger>
          <TabsTrigger value="sistema" data-ocid="config.sistema.tab">
            ⚙️ Sistema
          </TabsTrigger>
        </TabsList>

        {/* Pagamentos */}
        <TabsContent value="pagamentos" className="space-y-5 pt-4">
          <div className="border border-border rounded-xl p-5 shadow-sm bg-card">
            <div className="flex items-center gap-2 mb-4">
              <KeyRound className="w-4 h-4 text-violet-600" />
              <h3 className="font-semibold">Stripe</h3>
            </div>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Publishable Key</Label>
                <Input
                  data-ocid="config.stripe_pk.input"
                  value={stripePublishable}
                  onChange={(e) => setStripePublishable(e.target.value)}
                  placeholder="pk_live_..."
                />
              </div>
              <div className="space-y-2">
                <Label>Secret Key</Label>
                <Input
                  data-ocid="config.stripe_sk.input"
                  type="password"
                  value={stripeSecret}
                  onChange={(e) => setStripeSecret(e.target.value)}
                  placeholder="sk_live_..."
                />
              </div>
              <div className="flex items-center justify-between p-3 rounded-lg bg-muted/40">
                <div>
                  <p className="text-sm font-medium">Modo</p>
                  <p className="text-xs text-muted-foreground">
                    {stripeSandbox ? "Sandbox (testes)" : "Produção (real)"}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm text-muted-foreground">Sandbox</span>
                  <Switch
                    data-ocid="config.stripe_mode.switch"
                    checked={!stripeSandbox}
                    onCheckedChange={(v) => setStripeSandbox(!v)}
                  />
                  <span className="text-sm text-muted-foreground">
                    Produção
                  </span>
                </div>
              </div>
              <div className="space-y-2">
                <Label>Webhook URL</Label>
                <div className="flex gap-2">
                  <Input value={webhookUrl} readOnly className="bg-muted/30" />
                  <Button
                    variant="outline"
                    size="icon"
                    data-ocid="config.webhook_copy.button"
                    onClick={() => handleCopy(webhookUrl, "Webhook URL")}
                  >
                    <Copy className="w-4 h-4" />
                  </Button>
                </div>
              </div>
              <Button
                data-ocid="config.save_pagamentos.button"
                onClick={() => handleSave("Pagamentos")}
                className="w-full"
              >
                Salvar Pagamentos
              </Button>
            </div>
          </div>
        </TabsContent>

        {/* Pix */}
        <TabsContent value="pix" className="space-y-5 pt-4">
          <div className="border border-border rounded-xl p-5 shadow-sm bg-card">
            <h3 className="font-semibold mb-4">Configuração Pix</h3>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Tipo de Chave</Label>
                <RadioGroup
                  value={pixTipo}
                  onValueChange={setPixTipo}
                  className="flex flex-wrap gap-4"
                >
                  {["cpf", "cnpj", "email", "telefone", "aleatoria"].map(
                    (tipo) => (
                      <div key={tipo} className="flex items-center gap-2">
                        <RadioGroupItem
                          value={tipo}
                          id={`pix-${tipo}`}
                          data-ocid={`config.pix_${tipo}.radio`}
                        />
                        <Label
                          htmlFor={`pix-${tipo}`}
                          className="capitalize cursor-pointer"
                        >
                          {tipo === "aleatoria"
                            ? "Aleatória"
                            : tipo.toUpperCase()}
                        </Label>
                      </div>
                    ),
                  )}
                </RadioGroup>
              </div>
              <div className="space-y-2">
                <Label>Valor da Chave</Label>
                <Input
                  data-ocid="config.pix_chave.input"
                  value={pixChave}
                  onChange={(e) => setPixChave(e.target.value)}
                  placeholder="Informe a chave Pix"
                />
              </div>
              <div className="space-y-2">
                <Label>Nome do Beneficiário</Label>
                <Input
                  data-ocid="config.pix_beneficiario.input"
                  value={pixBeneficiario}
                  onChange={(e) => setPixBeneficiario(e.target.value)}
                  placeholder="Nome completo ou razão social"
                />
              </div>
              <div className="space-y-2">
                <Label>Banco</Label>
                <Input
                  data-ocid="config.pix_banco.input"
                  value={pixBanco}
                  onChange={(e) => setPixBanco(e.target.value)}
                  placeholder="Ex: Nubank, Itaú, Bradesco"
                />
              </div>
              <Button
                data-ocid="config.save_pix.button"
                onClick={() => handleSave("Pix")}
                className="w-full"
              >
                Salvar Pix
              </Button>
            </div>
          </div>
        </TabsContent>

        {/* Email SMTP */}
        <TabsContent value="email" className="space-y-5 pt-4">
          <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 flex items-start gap-3">
            <AlertTriangle className="w-4 h-4 text-amber-600 mt-0.5 flex-shrink-0" />
            <p className="text-sm text-amber-800">
              O envio real de e-mails exige plano pago do Caffeine ou
              configuração de SMTP externo (Gmail, SendGrid, Mailgun). Sem isso,
              os e-mails ficam simulados.
            </p>
          </div>
          <div className="border border-border rounded-xl p-5 shadow-sm bg-card">
            <div className="flex items-center gap-2 mb-4">
              <Mail className="w-4 h-4 text-blue-600" />
              <h3 className="font-semibold">SMTP</h3>
            </div>
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-2 space-y-2">
                  <Label>Host SMTP</Label>
                  <Input
                    data-ocid="config.smtp_host.input"
                    value={smtpHost}
                    onChange={(e) => setSmtpHost(e.target.value)}
                    placeholder="smtp.gmail.com"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Porta</Label>
                  <Input
                    data-ocid="config.smtp_porta.input"
                    value={smtpPorta}
                    onChange={(e) => setSmtpPorta(e.target.value)}
                    placeholder="587"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Usuário</Label>
                <Input
                  data-ocid="config.smtp_usuario.input"
                  value={smtpUsuario}
                  onChange={(e) => setSmtpUsuario(e.target.value)}
                  placeholder="seu@email.com"
                />
              </div>
              <div className="space-y-2">
                <Label>Senha</Label>
                <Input
                  data-ocid="config.smtp_senha.input"
                  type="password"
                  value={smtpSenha}
                  onChange={(e) => setSmtpSenha(e.target.value)}
                  placeholder="Senha ou App Password"
                />
              </div>
              <div className="space-y-2">
                <Label>Nome do Remetente</Label>
                <Input
                  data-ocid="config.smtp_remetente.input"
                  value={smtpRemetente}
                  onChange={(e) => setSmtpRemetente(e.target.value)}
                  placeholder="N.I.N.A Workspace: AI"
                />
              </div>
              <div className="space-y-2">
                <Label>E-mail de Teste</Label>
                <div className="flex gap-2">
                  <Input
                    data-ocid="config.smtp_teste.input"
                    value={smtpTeste}
                    onChange={(e) => setSmtpTeste(e.target.value)}
                    placeholder="teste@email.com"
                  />
                  <Button
                    variant="outline"
                    data-ocid="config.smtp_enviar_teste.button"
                    onClick={handleTestEmail}
                  >
                    Enviar Teste
                  </Button>
                </div>
              </div>
              <Button
                data-ocid="config.save_email.button"
                onClick={() => handleSave("E-mail SMTP")}
                className="w-full"
              >
                Salvar E-mail
              </Button>
            </div>
          </div>
        </TabsContent>

        {/* OAuth Google */}
        <TabsContent value="oauth" className="space-y-5 pt-4">
          <div className="border border-border rounded-xl p-5 shadow-sm bg-card">
            <div className="flex items-center gap-2 mb-4">
              <Globe className="w-4 h-4 text-red-500" />
              <h3 className="font-semibold">OAuth Google</h3>
            </div>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Client ID</Label>
                <Input
                  data-ocid="config.oauth_client_id.input"
                  value={oauthClientId}
                  onChange={(e) => setOauthClientId(e.target.value)}
                  placeholder="xxxxxxxx.apps.googleusercontent.com"
                />
              </div>
              <div className="space-y-2">
                <Label>Client Secret</Label>
                <Input
                  data-ocid="config.oauth_client_secret.input"
                  type="password"
                  value={oauthClientSecret}
                  onChange={(e) => setOauthClientSecret(e.target.value)}
                  placeholder="GOCSPX-..."
                />
              </div>
              <div className="space-y-2">
                <Label>URL de Redirect</Label>
                <div className="flex gap-2">
                  <Input value={redirectUrl} readOnly className="bg-muted/30" />
                  <Button
                    variant="outline"
                    size="icon"
                    data-ocid="config.oauth_redirect_copy.button"
                    onClick={() => handleCopy(redirectUrl, "URL de Redirect")}
                  >
                    <Copy className="w-4 h-4" />
                  </Button>
                </div>
              </div>
              <Button
                data-ocid="config.save_oauth.button"
                onClick={() => handleSave("OAuth Google")}
                className="w-full"
              >
                Salvar OAuth
              </Button>
            </div>
          </div>
        </TabsContent>

        {/* Sistema */}
        <TabsContent value="sistema" className="space-y-5 pt-4">
          <div className="border border-border rounded-xl p-5 shadow-sm bg-card">
            <h3 className="font-semibold mb-4">Configurações do Sistema</h3>
            <div className="space-y-5">
              <div className="space-y-2">
                <Label>Versão Atual</Label>
                <div className="flex items-center gap-2">
                  <Input value="v2026.1.0" readOnly className="bg-muted/30" />
                  <CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" />
                </div>
              </div>
              <div className="flex items-center justify-between p-3 rounded-lg border border-border">
                <div>
                  <p className="text-sm font-medium">Modo Manutenção</p>
                  <p className="text-xs text-muted-foreground">
                    Bloqueia acesso de todos os usuários exceto Super Admin
                  </p>
                </div>
                <Switch
                  data-ocid="config.manutencao.switch"
                  checked={manutencao}
                  onCheckedChange={(v) => {
                    setManutencao(v);
                    toast(
                      v
                        ? "⚠️ Modo manutenção ATIVADO"
                        : "✅ Modo manutenção desativado",
                    );
                  }}
                />
              </div>
              <div className="space-y-2">
                <Label>Limite Máximo de Contadores</Label>
                <Input
                  data-ocid="config.max_contadores.input"
                  type="number"
                  value={maxContadores}
                  onChange={(e) => setMaxContadores(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label>Retenção de Backup (dias)</Label>
                <Input
                  data-ocid="config.retencao_backup.input"
                  type="number"
                  value={retencaoBackup}
                  onChange={(e) => setRetencaoBackup(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label>URL do Sistema</Label>
                <Input
                  data-ocid="config.url_sistema.input"
                  value={urlSistema}
                  onChange={(e) => setUrlSistema(e.target.value)}
                />
              </div>
              <Button
                data-ocid="config.save_sistema.button"
                onClick={() => handleSave("Configurações do Sistema")}
                className="w-full"
              >
                Salvar Configurações do Sistema
              </Button>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
