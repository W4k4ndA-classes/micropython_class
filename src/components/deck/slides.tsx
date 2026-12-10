import { useEffect, useRef, useState, type ComponentType } from "react";
import { Code } from "./Code";
import { LoadSteps, MpremoteVisualGuide } from "./MpremoteVisualGuide";
import {
  Battery,
  C,
  Card,
  Esp32,
  Gnd,
  Led,
  Legend,
  Module,
  Motor,
  Pill,
  Resistor,
  SimButton,
  SlideLayout,
  Wire,
} from "./parts";

/* ---------- helpers ---------- */
function useBlink(ms: number, enabled = true) {
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (!enabled) return;
    const t = setInterval(() => setOn((v) => !v), ms);
    return () => clearInterval(t);
  }, [ms, enabled]);
  return enabled ? on : false;
}

function useSpin(speed: number) {
  const [angle, setAngle] = useState(0);
  const sp = useRef(speed);
  sp.current = speed;
  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    const tick = (t: number) => {
      const dt = t - last;
      last = t;
      if (sp.current > 0) setAngle((a) => (a + sp.current * dt * 1.2) % 360);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);
  return angle;
}

/* ---------- 1. Portada ---------- */
function Cover() {
  const on = useBlink(600);
  return (
    <SlideLayout>
      <div className="grid h-full grid-cols-[1.25fr_1fr] items-center gap-16">
        <div>
          <Pill className="mb-10 text-slide-accent">Taller para docentes de electrónica</Pill>
          <h1 className="slide-title-lg">
            Micro<span className="text-slide-accent">Python</span>
            <br />+ ESP32
          </h1>
          <p className="slide-body-lg mt-10 max-w-[900px] text-slide-muted">
            Del <span className="text-slide-fg">print("hola")</span> al hardware real: LEDs, motores
            y WiFi con unas pocas líneas de Python.
          </p>
          <p className="slide-caption mt-14 text-slide-muted">
            Usa ← → o desliza para avanzar · F para pantalla completa · G para ver todas
          </p>
        </div>
        <svg viewBox="0 0 520 560" className="w-full">
          <Esp32
            x={140}
            y={70}
            h={440}
            onboardLed={on}
            pins={[
              { label: "3V3", y: 150 },
              { label: "GPIO2", y: 220, color: C.cyan },
              { label: "GND", y: 290 },
            ]}
          />
          <circle
            cx={260}
            cy={290}
            r={240}
            style={{
              fill: "none",
              stroke: C.accent,
              strokeOpacity: on ? 0.25 : 0.08,
              strokeWidth: 2,
              transition: "stroke-opacity .3s",
            }}
          />
        </svg>
      </div>
    </SlideLayout>
  );
}

/* ---------- 2. Qué es ---------- */
function WhatIs() {
  return (
    <SlideLayout kicker="01 · ¿Qué es?" title="Python 3, a dieta, viviendo dentro de un chip" n={2}>
      <div className="grid h-full grid-cols-[1fr_1fr] gap-14">
        <div className="space-y-8">
          <p className="slide-body-lg">
            MicroPython es una{" "}
            <b className="text-slide-accent">implementación ligera de Python 3</b> que corre
            directamente sobre el microcontrolador, sin sistema operativo.
          </p>
          <p className="slide-body text-slide-muted">
            Creado por Damien George (2013). Incluye un subconjunto de la librería estándar y
            módulos propios para el hardware:{" "}
            <span className="font-code text-slide-accent">machine</span>,{" "}
            <span className="font-code text-slide-accent">network</span>,{" "}
            <span className="font-code text-slide-accent">time</span>…
          </p>
          <div className="flex flex-wrap gap-4">
            {["ESP32", "ESP8266", "Raspberry Pi Pico", "STM32", "micro:bit"].map((b) => (
              <Pill key={b}>{b}</Pill>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-2 gap-6">
          {[
            ["~256 KB", "de flash para el intérprete"],
            ["~16 KB", "de RAM mínima para funcionar"],
            ["REPL", "consola interactiva por USB"],
            [".py", "tus programas, como archivos"],
          ].map(([a, b]) => (
            <Card key={a} className="flex flex-col justify-center">
              <div className="slide-subtitle font-code text-slide-accent">{a}</div>
              <div className="slide-caption mt-3 text-slide-muted">{b}</div>
            </Card>
          ))}
        </div>
      </div>
    </SlideLayout>
  );
}

/* ---------- 3. Cómo funciona ---------- */
const STAGES = [
  ["main.py", "Tu código fuente, guardado en la flash del ESP32"],
  ["Compilador", "Convierte el texto en bytecode al ejecutarlo"],
  ["Máquina virtual", "Interpreta el bytecode instrucción por instrucción"],
  ["machine / HAL", "Traduce Pin(2).on() a registros del chip"],
  ["Hardware", "GPIO, PWM, ADC, WiFi, I2C, SPI…"],
] as const;

function HowItWorks() {
  const [step, setStep] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setStep((s) => (s + 1) % STAGES.length), 1800);
    return () => clearInterval(t);
  }, []);
  return (
    <SlideLayout kicker="01 · ¿Cómo funciona?" title="Del texto al pin en cinco pasos" n={3}>
      <div className="flex h-full flex-col justify-between">
        <div className="grid grid-cols-5 gap-5">
          {STAGES.map(([t, d], i) => (
            <button
              key={t}
              onClick={(e) => {
                e.stopPropagation();
                setStep(i);
              }}
              className={`rounded-3xl border-2 p-7 text-left transition-all duration-500 ${
                i === step
                  ? "-translate-y-3 border-slide-accent bg-slide-surface-2 shadow-(--slide-glow)"
                  : "border-slide-line bg-slide-surface"
              }`}
            >
              <div className="slide-caption font-code text-slide-muted">0{i + 1}</div>
              <div
                className={`slide-body mt-3 font-semibold ${i === step ? "text-slide-accent" : ""}`}
              >
                {t}
              </div>
              <div className="slide-caption mt-4 min-h-[120px] text-slide-muted">{d}</div>
            </button>
          ))}
        </div>
        <div className="grid grid-cols-[1fr_1fr] gap-10">
          <Card>
            <div className="slide-kicker mb-5 text-slide-accent-3">REPL · Read‑Eval‑Print‑Loop</div>
            <pre className="slide-code text-slide-fg">
              <span className="text-slide-accent">&gt;&gt;&gt; </span>from machine import Pin{"\n"}
              <span className="text-slide-accent">&gt;&gt;&gt; </span>led = Pin(2, Pin.OUT){"\n"}
              <span className="text-slide-accent">&gt;&gt;&gt; </span>led.on(){" "}
              <span className="text-slide-muted"># ¡se enciende ya!</span>
            </pre>
          </Card>
          <Card className="flex flex-col justify-center">
            <p className="slide-body">
              Al arrancar, el ESP32 ejecuta{" "}
              <span className="font-code text-slide-accent-2">boot.py</span> y luego{" "}
              <span className="font-code text-slide-accent-2">main.py</span>. No hace falta flashear
              cada vez: conectas el ESP32 por USB, haces{" "}
              <b className="text-slide-accent-3">clic derecho en el puerto COM</b> dentro de{" "}
              <b>Serial Ports</b> en VS Code y eliges{" "}
              <b className="text-slide-accent">Run file on remote device</b>.
            </p>
          </Card>
        </div>
      </div>
    </SlideLayout>
  );
}

