import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useSlideOverlay } from "./parts";
import {
  Usb,
  MousePointerClick,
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
} from "lucide-react";

type MenuActionId = "run" | "upload" | "repl" | "reset";

type VisualStep = {
  id: number;
  title: string;
  short: string;
  detail: string;
  tip: string;
  action: MenuActionId;
};

const VISUAL_STEPS: VisualStep[] = [
  {
    id: 0,
    title: "1. Conecta el ESP32 por USB y guarda tu archivo",
    short: "USB + Ctrl+S",
    detail:
      "Conecta la placa con un cable USB de datos. Abre la carpeta del proyecto en VS Code, selecciona tu archivo .py y guárdalo con Ctrl + S antes de enviarlo.",
    tip: "Si el archivo tiene un punto blanco en la pestaña de VS Code, aún no está guardado.",
    action: "run",
  },
  {
    id: 1,
    title: "2. Abre SERIAL PORTS y haz clic derecho en el COM",
    short: "Clic derecho en COM",
    detail:
      "En la barra lateral izquierda (Explorador), baja hasta la sección SERIAL PORTS. Si no aparece tu placa, pulsa ↻ Refresh. Ubica tu puerto (ej. COM3) y haz clic derecho encima.",
    tip: "Windows muestra COM3 / COM4 (CP210x o CH340). Linux muestra /dev/ttyUSB0.",
    action: "run",
  },
  {
    id: 2,
    title: "3. Selecciona la opción del listado según lo que quieras hacer",
    short: "Elegir del listado",
    detail:
      "En el menú contextual verás las opciones de MPRemote: elige «Run file» para probar rápido en RAM, «Upload file» para guardarlo en la flash, o «Enter REPL» para abrir la consola.",
    tip: "Usa Run mientras corriges errores; usa Upload cuando el ejercicio ya funcione bien.",
    action: "upload",
  },
  {
    id: 3,
    title: "4. Verifica en la terminal o reinicia para arranque autónomo",
    short: "Probar / RST",
    detail:
      "Si subiste el archivo como main.py, presiona el botón físico RST del ESP32 (o Soft reset) para que arranque solo. En la terminal inferior verás los print() y posibles errores.",
    tip: "En el REPL: Ctrl + C detiene un bucle infinito · Ctrl + ] cierra el puerto.",
    action: "repl",
  },
];

const MENU_OPTIONS: {
  id: MenuActionId;
  label: string;
  badge: string;
  cmd: (file: string) => string;
  effectTitle: string;
  effectDesc: string;
  terminalOut: (file: string) => string[];
  targetMem: "RAM" | "FLASH" | "REPL" | "BOOT";
}[] = [
  {
    id: "run",
    label: "Run file on remote device",
    badge: "Probar en RAM",
    cmd: (f) => `mpremote connect COM3 run ${f}`,
    effectTitle: "Ejecuta ahora sin guardar en el chip",
    effectDesc:
      "Envía el archivo directo a la RAM del ESP32 y lo ejecuta al instante. Si desconectas el USB o reinicias, este código desaparece.",
    terminalOut: (f) => [
      `> Executing ${f} on COM3...`,
      f === "wifi_led.py"
        ? "Conectando a WiFi... IP: 192.168.1.50"
        : f === "motor_rampa.py"
          ? "PWM 1 kHz listo · Rampa 0 -> 1008 -> 0"
          : f === "dos_leds.py"
            ? "asyncio iniciado: GPIO18 (300ms) + GPIO19 (1000ms)"
            : "LED GPIO2 parpadeando cada 0.5 s (Ctrl+C para parar)",
    ],
    targetMem: "RAM",
  },
  {
    id: "upload",
    label: "Upload file to remote filesystem",
    badge: "Guardar en Flash",
    cmd: (f) => `mpremote connect COM3 fs cp ${f} :${f}`,
    effectTitle: "Copia el archivo dentro de la memoria Flash",
    effectDesc:
      "Graba el archivo en el sistema de archivos interno del ESP32. Si lo subes con el nombre main.py, el micro lo ejecutará automáticamente cada vez que encienda.",
    terminalOut: (f) => [
      `> cp ${f} :${f}`,
      `100% · Archivo guardado en flash del ESP32`,
      `Tip: renombra o sube como :main.py para autoarranque`,
    ],
    targetMem: "FLASH",
  },
  {
    id: "repl",
    label: "Enter REPL prompt",
    badge: "Consola >>>",
    cmd: () => `mpremote connect COM3 repl`,
    effectTitle: "Abre la consola interactiva de MicroPython",
    effectDesc:
      "Te conecta en vivo con el intérprete >>> del ESP32 para ver todos los print(), detectar errores y probar pines al instante. Usa Ctrl+C para detener y Ctrl+] para salir.",
    terminalOut: () => [
      "Connected to MicroPython on ESP32 (COM3)",
      ">>> from machine import Pin",
      ">>> Pin(2, Pin.OUT).on()",
      "# Ctrl+C detiene · Ctrl+] libera el puerto",
    ],
    targetMem: "REPL",
  },
  {
    id: "reset",
    label: "Soft reset device",
    badge: "Reiniciar",
    cmd: () => `mpremote connect COM3 reset`,
    effectTitle: "Reinicia el ESP32 y ejecuta boot.py → main.py",
    effectDesc:
      "Equivale a pulsar el botón físico EN / RST de la placa. Limpia la memoria RAM y arranca el programa main.py guardado en la flash.",
    terminalOut: () => [
      "> Soft resetting ESP32 on COM3...",
      "MPY: soft reboot",
      "Ejecutando boot.py -> main.py automáticamente",
    ],
    targetMem: "BOOT",
  },
];

