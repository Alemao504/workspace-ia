import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Eye, EyeOff, Loader2, Lock, Mail } from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { useAuthStore } from "../../store/authStore";

interface FormData {
  email: string;
  password: string;
  rememberMe: boolean;
}

// Floating particle data — static positions to avoid re-render noise
const PARTICLES = [
  { id: "p1", x: "8%", y: "15%", color: "#FF6B35", size: 3, delay: 0, dur: 4 },
  {
    id: "p2",
    x: "18%",
    y: "72%",
    color: "#00D9FF",
    size: 2,
    delay: 0.8,
    dur: 5,
  },
  {
    id: "p3",
    x: "28%",
    y: "40%",
    color: "#FF8C42",
    size: 4,
    delay: 1.5,
    dur: 3.5,
  },
  {
    id: "p4",
    x: "45%",
    y: "85%",
    color: "#1A6BC8",
    size: 2,
    delay: 2.1,
    dur: 4.5,
  },
  {
    id: "p5",
    x: "62%",
    y: "22%",
    color: "#FF6B35",
    size: 3,
    delay: 0.4,
    dur: 5.5,
  },
  {
    id: "p6",
    x: "75%",
    y: "60%",
    color: "#00D9FF",
    size: 2,
    delay: 1.2,
    dur: 3.8,
  },
  {
    id: "p7",
    x: "88%",
    y: "35%",
    color: "#FF8C42",
    size: 4,
    delay: 2.5,
    dur: 4.2,
  },
  {
    id: "p8",
    x: "92%",
    y: "78%",
    color: "#1A6BC8",
    size: 2,
    delay: 0.7,
    dur: 5,
  },
  {
    id: "p9",
    x: "52%",
    y: "50%",
    color: "#FF6B35",
    size: 2,
    delay: 3.1,
    dur: 4,
  },
  {
    id: "p10",
    x: "35%",
    y: "10%",
    color: "#00D9FF",
    size: 3,
    delay: 1.8,
    dur: 3.2,
  },
  {
    id: "p11",
    x: "12%",
    y: "90%",
    color: "#FF8C42",
    size: 2,
    delay: 2.8,
    dur: 4.8,
  },
  {
    id: "p12",
    x: "70%",
    y: "8%",
    color: "#1A6BC8",
    size: 3,
    delay: 0.3,
    dur: 6,
  },
];

