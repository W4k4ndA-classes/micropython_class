import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useSlideOverlay } from "./parts";
import {
  Usb,
  Play,
  Upload,
  Terminal,
  RotateCcw,
  RefreshCw,
  FileCode2,
  FolderOpen,
  CheckCircle2,
  X,
  Maximize2,
  Zap,
  FolderSearch,
  HardDriveDownload,
  Ban,
  Image as ImageIcon,
} from "lucide-react";

type ActionId = "run" | "upload" | "monitor" | "reset" | "stop" | "list" | "backup" | "install";

type VisualStep = {
  id: number;
  title: string;
  short: string;
  detail: string;
  tip: string;
  action: ActionId;
};

const VISUAL_STEPS: VisualStep[] = [
  {
    id: 0,
    title: "1. Crea tu archivo .py y guárdalo con Ctrl + S",
    short: "Archivo + Ctrl+S",
    detail:
      "Dentro de tu carpeta en VS Code crea un archivo con cualquier nombre (ej. prueba.py o main.py), escribe o pega el código del ejercicio y guárdalo con Ctrl + S.",
    tip: "Si ves un punto blanco junto al nombre de la pestaña, todavía no está guardado.",
    action: "run",
  },
  {
    id: 1,
    title: "2. Conecta el ESP32 y pulsa ↻ en COM Port",
    short: "Botón ↻ COM",
    detail:
      "En la barra lateral izquierda abre «ESP Tools» (MicroPython Tools). Pulsa el botón turquesa ↻ al lado de COM Port y selecciona el puerto de tu ESP32 (ej. COM7).",
    tip: "Si ya flasheaste antes, verás el cartel verde «ESP MicroPython detected - all tools unlocked».",
    action: "run",
  },
  {
    id: 2,
    title: "3. Elige Run Temporary o Upload Permanent",
    short: "Run / Upload",
    detail:
      "Con tu archivo abierto en el editor, haz clic en «Run Temporary» (azul) para probar rápido en RAM o en «Upload Permanent» (verde) para copiarlo como main.py.",
    tip: "Usa Run Temporary mientras pruebas cambios; usa Upload Permanent para el proyecto final.",
    action: "upload",
  },
  {
    id: 3,
    title: "4. Abre Monitor (REPL) o gestiona archivos",
    short: "Monitor / Reset",
    detail:
      "Pulsa «Monitor» para ver los print() y mensajes en vivo. Si quieres detener un main.py guardado, usa «Stop Permanent» (rojo) o reinicia con «Reset ESP».",
    tip: "Con «List Files» ves qué hay dentro del chip y «Backup ESP Files» lo guarda en tu PC.",
    action: "monitor",
  },
];

