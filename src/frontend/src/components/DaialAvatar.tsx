import { MessageCircle, Power, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import NeonLionSVG from "./NeonLionSVG";

const PHRASES = [
  "Pronta para ajudar! 😊",
  "Analisando seus documentos...",
  "Tudo em ordem por aqui! ✅",
  "Aguardando instruções...",
  "Sistema funcionando! ✅",
  "Calculando impostos...",
  "Verificando obrigações fiscais...",
  "Processando NF-e...",
  "Calculando IBS/CBS 2026...",
  "Finalizando PDF da Oficina do Marcos.",
  "Organizando documentos da Ana Ferreira...",
  "Verificando obrigações de março...",
  "Processando DAS do Posto Alfa...",
  "SPED gerado com sucesso! 🎉",
];

const GIB_STATES = [
  { label: "Pronta", color: "#10b981", ping: false },
  { label: "Trabalhando", color: "#f59e0b", ping: true },
  { label: "Trabalhando", color: "#f59e0b", ping: true },
  { label: "Concluído", color: "#10b981", ping: false },
  { label: "Trabalhando", color: "#f59e0b", ping: true },
  { label: "Trabalhando", color: "#f59e0b", ping: true },
  { label: "Trabalhando", color: "#f59e0b", ping: true },
  { label: "Pronta", color: "#10b981", ping: false },
];

const HISTORY = [
  { time: "14:32", action: "Processou NF-e de Marcos Silva", status: "✅" },
  {
    time: "14:15",
    action: "Calculou DAS Simples Nacional - Bruno",
    status: "✅",
  },
  { time: "13:58", action: "Gerou SPED ECD - Tech Ltda", status: "✅" },
  {
    time: "13:45",
    action: "Organizou documentos - Ana Ferreira",
    status: "✅",
  },
  { time: "13:20", action: "Validou CPF/CNPJ de 3 clientes", status: "✅" },
  { time: "12:50", action: "Aguardando aprovação do contador", status: "⏳" },
];

const DRAG_THRESHOLD = 5;

export default function DaialAvatar() {
  const [isActive, setIsActive] = useState(true);
  const [lionState, setLionState] = useState<
    "idle" | "roaring" | "working" | "inactive"
  >("idle");
  const [position, setPosition] = useState({ x: -999, y: -999 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [phraseIdx, setPhraseIdx] = useState(0);
  const [showHistory, setShowHistory] = useState(false);
  const avatarRef = useRef<HTMLDivElement>(null);
  const initialized = useRef(false);
  const hasDragged = useRef(false);
  const dragStartPos = useRef({ x: 0, y: 0 });
  const prevActive = useRef(true);

  // Initialize bottom-right position
  useEffect(() => {
    if (!initialized.current) {
      setPosition({ x: window.innerWidth - 180, y: window.innerHeight - 260 });
      initialized.current = true;
    }
  }, []);

  // Sync lion state with isActive
  useEffect(() => {
    if (isActive && !prevActive.current) {
      setLionState("roaring");
    } else if (!isActive && prevActive.current) {
      setLionState("inactive");
    }
    prevActive.current = isActive;
  }, [isActive]);

  // Rotate phrases (only when active)
  useEffect(() => {
    if (!isActive) return;
    const interval = setInterval(() => {
      setPhraseIdx((i) => (i + 1) % PHRASES.length);
    }, 4000);
    return () => clearInterval(interval);
  }, [isActive]);

  // ── Mouse drag ──────────────────────────────────────────────────────────────
  const onMouseDown = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault();
      hasDragged.current = false;
      dragStartPos.current = { x: e.clientX, y: e.clientY };
      setIsDragging(true);
      setDragOffset({ x: e.clientX - position.x, y: e.clientY - position.y });
    },
    [position],
  );

  useEffect(() => {
    if (!isDragging) return;
    const onMouseMove = (e: MouseEvent) => {
      const dx = e.clientX - dragStartPos.current.x;
      const dy = e.clientY - dragStartPos.current.y;
      if (Math.abs(dx) > DRAG_THRESHOLD || Math.abs(dy) > DRAG_THRESHOLD) {
        hasDragged.current = true;
        setShowHistory(false);
      }
      setPosition({ x: e.clientX - dragOffset.x, y: e.clientY - dragOffset.y });
    };
    const onMouseUp = () => setIsDragging(false);
    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseup", onMouseUp);
    return () => {
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseup", onMouseUp);
    };
  }, [isDragging, dragOffset]);

  // ── Touch drag ──────────────────────────────────────────────────────────────
  const onTouchStart = useCallback(
    (e: React.TouchEvent) => {
      const touch = e.touches[0];
      hasDragged.current = false;
      dragStartPos.current = { x: touch.clientX, y: touch.clientY };
      setIsDragging(true);
      setDragOffset({
        x: touch.clientX - position.x,
        y: touch.clientY - position.y,
      });
    },
    [position],
  );

  useEffect(() => {
    if (!isDragging) return;
    const onTouchMove = (e: TouchEvent) => {
      const touch = e.touches[0];
      const dx = touch.clientX - dragStartPos.current.x;
      const dy = touch.clientY - dragStartPos.current.y;
      if (Math.abs(dx) > DRAG_THRESHOLD || Math.abs(dy) > DRAG_THRESHOLD) {
        hasDragged.current = true;
        setShowHistory(false);
      }
      setPosition({
        x: touch.clientX - dragOffset.x,
        y: touch.clientY - dragOffset.y,
      });
    };
    const onTouchEnd = () => setIsDragging(false);
    window.addEventListener("touchmove", onTouchMove, { passive: false });
    window.addEventListener("touchend", onTouchEnd);
    return () => {
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onTouchEnd);
    };
  }, [isDragging, dragOffset]);

  const gibState = GIB_STATES[phraseIdx % GIB_STATES.length];

  const avatarSize = 130;
  const containerWidth = 150;

  return (
    <>
      <style>{`
        @keyframes gibPing { 0%,100%{transform:scale(1);opacity:1} 50%{transform:scale(1.4);opacity:0.6} }
        .gib-ping { animation: gibPing 1.2s ease-in-out infinite; }
        @keyframes historyFade { from { opacity:0; transform:translateY(6px); } to { opacity:1; transform:translateY(0); } }
        .history-fade { animation: historyFade 0.2s ease-out both; }
      `}</style>

      <div
        ref={avatarRef}
        style={{
          position: "fixed",
          left: position.x,
          top: position.y,
          zIndex: 9999,
          userSelect: "none",
          cursor: isDragging ? "grabbing" : "grab",
          width: containerWidth,
          touchAction: "none",
        }}
        onMouseDown={onMouseDown}
        onTouchStart={onTouchStart}
      >
        {/* Speech bubble (only when active) */}
        {isActive && (
          <div
            style={{
              position: "absolute",
              right: "105%",
              top: "8px",
              width: 185,
              background: "rgba(10,14,39,0.95)",
              borderRadius: 12,
              padding: "8px 11px",
              boxShadow:
                "0 4px 20px rgba(0,0,0,0.4), 0 0 0 1px rgba(255,107,53,0.25)",
              fontSize: 12,
              color: "#e5e7eb",
              fontWeight: 500,
              lineHeight: 1.4,
              whiteSpace: "normal",
            }}
          >
            {/* Status pill */}
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 5,
                background: `${gibState.color}18`,
                border: `1px solid ${gibState.color}40`,
                borderRadius: 20,
                padding: "2px 7px",
                marginBottom: 5,
                fontSize: 10,
                fontWeight: 600,
                color: gibState.color,
              }}
            >
              <span
                style={{
                  width: 6,
                  height: 6,
                  borderRadius: "50%",
                  background: gibState.color,
                  display: "inline-block",
                }}
                className={gibState.ping ? "gib-ping" : ""}
              />
              {gibState.label}
            </div>
            <div>
              <MessageCircle
                style={{
                  width: 10,
                  height: 10,
                  display: "inline",
                  marginRight: 4,
                  color: "#a78bfa",
                }}
              />
              {PHRASES[phraseIdx]}
            </div>
            {/* Bubble tail */}
            <div
              style={{
                position: "absolute",
                right: -6,
                top: 18,
                width: 12,
                height: 12,
                background: "rgba(10,14,39,0.95)",
                clipPath: "polygon(0 0, 100% 50%, 0 100%)",
              }}
            />
          </div>
        )}

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 6,
          }}
        >
          {/* History panel */}
          {showHistory && (
            <div
              className="history-fade"
              style={{
                position: "absolute",
                bottom: "110%",
                right: 0,
                width: 300,
                background: "rgba(10,14,39,0.97)",
                borderRadius: 14,
                boxShadow:
                  "0 8px 40px rgba(0,0,0,0.5), 0 0 0 1px rgba(255,107,53,0.2)",
                padding: 14,
                zIndex: 10000,
                maxHeight: 340,
                overflowY: "auto",
              }}
              onMouseDown={(e) => e.stopPropagation()}
              onTouchStart={(e) => e.stopPropagation()}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: 10,
                }}
              >
                <span
                  style={{ fontSize: 13, fontWeight: 700, color: "#f9fafb" }}
                >
                  📜 Histórico da IA
                </span>
                <button
                  type="button"
                  onClick={() => setShowHistory(false)}
                  style={{
                    background: "none",
                    border: "none",
                    cursor: "pointer",
                    padding: 2,
                  }}
                >
                  <X style={{ width: 14, height: 14, color: "#6b7280" }} />
                </button>
              </div>
              {HISTORY.map((h, i) => (
                <div
                  key={`${h.time}-${i}`}
                  style={{
                    display: "flex",
                    alignItems: "flex-start",
                    gap: 8,
                    padding: "7px 0",
                    borderBottom:
                      i < HISTORY.length - 1
                        ? "1px solid rgba(255,255,255,0.07)"
                        : "none",
                  }}
                >
                  <span style={{ fontSize: 14 }}>{h.status}</span>
                  <div>
                    <div style={{ fontSize: 12, color: "#d1d5db" }}>
                      {h.action}
                    </div>
                    <div style={{ fontSize: 11, color: "#6b7280" }}>
                      {h.time}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Lion avatar circle — ALWAYS visible */}
          <button
            type="button"
            onClick={() => {
              if (!hasDragged.current) {
                setShowHistory((h) => !h);
              }
            }}
            style={{
              background: "#050508",
              border: `2px solid ${isActive ? "rgba(255,140,0,0.55)" : "rgba(80,80,80,0.4)"}`,
              borderRadius: "50%",
              padding: 0,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: avatarSize,
              height: avatarSize,
              boxShadow: isActive
                ? "0 0 18px rgba(255,140,0,0.35), 0 0 40px rgba(255,140,0,0.12), 0 0 60px rgba(0,200,255,0.06)"
                : "0 0 8px rgba(0,0,0,0.5)",
              transition: "box-shadow 0.5s ease, border-color 0.5s ease",
              overflow: "hidden",
              flexShrink: 0,
            }}
            title="Ver histórico da IA"
            data-ocid="avatar.lion_button"
          >
            <NeonLionSVG
              state={lionState}
              width={avatarSize - 10}
              height={avatarSize - 10}
              onRoarComplete={() => setLionState("working")}
              useImage={true}
            />
          </button>

          {/* Power button — toggles active/inactive, NEVER hides lion */}
          <button
            type="button"
            onMouseDown={(e) => e.stopPropagation()}
            onTouchStart={(e) => e.stopPropagation()}
            onClick={() => setIsActive((v) => !v)}
            style={{
              width: 32,
              height: 32,
              borderRadius: "50%",
              background: isActive
                ? "rgba(255,140,0,0.12)"
                : "rgba(60,60,60,0.4)",
              border: `1px solid ${isActive ? "rgba(255,140,0,0.6)" : "rgba(100,100,100,0.4)"}`,
              boxShadow: isActive ? "0 0 10px rgba(255,140,0,0.35)" : "none",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
              transition: "all 0.3s",
              flexShrink: 0,
            }}
            title={isActive ? "Desligar IA" : "Ligar IA"}
            data-ocid="avatar.power_button"
          >
            <Power
              style={{
                width: 15,
                height: 15,
                color: isActive ? "#FFD700" : "#555",
                transition: "color 0.3s",
              }}
            />
          </button>
        </div>
      </div>
    </>
  );
}
