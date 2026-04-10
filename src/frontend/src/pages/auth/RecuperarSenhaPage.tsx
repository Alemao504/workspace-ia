import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { Label } from "@/components/ui/label";
import { Eye, EyeOff, Loader2, Mail, ShieldCheck } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { PasswordStrengthMeter } from "../../components/auth/PasswordStrengthMeter";
import { useAuthStore } from "../../store/authStore";

type RecoveryStep = "email" | "code" | "nova-senha";

interface Props {
  onNavigate: (page: string) => void;
  initialStep?: RecoveryStep;
}

const TIMER_DURATION = 60;

function StepLion({
  expression,
}: { expression: "thinking" | "focused" | "happy" }) {
  const animMap = {
    thinking: "lion-rec-breathe",
    focused: "lion-rec-breathe",
    happy: "lion-rec-jump",
  };
  return (
    <>
      <style>{`
        @keyframes lion-rec-breathe { 0%,100%{transform:translateY(0);} 50%{transform:translateY(-8px);} }
        @keyframes lion-rec-jump { 0%,100%{transform:translateY(0) scale(1);} 35%{transform:translateY(-18px) scale(1.05);} 65%{transform:translateY(-6px) scale(1.02);} }
        @keyframes lion-rec-entrance { 0%{transform:scale(0.85) translateY(10px);opacity:0;} 100%{transform:scale(1) translateY(0);opacity:1;} }
        .lion-rec-entrance { animation: lion-rec-entrance 0.6s cubic-bezier(0.34,1.56,0.64,1) forwards; }
        .lion-rec-breathe  { animation: lion-rec-breathe 3.5s ease-in-out infinite; }
        .lion-rec-jump     { animation: lion-rec-jump 0.7s ease-in-out; }
      `}</style>
      <div className="flex justify-center mb-4">
        <div
          className={`lion-rec-entrance ${animMap[expression]}`}
          style={{ filter: "drop-shadow(0 0 20px rgba(255,107,53,0.4))" }}
        >
          <img
            src="/assets/generated/lion-avatar-neon.dim_400x400.png"
            alt="WORKSPACE IA"
            draggable="false"
            style={{
              width: 100,
              height: 100,
              objectFit: "contain",
              borderRadius: 10,
            }}
          />
        </div>
      </div>
    </>
  );
}

function StepEmail({ onNext }: { onNext: (email: string) => void }) {
  const setRecoveryEmail = useAuthStore((s) => s.setRecoveryEmail);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<{ email: string }>();
  const onSubmit = async (data: { email: string }) => {
    await new Promise((r) => setTimeout(r, 600));
    setRecoveryEmail(data.email);
    onNext(data.email);
  };
  return (
    <motion.div
      key="email"
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="space-y-5"
    >
      <StepLion expression="thinking" />
      <div>
        <h1 className="text-2xl font-bold" style={{ color: "#1e1b4b" }}>
          Recuperar senha
        </h1>
        <p className="text-sm mt-1" style={{ color: "#9ca3af" }}>
          Informe seu e-mail para receber o código
        </p>
      </div>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="space-y-1.5">
          <Label
            htmlFor="recovery-email"
            className="text-xs uppercase tracking-wide"
            style={{ color: "#6b7280" }}
          >
            E-mail
          </Label>
          <div className="relative">
            <Mail
              className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4"
              style={{ color: "#9ca3af" }}
            />
            <Input
              id="recovery-email"
              type="email"
              placeholder="seu@email.com.br"
              data-ocid="recovery.email.input"
              {...register("email", {
                required: "E-mail obrigatório",
                pattern: {
                  value: /^[^@]+@[^@]+\.[^@]+$/,
                  message: "E-mail inválido",
                },
              })}
              className="pl-10 bg-white border-gray-200 text-gray-800 placeholder:text-gray-300 h-11 focus:border-pink-400"
            />
          </div>
          {errors.email && (
            <p
              className="text-red-500 text-xs"
              data-ocid="recovery.email.error_state"
            >
              {errors.email.message}
            </p>
          )}
        </div>
        <Button
          type="submit"
          disabled={isSubmitting}
          data-ocid="recovery.send_code.button"
          className="w-full h-11 font-semibold text-white"
          style={{
            background: "linear-gradient(135deg, #ec4899, #8b5cf6)",
            border: "none",
          }}
        >
          {isSubmitting ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Enviando...
            </>
          ) : (
            "Enviar código"
          )}
        </Button>
      </form>
    </motion.div>
  );
}