/* ---------- 4. Para qué sirve ---------- */
function Uses() {
  const uses = [
    ["🎓", "Docencia", "Enseñar electrónica y programación a la vez, con resultados inmediatos."],
    [
      "⚡",
      "Prototipado rápido",
      "Probar sensores y actuadores en minutos desde el REPL de MPRemote en VS Code.",
    ],
    ["📡", "IoT", "WiFi y Bluetooth integrados: domótica, telemetría, servidores web."],
    ["🤖", "Robótica y control", "Motores, servos, PWM, lectura de encoders y sensores."],
  ];
  return (
    <SlideLayout
      kicker="01 · ¿Para qué sirve?"
      title="Ideal donde importa más aprender que exprimir el chip"
      n={4}
    >
      <div className="grid h-full grid-cols-2 gap-8">
        {uses.map(([i, t, d]) => (
          <Card key={t} className="flex items-start gap-8">
            <div className="text-[72px] leading-none">{i}</div>
            <div>
              <div className="slide-subtitle">{t}</div>
              <p className="slide-body mt-4 text-slide-muted">{d}</p>
            </div>
          </Card>
        ))}
      </div>
    </SlideLayout>
  );
}

/* ---------- 5. Mismo programa ---------- */
function SideBySide() {
  return (
    <SlideLayout kicker="02 · MicroPython vs C/C++" title="El mismo parpadeo, dos idiomas" n={5}>
      <div className="grid grid-cols-2 gap-10">
        <div>
          <Pill className="mb-5 text-slide-accent">MicroPython · 6 líneas</Pill>
          <Code
            title="main.py"
            code={`
from machine import Pin
import time

led = Pin(2, Pin.OUT)
while True:
    led.value(not led.value())
    time.sleep(0.5)`}
          />
        </div>
        <div>
          <Pill className="mb-5 text-slide-accent-2">C++ (Arduino) · compilar + grabar</Pill>
          <Code
            title="blink.ino"
            code={`
void setup() {
  pinMode(2, OUTPUT);
}

void loop() {
  digitalWrite(2, HIGH);
  delay(500);
  digitalWrite(2, LOW);
  delay(500);
}`}
          />
        </div>
      </div>
      <p className="slide-body mt-10 text-slide-muted">
        La lógica es la misma. La diferencia está en el{" "}
        <b className="text-slide-fg">ciclo de trabajo</b>: en Python editas y ejecutas; en C++
        compilas, grabas y reinicias.
      </p>
    </SlideLayout>
  );
}

/* ---------- 6. Ventajas y desventajas ---------- */
const CRITERIA = [
  ["Curva de aprendizaje", "Muy suave, sintaxis Python", "Más pronunciada: tipos, punteros", "py"],
  ["Ciclo editar → probar", "Segundos, REPL interactivo", "Compilar y grabar cada cambio", "py"],
  ["Velocidad de ejecución", "10–100× más lento (interpretado)", "Máxima, código nativo", "c"],
  ["Uso de memoria", "Intérprete + recolector de basura", "Control total y mínimo", "c"],
  ["Tiempo real estricto", "Latencias variables (GC)", "Temporización precisa", "c"],
  ["Librerías y ecosistema", "Creciendo, menos drivers", "Enorme (Arduino, ESP‑IDF)", "c"],
  [
    "Legibilidad y depuración",
    "Errores claros con número de línea",
    "Errores de compilación crípticos",
    "py",
  ],
] as const;

function ProsCons() {
  const [sel, setSel] = useState<number | null>(null);
  return (
    <SlideLayout kicker="02 · Ventajas y desventajas" title="¿Cuándo elegir cada uno?" n={6}>
      <div className="overflow-hidden rounded-3xl border border-slide-line">
        <div className="slide-caption grid grid-cols-[1.1fr_1.3fr_1.3fr] bg-slide-surface-2 font-semibold">
          <div className="px-8 py-4 text-slide-muted">Criterio</div>
          <div className="px-8 py-4 text-slide-accent">MicroPython</div>
          <div className="px-8 py-4 text-slide-accent-2">C / C++</div>
        </div>
        {CRITERIA.map(([k, py, c, win], i) => (
          <button
            key={k}
            onClick={(e) => {
              e.stopPropagation();
              setSel(sel === i ? null : i);
            }}
            className={`slide-caption grid w-full grid-cols-[1.1fr_1.3fr_1.3fr] border-t border-slide-line text-left transition-colors ${
              sel === i ? "bg-slide-surface-2" : "bg-slide-surface hover:bg-slide-surface-2"
            }`}
          >
            <div className="px-8 py-3.5 font-semibold">{k}</div>
            <div
              className={`px-8 py-3.5 ${win === "py" ? "text-slide-accent" : "text-slide-muted"}`}
            >
              {win === "py" ? "✔ " : "✖ "}
              {py}
            </div>
            <div
              className={`px-8 py-3.5 ${win === "c" ? "text-slide-accent-2" : "text-slide-muted"}`}
            >
              {win === "c" ? "✔ " : "✖ "}
              {c}
            </div>
          </button>
        ))}
      </div>
      <p className="slide-body mt-5 text-slide-muted">
        Regla práctica: <b className="text-slide-accent">MicroPython para aprender y prototipar</b>,{" "}
        <b className="text-slide-accent-2">C/C++ para producción y tiempo real</b>.
      </p>
    </SlideLayout>
  );
}

