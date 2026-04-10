import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CheckCircle2, Eye, EyeOff, Loader2, XCircle } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";

import { PasswordStrengthMeter } from "../../components/auth/PasswordStrengthMeter";
import { useAuthStore } from "../../store/authStore";
import { formatarCPF, validarCPF } from "../../utils/validacoes";

interface FormData {
  name: string;
  email: string;
  cpf: string;
  dataNascimento: string;
  password: string;
  confirmPassword: string;
  perfil: "contador" | "cliente";
  termos: boolean;
}

export default function CadastroPage({
  onNavigate,
}: { onNavigate: (page: string) => void }) {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [cpfValue, setCpfValue] = useState("");
  const registerUser = useAuthStore((s) => s.register);

  const {
    register,
    handleSubmit,
    control,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    defaultValues: { perfil: "contador", termos: false },
  });

  const password = watch("password") ?? "";
  const cpfValid = validarCPF(cpfValue);
  const cpfTouched = cpfValue.length > 0;

  const handleCpfChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const digits = e.target.value.replace(/\D/g, "").slice(0, 11);
    const formatted = formatarCPF(digits);
    setCpfValue(formatted);
    setValue("cpf", digits, { shouldValidate: true });
  };

  const onSubmit = async (data: FormData) => {
    try {
      await registerUser({ ...data, cpf: data.cpf.replace(/\D/g, "") });
      toast.success("Conta criada! Verifique seu e-mail.");
      onNavigate("2fa");
    } catch {
      toast.error("Erro ao criar conta. Tente novamente.");
    }
  };

  return (
    <div
      className="min-h-screen flex flex-col lg:flex-row overflow-hidden relative"
      style={{ background: "#0A0E27" }}
    >
      <style>{`
        .cyber-input-cad {
          background: rgba(255,255,255,0.04) !important;
          border: 1px solid rgba(0,217,255,0.18) !important;
          color: white !important;
          transition: border-color 0.2s;
        }
        .cyber-input-cad:focus {
          border-color: rgba(0,217,255,0.55) !important;
          box-shadow: 0 0 0 3px rgba(0,217,255,0.07) !important;
          outline: none !important;
        }
        .cyber-input-cad::placeholder { color: rgba(255,255,255,0.22) !important; }
        .select-dark > button {
          background: rgba(255,255,255,0.04) !important;
          border-color: rgba(0,217,255,0.18) !important;
          color: rgba(255,255,255,0.7) !important;
        }
      `}</style>

      {/* Ambient background */}
      <div
        className="absolute inset-0 pointer-events-none"
        aria-hidden="true"
        style={{
          background:
            "radial-gradient(ellipse 70% 50% at 30% 50%, rgba(255,107,53,0.04) 0%, transparent 60%)",
        }}
      />

      {/* LEFT branding panel */}
      <motion.div
        initial={{ opacity: 0, x: -30 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.7 }}
        className="relative z-10 flex flex-col items-center justify-center
          w-full lg:w-[45%]
          py-10 lg:py-8 px-6"
      >
        {/* Brand */}
        <div className="text-center mb-6">
          <span
            className="text-2xl font-black tracking-tight"
            style={{ fontFamily: "'Geist Mono', monospace, sans-serif" }}
          >
            <span style={{ color: "white" }}>WORKSPACE</span>{" "}
            <span
              style={{
                background: "linear-gradient(135deg, #FF6B35, #00D9FF)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                backgroundClip: "text",
              }}
            >
              IA
            </span>
          </span>
          <p
            className="text-xs mt-1"
            style={{ color: "rgba(255,255,255,0.35)" }}
          >
            Sistema de Gestão Contábil Inteligente
          </p>
        </div>

        <img
          src="/assets/generated/lion-avatar-neon.dim_400x400.png"
          alt="WORKSPACE IA"
          draggable={false}
          className="select-none"
          style={{
            width: "min(280px, 80vw)",
            height: "auto",
            objectFit: "contain",
            filter:
              "drop-shadow(0 0 24px rgba(255,107,53,0.35)) drop-shadow(0 0 60px rgba(0,217,255,0.18))",
            borderRadius: 12,
          }}
        />

        <div className="mt-6 space-y-2 text-center">
          {[
            "CNPJ real via BrasilAPI",
            "Cálculo de IRPF 2026",
            "IBS/CBS e Simples Nacional",
            "Automação com IA Contábil",
          ].map((item) => (
            <div key={item} className="flex items-center justify-center gap-2">
              <span style={{ color: "#00D9FF", fontSize: 10 }}>◆</span>
              <span
                className="text-xs"
                style={{ color: "rgba(255,255,255,0.45)" }}
              >
                {item}
              </span>
            </div>
          ))}
        </div>
      </motion.div>

      {/* RIGHT form panel */}
      <div
        className="relative z-10 flex items-start lg:items-center justify-center
        w-full lg:w-[55%]
        px-6 pb-10 pt-4 lg:py-8 overflow-y-auto"
      >
        <motion.div
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="w-full max-w-[440px] py-2"
        >
          <div
            className="rounded-2xl p-7 space-y-4"
            style={{
              background: "rgba(15,20,55,0.88)",
              backdropFilter: "blur(20px)",
              border: "1px solid rgba(0,217,255,0.15)",
              boxShadow: "0 0 40px rgba(0,217,255,0.06)",
            }}
          >
            {/* Header */}
            <div className="flex items-center gap-3 pb-1">
              <img
                src="/assets/generated/lion-avatar-neon.dim_400x400.png"
                alt="WORKSPACE IA"
                draggable={false}
                className="flex-shrink-0 select-none"
                style={{
                  width: 44,
                  height: 44,
                  objectFit: "contain",
                  borderRadius: 8,
                }}
              />
              <div>
                <h1 className="text-xl font-bold" style={{ color: "white" }}>
                  Criar sua conta
                </h1>
                <p
                  className="text-xs"
                  style={{ color: "rgba(255,255,255,0.35)" }}
                >
                  Preencha os dados para começar
                </p>
              </div>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
              {/* Name */}
              <div className="space-y-1">
                <Label
                  className="text-xs uppercase tracking-widest"
                  style={{ color: "rgba(255,255,255,0.4)" }}
                >
                  Nome completo
                </Label>
                <Input
                  placeholder="Seu nome completo"
                  autoComplete="name"
                  data-ocid="cadastro.name.input"
                  className="h-10 cyber-input-cad"
                  {...register("name", {
                    required: "Nome obrigatório",
                    minLength: { value: 2, message: "Mínimo 2 caracteres" },
                  })}
                />
                {errors.name && (
                  <p
                    className="text-xs"
                    style={{ color: "#FF6B35" }}
                    data-ocid="cadastro.name.error_state"
                  >
                    {errors.name.message}
                  </p>
                )}
              </div>

              {/* Email */}
              <div className="space-y-1">
                <Label
                  className="text-xs uppercase tracking-widest"
                  style={{ color: "rgba(255,255,255,0.4)" }}
                >
                  E-mail
                </Label>
                <Input
                  type="email"
                  placeholder="seu@email.com.br"
                  autoComplete="email"
                  data-ocid="cadastro.email.input"
                  className="h-10 cyber-input-cad"
                  {...register("email", {
                    required: "E-mail obrigatório",
                    pattern: {
                      value: /^[^@]+@[^@]+\.[^@]+$/,
                      message: "E-mail inválido",
                    },
                  })}
                />
                {errors.email && (
                  <p
                    className="text-xs"
                    style={{ color: "#FF6B35" }}
                    data-ocid="cadastro.email.error_state"
                  >
                    {errors.email.message}
                  </p>
                )}
              </div>

              {/* CPF */}
              <div className="space-y-1">
                <Label
                  className="text-xs uppercase tracking-widest"
                  style={{ color: "rgba(255,255,255,0.4)" }}
                >
                  CPF
                </Label>
                <div className="relative">
                  <input
                    type="hidden"
                    {...register("cpf", {
                      required: "CPF obrigatório",
                      validate: (v) => validarCPF(v) || "CPF inválido",
                    })}
                  />
                  <Input
                    placeholder="000.000.000-00"
                    value={cpfValue}
                    onChange={handleCpfChange}
                    autoComplete="off"
                    data-ocid="cadastro.cpf.input"
                    className="pr-10 h-10 cyber-input-cad"
                  />
                  {cpfTouched && (
                    <span className="absolute right-3 top-1/2 -translate-y-1/2">
                      {cpfValid ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      ) : (
                        <XCircle className="w-4 h-4 text-red-400" />
                      )}
                    </span>
                  )}
                </div>
                {errors.cpf && (
                  <p
                    className="text-xs"
                    style={{ color: "#FF6B35" }}
                    data-ocid="cadastro.cpf.error_state"
                  >
                    {errors.cpf.message}
                  </p>
                )}
              </div>

              {/* Date + Perfil */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label
                    className="text-xs uppercase tracking-widest"
                    style={{ color: "rgba(255,255,255,0.4)" }}
                  >
                    Nascimento
                  </Label>
                  <Input
                    type="date"
                    data-ocid="cadastro.birth_date.input"
                    className="h-10 cyber-input-cad"
                    {...register("dataNascimento", { required: "Obrigatória" })}
                  />
                  {errors.dataNascimento && (
                    <p className="text-xs" style={{ color: "#FF6B35" }}>
                      {errors.dataNascimento.message}
                    </p>
                  )}
                </div>
                <div className="space-y-1">
                  <Label
                    className="text-xs uppercase tracking-widest"
                    style={{ color: "rgba(255,255,255,0.4)" }}
                  >
                    Perfil
                  </Label>
                  <Controller
                    name="perfil"
                    control={control}
                    render={({ field }) => (
                      <Select
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                      >
                        <SelectTrigger
                          data-ocid="cadastro.perfil.select"
                          className="h-10 select-dark"
                          style={{
                            background: "rgba(255,255,255,0.04)",
                            borderColor: "rgba(0,217,255,0.18)",
                            color: "rgba(255,255,255,0.7)",
                          }}
                        >
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="contador">Contador</SelectItem>
                          <SelectItem value="cliente">Cliente</SelectItem>
                        </SelectContent>
                      </Select>
                    )}
                  />
                </div>
              </div>

              {/* Password */}
              <div className="space-y-1">
                <Label
                  className="text-xs uppercase tracking-widest"
                  style={{ color: "rgba(255,255,255,0.4)" }}
                >
                  Senha
                </Label>
                <div className="relative">
                  <Input
                    type={showPassword ? "text" : "password"}
                    placeholder="Mínimo 6 caracteres"
                    autoComplete="new-password"
                    data-ocid="cadastro.password.input"
                    className="pr-10 h-10 cyber-input-cad"
                    {...register("password", {
                      required: "Senha obrigatória",
                      minLength: { value: 6, message: "Mínimo 6 caracteres" },
                    })}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2"
                    style={{ color: "rgba(255,255,255,0.3)" }}
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
                <PasswordStrengthMeter password={password} />
                {errors.password && (
                  <p className="text-xs" style={{ color: "#FF6B35" }}>
                    {errors.password.message}
                  </p>
                )}
              </div>

              {/* Confirm password */}
              <div className="space-y-1">
                <Label
                  className="text-xs uppercase tracking-widest"
                  style={{ color: "rgba(255,255,255,0.4)" }}
                >
                  Confirmar senha
                </Label>
                <div className="relative">
                  <Input
                    type={showConfirm ? "text" : "password"}
                    placeholder="Repita sua senha"
                    autoComplete="new-password"
                    data-ocid="cadastro.confirm_password.input"
                    className="pr-10 h-10 cyber-input-cad"
                    {...register("confirmPassword", {
                      required: "Confirme a senha",
                      validate: (v) =>
                        v === password || "As senhas não coincidem",
                    })}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirm(!showConfirm)}
                    className="absolute right-3 top-1/2 -translate-y-1/2"
                    style={{ color: "rgba(255,255,255,0.3)" }}
                  >
                    {showConfirm ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
                {errors.confirmPassword && (
                  <p
                    className="text-xs"
                    style={{ color: "#FF6B35" }}
                    data-ocid="cadastro.confirm_password.error_state"
                  >
                    {errors.confirmPassword.message}
                  </p>
                )}
              </div>

              {/* Terms */}
              <div className="flex items-start gap-2 pt-1">
                <Controller
                  name="termos"
                  control={control}
                  rules={{ validate: (v) => v === true || "Aceite os termos" }}
                  render={({ field }) => (
                    <Checkbox
                      id="termos"
                      checked={field.value}
                      onCheckedChange={field.onChange}
                      data-ocid="cadastro.terms.checkbox"
                      className="mt-0.5 border-white/20 data-[state=checked]:bg-cyan-500 data-[state=checked]:border-cyan-500"
                    />
                  )}
                />
                <Label
                  htmlFor="termos"
                  className="text-xs leading-relaxed cursor-pointer"
                  style={{ color: "rgba(255,255,255,0.4)" }}
                >
                  Li e aceito os{" "}
                  <span style={{ color: "#00D9FF" }}>Termos de Uso</span> e a{" "}
                  <span style={{ color: "#00D9FF" }}>
                    Política de Privacidade
                  </span>
                </Label>
              </div>
              {errors.termos && (
                <p
                  className="text-xs"
                  style={{ color: "#FF6B35" }}
                  data-ocid="cadastro.terms.error_state"
                >
                  {errors.termos.message}
                </p>
              )}

              <Button
                type="submit"
                disabled={isSubmitting}
                data-ocid="cadastro.submit_button"
                className="w-full h-11 font-bold text-white transition-all hover:scale-[1.01]"
                style={{
                  background: "linear-gradient(135deg, #FF6B35, #FF8C42)",
                  border: "none",
                  boxShadow: "0 4px 20px rgba(255,107,53,0.3)",
                }}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Criando conta...
                  </>
                ) : (
                  "Criar Conta"
                )}
              </Button>
            </form>

            <p
              className="text-center text-sm"
              style={{ color: "rgba(255,255,255,0.35)" }}
            >
              Já tem conta?{" "}
              <button
                type="button"
                onClick={() => onNavigate("login")}
                className="font-semibold hover:opacity-80 transition-opacity"
                style={{ color: "#00D9FF" }}
                data-ocid="cadastro.login.link"
              >
                Fazer login
              </button>
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