function StepCode({ email, onNext }: { email: string; onNext: () => void }) {
  const [code, setCode] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [timer, setTimer] = useState(TIMER_DURATION);
  const [canResend, setCanResend] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    startTimer();
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const startTimer = () => {
    setTimer(TIMER_DURATION);
    setCanResend(false);
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setTimer((t) => {
        if (t <= 1) {
          clearInterval(timerRef.current!);
          setCanResend(true);
          return 0;
        }
        return t - 1;
      });
    }, 1000);
  };

  const handleVerify = async () => {
    if (code.length !== 6) return;
    setIsLoading(true);
    try {
      await new Promise((r) => setTimeout(r, 600));
      if (code === "000000") throw new Error("Código inválido");
      onNext();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Código inválido.");
    } finally {
      setIsLoading(false);
    }
  };

  const circumference = 2 * Math.PI * 20;
  const dashOffset = circumference * (1 - timer / TIMER_DURATION);

  return (
    <motion.div
      key="code"
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="space-y-6"
    >
      <StepLion expression="focused" />
      <div>
        <h1 className="text-2xl font-bold" style={{ color: "#1e1b4b" }}>
          Verificar código
        </h1>
        <p className="text-sm mt-1" style={{ color: "#9ca3af" }}>
          Código enviado para <span style={{ color: "#6b7280" }}>{email}</span>
        </p>
      </div>
      <div className="flex justify-center" data-ocid="recovery.code.input">
        <InputOTP
          maxLength={6}
          value={code}
          onChange={setCode}
          onComplete={handleVerify}
        >
          <InputOTPGroup className="gap-2">
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <InputOTPSlot
                key={i}
                index={i}
                className="w-11 h-12 text-lg font-bold bg-white border-gray-200 text-gray-800 rounded-lg"
              />
            ))}
          </InputOTPGroup>
        </InputOTP>
      </div>
      <div className="flex flex-col items-center gap-2">
        <div className="relative w-12 h-12">
          <svg
            className="w-12 h-12 -rotate-90"
            viewBox="0 0 48 48"
            aria-hidden="true"
          >
            <circle
              cx="24"
              cy="24"
              r="20"
              fill="none"
              stroke="#f3f4f6"
              strokeWidth="3"
            />
            <circle
              cx="24"
              cy="24"
              r="20"
              fill="none"
              stroke={timer <= 10 ? "#ef4444" : "#ec4899"}
              strokeWidth="3"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              style={{ transition: "stroke-dashoffset 1s linear" }}
            />
          </svg>
          <span
            className={`absolute inset-0 flex items-center justify-center text-xs font-bold ${timer <= 10 ? "text-red-500" : "text-gray-600"}`}
          >
            {String(Math.floor(timer / 60)).padStart(2, "0")}:
            {String(timer % 60).padStart(2, "0")}
          </span>
        </div>
        <button
          type="button"
          onClick={() => {
            if (!canResend) return;
            startTimer();
            setCode("");
            toast.success("Código reenviado!");
          }}
          disabled={!canResend}
          data-ocid="recovery.resend.button"
          className={`text-sm ${canResend ? "text-pink-500 hover:text-pink-400" : "text-gray-300 cursor-not-allowed"}`}
        >
          Reenviar código
        </button>
      </div>
      <Button
        onClick={handleVerify}
        disabled={isLoading || code.length !== 6}
        data-ocid="recovery.verify.button"
        className="w-full h-11 font-semibold text-white"
        style={{
          background: "linear-gradient(135deg, #ec4899, #8b5cf6)",
          border: "none",
        }}
      >
        {isLoading ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Verificando...
          </>
        ) : (
          "Verificar código"
        )}
      </Button>
    </motion.div>
  );
}