/* ---------- 7. Instalación ---------- */
type Step = { t: string; d: string; code: string; links?: { label: string; href: string }[] };
const STEPS: Step[] = [
  {
    t: "Ten Python 3.10 o superior",
    d: "Comprueba la versión en una terminal. Si no lo tienes, descarga la última versión de Python 3 (en Windows marca “Add python.exe to PATH”).",
    code: "python --version\n# o en Windows:\npy --version",
    links: [{ label: "Descargar Python 3", href: "https://www.python.org/downloads/" }],
  },
  {
    t: "Conecta y verifica el ESP32",
    d: "Conéctalo por USB y busca su puerto: COM3 en Windows, /dev/ttyUSB0 en Linux. Si no aparece, instala el driver de tu placa (CP210x o CH340).",
    code: "# Windows: Administrador de dispositivos → Puertos (COM y LPT)\n# Linux / macOS:\nls /dev/ttyUSB* /dev/cu.*",
    links: [
      {
        label: "Driver CP210x (Silicon Labs)",
        href: "https://www.silabs.com/developer-tools/usb-to-uart-bridge-vcp-drivers?tab=downloads",
      },
      { label: "Driver CH340 (WCH)", href: "https://www.wch-ic.com/downloads/CH341SER_EXE.html" },
    ],
  },
  {
    t: "Instala esptool",
    d: "Herramienta oficial de Espressif para grabar la memoria flash. Usa cualquiera de los dos comandos.",
    code: "pip install esptool\n# o en Windows:\npy -m pip install esptool",
  },
  {
    t: "Borra la flash",
    d: "Deja el chip limpio, como indica la documentación oficial de MicroPython. Si no conecta, mantén presionado el botón BOOT al empezar.",
    code: "py -m esptool erase-flash",
    links: [
      {
        label: "Documentación oficial MicroPython ESP32",
        href: "https://docs.micropython.org/en/latest/esp32/tutorial/intro.html",
      },
    ],
  },
  {
    t: "Descarga el firmware",
    d: "En micropython.org/download/ESP32_GENERIC baja hasta la parte inferior de la página, donde están los archivos, y descarga el primero de la lista (el que dice “latest”).",
    code: "# Ejemplo de nombre de archivo:\nESP32_GENERIC-20260824-v1.29.0.bin",
    links: [
      {
        label: "micropython.org/download/ESP32_GENERIC",
        href: "https://micropython.org/download/ESP32_GENERIC/",
      },
    ],
  },
  {
    t: "Graba el micro",
    d: "Reemplaza ESP32_BOARD_NAME-DATE-VERSION.bin por el nombre exacto del archivo descargado, incluyendo el .bin final.",
    code: "py -m esptool --baud 460800 write-flash 0x1000 ESP32_BOARD_NAME-DATE-VERSION.bin\n\n# por ejemplo:\npy -m esptool --baud 460800 write-flash 0x1000 ESP32_GENERIC-20260824-v1.29.0.bin",
  },
  {
    t: "Instala VS Code + MPRemote",
    d: "Instala VS Code y el módulo mpremote en tu computadora. En Extensiones (Ctrl+Shift+X), busca MPRemote de DavesCodeMusings e instálala. La extensión usa ese módulo para comunicarse con MicroPython.",
    code: "# Terminal de Windows:\npy -m pip install mpremote\n# Linux / macOS: python3 -m pip install mpremote\n\n# En VS Code, Ctrl+P y pega:\next install DavesCodeMusings.mpremote",
    links: [
      { label: "Descargar VS Code", href: "https://code.visualstudio.com/download" },
      {
        label: "Extensión MPRemote",
        href: "https://marketplace.visualstudio.com/items?itemName=DavesCodeMusings.mpremote",
      },
    ],
  },
  {
    t: "Conecta MPRemote al ESP32",
    d: "Abre la carpeta de tu proyecto en VS Code y conecta el ESP32 por USB. En el Explorador (panel izquierdo), baja a Serial Ports y pulsa Refresh (↻). Haz clic derecho en tu puerto COM (ej. COM3) y elige Enter REPL prompt para probar la conexión.",
    code: "Explorador → SERIAL PORTS → clic derecho en COM3\nElegir del listado: Enter REPL prompt\n>>> print('Hola')\nHola\n\n# Si no encuentra mpremote, en Configuración:\n# Mpremote: Command → py -m mpremote",
    links: [
      {
        label: "Documentación de mpremote",
        href: "https://docs.micropython.org/en/latest/reference/mpremote.html",
      },
    ],
  },
  {
    t: "Carga ejercicios desde el menú visual",
    d: "Guarda tu archivo .py (Ctrl+S), haz clic derecho sobre el puerto COM en Serial Ports y elige la acción del listado: Run file ejecuta al instante en RAM sin guardar; Upload file lo copia a la flash; Soft reset reinicia el ESP32 para arrancar main.py.",
    code: "Clic derecho en COM3 → listado de opciones:\n• Run file on remote device       → probar rápido en RAM\n• Upload file to remote filesystem → guardar en la flash\n• Enter REPL prompt               → consola >>> y ver print()\n• Soft reset device               → reiniciar (Ctrl+C detiene)",
  },
];

function Install() {
  const [i, setI] = useState(0);
  const s = STEPS[i] ?? STEPS[0];
  if (!s) return null;
  return (
    <SlideLayout kicker="03 · Instalación" title="MicroPython en tu ESP32 en 9 pasos" n={7}>
      <div className="grid h-full grid-cols-[650px_1fr] gap-8">
        <div className="flex flex-col justify-between gap-2">
          {STEPS.map(({ t }, k) => (
            <button
              key={t}
              onClick={(e) => {
                e.stopPropagation();
                setI(k);
              }}
              className={`slide-caption flex items-center gap-4 rounded-2xl border-2 px-5 py-2.5 text-left transition-all ${
                k === i
                  ? "border-slide-accent bg-slide-surface-2"
                  : "border-transparent bg-slide-surface text-slide-muted hover:border-slide-line"
              }`}
            >
              <span
                className={`grid h-10 w-10 shrink-0 place-items-center rounded-full font-code font-bold ${k <= i ? "bg-slide-accent text-slide-bg" : "bg-slide-surface-2"}`}
              >
                {k + 1}
              </span>
              {t}
            </button>
          ))}
        </div>
        <div key={i} className="flex min-h-0 flex-col justify-between gap-4">
          <div className="space-y-4">
            <div className="reveal" style={{ animationDelay: "0ms" }}>
              <div className="slide-subtitle">{s.t}</div>
              <p className="slide-body mt-3 text-slide-muted">{s.d}</p>
            </div>
            {s.links && (
              <div className="reveal flex flex-wrap gap-3" style={{ animationDelay: "120ms" }}>
                {s.links.map((l) => (
                  <a
                    key={l.href}
                    href={l.href}
                    target="_blank"
                    rel="noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="slide-caption rounded-xl border-2 border-slide-accent-3 px-4 py-1.5 text-slide-accent-3 underline-offset-4 hover:bg-slide-accent-3/15 hover:underline"
                  >
                    ↗ {l.label}
                  </a>
                ))}
              </div>
            )}
            <div
              className="reveal rounded-2xl border border-slide-line bg-slide-bg p-6"
              style={{ animationDelay: "220ms" }}
            >
              <div className="slide-chrome mb-3 font-code text-slide-muted">
                referencia / terminal
              </div>
              <pre className="slide-code whitespace-pre-wrap break-all text-slide-accent">
                {s.code}
              </pre>
            </div>
          </div>
          <div className="flex gap-4">
            <SimButton onClick={() => setI(Math.max(0, i - 1))}>← Anterior</SimButton>
            <SimButton active onClick={() => setI(Math.min(STEPS.length - 1, i + 1))}>
              Siguiente paso →
            </SimButton>
          </div>
        </div>
      </div>
    </SlideLayout>
  );
}