const ACTION_BUTTONS: {
  id: ActionId;
  label: string;
  sub: string;
  badge: string;
  bg: string;
  effectTitle: string;
  effectDesc: string;
  terminalOut: (file: string) => string[];
  targetMem: "RAM" | "FLASH" | "REPL" | "BOOT";
}[] = [
  {
    id: "install",
    label: "Install MicroPython",
    sub: "Flash firmware to ESP",
    badge: "Solo 1ª vez",
    bg: "bg-[#8b5cf6] text-white",
    effectTitle: "Descarga y graba el firmware oficial automáticamente",
    effectDesc:
      "Solo se hace una vez por placa. Deja Install Method en «Online» y Firmware Board Type en «ESP32 Generic».",
    terminalOut: () => [
      "> Downloading ESP32_GENERIC latest firmware...",
      "> Erasing flash & writing firmware at 0x1000...",
      "✔ ESP MicroPython detected - all tools unlocked",
    ],
    targetMem: "BOOT",
  },
  {
    id: "upload",
    label: "Upload Permanent",
    sub: "Copy current file as main.py",
    badge: "Guardar en Flash",
    bg: "bg-[#10b981] text-white",
    effectTitle: "Copia tu archivo actual dentro del ESP32 como main.py",
    effectDesc:
      "Aunque tu archivo en el PC se llame «led.py», la extensión lo guarda como main.py para que arranque solo al encender el ESP32.",
    terminalOut: (f) => [
      `> Uploading ${f} -> :main.py (COM7)...`,
      `100% · Guardado permanente en Flash`,
      `✔ Listo: al reiniciar o conectar a una batería arrancará solo`,
    ],
    targetMem: "FLASH",
  },
  {
    id: "run",
    label: "Run Temporary",
    sub: "Run without saving to board",
    badge: "Probar en RAM",
    bg: "bg-[#0ea5e9] text-white",
    effectTitle: "Ejecuta tu archivo al instante sin guardarlo en el chip",
    effectDesc:
      "Ideal para clase: pruebas el ejercicio directamente en RAM sin importar el nombre del archivo. Al reiniciar la placa, se borra.",
    terminalOut: (f) => [
      `> Running ${f} temporarily on COM7...`,
      f === "wifi_led.py"
        ? "Conectando a WiFi... IP: 192.168.1.50"
        : f === "motor_rampa.py"
          ? "PWM 1 kHz listo · Rampa 0 -> 1008 -> 0"
          : f === "dos_leds.py"
            ? "asyncio iniciado: GPIO18 (300ms) + GPIO19 (1000ms)"
            : "LED GPIO2 parpadeando cada 0.5 s",
    ],
    targetMem: "RAM",
  },
  {
    id: "reset",
    label: "Reset ESP",
    sub: "Restart MicroPython board",
    badge: "Reiniciar",
    bg: "bg-[#d97706] text-white",
    effectTitle: "Reinicia el ESP32 y ejecuta boot.py → main.py",
    effectDesc:
      "Equivale a presionar el botón físico EN / RST de la placa. Limpia la memoria RAM y arranca lo que esté guardado.",
    terminalOut: () => [
      "> Resetting MicroPython board on COM7...",
      "MPY: soft reboot",
      "Ejecutando main.py automáticamente...",
    ],
    targetMem: "BOOT",
  },
  {
    id: "list",
    label: "List Files",
    sub: "Show files on ESP",
    badge: "Ver Flash",
    bg: "bg-[#06b6d4] text-white",
    effectTitle: "Muestra los archivos guardados dentro de la memoria Flash",
    effectDesc: "Te permite confirmar si el ESP32 ya tiene un archivo main.py o librerías subidas.",
    terminalOut: () => [
      "> Listing files on ESP32 (COM7):",
      "  boot.py   (139 bytes)",
      "  main.py   (248 bytes)",
    ],
    targetMem: "FLASH",
  },
  {
    id: "backup",
    label: "Backup ESP Files",
    sub: "Download files to esp-backups",
    badge: "Respaldar",
    bg: "bg-[#0891b2] text-white",
    effectTitle: "Descarga una copia de seguridad a la carpeta esp-backups",
    effectDesc:
      "Guarda en tu computadora todos los archivos que estén dentro del ESP32 antes de modificarlos.",
    terminalOut: () => ["> Backing up ESP32 files...", "✔ Saved to ./esp-backups/2026-12-10/"],
    targetMem: "FLASH",
  },
  {
    id: "stop",
    label: "Stop Permanent",
    sub: "Delete main.py and reset",
    badge: "Borrar main.py",
    bg: "bg-[#dc2626] text-white",
    effectTitle: "Elimina main.py del ESP32 y reinicia la placa",
    effectDesc:
      "Útil cuando dejaste un bucle infinito guardado con Upload Permanent y quieres dejar el chip limpio.",
    terminalOut: () => [
      "> Deleting :main.py from ESP32...",
      "> Resetting board...",
      "✔ ESP32 limpio y detenido",
    ],
    targetMem: "BOOT",
  },
  {
    id: "monitor",
    label: "Monitor",
    sub: "Open MicroPython REPL",
    badge: "Consola >>>",
    bg: "bg-[#059669] text-white",
    effectTitle: "Abre el monitor serial / REPL interactivo",
    effectDesc:
      "Muestra en vivo todo lo que imprimes con print(), la IP del WiFi y los errores con su número de línea.",
    terminalOut: () => [
      "Connected to MicroPython REPL (COM7)",
      ">>> from machine import Pin",
      ">>> Pin(2, Pin.OUT).on()",
      "# Ctrl+C detiene · Close Terminals cierra",
    ],
    targetMem: "REPL",
  },
];

