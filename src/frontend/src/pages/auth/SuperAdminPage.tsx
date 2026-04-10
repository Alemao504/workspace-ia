import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Activity,
  BookOpen,
  Brain,
  ChevronRight,
  LayoutDashboard,
  LogOut,
  Package,
  Settings,
  ShieldCheck,
  Users,
  Zap,
} from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { useAuthStore } from "../../store/authStore";

const TYPING_TEXT =
  "Bem-vindo de volta, Paulo! 🎉 O sistema está operando perfeitamente. Você tem acesso total ao WORKSPACE IA. Como posso ajudá-lo hoje?";

const SYSTEM_CARDS = [
  {
    label: "Usuários ativos",
    value: "24",
    icon: Users,
    color: "text-blue-400",
    bg: "bg-blue-500/10 border-blue-500/20",
  },
  {
    label: "Módulos disponíveis",
    value: "56",
    icon: Package,
    color: "text-emerald-400",
    bg: "bg-emerald-500/10 border-emerald-500/20",
  },
  {
    label: "Status do sistema",
    value: "Online",
    icon: Activity,
    color: "text-green-400",
    bg: "bg-green-500/10 border-green-500/20",
  },
  {
    label: "Última atualização",
    value: "Hoje",
    icon: Zap,
    color: "text-yellow-400",
    bg: "bg-yellow-500/10 border-yellow-500/20",
  },
];

const QUICK_LINKS = [
  { label: "Ir para Dashboard", icon: LayoutDashboard, page: "dashboard" },
  { label: "Painel Master", icon: ShieldCheck, page: "dashboard" },
  { label: "Centro de Conhecimento", icon: BookOpen, page: "dashboard" },
  { label: "Configurações", icon: Settings, page: "dashboard" },
  { label: "Gestão de IA", icon: Brain, page: "dashboard" },
];

export default function SuperAdminPage({
  onNavigate,
}: {
  onNavigate: (page: string) => void;
}) {
  const [typedText, setTypedText] = useState("");
  const logout = useAuthStore((s) => s.logout);
  const user = useAuthStore((s) => s.user);

  useEffect(() => {
    let i = 0;
    const interval = setInterval(() => {
      if (i < TYPING_TEXT.length) {
        setTypedText(TYPING_TEXT.slice(0, i + 1));
        i++;
      } else {
        clearInterval(interval);
      }
    }, 35);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-[oklch(0.09_0.02_245)] p-8">
      <div className="max-w-5xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold text-lg"
              style={{
                background:
                  "linear-gradient(135deg, oklch(0.55 0.15 245), oklch(0.45 0.18 255))",
              }}
            >
              C
            </div>
            <div>
              <div className="text-white font-bold text-lg">WORKSPACE IA</div>
              <div className="text-white/40 text-xs">Painel Super Admin</div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Badge
              className="bg-emerald-500/15 text-emerald-400 border-emerald-500/30 gap-1.5"
              variant="outline"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Super Admin
            </Badge>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                logout();
                onNavigate("login");
              }}
              data-ocid="superadmin.logout.button"
              className="text-white/40 hover:text-white gap-2"
            >
              <LogOut className="w-4 h-4" />
              Sair
            </Button>
          </div>
        </div>

        {/* Daial Avatar + Greeting */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="flex flex-col items-center gap-6"
        >
          <motion.div
            animate={{ y: [-6, 6, -6] }}
            transition={{
              duration: 4,
              repeat: Number.POSITIVE_INFINITY,
              ease: "easeInOut",
            }}
            className="relative"
          >
            <img
              src="/assets/lion-logo.png"
              alt="WORKSPACE IA"
              className="w-32 h-32 object-contain"
              style={{
                filter:
                  "drop-shadow(0 0 40px rgba(255,107,53,0.4)) drop-shadow(0 0 80px rgba(0,217,255,0.2))",
                borderRadius: 12,
              }}
            />
            {/* Halo effect */}
            <div
              className="absolute inset-0 rounded-full opacity-30"
              style={{
                background:
                  "radial-gradient(circle, oklch(0.6 0.15 280 / 0.3) 0%, transparent 70%)",
                filter: "blur(20px)",
                transform: "scaleX(1.3) scaleY(0.5) translateY(60%)",
              }}
            />
          </motion.div>

          {/* Speech bubble */}
          <div
            className="max-w-[580px] rounded-2xl rounded-t-sm p-5 relative text-center"
            style={{
              background: "oklch(0.15 0.04 245)",
              border: "1px solid oklch(0.25 0.06 245)",
            }}
          >
            <div className="absolute -top-2 left-1/2 -translate-x-1/2 w-4 h-4 rotate-45 bg-[oklch(0.15_0.04_245)] border-l border-t border-[oklch(0.25_0.06_245)]" />
            <p className="text-white/90 text-base leading-relaxed">
              {typedText}
              {typedText.length < TYPING_TEXT.length && (
                <span className="inline-block w-0.5 h-4 bg-blue-400 ml-0.5 animate-pulse" />
              )}
            </p>
          </div>
        </motion.div>

        {/* System Overview Cards */}
        <div className="grid grid-cols-4 gap-4">
          {SYSTEM_CARDS.map((card, idx) => (
            <motion.div
              key={card.label}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 + idx * 0.08 }}
            >
              <Card
                className={`border ${card.bg}`}
                style={{ background: "oklch(0.13 0.03 245)" }}
                data-ocid={`superadmin.stat.card.${idx + 1}`}
              >
                <CardContent className="p-5">
                  <div className="flex items-center justify-between mb-3">
                    <card.icon className={`w-5 h-5 ${card.color}`} />
                    <span className={`text-2xl font-bold ${card.color}`}>
                      {card.value}
                    </span>
                  </div>
                  <p className="text-white/50 text-xs">{card.label}</p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* Quick Access */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <h2 className="text-white/60 text-xs uppercase tracking-widest mb-4">
            Acesso rápido
          </h2>
          <div className="grid grid-cols-5 gap-3">
            {QUICK_LINKS.map((link, idx) => (
              <button
                key={link.label}
                type="button"
                onClick={() => onNavigate(link.page)}
                data-ocid={`superadmin.quick_link.${idx + 1}`}
                className="group p-4 rounded-xl border transition-all text-center space-y-2 hover:border-blue-500/40"
                style={{
                  background: "oklch(0.13 0.03 245)",
                  border: "1px solid oklch(0.22 0.04 245)",
                }}
              >
                <div className="w-9 h-9 rounded-lg bg-white/5 group-hover:bg-blue-500/15 flex items-center justify-center mx-auto transition-colors">
                  <link.icon className="w-4 h-4 text-white/50 group-hover:text-blue-400 transition-colors" />
                </div>
                <p className="text-white/60 group-hover:text-white/90 text-xs font-medium transition-colors">
                  {link.label}
                </p>
                <ChevronRight className="w-3 h-3 text-white/20 group-hover:text-blue-400 mx-auto transition-colors" />
              </button>
            ))}
          </div>
        </motion.div>

        {/* Greeting */}
        <div className="text-center">
          <p className="text-white/20 text-sm">
            Logado como{" "}
            <span className="text-white/50">
              {user?.email ?? "superadmin@contafacil.com.br"}
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}