/* ---------- 8. Guía visual: cargar ejercicios en VS Code ---------- */
function UploadGuideSlide() {
  return (
    <SlideLayout
      kicker="03 · Cargar ejercicios"
      title="Cargar ejercicios al ESP32 desde VS Code"
      n={8}
    >
      <MpremoteVisualGuide file="main.py" />
    </SlideLayout>
  );
}

/* ---------- 9. Hola mundo ---------- */
function HelloWorld() {
  const [ms, setMs] = useState(500);
  const on = useBlink(ms);
  return (
    <SlideLayout kicker="04 · Hola mundo" title="Hola mundo: hacer parpadear un LED" n={9}>
      <div className="grid h-full grid-cols-[1fr_630px] gap-8">
        <div className="flex min-h-0 flex-col justify-between gap-4">
          <Code
            size={24}
            title="main.py"
            active={on ? [6, 7] : [8, 9]}
            code={`
from machine import Pin   # control de pines digitales
import time               # pausas en segundos

led = Pin(2, Pin.OUT)     # LED integrado en la placa = GPIO2
while True:
    led.on()              # entrega 3.3 V en el pin (enciende)
    time.sleep(${(ms / 1000).toFixed(2)})      # espera antes de apagar
    led.off()             # entrega 0 V en el pin (apaga)
    time.sleep(${(ms / 1000).toFixed(2)})`}
          />
          <LoadSteps file="main.py" />
        </div>
        <Card className="flex min-h-0 flex-col items-center justify-between gap-4 p-7">
          <svg viewBox="0 0 400 500" className="h-[520px]">
            <Esp32
              x={85}
              y={50}
              h={420}
              onboardLed={on}
              pins={[{ label: "GPIO2", y: 130, color: on ? C.cyan : C.muted }]}
            />
          </svg>
          <label className="slide-caption w-full text-slide-muted">
            Intervalo de parpadeo: <span className="font-code text-slide-accent">{ms} ms</span>
            <input
              type="range"
              min={100}
              max={1500}
              step={50}
              value={ms}
              onClick={(e) => e.stopPropagation()}
              onChange={(e) => setMs(Number(e.target.value))}
              className="mt-3 w-full accent-(--slide-accent)"
            />
          </label>
        </Card>
      </div>
    </SlideLayout>
  );
}

/* ---------- 9. Motor: diagrama ---------- */
function MotorDiagram({ angle = 0, duty = 0 }: { angle?: number; duty?: number }) {
  const live = duty > 0;
  return (
    <svg viewBox="0 0 1000 560" className="w-full">
      <Esp32
        x={30}
        y={70}
        h={440}
        pins={[
          { label: "GPIO14", y: 150, color: C.accent },
          { label: "GPIO27", y: 220, color: C.cyan },
          { label: "GPIO26", y: 290, color: C.amber },
          { label: "GND", y: 440, color: C.muted },
        ]}
      />
      <Module
        x={480}
        y={90}
        w={240}
        h={400}
        title="L298N"
        sub="puente H"
        left={[
          { label: "ENA", y: 150, color: C.accent },
          { label: "IN1", y: 220, color: C.cyan },
          { label: "IN2", y: 290, color: C.amber },
          { label: "GND", y: 440, color: C.muted },
        ]}
        right={[
          { label: "OUT1", y: 180 },
          { label: "OUT2", y: 260 },
          { label: "+12V", y: 360, color: C.red },
          { label: "GND", y: 440, color: C.muted },
        ]}
      />
      <Wire
        pts={[
          [260, 150],
          [480, 150],
        ]}
        color={C.accent}
        flow={live}
      />
      <Wire
        pts={[
          [260, 220],
          [480, 220],
        ]}
        color={C.cyan}
      />
      <Wire
        pts={[
          [260, 290],
          [480, 290],
        ]}
        color={C.amber}
      />
      <Wire
        pts={[
          [260, 440],
          [480, 440],
        ]}
        color={C.muted}
      />
      <Wire
        pts={[
          [720, 180],
          [880, 180],
          [880, 150],
        ]}
        color={C.fg}
        flow={live}
      />
      <Wire
        pts={[
          [720, 260],
          [960, 260],
          [960, 150],
          [930, 150],
        ]}
        color={C.fg}
        flow={live}
      />
      <Motor x={880} y={110} angle={angle} label="" />
      <text x={880} y={40} textAnchor="middle" fontSize={20} style={{ fill: C.muted }}>
        Motor DC
      </text>
      <Battery x={830} y={330} label="7–12 V" />
      <Wire
        pts={[
          [720, 360],
          [830, 360],
        ]}
        color={C.red}
      />
      <Wire
        pts={[
          [720, 440],
          [890, 440],
          [890, 400],
        ]}
        color={C.muted}
      />
      <Gnd x={600} y={520} />
      <Wire
        pts={[
          [600, 490],
          [600, 520],
        ]}
        color={C.muted}
      />
    </svg>
  );
}

function MotorWiring() {
  return (
    <SlideLayout
      kicker="05 · Ejercicio 1 · Conexiones"
      title="Motor DC con driver L298N / L293D"
      n={11}
    >
      <div className="grid h-full grid-cols-[1.35fr_1fr] gap-10">
        <Card className="flex items-center p-6">
          <MotorDiagram />
        </Card>
        <div className="flex flex-col justify-between gap-6">
          <Legend
            items={[
              [C.accent, "ENA → GPIO14 (PWM: controla velocidad)"],
              [C.cyan, "IN1 → GPIO27 (elige sentido)"],
              [C.amber, "IN2 → GPIO26 (elige sentido)"],
              [C.muted, "GND común ESP32 + driver + batería"],
              [C.red, "+12V del driver ← batería externa del motor"],
            ]}
          />
          <Card className="space-y-4 border-slide-accent-2/60">
            <div className="slide-kicker text-slide-accent-2">⚠ Puntos clave del montaje</div>
            <p className="slide-caption">
              Retira el jumper de ENA en el L298N para poder variar la velocidad mediante PWM desde
              el GPIO14.
            </p>
            <p className="slide-caption">
              Nunca alimentes el motor directo desde un pin del ESP32: cada pin solo entrega 3.3 V y
              ~40 mA como máximo.
            </p>
            <p className="slide-caption">
              Si usas L293D: EN1 = pin 1, IN1 = pin 2, IN2 = pin 7, motor en pines 3 y 6, Vs (pin 8)
              = positivo de la batería.
            </p>
          </Card>
        </div>
      </div>
    </SlideLayout>
  );
}