export function MpremoteVisualGuide({
  file = "main.py",
  onClose,
}: {
  file?: string;
  onClose?: () => void;
}) {
  const [stepIdx, setStepIdx] = useState(2);
  const [selectedAction, setSelectedAction] = useState<ActionId>("run");
  const [showRealShot, setShowRealShot] = useState(false);

  const activeOption = ACTION_BUTTONS.find((m) => m.id === selectedAction) ?? ACTION_BUTTONS[2]!;

  const selectStep = (idx: number) => {
    setStepIdx(idx);
    const next = VISUAL_STEPS[idx];
    if (next) setSelectedAction(next.action);
  };

  const selectButton = (id: ActionId) => {
    setSelectedAction(id);
    if (id === "install") setStepIdx(1);
    else if (id === "run" || id === "upload") setStepIdx(2);
    else setStepIdx(3);
  };

  const workspaceFiles = ["prueba.py", "main.py", "motor_rampa.py", "dos_leds.py", "wifi_led.py"];
  const filesList = workspaceFiles.includes(file) ? workspaceFiles : [file, ...workspaceFiles];

  return (
    <div className="grid h-full grid-cols-[1fr_1.18fr] gap-6" onClick={(e) => e.stopPropagation()}>
      {/* Columna izquierda: Pasos detallados */}
      <div className="flex min-h-0 flex-col justify-between gap-3">
        <div className="flex flex-col gap-2.5">
          {VISUAL_STEPS.map((st, idx) => {
            const active = idx === stepIdx;
            return (
              <button
                key={st.id}
                onClick={() => selectStep(idx)}
                className={`rounded-2xl border-2 px-5 py-3 text-left transition-all ${
                  active
                    ? "border-slide-accent bg-slide-surface-2 shadow-(--slide-glow)"
                    : "border-slide-line bg-slide-surface hover:border-slide-accent/50"
                }`}
              >
                <div className="flex items-center justify-between gap-3">
                  <div
                    className={`text-[24px] font-bold leading-snug ${
                      active ? "text-slide-accent" : "text-slide-fg"
                    }`}
                  >
                    {st.title}
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-3.5 py-0.5 font-code text-[17px] font-semibold ${
                      active ? "bg-slide-accent text-slide-bg" : "bg-slide-bg text-slide-muted"
                    }`}
                  >
                    {st.short}
                  </span>
                </div>
                {active && (
                  <div className="mt-2 space-y-1.5">
                    <p className="text-[21px] leading-snug text-slide-fg">{st.detail}</p>
                    <p className="rounded-xl border border-slide-accent-2/40 bg-slide-bg/70 px-3.5 py-1.5 text-[18px] text-slide-accent-2">
                      💡 {st.tip}
                    </p>
                  </div>
                )}
              </button>
            );
          })}
        </div>

        {/* Tarjeta resumen de la opción seleccionada */}
        <div className="rounded-2xl border-2 border-slide-accent-3/60 bg-slide-surface px-5 py-3">
          <div className="flex items-center justify-between gap-3">
            <span className="slide-kicker text-[19px] text-slide-accent-3">
              Botón elegido · {activeOption.badge}
            </span>
            <span className="rounded-lg bg-slide-bg px-3 py-0.5 font-code text-[17px] text-slide-accent">
              {activeOption.label}
            </span>
          </div>
          <div className="mt-1.5 text-[23px] font-bold text-slide-fg">
            {activeOption.effectTitle}
          </div>
          <p className="mt-1 text-[19px] leading-snug text-slide-muted">
            {activeOption.effectDesc}
          </p>
        </div>

        <div className="flex items-center justify-between gap-4">
          <div className="flex gap-3">
            <button
              onClick={() => selectStep(Math.max(0, stepIdx - 1))}
              className="rounded-xl border-2 border-slide-line bg-slide-surface-2 px-5 py-2 text-[21px] font-semibold text-slide-fg hover:border-slide-accent"
            >
              ← Paso anterior
            </button>
            <button
              onClick={() => selectStep(Math.min(VISUAL_STEPS.length - 1, stepIdx + 1))}
              className="rounded-xl border-2 border-slide-accent bg-slide-accent px-5 py-2 text-[21px] font-semibold text-slide-bg"
            >
              Siguiente paso →
            </button>
          </div>
          {onClose && (
            <button
              onClick={onClose}
              className="flex items-center gap-2 rounded-xl border-2 border-slide-danger/70 bg-slide-surface px-5 py-2 text-[21px] font-semibold text-slide-fg hover:bg-slide-danger/20"
            >
              <X className="h-5 w-5" />
              Cerrar guía
            </button>
          )}
        </div>
      </div>

      {/* Columna derecha: Simulador de ESP Tools (ESP32 MicroPython-T) */}
      <div className="flex min-h-0 flex-col overflow-hidden rounded-3xl border-2 border-slide-line bg-[#111622] shadow-2xl">
        {/* Barra superior estilo VS Code */}
        <div className="flex items-center justify-between border-b border-slide-line bg-slide-surface-2 px-5 py-2.5">
          <div className="flex items-center gap-2.5">
            <span className="h-3.5 w-3.5 rounded-full bg-slide-danger" />
            <span className="h-3.5 w-3.5 rounded-full bg-slide-accent-2" />
            <span className="h-3.5 w-3.5 rounded-full bg-slide-accent" />
            <span className="ml-2 font-code text-[18px] font-semibold text-slide-fg">
              ESP: ESP Tools — {file}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowRealShot((v) => !v)}
              className={`flex items-center gap-1.5 rounded-full border px-3 py-0.5 text-[16px] font-semibold transition-colors ${
                showRealShot
                  ? "border-slide-accent bg-slide-accent text-slide-bg"
                  : "border-slide-accent-3/60 bg-slide-bg text-slide-accent-3 hover:border-slide-accent"
              }`}
            >
              <ImageIcon className="h-4 w-4" />
              {showRealShot ? "Volver al simulador" : "Ver captura real"}
            </button>
            <div className="flex items-center gap-1.5 rounded-full border border-slide-accent/50 bg-slide-accent/15 px-3 py-0.5 text-[16px] font-semibold text-slide-accent">
              <Usb className="h-4 w-4" />
              COM7
            </div>
          </div>
        </div>

        {showRealShot ? (
          <div className="grid min-h-0 flex-1 grid-cols-3 items-center gap-4 bg-[#0d141c] p-5">
            <div className="flex h-full flex-col items-center justify-center gap-2">
              <img
                src="/assets/aistudio/image_1c1bd810.png"
                alt="Conexión y COM Port"
                className="max-h-[540px] w-auto rounded-xl border border-slide-line object-contain"
              />
              <span className="font-code text-[15px] text-slide-muted">1. CONNECTION + COM</span>
            </div>
            <div className="flex h-full flex-col items-center justify-center gap-2">
              <img
                src="/assets/aistudio/image_be3fd883.png"
                alt="Botones de ACTIONS"
                className="max-h-[540px] w-auto rounded-xl border border-slide-line object-contain"
              />
              <span className="font-code text-[15px] text-slide-muted">2. ACTIONS</span>
            </div>
            <div className="flex h-full flex-col items-center justify-center gap-2">
              <img
                src="/assets/aistudio/image_9e79c4a8.png"
                alt="Monitor y Windows"
                className="max-h-[420px] w-auto rounded-xl border border-slide-line object-contain"
              />
              <span className="font-code text-[15px] text-slide-muted">3. MONITOR / WINDOWS</span>
            </div>
          </div>
        ) : (
          /* Cuerpo interactivo de ESP32 MicroPython-T */
          <div className="relative grid min-h-0 flex-1 grid-cols-[310px_1fr]">
            {/* Sidebar izquierda: CONNECTION + ARCHIVOS */}
            <div className="flex flex-col justify-between border-r border-slide-line bg-[#12262b] p-3.5">
              {/* Tarjeta CONNECTION */}
              <div className="rounded-2xl border border-white/10 bg-[#172836] p-3">
                <div className="mb-2 text-[14px] font-bold tracking-wider text-slate-300">
                  CONNECTION
                </div>
                <div className="mb-2.5 rounded-xl bg-[#107855] px-3 py-2 text-center text-[15px] font-bold leading-tight text-white">
                  ESP MicroPython detected - all tools unlocked
                </div>

                <div className="text-[14px] font-semibold text-slate-300">COM Port</div>
                <div className="mt-1 flex items-center gap-2">
                  <div className="flex-1 rounded-xl border border-white/15 bg-[#202d38] px-3 py-1.5 font-code text-[17px] text-white">
                    COM7 ▾
                  </div>
                  <span
                    title="Actualizar puertos COM"
                    className={`grid h-9 w-9 place-items-center rounded-xl bg-[#00d2a8] text-[#082226] ${
                      stepIdx === 1 ? "ring-4 ring-slide-accent/50" : ""
                    }`}
                  >
                    <RefreshCw className="h-4 w-4" />
                  </span>
                </div>

                <div className="mt-2.5 grid grid-cols-2 gap-2 text-[13px]">
                  <div>
                    <div className="text-slate-400">Install Method</div>
                    <div className="mt-0.5 rounded-lg border border-white/15 bg-[#202d38] px-2 py-1 text-white">
                      Online
                    </div>
                  </div>
                  <div>
                    <div className="text-slate-400">Board Type</div>
                    <div className="mt-0.5 truncate rounded-lg border border-white/15 bg-[#202d38] px-2 py-1 text-white">
                      ESP32 Generic
                    </div>
                  </div>
                </div>
              </div>

              {/* Carpeta del proyecto */}
              <div className="mt-3 rounded-2xl border border-slide-line bg-[#161c2b] p-3">
                <div className="mb-1.5 flex items-center gap-2 text-[16px] font-semibold text-slide-fg">
                  <FolderOpen className="h-4 w-4 text-slide-accent-2" />
                  TALLER-ESP32
                </div>
                <div className="space-y-1">
                  {filesList.map((f) => {
                    const isTarget = f === file;
                    return (
                      <div
                        key={f}
                        className={`flex items-center justify-between rounded-lg px-2.5 py-1 font-code text-[15px] ${
                          isTarget
                            ? "bg-slide-accent/20 font-bold text-slide-accent ring-1 ring-slide-accent/60"
                            : "text-slide-muted"
                        }`}
                      >
                        <span className="flex items-center gap-1.5">
                          <FileCode2 className="h-3.5 w-3.5" />
                          {f}
                        </span>
                        {isTarget && (
                          <span className="flex items-center gap-1 text-[13px] text-slide-accent">
                            <CheckCircle2 className="h-3.5 w-3.5" /> listo
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Área derecha: Botones ACTIONS + Estado RAM/Flash + Terminal */}
            <div className="flex min-h-0 flex-col justify-between bg-[#0f141f] p-4">
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <span className="font-code text-[16px] font-bold tracking-wider text-slide-accent-3">
                    ACTIONS · Haz clic en cada botón para ver qué hace:
                  </span>
                  <span className="font-code text-[15px] text-slide-muted">{file}</span>
                </div>

                {/* Grid 2x4 con los 8 botones reales de ESP32 MicroPython-T */}
                <div className="grid grid-cols-2 gap-2">
                  {ACTION_BUTTONS.map((btn) => {
                    const active = btn.id === selectedAction;
                    const Icon =
                      btn.id === "install"
                        ? Zap
                        : btn.id === "upload"
                          ? Upload
                          : btn.id === "run"
                            ? Play
                            : btn.id === "reset"
                              ? RotateCcw
                              : btn.id === "list"
                                ? FolderSearch
                                : btn.id === "backup"
                                  ? HardDriveDownload
                                  : btn.id === "stop"
                                    ? Ban
                                    : Terminal;
                    return (
                      <button
                        key={btn.id}
                        onClick={() => selectButton(btn.id)}
                        className={`flex items-center gap-2.5 rounded-2xl px-3.5 py-2 text-left transition-all ${btn.bg} ${
                          active
                            ? "scale-[1.02] ring-4 ring-white/80 shadow-xl"
                            : "opacity-80 hover:opacity-100"
                        }`}
                      >
                        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-black/20">
                          <Icon className="h-5 w-5" />
                        </span>
                        <div className="min-w-0">
                          <div className="truncate text-[18px] font-bold leading-tight">
                            {btn.label}
                          </div>
                          <div className="truncate text-[14px] opacity-90">{btn.sub}</div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Estado RAM vs Flash + Terminal */}
              <div className="mt-3 space-y-2.5">
                <div className="grid grid-cols-2 gap-2.5">
                  <div
                    className={`rounded-xl border-2 px-3.5 py-2 ${
                      activeOption.targetMem === "RAM"
                        ? "border-[#38bdf8] bg-[#38bdf8]/15"
                        : "border-slide-line bg-slide-surface/50 opacity-65"
                    }`}
                  >
                    <div className="font-code text-[16px] font-bold text-[#38bdf8]">
                      RAM (temporal)
                    </div>
                    <div className="text-[16px] leading-tight text-slide-fg">
                      Run Temporary ejecuta aquí · se borra al reiniciar
                    </div>
                  </div>
                  <div
                    className={`rounded-xl border-2 px-3.5 py-2 ${
                      activeOption.targetMem === "FLASH" || activeOption.targetMem === "BOOT"
                        ? "border-slide-accent bg-slide-accent/15"
                        : "border-slide-line bg-slide-surface/50 opacity-65"
                    }`}
                  >
                    <div className="font-code text-[16px] font-bold text-slide-accent">
                      Flash (main.py)
                    </div>
                    <div className="text-[16px] leading-tight text-slide-fg">
                      Upload Permanent guarda como main.py · arranca solo
                    </div>
                  </div>
                </div>

                <div className="rounded-xl border border-slide-line bg-[#0a0e17] px-3.5 py-2.5 font-code">
                  <div className="mb-1 flex items-center justify-between text-[15px] text-slide-muted">
                    <span>TERMINAL · ESP32 MicroPython-T</span>
                    <span className="text-slide-accent">● Conectado (COM7)</span>
                  </div>
                  <div className="space-y-0.5 text-[16px] leading-snug text-slide-accent">
                    {activeOption.terminalOut(file).map((line, idx) => (
                      <div key={idx}>{line}</div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* ---------- Tarjeta compacta debajo de cada ejercicio + botón a pantalla completa ---------- */
export function LoadSteps({ file }: { file: string }) {
  const [open, setOpen] = useState(false);
  const overlayHost = useSlideOverlay();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [open]);

  const modal = open ? (
    <div
      className="pointer-events-auto absolute inset-0 flex flex-col bg-slide-bg p-10"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="mb-4 flex items-center justify-between">
        <div>
          <div className="slide-kicker text-slide-accent">
            Guía visual · Extensión ESP32 MicroPython-T
          </div>
          <h3 className="slide-subtitle mt-1">
            Cómo cargar <span className="font-code text-slide-accent">{file}</span> en tu ESP32
          </h3>
        </div>
        <div className="rounded-xl border border-slide-line bg-slide-surface px-4 py-2 font-code text-[19px] text-slide-muted">
          Pulsa ESC para volver al ejercicio
        </div>
      </div>
      <div className="min-h-0 flex-1">
        <MpremoteVisualGuide file={file} onClose={() => setOpen(false)} />
      </div>
    </div>
  ) : null;

  return (
    <>
      <div
        className="rounded-2xl border-2 border-slide-line bg-slide-surface px-5 py-3"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4">
          <div className="slide-kicker text-[19px] text-slide-accent-3">
            Cargar <span className="font-code text-slide-accent">{file}</span> con ESP Tools
          </div>
          <button
            onClick={() => setOpen(true)}
            className="flex items-center gap-2 rounded-xl border-2 border-slide-accent bg-slide-accent/15 px-3.5 py-1 text-[18px] font-semibold text-slide-accent transition-colors hover:bg-slide-accent hover:text-slide-bg"
          >
            <Maximize2 className="h-4 w-4" />
            Ver guía visual (ESP Tools)
          </button>
        </div>

        <div className="mt-2.5 grid grid-cols-4 gap-2.5">
          <div className="rounded-xl border border-slide-line bg-slide-bg/80 px-3 py-2">
            <div className="flex items-center gap-1.5 font-code text-[17px] font-bold text-slide-accent">
              <Usb className="h-4 w-4 shrink-0" /> 1. Guarda .py
            </div>
            <div className="mt-0.5 text-[17px] leading-tight text-slide-fg">
              Archivo <span className="font-code text-slide-accent-2">{file}</span> (Ctrl+S)
            </div>
          </div>

          <div className="rounded-xl border border-slide-line bg-slide-bg/80 px-3 py-2">
            <div className="flex items-center gap-1.5 font-code text-[17px] font-bold text-slide-accent-3">
              <RefreshCw className="h-4 w-4 shrink-0" /> 2. Puerto COM
            </div>
            <div className="mt-0.5 text-[17px] leading-tight text-slide-fg">
              ESP Tools → botón <b>↻ COM</b>
            </div>
          </div>

          <div className="rounded-xl border border-slide-line bg-slide-bg/80 px-3 py-2">
            <div className="flex items-center gap-1.5 font-code text-[17px] font-bold text-slide-accent">
              <Play className="h-4 w-4 shrink-0" /> 3. Ejecutar
            </div>
            <div className="mt-0.5 text-[17px] leading-tight text-slide-fg">
              <b>Run Temporary</b> o <b>Upload</b>
            </div>
          </div>

          <div className="rounded-xl border border-slide-line bg-slide-bg/80 px-3 py-2">
            <div className="flex items-center gap-1.5 font-code text-[17px] font-bold text-slide-accent-2">
              <Terminal className="h-4 w-4 shrink-0" /> 4. Consola
            </div>
            <div className="mt-0.5 text-[17px] leading-tight text-slide-fg">
              <b>Monitor</b> (REPL) o <b>Reset</b>
            </div>
          </div>
        </div>
      </div>

      {modal && (overlayHost ? createPortal(modal, overlayHost) : modal)}
    </>
  );
}