export function MpremoteVisualGuide({
  file = "main.py",
  onClose,
}: {
  file?: string;
  onClose?: () => void;
}) {
  const [stepIdx, setStepIdx] = useState(1);
  const [selectedAction, setSelectedAction] = useState<MenuActionId>("run");

  const step = VISUAL_STEPS[stepIdx] ?? VISUAL_STEPS[0]!;
  const activeOption = MENU_OPTIONS.find((m) => m.id === selectedAction) ?? MENU_OPTIONS[0]!;

  const selectStep = (idx: number) => {
    setStepIdx(idx);
    const next = VISUAL_STEPS[idx];
    if (next) setSelectedAction(next.action);
  };

  const selectMenuOption = (id: MenuActionId) => {
    setSelectedAction(id);
    if (id === "run" || id === "upload") setStepIdx(2);
    else if (id === "repl" || id === "reset") setStepIdx(3);
  };

  const workspaceFiles = ["boot.py", "main.py", "motor_rampa.py", "dos_leds.py", "wifi_led.py"];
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

        {/* Tarjeta resumen de la opción seleccionada del listado */}
        <div className="rounded-2xl border-2 border-slide-accent-3/60 bg-slide-surface px-5 py-3">
          <div className="flex items-center justify-between gap-3">
            <span className="slide-kicker text-[19px] text-slide-accent-3">
              Opción elegida · {activeOption.badge}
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

      {/* Columna derecha: Maqueta interactiva de VS Code + Serial Ports + Clic derecho en COM */}
      <div className="flex min-h-0 flex-col overflow-hidden rounded-3xl border-2 border-slide-line bg-[#111622] shadow-2xl">
        {/* Barra superior estilo VS Code */}
        <div className="flex items-center justify-between border-b border-slide-line bg-slide-surface-2 px-5 py-2.5">
          <div className="flex items-center gap-2.5">
            <span className="h-3.5 w-3.5 rounded-full bg-slide-danger" />
            <span className="h-3.5 w-3.5 rounded-full bg-slide-accent-2" />
            <span className="h-3.5 w-3.5 rounded-full bg-slide-accent" />
            <span className="ml-2 font-code text-[18px] font-semibold text-slide-fg">
              Visual Studio Code — taller-esp32 ({file})
            </span>
          </div>
          <div className="flex items-center gap-2 rounded-full border border-slide-accent/50 bg-slide-accent/15 px-3.5 py-0.5 text-[17px] font-semibold text-slide-accent">
            <Usb className="h-4 w-4" />
            ESP32 conectado · COM3
          </div>
        </div>

        {/* Cuerpo de VS Code: Explorer + Editor + Menú contextual */}
        <div className="relative grid min-h-0 flex-1 grid-cols-[315px_1fr]">
          {/* Sidebar Explorer */}
          <div className="flex flex-col border-r border-slide-line bg-[#161c2b]">
            <div className="border-b border-slide-line/60 px-4 py-2 text-[16px] font-bold tracking-wider text-slide-muted">
              EXPLORER
            </div>

            {/* Archivos del proyecto */}
            <div className="px-3 py-2">
              <div className="mb-1 flex items-center gap-2 px-2 text-[18px] font-semibold text-slide-fg">
                <FolderOpen className="h-4 w-4 text-slide-accent-2" />
                TALLER-ESP32
              </div>
              <div className="space-y-0.5 pl-2">
                {filesList.map((f) => {
                  const isTarget = f === file;
                  return (
                    <div
                      key={f}
                      className={`flex items-center justify-between rounded-lg px-2.5 py-1 font-code text-[17px] ${
                        isTarget
                          ? "bg-slide-accent/20 font-bold text-slide-accent ring-1 ring-slide-accent/60"
                          : "text-slide-muted"
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <FileCode2 className="h-4 w-4" />
                        {f}
                      </span>
                      {isTarget && stepIdx === 0 && (
                        <span className="rounded bg-slide-accent px-1.5 py-0.5 text-[13px] text-slide-bg">
                          Ctrl+S ✓
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Sección SERIAL PORTS (MPRemote) */}
            <div
              className={`mt-auto border-t-2 px-3 py-2.5 transition-colors ${
                stepIdx >= 1
                  ? "border-slide-accent bg-slide-surface/90"
                  : "border-slide-line bg-slide-surface/40"
              }`}
            >
              <div className="mb-2 flex items-center justify-between px-1">
                <span className="text-[17px] font-bold tracking-wider text-slide-accent-3">
                  SERIAL PORTS
                </span>
                <span
                  title="Refresh Serial Ports"
                  className="flex items-center gap-1 rounded-md border border-slide-line px-2 py-0.5 text-[15px] text-slide-fg"
                >
                  <RefreshCw className="h-3.5 w-3.5 text-slide-accent" />
                  Refresh
                </span>
              </div>

              <div className="space-y-1.5">
                {/* Puerto COM3 activo */}
                <div
                  className={`relative flex items-center justify-between rounded-xl border-2 px-3 py-2 transition-all ${
                    stepIdx >= 1
                      ? "border-slide-accent bg-slide-accent/15 shadow-[0_0_20px_rgba(74,222,128,0.2)]"
                      : "border-slide-line bg-slide-bg"
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 font-code text-[20px] font-bold text-slide-fg">
                      <span className="h-2.5 w-2.5 rounded-full bg-slide-accent" />
                      COM3
                    </div>
                    <div className="truncate text-[15px] text-slide-muted">Silicon Labs CP210x</div>
                  </div>
                  <div className="flex shrink-0 items-center gap-1 rounded-lg bg-slide-accent px-2 py-1 text-[14px] font-bold text-slide-bg">
                    <MousePointerClick className="h-3.5 w-3.5" />
                    Clic der.
                  </div>
                </div>

                {/* Otro puerto de ejemplo */}
                <div className="flex items-center justify-between rounded-xl border border-slide-line/50 bg-slide-bg/60 px-3 py-1.5 text-slide-muted opacity-60">
                  <div>
                    <div className="font-code text-[17px]">COM1</div>
                    <div className="text-[14px]">Puerto de sistema</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Área derecha: Editor + Menú contextual flotante */}
          <div className="relative flex flex-col justify-between bg-[#0f141f] p-4">
            {/* Pestaña abierta del editor */}
            <div>
              <div className="mb-2.5 flex items-center justify-between border-b border-slide-line/70 pb-2">
                <div className="flex items-center gap-2 rounded-t-lg border border-b-0 border-slide-line bg-slide-surface px-3.5 py-1 font-code text-[18px] text-slide-accent">
                  <FileCode2 className="h-4 w-4" />
                  {file}
                  <CheckCircle2 className="h-4 w-4 text-slide-accent" />
                </div>
                <span className="font-code text-[16px] text-slide-muted">
                  Paso {stepIdx + 1}/4 · Elige del listado
                </span>
              </div>

              {/* Menú contextual realista del clic derecho sobre COM3 */}
              <div className="rounded-2xl border-2 border-slide-accent-3 bg-slide-surface p-2.5 shadow-2xl">
                <div className="mb-2 flex items-center justify-between border-b border-slide-line px-2.5 pb-1.5">
                  <span className="flex items-center gap-2 text-[18px] font-bold text-slide-accent-3">
                    <MousePointerClick className="h-4 w-4" />
                    Menú al hacer clic derecho en COM3:
                  </span>
                  <span className="font-code text-[16px] text-slide-muted">{file}</span>
                </div>

                <div className="space-y-1.5">
                  {MENU_OPTIONS.map((opt) => {
                    const isSelected = opt.id === selectedAction;
                    const Icon =
                      opt.id === "run"
                        ? Play
                        : opt.id === "upload"
                          ? Upload
                          : opt.id === "repl"
                            ? Terminal
                            : RotateCcw;
                    return (
                      <button
                        key={opt.id}
                        onClick={() => selectMenuOption(opt.id)}
                        className={`flex w-full items-center justify-between gap-2 rounded-xl px-3.5 py-2 text-left transition-all ${
                          isSelected
                            ? "bg-slide-accent text-slide-bg shadow-md"
                            : "bg-slide-bg/70 text-slide-fg hover:bg-slide-surface-2"
                        }`}
                      >
                        <span className="flex items-center gap-2.5 text-[20px] font-semibold">
                          <Icon className="h-5 w-5 shrink-0" />
                          {opt.label}
                        </span>
                        <span
                          className={`shrink-0 rounded-full px-3 py-0.5 font-code text-[15px] font-bold ${
                            isSelected
                              ? "bg-slide-bg text-slide-accent"
                              : "bg-slide-surface-2 text-slide-muted"
                          }`}
                        >
                          {opt.badge}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Estado del ESP32 + Terminal de salida */}
            <div className="mt-3 space-y-2.5">
              {/* Indicador visual de destino en el ESP32 */}
              <div className="grid grid-cols-2 gap-2.5">
                <div
                  className={`rounded-xl border-2 px-3.5 py-2 ${
                    activeOption.targetMem === "RAM"
                      ? "border-slide-accent bg-slide-accent/15"
                      : "border-slide-line bg-slide-surface/50 opacity-65"
                  }`}
                >
                  <div className="font-code text-[17px] font-bold text-slide-accent">
                    RAM (temporal)
                  </div>
                  <div className="text-[17px] leading-tight text-slide-fg">
                    Run ejecuta aquí · se borra al reiniciar
                  </div>
                </div>
                <div
                  className={`rounded-xl border-2 px-3.5 py-2 ${
                    activeOption.targetMem === "FLASH" || activeOption.targetMem === "BOOT"
                      ? "border-slide-accent-2 bg-slide-accent-2/15"
                      : "border-slide-line bg-slide-surface/50 opacity-65"
                  }`}
                >
                  <div className="font-code text-[17px] font-bold text-slide-accent-2">
                    Flash (permanente)
                  </div>
                  <div className="text-[17px] leading-tight text-slide-fg">
                    Upload guarda · main.py arranca solo
                  </div>
                </div>
              </div>

              {/* Terminal inferior de VS Code */}
              <div className="rounded-xl border border-slide-line bg-[#0a0e17] px-3.5 py-2.5 font-code">
                <div className="mb-1 flex items-center justify-between text-[15px] text-slide-muted">
                  <span>TERMINAL · {activeOption.cmd(file)}</span>
                  <span className="text-slide-accent">● Conectado</span>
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
      </div>
    </div>
  );
}

/* ---------- Tarjeta compacta pero visual en cada ejercicio + botón a pantalla completa ---------- */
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
            Guía visual paso a paso · VS Code + MPRemote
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
            Cargar <span className="font-code text-slide-accent">{file}</span> al ESP32
          </div>
          <button
            onClick={() => setOpen(true)}
            className="flex items-center gap-2 rounded-xl border-2 border-slide-accent bg-slide-accent/15 px-3.5 py-1 text-[18px] font-semibold text-slide-accent transition-colors hover:bg-slide-accent hover:text-slide-bg"
          >
            <Maximize2 className="h-4 w-4" />
            Ver guía visual (clic der. en COM)
          </button>
        </div>

        <div className="mt-2.5 grid grid-cols-4 gap-2.5">
          <div className="rounded-xl border border-slide-line bg-slide-bg/80 px-3 py-2">
            <div className="flex items-center gap-1.5 font-code text-[17px] font-bold text-slide-accent">
              <Usb className="h-4 w-4 shrink-0" /> 1. Conecta
            </div>
            <div className="mt-0.5 text-[17px] leading-tight text-slide-fg">
              USB + <span className="font-code text-slide-accent-2">{file}</span> (Ctrl+S)
            </div>
          </div>

          <div className="rounded-xl border border-slide-line bg-slide-bg/80 px-3 py-2">
            <div className="flex items-center gap-1.5 font-code text-[17px] font-bold text-slide-accent-3">
              <MousePointerClick className="h-4 w-4 shrink-0" /> 2. Puerto COM
            </div>
            <div className="mt-0.5 text-[17px] leading-tight text-slide-fg">
              Serial Ports → <b>clic der. COM</b>
            </div>
          </div>

          <div className="rounded-xl border border-slide-line bg-slide-bg/80 px-3 py-2">
            <div className="flex items-center gap-1.5 font-code text-[17px] font-bold text-slide-accent">
              <Play className="h-4 w-4 shrink-0" /> 3. Del listado
            </div>
            <div className="mt-0.5 text-[17px] leading-tight text-slide-fg">
              <b>Run file</b> o <b>Upload file</b>
            </div>
          </div>

          <div className="rounded-xl border border-slide-line bg-slide-bg/80 px-3 py-2">
            <div className="flex items-center gap-1.5 font-code text-[17px] font-bold text-slide-accent-2">
              <RotateCcw className="h-4 w-4 shrink-0" /> 4. REPL / RST
            </div>
            <div className="mt-0.5 text-[17px] leading-tight text-slide-fg">
              <b>Enter REPL</b> o botón <b>RST</b>
            </div>
          </div>
        </div>
      </div>

      {modal && (overlayHost ? createPortal(modal, overlayHost) : modal)}
    </>
  );
}
