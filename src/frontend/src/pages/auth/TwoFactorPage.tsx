import { Button } from "@/components/ui/button";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { Loader2, ShieldCheck } from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

import { useAuthStore } from "../../store/authStore";

const TIMER_DURATION = 60;

interface Props {
  onNavigate: (page: string) => void;
  isRecovery?: boolean;
}

export default function TwoFactorPage({
  onNavigate,
  isRecovery = false,
}: Props) {
  const [code, setCode] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [timer, setTimer] = useState(TIMER_DURATION);
  const [canResend, setCanResend] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const verify2FA = useAuthStore((s) => s.verify2FA);
  const user = useAuthStore((s) => s.user);

  useEffect(() => {
    startTimer();
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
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

  const handleResend = () => {
    if (!canResend) return;
    startTimer();
    setCode("");
    toast.success("Código reenviado!");
  };

  const handleVerify = async () => {
    if (code.length !== 6) {
      toast.error("Digite o código completo de 6 dígitos");
      return;
    }
    setIsLoading(true);
    try {
      if (isRecovery) {
        if (code === "000000") throw new Error("Código inválido");
        await new Promise((r) => setTimeout(r, 600));
        onNavigate("recuperar-senha/nova-senha");
      } else {
        await verify2FA(code);
        const role = useAuthStore.getState().user?.role;
        onNavigate(role === "superAdmin" ? "super-admin" : "dashboard");
      }
    } catch (err: unknown) {
      toast.error(
        err instanceof Error
          ? err.message
          : "Código inválido. Tente novamente.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  const timerPct = (timer / TIMER_DURATION) * 100;
  const circumference = 2 * Math.PI * 20;
  const dashOffset = circumference * (1 - timerPct / 100);

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4 lg:p-8 relative overflow-hidden"
      style={{ background: "#0A0E27" }}
      data-ocid="twofa.dialog"
    >
      <style>{`
        @keyframes tfaGlow {
          0%,100% { box-shadow: 0 0 30px rgba(0,217,255,0.12), 0 0 80px rgba(0,217,255,0.04); }
          50%      { box-shadow: 0 0 50px rgba(0,217,255,0.22), 0 0 100px rgba(0,217,255,0.07); }
        }
        .tfa-card-glow { animation: tfaGlow 4s ease-in-out infinite; }
        .otp-slot-dark input {
          background: rgba(255,255,255,0.05) !important;
          border-color: rgba(0,217,255,0.25) !important;
          color: white !important;
          border-radius: 8px !important;
        }
        .otp-slot-dark input:focus {
          border-color: rgba(0,217,255,0.7) !important;
          box-shadow: 0 0 0 3px rgba(0,217,255,0.1) !important;
        }
      `}</style>

      {/* Ambient glow behind card */}
      <div
        className="absolute pointer-events-none"
        aria-hidden="true"
        style={{
          left: "50%",
          top: "50%",
          transform: "translate(-50%, -50%)",
          width: 600,
          height: 600,
          borderRadius: "50%",
          background:
            "radial-gradient(circle, rgba(0,217,255,0.05) 0%, rgba(255,107,53,0.03) 50%, transparent 70%)",
        }}
      />

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-[500px] relative z-10"
      >
        {/* Lion logo at top */}
        <div className="flex flex-col items-center mb-8">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.6 }}
          >
            <img
              src="/assets/generated/lion-avatar-neon.dim_400x400.png"
              alt="WORKSPACE IA"
              draggable={false}
              style={{
                width: 110,
                height: 110,
                objectFit: "contain",
                filter:
                  "drop-shadow(0 0 18px rgba(255,107,53,0.4)) drop-shadow(0 0 40px rgba(0,217,255,0.2))",
                borderRadius: 12,
              }}
            />
          </motion.div>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="mt-2 text-center"
          >
            <span
              className="text-lg font-black tracking-tight"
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
          </motion.div>
        </div>

        {/* Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.5 }}
          className="tfa-card-glow rounded-2xl p-8 space-y-6"
          style={{
            background: "rgba(15,20,55,0.90)",
            backdropFilter: "blur(20px)",
            border: "1px solid rgba(0,217,255,0.2)",
          }}
        >
          {/* Header */}
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
              style={{
                background: "rgba(0,217,255,0.1)",
                border: "1px solid rgba(0,217,255,0.3)",
              }}
            >
              <ShieldCheck className="w-5 h-5" style={{ color: "#00D9FF" }} />
            </div>
            <div>
              <h1 className="text-xl font-bold" style={{ color: "white" }}>
                {isRecovery
                  ? "Verificar identidade"
                  : "Verificação em 2 etapas"}
              </h1>
              <p className="text-xs" style={{ color: "rgba(255,255,255,0.4)" }}>
                Código enviado para{" "}
                <span style={{ color: "rgba(255,255,255,0.65)" }}>
                  {user?.email ?? "seu e-mail"}
                </span>
              </p>
            </div>
          </div>

          {/* Demo hint */}
          <div
            className="rounded-lg p-3 text-center"
            style={{
              background: "rgba(0,217,255,0.04)",
              border: "1px solid rgba(0,217,255,0.08)",
            }}
          >
            <p className="text-xs" style={{ color: "rgba(255,255,255,0.3)" }}>
              Demo: qualquer código de 6 dígitos (ex:{" "}
              <span
                style={{ color: "rgba(255,255,255,0.55)", fontWeight: 600 }}
              >
                123456
              </span>
              )
            </p>
          </div>

          {/* OTP Input */}
          <div
            className="flex justify-center otp-slot-dark"
            data-ocid="twofa.input"
          >
            <InputOTP
              maxLength={6}
              value={code}
              onChange={setCode}
              onComplete={handleVerify}
            >
              <InputOTPGroup className="gap-2">
                {([0, 1, 2, 3, 4, 5] as const).map((i) => (
                  <InputOTPSlot
                    key={`slot-${i}`}
                    index={i}
                    className="w-12 h-13 text-lg font-bold rounded-lg"
                    style={{
                      background: "rgba(255,255,255,0.05)",
                      borderColor: "rgba(0,217,255,0.25)",
                      color: "white",
                    }}
                  />
                ))}
              </InputOTPGroup>
            </InputOTP>
          </div>

          {/* Timer + resend */}
          <div className="flex flex-col items-center gap-3">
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
                  stroke="rgba(255,255,255,0.08)"
                  strokeWidth="3"
                />
                <circle
                  cx="24"
                  cy="24"
                  r="20"
                  fill="none"
                  stroke={timer <= 10 ? "#FF6B35" : "#00D9FF"}
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={dashOffset}
                  style={{ transition: "stroke-dashoffset 1s linear" }}
                />
              </svg>
              <span
                className="absolute inset-0 flex items-center justify-center text-xs font-bold"
                style={{
                  color: timer <= 10 ? "#FF6B35" : "rgba(255,255,255,0.7)",
                }}
              >
                {String(Math.floor(timer / 60)).padStart(2, "0")}:
                {String(timer % 60).padStart(2, "0")}
              </span>
            </div>
            <button
              type="button"
              onClick={handleResend}
              disabled={!canResend}
              data-ocid="twofa.resend.button"
              className="text-sm transition-opacity"
              style={{
                color: canResend ? "#00D9FF" : "rgba(255,255,255,0.2)",
                cursor: canResend ? "pointer" : "not-allowed",
              }}
            >
              Reenviar código
            </button>
          </div>

          <Button
            onClick={handleVerify}
            disabled={isLoading || code.length !== 6}
            data-ocid="twofa.submit_button"
            className="w-full h-12 font-bold text-white transition-all hover:scale-[1.01] disabled:opacity-40"
            style={{
              background:
                code.length === 6
                  ? "linear-gradient(135deg, #FF6B35, #FF8C42)"
                  : "rgba(255,255,255,0.08)",
              border: "none",
              boxShadow:
                code.length === 6 ? "0 4px 20px rgba(255,107,53,0.3)" : "none",
            }}
          >
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Verificando...
              </>
            ) : (
              "Verificar"
            )}
          </Button>
        </motion.div>

        <div className="text-center mt-4">
          <button
            type="button"
            onClick={() => onNavigate("login")}
            className="text-sm transition-opacity hover:opacity-80"
            style={{ color: "rgba(255,255,255,0.4)" }}
            data-ocid="twofa.back.link"
          >
            ← Voltar ao login
          </button>
        </div>
      </motion.div>
    </div>
  );
}