function StepNovaSenha({ onSuccess }: { onSuccess: () => void }) {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<{ password: string; confirmPassword: string }>();
  const password = watch("password") ?? "";
  const onSubmit = async () => {
    await new Promise((r) => setTimeout(r, 700));
    toast.success("Senha redefinida com sucesso!");
    onSuccess();
  };

  return (
    <motion.div
      key="nova-senha"
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="space-y-5"
    >
      <StepLion expression="happy" />
      <div>
        <h1 className="text-2xl font-bold" style={{ color: "#1e1b4b" }}>
          Nova senha
        </h1>
        <p className="text-sm mt-1" style={{ color: "#9ca3af" }}>
          Escolha uma senha segura
        </p>
      </div>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="space-y-1.5">
          <Label
            htmlFor="new-password"
            className="text-xs uppercase tracking-wide"
            style={{ color: "#6b7280" }}
          >
            Nova senha
          </Label>
          <div className="relative">
            <Input
              id="new-password"
              type={showPassword ? "text" : "password"}
              placeholder="Mínimo 6 caracteres"
              data-ocid="recovery.new_password.input"
              {...register("password", {
                required: "Senha obrigatória",
                minLength: { value: 6, message: "Mínimo 6 caracteres" },
              })}
              className="pr-10 bg-white border-gray-200 text-gray-800 placeholder:text-gray-300 h-11 focus:border-pink-400"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2"
              style={{ color: "#9ca3af" }}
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
            <p className="text-red-500 text-xs">{errors.password.message}</p>
          )}
        </div>
        <div className="space-y-1.5">
          <Label
            htmlFor="confirm-new-password"
            className="text-xs uppercase tracking-wide"
            style={{ color: "#6b7280" }}
          >
            Confirmar nova senha
          </Label>
          <div className="relative">
            <Input
              id="confirm-new-password"
              type={showConfirm ? "text" : "password"}
              placeholder="Repita sua nova senha"
              data-ocid="recovery.confirm_password.input"
              {...register("confirmPassword", {
                required: "Obrigatório",
                validate: (v) => v === password || "Senhas não coincidem",
              })}
              className="pr-10 bg-white border-gray-200 text-gray-800 placeholder:text-gray-300 h-11 focus:border-pink-400"
            />
            <button
              type="button"
              onClick={() => setShowConfirm(!showConfirm)}
              className="absolute right-3 top-1/2 -translate-y-1/2"
              style={{ color: "#9ca3af" }}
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
              className="text-red-500 text-xs"
              data-ocid="recovery.confirm_password.error_state"
            >
              {errors.confirmPassword.message}
            </p>
          )}
        </div>
        <Button
          type="submit"
          disabled={isSubmitting}
          data-ocid="recovery.reset_password.button"
          className="w-full h-11 font-semibold text-white"
          style={{
            background: "linear-gradient(135deg, #10b981, #059669)",
            border: "none",
          }}
        >
          {isSubmitting ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Salvando...
            </>
          ) : (
            <>
              <ShieldCheck className="mr-2 h-4 w-4" />
              Redefinir Senha
            </>
          )}
        </Button>
      </form>
    </motion.div>
  );
}

export default function RecuperarSenhaPage({
  onNavigate,
  initialStep = "email",
}: Props) {
  const [step, setStep] = useState<RecoveryStep>(initialStep);
  const [email, setEmail] = useState("");
  const stepNumbers: Record<RecoveryStep, number> = {
    email: 1,
    code: 2,
    "nova-senha": 3,
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center p-6"
      style={{
        background:
          "linear-gradient(135deg, #fdf2f8 0%, #fce7f3 40%, #ede9fe 100%)",
      }}
    >
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-[400px] space-y-6"
        data-ocid="recovery.dialog"
      >
        {/* Progress */}
        <div className="flex items-center justify-center gap-2">
          {(["email", "code", "nova-senha"] as RecoveryStep[]).map((s, idx) => (
            <div key={s} className="flex items-center">
              <div
                className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                  stepNumbers[step] > idx + 1
                    ? "bg-emerald-500 text-white"
                    : stepNumbers[step] === idx + 1
                      ? "text-white"
                      : "text-gray-400"
                }`}
                style={{
                  background:
                    stepNumbers[step] === idx + 1
                      ? "linear-gradient(135deg,#ec4899,#8b5cf6)"
                      : stepNumbers[step] > idx + 1
                        ? undefined
                        : "#f3f4f6",
                }}
              >
                {stepNumbers[step] > idx + 1 ? "✓" : idx + 1}
              </div>
              {idx < 2 && (
                <div
                  className={`w-8 h-0.5 transition-all ${stepNumbers[step] > idx + 1 ? "bg-emerald-500" : "bg-gray-200"}`}
                />
              )}
            </div>
          ))}
        </div>

        <div
          className="rounded-2xl p-8"
          style={{
            background: "rgba(255,255,255,0.75)",
            backdropFilter: "blur(12px)",
            border: "1px solid rgba(236,72,153,0.15)",
            boxShadow: "0 4px 30px rgba(139,92,246,0.08)",
          }}
        >
          <AnimatePresence mode="wait">
            {step === "email" && (
              <StepEmail
                onNext={(e) => {
                  setEmail(e);
                  setStep("code");
                }}
              />
            )}
            {step === "code" && (
              <StepCode email={email} onNext={() => setStep("nova-senha")} />
            )}
            {step === "nova-senha" && (
              <StepNovaSenha onSuccess={() => onNavigate("login")} />
            )}
          </AnimatePresence>
        </div>

        <p className="text-center">
          <button
            type="button"
            onClick={() => onNavigate("login")}
            className="text-sm transition-colors"
            style={{ color: "#9ca3af" }}
            data-ocid="recovery.back.link"
          >
            ← Voltar ao login
          </button>
        </p>
      </motion.div>
    </div>
  );
}