/* ---------- 12. Motor: código + simulación ---------- */
function MotorCode() {
  const [duty, setDuty] = useState(0);
  const [phase, setPhase] = useState<"idle" | "up" | "hold" | "down">("idle");
  const hold = useRef(0);
  useEffect(() => {
    if (phase === "idle") return;
    const t = setInterval(() => {
      if (phase === "up")
        setDuty((d) => {
          if (d + 16 > 1008) {
            setPhase("hold");
            hold.current = 0;
            return 1008;
          }
          return d + 16;
        });
      else if (phase === "hold") {
        hold.current += 1;
        if (hold.current > 50) setPhase("down");
      } else
        setDuty((d) => {
          if (d - 16 < 0) {
            setPhase("idle");
            return 0;
          }
          return d - 16;
        });
    }, 40);
    return () => clearInterval(t);
  }, [phase]);
  const angle = useSpin(duty / 1023);
  const active =
    phase === "up" ? [10, 11] : phase === "hold" ? [13] : phase === "down" ? [15, 16] : [];
  return (
    <SlideLayout
      kicker="05 · Ejercicio 1 · Código"
      title="Arranque y frenado progresivo con un bucle for"
      n={12}
    >
      <div className="grid h-full grid-cols-[1fr_770px] gap-8">
        <div className="flex min-h-0 flex-col justify-between gap-4">
          <Code
            size={20}
            title="motor_rampa.py"
            active={active}
            code={`
from machine import Pin, PWM
import time

in1 = Pin(27, Pin.OUT)
in2 = Pin(26, Pin.OUT)
ena = PWM(Pin(14), freq=1000)   # PWM 1 kHz

in1.on(); in2.off()             # sentido: adelante
# Encendido progresivo: 0 -> 1008
for d in range(0, 1024, 16):
    ena.duty(d); time.sleep_ms(40)

time.sleep(2)                   # velocidad máxima
# Apagado progresivo: 1008 -> 0
for d in range(1008, -1, -16):
    ena.duty(d); time.sleep_ms(40)`}
          />
          <LoadSteps file="motor_rampa.py" />
        </div>
        <Card className="flex min-h-0 flex-col justify-between gap-4 p-6">
          <MotorDiagram angle={angle} duty={duty} />
          <div className="space-y-3">
            <div className="slide-caption flex items-center justify-between font-code">
              <span className="text-slide-muted">
                d = <span className="text-slide-accent">{duty}</span>
              </span>
              <span className="text-slide-muted">
                ciclo útil{" "}
                <span className="text-slide-accent">{Math.round((duty / 1023) * 100)}%</span>
              </span>
            </div>
            <div className="h-5 overflow-hidden rounded-full bg-slide-surface-2">
              <div
                className="h-full bg-slide-accent"
                style={{ width: `${(duty / 1023) * 100}%` }}
              />
            </div>
            <SimButton active={phase === "idle"} onClick={() => phase === "idle" && setPhase("up")}>
              {phase === "idle"
                ? "▶ Ejecutar programa"
                : phase === "up"
                  ? "Acelerando…"
                  : phase === "hold"
                    ? "Velocidad máxima (2 s)…"
                    : "Frenando…"}
            </SimButton>
          </div>
        </Card>
      </div>
    </SlideLayout>
  );
}

/* ---------- 14. Dos LEDs en paralelo ---------- */
function TwoLeds() {
  const [a, setA] = useState(300);
  const [b, setB] = useState(1000);
  const onA = useBlink(a);
  const onB = useBlink(b);
  return (
    <SlideLayout
      kicker="05 · Ejercicio 2 · Paralelismo"
      title="Dos LEDs, dos ritmos, cero bloqueos"
      n={14}
    >
      <div className="grid h-full grid-cols-[1fr_750px] gap-8">
        <div className="flex min-h-0 flex-col justify-between gap-3">
          <Code
            size={19}
            title="dos_leds.py"
            active={[...(onA ? [11] : []), ...(onB ? [12] : [])]}
            code={`
import asyncio
from machine import Pin

async def parpadear(pin, intervalo_ms):
    led = Pin(pin, Pin.OUT)
    while True:
        led.value(not led.value())
        await asyncio.sleep_ms(intervalo_ms)  # cede el turno

async def main():
    asyncio.create_task(parpadear(18, ${a}))
    asyncio.create_task(parpadear(19, ${b}))
    while True:
        await asyncio.sleep(1)

asyncio.run(main())`}
          />
          <p className="text-[22px] leading-snug text-slide-muted">
            <b className="text-slide-fg">time.sleep()</b> bloquea todo el chip;{" "}
            <b className="text-slide-accent">await asyncio.sleep_ms()</b> cede el turno para que
            corra el otro LED.
          </p>
          <LoadSteps file="dos_leds.py" />
        </div>
        <Card className="flex min-h-0 flex-col justify-between gap-4 p-6">
          <svg viewBox="0 0 700 440" className="max-h-[460px] w-full">
            <Esp32
              x={20}
              y={40}
              h={380}
              pins={[
                { label: "GPIO18", y: 130, color: C.red },
                { label: "GPIO19", y: 250, color: C.accent },
                { label: "GND", y: 370, color: C.muted },
              ]}
            />
            <Wire
              pts={[
                [250, 130],
                [340, 130],
              ]}
              color={C.red}
              flow={onA}
            />
            <Resistor x={380} y={130} label="220 Ω" />
            <Wire
              pts={[
                [414, 130],
                [500, 130],
              ]}
              color={C.red}
              flow={onA}
            />
            <Led x={526} y={130} on={onA} color={C.red} />
            <Wire
              pts={[
                [250, 250],
                [340, 250],
              ]}
              color={C.accent}
              flow={onB}
            />
            <Resistor x={380} y={250} label="220 Ω" />
            <Wire
              pts={[
                [414, 250],
                [500, 250],
              ]}
              color={C.accent}
              flow={onB}
            />
            <Led x={526} y={250} on={onB} color={C.accent} />
            <Wire
              pts={[
                [552, 130],
                [640, 130],
                [640, 370],
                [250, 370],
              ]}
              color={C.muted}
            />
            <Wire
              pts={[
                [552, 250],
                [640, 250],
              ]}
              color={C.muted}
            />
            <text
              x={655}
              y={300}
              fontSize={16}
              style={{ fill: C.muted }}
              transform="rotate(90 655 300)"
            >
              cátodos a GND
            </text>
          </svg>
          <div className="grid grid-cols-2 gap-4">
            {[
              ["LED rojo · GPIO18", a, setA],
              ["LED verde · GPIO19", b, setB],
            ].map(([l, v, set]) => (
              <label key={l as string} className="text-[20px] text-slide-muted">
                {l as string}: <span className="font-code text-slide-accent">{v as number} ms</span>
                <input
                  type="range"
                  min={100}
                  max={2000}
                  step={50}
                  value={v as number}
                  onClick={(e) => e.stopPropagation()}
                  onChange={(e) => (set as (n: number) => void)(Number(e.target.value))}
                  className="mt-2 w-full accent-(--slide-accent)"
                />
              </label>
            ))}
          </div>
        </Card>
      </div>
    </SlideLayout>
  );
}