export default function LoginPage({
  onNavigate,
}: { onNavigate: (page: string) => void }) {
  const [showPassword, setShowPassword] = useState(false);
  const login = useAuthStore((s) => s.login);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormData>();

  // Draw circuit grid on canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const W = canvas.offsetWidth;
    const H = canvas.offsetHeight;
    canvas.width = W;
    canvas.height = H;

    ctx.clearRect(0, 0, W, H);
    ctx.strokeStyle = "rgba(0,217,255,0.04)";
    ctx.lineWidth = 1;
    const step = 40;
    for (let x = 0; x < W; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, H);
      ctx.stroke();
    }
    for (let y = 0; y < H; y += step) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }
    // Diagonal accent
    ctx.strokeStyle = "rgba(255,107,53,0.03)";
    for (let d = -H; d < W + H; d += 120) {
      ctx.beginPath();
      ctx.moveTo(d, 0);
      ctx.lineTo(d + H, H);
      ctx.stroke();
    }
  }, []);

  const onSubmit = async (data: FormData) => {
    try {
      await login(data.email, data.password);
      const user = useAuthStore.getState().user;
      if (user?.role === "superAdmin") {
        onNavigate("super-admin");
      } else {
        onNavigate("2fa");
      }
    } catch {
      toast.error("Credenciais inválidas. Verifique seu e-mail e senha.");
    }
  };

  return (
    <div
      className="min-h-screen flex flex-col lg:flex-row overflow-hidden relative"
      style={{ background: "#0A0E27" }}
      data-ocid="login.page"
    >
      <style>{`
        @keyframes particleDrift {
          0%   { transform: translateY(0px) scale(1); opacity: 0.7; }
          50%  { transform: translateY(-18px) scale(1.3); opacity: 0.4; }
          100% { transform: translateY(0px) scale(1); opacity: 0.7; }
        }
        .particle-drift { animation: particleDrift var(--dur, 4s) ease-in-out var(--delay, 0s) infinite; }
        @keyframes loginGlow {
          0%,100% { box-shadow: 0 0 30px rgba(0,217,255,0.15), 0 0 80px rgba(0,217,255,0.05); }
          50%      { box-shadow: 0 0 50px rgba(0,217,255,0.25), 0 0 100px rgba(0,217,255,0.08); }
        }
        .card-glow { animation: loginGlow 4s ease-in-out infinite; }
        @keyframes lionFloat {
          0%,100% { transform: translateY(0px); }
          50%      { transform: translateY(-10px); }
        }
        .lion-float { animation: lionFloat 5s ease-in-out infinite; }
        .cyber-input {
          background: rgba(255,255,255,0.04) !important;
          border: 1px solid rgba(0,217,255,0.2) !important;
          color: white !important;
          transition: border-color 0.2s, box-shadow 0.2s;
        }
        .cyber-input:focus {
          border-color: rgba(0,217,255,0.6) !important;
          box-shadow: 0 0 0 3px rgba(0,217,255,0.08) !important;
          outline: none !important;
        }
        .cyber-input::placeholder { color: rgba(255,255,255,0.25) !important; }
      `}</style>

      {/* Full-page circuit canvas */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full pointer-events-none"
      />

      {/* Floating particles */}
      <div
        className="absolute inset-0 pointer-events-none overflow-hidden"
        aria-hidden="true"
      >
        {PARTICLES.map((p) => (
          <span
            key={p.id}
            className="absolute rounded-sm particle-drift"
            style={
              {
                left: p.x,
                top: p.y,
                width: p.size,
                height: p.size,
                background: p.color,
                boxShadow: `0 0 ${p.size * 3}px ${p.color}`,
                "--dur": `${p.dur}s`,
                "--delay": `${p.delay}s`,
              } as React.CSSProperties
            }
          />
        ))}
      </div>

      {/* Radial glow behind lion */}
      <div
        className="absolute pointer-events-none"
        aria-hidden="true"
        style={{
          left: "30%",
          top: "50%",
          transform: "translate(-50%, -50%)",
          width: 500,
          height: 500,
          borderRadius: "50%",
          background:
            "radial-gradient(circle, rgba(255,107,53,0.08) 0%, rgba(0,217,255,0.05) 50%, transparent 70%)",
        }}
      />

      {/* LEFT panel — lion + branding */}
      <motion.div
        initial={{ opacity: 0, x: -40 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.8, ease: [0.25, 0.46, 0.45, 0.94] }}
        className="relative z-10 flex flex-col items-center justify-center
          w-full lg:w-[58%]
          py-10 lg:py-0
          px-6"
      >
        {/* Branding text above lion */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.6 }}
          className="text-center mb-4"
        >
          <div className="flex items-center justify-center gap-3 mb-1">
            <div
              className="text-3xl lg:text-4xl font-black tracking-tight"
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
            </div>
          </div>
          <p
            className="text-sm"
            style={{ color: "rgba(255,255,255,0.4)", letterSpacing: "0.08em" }}
          >
            Sistema de Gestão Contábil Inteligente
          </p>
        </motion.div>

        {/* Lion logo — neon maze lion image */}
        <motion.div
          className="lion-float"
          initial={{ opacity: 0, scale: 0.85 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{
            delay: 0.5,
            duration: 0.9,
            ease: [0.34, 1.56, 0.64, 1],
          }}
        >
          <img
            src="/assets/generated/lion-avatar-neon.dim_400x400.png"
            alt="WORKSPACE IA"
            draggable={false}
            className="select-none"
            style={{
              width: "min(400px, 88vw)",
              maxWidth: 420,
              height: "auto",
              objectFit: "contain",
              filter:
                "drop-shadow(0 0 32px rgba(255,107,53,0.4)) drop-shadow(0 0 80px rgba(0,217,255,0.2))",
              borderRadius: 16,
            }}
          />
        </motion.div>

        {/* Stats row */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.1, duration: 0.5 }}
          className="flex items-center gap-6 mt-4"
        >
          {[
            { label: "IBS/CBS 2026", color: "#FF6B35" },
            { label: "Simples Nacional", color: "#00D9FF" },
            { label: "eSocial & SPED", color: "#FF8C42" },
          ].map((tag) => (
            <span
              key={tag.label}
              className="text-[11px] font-medium px-2.5 py-1 rounded-full"
              style={{
                color: tag.color,
                border: `1px solid ${tag.color}40`,
                background: `${tag.color}10`,
              }}
            >
              {tag.label}
            </span>
          ))}
        </motion.div>
      </motion.div>

      {/* RIGHT panel — login form */}
      <div
        className="relative z-10 flex items-center justify-center
        w-full lg:w-[42%]
        px-6 pb-10 pt-4 lg:py-0"
      >
        <motion.div
          initial={{ opacity: 0, x: 40 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.7, delay: 0.2, ease: "easeOut" }}
          className="w-full max-w-[400px]"
        >
          <div
            className="card-glow rounded-2xl p-8 space-y-6"
            style={{
              background: "rgba(15,20,55,0.88)",
              backdropFilter: "blur(20px)",
              border: "1px solid rgba(0,217,255,0.2)",
            }}
          >
            {/* Card header */}
            <div className="text-center space-y-1">
              <h1 className="text-2xl font-bold" style={{ color: "white" }}>
                Acesse sua conta
              </h1>
              <p className="text-sm" style={{ color: "rgba(255,255,255,0.4)" }}>
                WORKSPACE IA — Contabilidade Inteligente
              </p>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              {/* Email */}
              <div className="space-y-1.5">
                <Label
                  htmlFor="email"
                  className="text-xs font-medium uppercase tracking-widest"
                  style={{ color: "rgba(255,255,255,0.5)" }}
                >
                  Endereço de e-mail
                </Label>
                <div className="relative">
                  <Mail
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4"
                    style={{ color: "rgba(0,217,255,0.5)" }}
                  />
                  <Input
                    id="email"
                    type="email"
                    placeholder="seu@email.com.br"
                    autoComplete="email"
                    data-ocid="login.input"
                    className="pl-10 h-11 cyber-input"
                    {...register("email", {
                      required: "E-mail obrigatório",
                      pattern: {
                        value: /^[^@]+@[^@]+\.[^@]+$/,
                        message: "E-mail inválido",
                      },
                    })}
                  />
                </div>
                {errors.email && (
                  <p
                    className="text-xs"
                    style={{ color: "#FF6B35" }}
                    data-ocid="login.error_state"
                  >
                    {errors.email.message}
                  </p>
                )}
              </div>

              {/* Password */}
              <div className="space-y-1.5">
                <Label
                  htmlFor="password"
                  className="text-xs font-medium uppercase tracking-widest"
                  style={{ color: "rgba(255,255,255,0.5)" }}
                >
                  Senha
                </Label>
                <div className="relative">
                  <Lock
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4"
                    style={{ color: "rgba(0,217,255,0.5)" }}
                  />
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="••••••••"
                    autoComplete="current-password"
                    data-ocid="login.password_input"
                    className="pl-10 pr-10 h-11 cyber-input"
                    {...register("password", { required: "Senha obrigatória" })}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 transition-opacity hover:opacity-80"
                    style={{ color: "rgba(255,255,255,0.35)" }}
                    aria-label={
                      showPassword ? "Ocultar senha" : "Mostrar senha"
                    }
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
                {errors.password && (
                  <p className="text-xs" style={{ color: "#FF6B35" }}>
                    {errors.password.message}
                  </p>
                )}
              </div>

              {/* Remember + forgot */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Checkbox
                    id="rememberMe"
                    data-ocid="login.remember_me.checkbox"
                    className="border-white/20 data-[state=checked]:bg-cyan-500 data-[state=checked]:border-cyan-500"
                  />
                  <Label
                    htmlFor="rememberMe"
                    className="text-sm cursor-pointer"
                    style={{ color: "rgba(255,255,255,0.45)" }}
                  >
                    Lembrar de mim
                  </Label>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate("recuperar-senha")}
                  className="text-sm font-medium transition-opacity hover:opacity-80"
                  style={{ color: "#00D9FF" }}
                  data-ocid="login.forgot_password.link"
                >
                  Esqueci a senha
                </button>
              </div>

              {/* Submit */}
              <Button
                type="submit"
                disabled={isSubmitting}
                data-ocid="login.submit_button"
                className="w-full h-12 font-bold text-white tracking-wide transition-all hover:scale-[1.01]"
                style={{
                  background: "linear-gradient(135deg, #FF6B35, #FF8C42)",
                  border: "none",
                  boxShadow: "0 4px 20px rgba(255,107,53,0.35)",
                }}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Entrando...
                  </>
                ) : (
                  "Entrar"
                )}
              </Button>

              {/* Divider */}
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <span
                    className="w-full border-t"
                    style={{ borderColor: "rgba(255,255,255,0.08)" }}
                  />
                </div>
                <div className="relative flex justify-center text-xs">
                  <span
                    className="px-3 text-xs"
                    style={{
                      background: "rgba(15,20,55,0.88)",
                      color: "rgba(255,255,255,0.25)",
                    }}
                  >
                    ou continue com
                  </span>
                </div>
              </div>

              {/* Google */}
              <button
                type="button"
                data-ocid="login.google.button"
                className="w-full h-11 flex items-center justify-center gap-3 rounded-lg font-medium text-sm transition-all hover:opacity-80"
                style={{
                  background: "rgba(255,255,255,0.05)",
                  border: "1px solid rgba(255,255,255,0.12)",
                  color: "rgba(255,255,255,0.7)",
                }}
                onClick={() =>
                  toast.info("Login com Google disponível em breve")
                }
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    fill="#4285F4"
                  />
                  <path
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    fill="#34A853"
                  />
                  <path
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                    fill="#FBBC05"
                  />
                  <path
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                    fill="#EA4335"
                  />
                </svg>
                Continuar com Google
              </button>
            </form>

            <p
              className="text-center text-sm"
              style={{ color: "rgba(255,255,255,0.35)" }}
            >
              Não tem conta?{" "}
              <button
                type="button"
                onClick={() => onNavigate("cadastro")}
                className="font-semibold transition-opacity hover:opacity-80"
                style={{ color: "#00D9FF" }}
                data-ocid="login.register.link"
              >
                Criar conta
              </button>
            </p>

            {/* Demo hint */}
            <div
              className="rounded-lg p-3 text-center"
              style={{
                background: "rgba(0,217,255,0.04)",
                border: "1px solid rgba(0,217,255,0.08)",
              }}
            >
              <p className="text-xs" style={{ color: "rgba(255,255,255,0.3)" }}>
                Demo:{" "}
                <span style={{ color: "rgba(255,255,255,0.5)" }}>
                  contador@demo.com.br
                </span>{" "}
                ·{" "}
                <span style={{ color: "rgba(255,255,255,0.5)" }}>
                  Conta2026!
                </span>
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
