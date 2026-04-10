import {
  Bell,
  BookOpen,
  Bot,
  CreditCard,
  GraduationCap,
  HelpCircle,
  Monitor,
  Moon,
  Music,
  Music2,
  Play,
  Search,
  ShoppingCart,
  Star,
  Sun,
  Ticket,
  User,
  Volume2,
  VolumeX,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { type PageType, useAppContext } from "../contexts/AppContext";
import { useAudio } from "../contexts/AudioContext";
import { useTheme } from "../contexts/ThemeContext";
import { useListarAlertas } from "../hooks/useQueries";

interface TopBarProps {
  onOpenChat: () => void;
  onOpenNotificacoes?: () => void;
}

export default function TopBar({
  onOpenChat,
  onOpenNotificacoes,
}: TopBarProps) {
  const { data: alertas } = useListarAlertas();
  const { setCurrentPage } = useAppContext();
  const { toggleTheme, isDark } = useTheme();
  const alertasNaoResolvidos = alertas?.filter((a) => !a.resolvido).length ?? 0;
  const totalNotif = alertasNaoResolvidos + 5;
  const [showVolumeSlider, setShowVolumeSlider] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);

  const { isPlaying, toggleMusic, setMusicVolume, settings } = useAudio();

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (
        profileRef.current &&
        !profileRef.current.contains(e.target as Node)
      ) {
        setShowProfileMenu(false);
      }
    }
    if (showProfileMenu) document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [showProfileMenu]);

  const profileMenuItems: {
    label: string;
    icon: React.FC<{ className?: string }>;
    page?: PageType;
    href?: string;
  }[] = [
    { label: "Minha Conta", icon: User },
    { label: "YouTube", icon: Play, href: "https://youtube.com" },
    { label: "Solicitar Treinamento", icon: GraduationCap },
    { label: "ProAcademy", icon: BookOpen },
    { label: "Satisfação", icon: Star },
    { label: "Suporte via Ticket", icon: Ticket },
    { label: "Meu Plano", icon: CreditCard, page: "planos" },
    { label: "Backup", icon: Monitor, page: "backup" },
    { label: "Projetos Remoto", icon: Monitor, page: "painelRemoto" },
    { label: "Comprar Serviços", icon: ShoppingCart },
  ];

  return (
    <header className="no-print h-16 bg-card border-b border-border flex items-center justify-between px-6 flex-shrink-0">
      <style>{`
        @keyframes topbarLogoFloat {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-3px); }
        }
        .topbar-logo-float { animation: topbarLogoFloat 3s ease-in-out infinite; }
        @keyframes musicPulse { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.15); } }
        .music-playing { animation: musicPulse 1.5s ease-in-out infinite; }
        .volume-slider-popup { animation: fadeSlideDown 0.15s ease-out; }
        @keyframes fadeSlideDown { from { opacity: 0; transform: translateY(-6px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes musicBar0 { from { height: 4px; } to { height: 10px; } }
        @keyframes musicBar1 { from { height: 7px; } to { height: 4px; } }
        @keyframes musicBar2 { from { height: 4px; } to { height: 8px; } }
      `}</style>

      {/* Left: search */}
      <div className="flex items-center gap-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Buscar clientes, notas, obrigações..."
            className="pl-9 pr-4 py-2 text-sm border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-ring/30 w-72 placeholder:text-muted-foreground/70 text-foreground"
            data-ocid="topbar.search_input"
          />
        </div>
      </div>

      {/* Center: logo + name */}
      <div className="flex items-center gap-2 select-none">
        <div
          className="topbar-logo-float"
          style={{ filter: "drop-shadow(0 0 8px rgba(255,107,53,0.35))" }}
        >
          <img
            src="/assets/generated/lion-avatar-neon.dim_400x400.png"
            alt="WORKSPACE IA"
            draggable={false}
            style={{
              width: 36,
              height: 36,
              objectFit: "contain",
              borderRadius: 6,
            }}
          />
        </div>
        <span
          style={{
            fontWeight: 800,
            fontSize: 15,
            letterSpacing: "0.04em",
            lineHeight: 1.2,
          }}
        >
          <span className="text-foreground">WORKSPACE</span>{" "}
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
      </div>

      {/* Right: controls */}
      <div className="flex items-center gap-3">
        {/* Music button */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              if (!settings.musicEnabled) {
                setShowVolumeSlider(false);
                return;
              }
              toggleMusic();
              setShowVolumeSlider(false);
            }}
            onContextMenu={(e) => {
              e.preventDefault();
              if (settings.musicEnabled) setShowVolumeSlider((v) => !v);
            }}
            title={
              settings.musicEnabled
                ? isPlaying
                  ? "Pausar música"
                  : "Tocar música"
                : "Música desativada"
            }
            className={[
              "relative p-2 rounded-lg transition-colors flex items-center gap-1",
              settings.musicEnabled
                ? isPlaying
                  ? "bg-purple/15 text-purple border border-purple/30 hover:bg-purple/25"
                  : "hover:bg-muted text-muted-foreground"
                : "opacity-40 cursor-not-allowed text-muted-foreground",
            ].join(" ")}
            data-ocid="topbar.music.button"
            aria-label="Música ambiente"
          >
            {isPlaying ? (
              <Music className="w-[18px] h-[18px] music-playing" />
            ) : (
              <Music2 className="w-[18px] h-[18px]" />
            )}
            {isPlaying && (
              <span className="flex gap-px items-end h-3">
                {[0, 1, 2].map((i) => (
                  <span
                    key={i}
                    className="w-[3px] rounded-sm bg-purple"
                    style={{
                      animation: isPlaying
                        ? `musicBar${i} 0.6s ease-in-out infinite alternate`
                        : "none",
                    }}
                  />
                ))}
              </span>
            )}
          </button>

          {showVolumeSlider && settings.musicEnabled && (
            <div className="volume-slider-popup absolute top-full right-0 mt-2 z-50 bg-card border border-border rounded-xl shadow-xl p-4 w-52">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-semibold text-foreground">
                  Volume da Música
                </span>
                <button
                  type="button"
                  onClick={() => setShowVolumeSlider(false)}
                  className="text-muted-foreground hover:text-foreground text-xs"
                >
                  ✕
                </button>
              </div>
              <div className="flex items-center gap-2">
                <VolumeX className="w-3.5 h-3.5 text-muted-foreground flex-shrink-0" />
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={settings.musicVolume}
                  onChange={(e) => setMusicVolume(Number(e.target.value))}
                  className="flex-1 h-1.5 rounded-full accent-purple cursor-pointer"
                  aria-label="Volume da música"
                />
                <Volume2 className="w-3.5 h-3.5 text-muted-foreground flex-shrink-0" />
              </div>
              <div className="text-center mt-2">
                <span className="text-[10px] text-muted-foreground">
                  {Math.round(settings.musicVolume * 100)}%
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Dark/Light mode toggle */}
        <button
          type="button"
          onClick={toggleTheme}
          className="p-2 rounded-lg hover:bg-muted transition-colors"
          title={isDark ? "Mudar para modo claro" : "Mudar para modo escuro"}
          data-ocid="topbar.theme_toggle.button"
          aria-label={isDark ? "Ativar modo claro" : "Ativar modo escuro"}
        >
          {isDark ? (
            <Sun className="w-[18px] h-[18px] text-muted-foreground" />
          ) : (
            <Moon className="w-[18px] h-[18px] text-muted-foreground" />
          )}
        </button>

        {/* IA Chat button */}
        <button
          type="button"
          onClick={onOpenChat}
          className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-purple/10 border border-purple/20 text-purple hover:bg-purple/20 transition-colors text-sm font-medium"
          data-ocid="topbar.ia_chat.button"
          aria-label="Abrir IA"
        >
          <Bot className="w-4 h-4" />
          <span className="text-[13px]">IA</span>
          <span className="w-1.5 h-1.5 rounded-full bg-success animate-pulse" />
        </button>

        {/* Notifications */}
        <button
          type="button"
          className="relative p-2 rounded-lg hover:bg-muted transition-colors"
          data-ocid="topbar.notifications.button"
          aria-label="Notificações"
          onClick={onOpenNotificacoes}
        >
          <Bell className="w-[18px] h-[18px] text-muted-foreground" />
          {totalNotif > 0 && (
            <span className="absolute top-1 right-1 w-4 h-4 bg-danger text-white text-[9px] font-bold rounded-full flex items-center justify-center">
              {totalNotif > 9 ? "9+" : totalNotif}
            </span>
          )}
        </button>

        {/* Help */}
        <button
          type="button"
          className="p-2 rounded-lg hover:bg-muted transition-colors"
          data-ocid="topbar.ajuda.button"
          aria-label="Ajuda"
        >
          <HelpCircle className="w-[18px] h-[18px] text-muted-foreground" />
        </button>

        {/* Profile */}
        <div className="relative" ref={profileRef}>
          <button
            type="button"
            onClick={() => setShowProfileMenu((v) => !v)}
            className="flex items-center gap-2.5 pl-3 border-l border-border hover:bg-muted rounded-lg px-2 py-1 transition-colors"
            data-ocid="topbar.profile.button"
            aria-label="Menu do perfil"
            aria-expanded={showProfileMenu}
          >
            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
              <User className="w-4 h-4 text-primary" />
            </div>
            <div className="text-sm">
              <div className="font-semibold text-foreground text-[13px]">
                Contador
              </div>
              <div className="text-muted-foreground text-[11px]">
                Administrador
              </div>
            </div>
          </button>

          {showProfileMenu && (
            <div
              className="absolute top-full right-0 mt-2 z-50 bg-card border border-border rounded-xl shadow-xl py-1 w-56"
              style={{ animation: "fadeSlideDown 0.15s ease-out" }}
            >
              {profileMenuItems.map(({ label, icon: Icon, page, href }) => (
                <button
                  key={label}
                  type="button"
                  data-ocid={`topbar.profile.${label.toLowerCase().replace(/\s+/g, "_")}`}
                  onClick={() => {
                    setShowProfileMenu(false);
                    if (page) setCurrentPage(page);
                    else if (href) window.open(href, "_blank", "noopener");
                  }}
                  className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-foreground hover:bg-muted transition-colors"
                >
                  <Icon className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                  <span>{label}</span>
                </button>
              ))}

              {/* Theme toggle in profile menu too */}
              <div className="border-t border-border mt-1 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setShowProfileMenu(false);
                    toggleTheme();
                  }}
                  className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-foreground hover:bg-muted transition-colors"
                >
                  {isDark ? (
                    <Sun className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                  ) : (
                    <Moon className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                  )}
                  <span>{isDark ? "Modo Claro" : "Modo Escuro"}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