/* ---------- 12. WiFi ---------- */
function Wifi() {
  const [on, setOn] = useState(false);
  const [log, setLog] = useState<string[]>(["Conectado a WiFi · IP 192.168.1.50"]);
  const angle = useSpin(on ? 0.8 : 0);
  const send = (v: boolean) => {
    setOn(v);
    setLog((l) => [...l.slice(-3), `GET /?led=${v ? "on" : "off"}  → 200 OK`]);
  };
  return (
    <SlideLayout
      kicker="05 · Ejercicio 3 · WiFi"
      title="Encender un LED o motor desde el celular"
      n={16}
    >
      <div className="grid h-full grid-cols-[1fr_770px] gap-8">
        <div className="flex min-h-0 flex-col justify-between gap-3">
          <Code
            size={18}
            title="wifi_led.py"
            active={on ? [15] : [16]}
            code={`
import network, socket
from machine import Pin
salida = Pin(23, Pin.OUT)  # LED / transistor

wlan = network.WLAN(network.STA_IF)
wlan.active(True)
wlan.connect("MiRed", "MiClave")
while not wlan.isconnected(): pass
print("IP:", wlan.ifconfig()[0])
s = socket.socket()
s.bind(("", 80)); s.listen(1)
while True:
    cl, addr = s.accept()
    req = cl.recv(1024).decode()
    if "/?led=on" in req:  salida.on()
    if "/?led=off" in req: salida.off()
    cl.send("HTTP/1.0 200 OK\\r\\n\\r\\n")
    cl.send("<a href=?led=on>ON</a> ")
    cl.send("<a href=?led=off>OFF</a>")
    cl.close()`}
          />
          <LoadSteps file="wifi_led.py" />
        </div>
        <div className="flex min-h-0 flex-col justify-between gap-4">
          <Card className="p-4">
            <svg viewBox="0 0 800 330" className="max-h-[340px] w-full">
              <Esp32
                x={20}
                y={30}
                h={280}
                pins={[
                  { label: "GPIO23", y: 100, color: C.accent },
                  { label: "GND", y: 260, color: C.muted },
                ]}
              />
              <Wire
                pts={[
                  [250, 100],
                  [330, 100],
                ]}
                color={C.accent}
                flow={on}
              />
              <Resistor x={370} y={100} label="220 Ω" />
              <Wire
                pts={[
                  [404, 100],
                  [460, 100],
                ]}
                color={C.accent}
                flow={on}
              />
              <Led x={486} y={100} on={on} color={C.accent} />
              <Wire
                pts={[
                  [512, 100],
                  [560, 100],
                  [560, 260],
                  [250, 260],
                ]}
                color={C.muted}
              />
              <Wire
                pts={[
                  [300, 100],
                  [300, 190],
                  [600, 190],
                ]}
                color={C.cyan}
              />
              <rect
                x={600}
                y={160}
                width={80}
                height={60}
                rx={8}
                style={{ fill: C.surface2, stroke: C.cyan, strokeWidth: 3 }}
              />
              <text x={640} y={196} textAnchor="middle" fontSize={15} style={{ fill: C.cyan }}>
                1k+2N2222
              </text>
              <Motor x={720} y={80} angle={angle} label="" />
              <Wire
                pts={[
                  [680, 190],
                  [720, 190],
                  [720, 138],
                ]}
                color={C.cyan}
              />
              <text x={640} y={250} textAnchor="middle" fontSize={15} style={{ fill: C.muted }}>
                + diodo 1N4007
              </text>
            </svg>
          </Card>
          <div className="grid grid-cols-[300px_1fr] gap-5">
            <div className="rounded-[36px] border-4 border-slide-line bg-slide-bg p-5">
              <div className="slide-chrome mb-4 truncate rounded-full bg-slide-surface-2 px-4 py-2 font-code text-slide-muted">
                192.168.1.50
              </div>
              <div className="slide-caption mb-4 text-center font-semibold">Control ESP32</div>
              <div className="flex flex-col gap-3">
                <SimButton active={on} onClick={() => send(true)}>
                  ON
                </SimButton>
                <SimButton active={!on} onClick={() => send(false)}>
                  OFF
                </SimButton>
              </div>
            </div>
            <div className="rounded-2xl border border-slide-line bg-slide-bg p-5 font-code">
              <div className="slide-chrome mb-3 text-slide-muted">Terminal MPRemote · VS Code</div>
              {log.map((l, i) => (
                <div key={i} className="slide-chrome py-1 text-slide-accent">
                  {l}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </SlideLayout>
  );
}

/* ---------- Explicaciones paso a paso ---------- */
type Expl = { lines: number[]; t: string; d: string };

function Explainer({
  kicker,
  title,
  n,
  file,
  code,
  codeSize = 24,
  principle,
  steps,
}: {
  kicker: string;
  title: string;
  n: number;
  file: string;
  code: string;
  codeSize?: number;
  principle: string;
  steps: Expl[];
}) {
  const [i, setI] = useState(0);
  const s = (steps[i] ?? steps[0])!;
  return (
    <SlideLayout kicker={kicker} title={title} n={n}>
      <div className="grid h-full grid-cols-[1fr_790px] gap-8">
        <Code className="self-start" size={codeSize} title={file} code={code} active={s.lines} />
        <div className="flex min-h-0 flex-col justify-between gap-5">
          <Card className="border-slide-accent-2/60 p-6">
            <div className="slide-kicker mb-2 text-slide-accent-2">Principio de funcionamiento</div>
            <p className="text-[26px] leading-snug text-slide-fg">{principle}</p>
          </Card>
          <div className="flex flex-wrap gap-3">
            {steps.map((st, k) => (
              <button
                key={st.t}
                aria-label={`Paso ${k + 1}: ${st.t}`}
                onClick={(e) => {
                  e.stopPropagation();
                  setI(k);
                }}
                className={`slide-caption grid h-14 w-14 place-items-center rounded-full border-2 font-code font-bold transition-all ${k === i ? "border-slide-accent bg-slide-accent text-slide-bg" : "border-slide-line bg-slide-surface text-slide-muted"}`}
              >
                {k + 1}
              </button>
            ))}
          </div>
          <div key={i} className="flex-1">
            <div
              className="reveal slide-caption font-code text-slide-accent"
              style={{ animationDelay: "0ms" }}
            >
              Línea{s.lines.length > 1 ? "s" : ""} {s.lines.join(", ")}
            </div>
            <div className="reveal slide-subtitle mt-2" style={{ animationDelay: "80ms" }}>
              {s.t}
            </div>
            <p
              className="reveal slide-body mt-4 text-slide-muted"
              style={{ animationDelay: "160ms" }}
            >
              {s.d}
            </p>
          </div>
          <div className="flex gap-4">
            <SimButton onClick={() => setI(Math.max(0, i - 1))}>← Anterior</SimButton>
            <SimButton active onClick={() => setI(Math.min(steps.length - 1, i + 1))}>
              Siguiente →
            </SimButton>
          </div>
        </div>
      </div>
    </SlideLayout>
  );
}

function HelloExplain() {
  return (
    <Explainer
      kicker="04 · Hola mundo · Explicación"
      title="¿Cómo funciona el parpadeo?"
      n={10}
      file="main.py"
      codeSize={27}
      code={`
from machine import Pin
import time

led = Pin(2, Pin.OUT)
while True:
    led.on()
    time.sleep(0.5)
    led.off()
    time.sleep(0.5)`}
      principle="Un pin configurado como salida digital solo tiene dos estados: 1 = 3.3 V y 0 = 0 V. El LED integrado está conectado al GPIO2. Si alternamos esos estados con pausas, el LED parpadea."
      steps={[
        {
          lines: [1, 2],
          t: "Importar módulos",
          d: "Pin, del módulo machine, nos da acceso a los pines del chip. El módulo time nos permite hacer pausas.",
        },
        {
          lines: [4],
          t: "Configurar el pin",
          d: "Creamos el objeto led: el GPIO2 como salida (Pin.OUT). Desde aquí, led representa el pin físico.",
        },
        {
          lines: [5],
          t: "Bucle infinito",
          d: "while True repite el bloque para siempre. Un microcontrolador nunca “termina”: es como loop() en Arduino.",
        },
        {
          lines: [6, 7],
          t: "Encender y esperar",
          d: "led.on() pone 3.3 V en el pin y el LED enciende. time.sleep(0.5) detiene el programa medio segundo.",
        },
        {
          lines: [8, 9],
          t: "Apagar y esperar",
          d: "led.off() pone 0 V. Un ciclo dura 1 s, o sea 1 Hz. Pregunta para la clase: ¿qué pasa con 0.1?",
        },
      ]}
    />
  );
}

function MotorExplain() {
  return (
    <Explainer
      kicker="05 · Ejercicio 1 · Explicación"
      title="PWM + puente H: velocidad y sentido"
      n={13}
      file="motor_rampa.py"
      codeSize={23}
      code={`
from machine import Pin, PWM
import time

in1 = Pin(27, Pin.OUT)
in2 = Pin(26, Pin.OUT)
ena = PWM(Pin(14), freq=1000)   # PWM 1 kHz

in1.on(); in2.off()             # sentido: adelante
# Encendido progresivo: 0 -> 1008
for d in range(0, 1024, 16):
    ena.duty(d); time.sleep_ms(40)

time.sleep(2)                   # velocidad máxima
# Apagado progresivo: 1008 -> 0
for d in range(1008, -1, -16):
    ena.duty(d); time.sleep_ms(40)`}
      principle="El ESP32 no entrega un voltaje variable: conmuta muy rápido entre 0 y 3.3 V (PWM). El ciclo útil, de 0 a 1023, fija el voltaje promedio que el L298N aplica al motor. IN1 e IN2 eligen el sentido del puente H."
      steps={[
        {
          lines: [1, 2],
          t: "Importar",
          d: "Además de Pin, importamos PWM, la clase que genera la señal de pulsos para controlar la velocidad.",
        },
        {
          lines: [4, 5],
          t: "Pines de sentido",
          d: "IN1 = 1 e IN2 = 0: gira hacia adelante. Al revés: gira hacia atrás. Si son iguales, el motor frena.",
        },
        {
          lines: [6],
          t: "Señal PWM",
          d: "GPIO14 genera PWM a 1000 Hz y va a ENA. duty(0) es 0 % del tiempo encendido; duty(1023) es 100 %.",
        },
        {
          lines: [8],
          t: "Elegir el sentido",
          d: "Fijamos adelante antes de acelerar. Dos órdenes en una línea, separadas por punto y coma.",
        },
        {
          lines: [10, 11],
          t: "Rampa de subida con for",
          d: "range(0, 1024, 16) da 0, 16, 32… hasta 1008. Cada valor se aplica 40 ms: 64 pasos, unos 2.6 s.",
        },
        {
          lines: [13],
          t: "Mantener",
          d: "Con el último duty (1008, casi 100 %), el motor gira a velocidad máxima durante 2 segundos.",
        },
        {
          lines: [15, 16],
          t: "Rampa de bajada",
          d: "Paso negativo: 1008, 992… hasta 0. El fin (-1) no se incluye, por eso el último valor es 0 y el motor para.",
        },
      ]}
    />
  );
}

function TwoLedsExplain() {
  return (
    <Explainer
      kicker="05 · Ejercicio 2 · Explicación"
      title="Multitarea cooperativa con asyncio"
      n={15}
      file="dos_leds.py"
      codeSize={24}
      code={`
import asyncio
from machine import Pin

async def parpadear(pin, intervalo_ms):
    led = Pin(pin, Pin.OUT)
    while True:
        led.value(not led.value())
        await asyncio.sleep_ms(intervalo_ms)

async def main():
    asyncio.create_task(parpadear(18, 300))
    asyncio.create_task(parpadear(19, 1000))
    while True:
        await asyncio.sleep(1)

asyncio.run(main())`}
      principle="El programa corre en un solo núcleo, así que las tareas se turnan: un planificador las alterna tan rápido que parecen simultáneas. Cada await es el momento en que una tarea dice “mientras espero, sigue con otra”."
      steps={[
        {
          lines: [1, 2],
          t: "Importar",
          d: "asyncio trae el planificador de tareas. Pin, como siempre, controla los LEDs.",
        },
        {
          lines: [4, 5],
          t: "Una función para cualquier LED",
          d: "async def crea una tarea reutilizable. Recibe el pin y el intervalo, así sirve para los dos LEDs.",
        },
        {
          lines: [6, 7],
          t: "Invertir el estado",
          d: "led.value() lee 0 o 1; not lo invierte. Encendido pasa a apagado y viceversa en cada vuelta.",
        },
        {
          lines: [8],
          t: "Esperar sin bloquear",
          d: "await asyncio.sleep_ms() pausa esta tarea y deja correr a la otra. time.sleep() congelaría todo.",
        },
        {
          lines: [10, 11, 12],
          t: "Crear las dos tareas",
          d: "main() lanza dos copias de parpadear: GPIO18 cada 300 ms y GPIO19 cada 1000 ms.",
        },
        {
          lines: [13, 14],
          t: "Mantener vivo main",
          d: "Si main() terminara, el programa acabaría. Este bucle solo espera mientras las tareas trabajan.",
        },
        {
          lines: [16],
          t: "Arrancar",
          d: "asyncio.run(main()) enciende el planificador y empieza a alternar las tareas.",
        },
      ]}
    />
  );
}

function WifiExplain() {
  return (
    <Explainer
      kicker="05 · Ejercicio 3 · Explicación"
      title="El ESP32 como servidor web"
      n={17}
      file="wifi_led.py"
      codeSize={20}
      code={`
import network, socket
from machine import Pin
salida = Pin(23, Pin.OUT)  # LED / transistor

wlan = network.WLAN(network.STA_IF)
wlan.active(True)
wlan.connect("MiRed", "MiClave")
while not wlan.isconnected(): pass
print("IP:", wlan.ifconfig()[0])
s = socket.socket()
s.bind(("", 80)); s.listen(1)
while True:
    cl, addr = s.accept()
    req = cl.recv(1024).decode()
    if "/?led=on" in req:  salida.on()
    if "/?led=off" in req: salida.off()
    cl.send("HTTP/1.0 200 OK\\r\\n\\r\\n")
    cl.send("<a href=?led=on>ON</a> ")
    cl.send("<a href=?led=off>OFF</a>")
    cl.close()`}
      principle="El ESP32 y el celular se conectan a la misma red WiFi. El ESP32 actúa como servidor web y el navegador del celular como cliente: al tocar ON, el navegador envía una petición con el texto “/?led=on” y el ESP32 la lee para decidir."
      steps={[
        {
          lines: [1, 2, 3],
          t: "Preparar",
          d: "network maneja el WiFi y socket la comunicación. GPIO23 es la salida: LED directo o transistor para el motor.",
        },
        {
          lines: [5, 6],
          t: "Modo estación",
          d: "STA_IF hace que el ESP32 se conecte a un router, igual que un celular. active(True) enciende la radio.",
        },
        {
          lines: [7, 8, 9],
          t: "Conectarse y ver la IP",
          d: "Se conecta con el nombre y la clave de la red, espera, y muestra la IP en la terminal de MPRemote en VS Code.",
        },
        {
          lines: [10, 11],
          t: "Abrir el servidor",
          d: "El socket escucha en el puerto 80, el de las páginas web. Escribe la IP en el navegador del celular.",
        },
        {
          lines: [13, 14],
          t: "Recibir la petición",
          d: "accept() espera a que alguien entre. recv() lee lo que pidió el navegador, como texto.",
        },
        {
          lines: [15, 16],
          t: "Decidir",
          d: "in busca un texto dentro de otro: si la petición contiene “/?led=on”, enciende; si “/?led=off”, apaga.",
        },
        {
          lines: [17, 18, 19, 20],
          t: "Responder",
          d: "Envía el encabezado HTTP y una mini página con los enlaces ON y OFF. Luego cierra la conexión.",
        },
      ]}
    />
  );
}

/* ---------- Cierre ---------- */
function Closing() {
  const items = [
    ["Qué es", "Python 3 ligero corriendo en el chip, con consola REPL en vivo."],
    ["vs C/C++", "Más rápido de aprender y probar; C/C++ gana en tiempo real estricto."],
    ["Cargar en VS Code", "Conectar USB, clic derecho en COM en Serial Ports y Run / Upload."],
    ["Practicar", "LED, motor PWM, multitarea con asyncio y control por WiFi."],
  ];
  return (
    <SlideLayout
      kicker="Resumen"
      title={
        <>
          Ya pueden llevar Python <span className="text-slide-accent">al taller</span>
        </>
      }
      n={18}
    >
      <div className="flex h-full flex-col justify-between gap-8">
        <div className="grid flex-1 grid-cols-4 gap-7">
          {items.map(([t, d], i) => (
            <Card key={t} className="flex flex-col justify-center">
              <div className="slide-subtitle font-code text-slide-accent">0{i + 1}</div>
              <div className="slide-body-lg mt-4 font-semibold">{t}</div>
              <p className="slide-body mt-4 text-slide-muted">{d}</p>
            </Card>
          ))}
        </div>
        <Card className="flex items-center justify-between gap-8">
          <div>
            <div className="slide-kicker text-slide-accent-2">Reto para el aula</div>
            <p className="slide-body-lg mt-3">
              Controlar la velocidad del motor desde el celular combinando los ejercicios 1 y 3.
            </p>
          </div>
          <Pill className="text-slide-accent">docs.micropython.org</Pill>
        </Card>
      </div>
    </SlideLayout>
  );
}

export const SLIDES: { title: string; Component: ComponentType }[] = [
  { title: "MicroPython + ESP32", Component: Cover },
  { title: "¿Qué es MicroPython?", Component: WhatIs },
  { title: "¿Cómo funciona?", Component: HowItWorks },
  { title: "¿Para qué sirve?", Component: Uses },
  { title: "El mismo parpadeo", Component: SideBySide },
  { title: "Ventajas y desventajas", Component: ProsCons },
  { title: "Instalación", Component: Install },
  { title: "Cargar ejercicios en VS Code", Component: UploadGuideSlide },
  { title: "Hola mundo", Component: HelloWorld },
  { title: "Hola mundo · Explicación", Component: HelloExplain },
  { title: "Motor DC · Conexiones", Component: MotorWiring },
  { title: "Motor DC · Código", Component: MotorCode },
  { title: "Motor DC · Explicación", Component: MotorExplain },
  { title: "Dos LEDs en paralelo", Component: TwoLeds },
  { title: "Dos LEDs · Explicación", Component: TwoLedsExplain },
  { title: "Control por WiFi", Component: Wifi },
  { title: "WiFi · Explicación", Component: WifiExplain },
  { title: "Resumen", Component: Closing },
];
