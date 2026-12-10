import { useState } from "react";
import {
  CheckCircle2,
  FolderOpen,
  FilePlus2,
  Download,
  Puzzle,
  RefreshCw,
  Zap,
  Play,
  Upload,
  Monitor,
  RotateCcw,
  AlertTriangle,
  Sparkles,
  Terminal,
  Wand2,
} from "lucide-react";

type InstallStepId =
  | "python"
  | "vscode"
  | "extension"
  | "intellisense"
  | "folder"
  | "modules"
  | "connect"
  | "flash"
  | "run";

type InstallStep = {
  id: InstallStepId;
  shortTitle: string;
  title: string;
  desc: string;
  links?: { label: string; href: string }[];
};

const INSTALL_STEPS: InstallStep[] = [
  {
    id: "python",
    shortTitle: "Tener Python 3.10+ instalado",
    title: "1. Instala Python 3.10 o superior",
    desc: "MicroPython corre en el chip, pero VS Code usa Python en tu PC para comunicarse con la placa. En Windows es clave marcar la casilla «Add python.exe to PATH» al instalar.",
    links: [{ label: "Descargar Python 3.10+", href: "https://www.python.org/downloads/" }],
  },
  {
    id: "vscode",
    shortTitle: "Tener VS Code instalado",
    title: "2. Instala Visual Studio Code",
    desc: "Será nuestro único programa de trabajo: desde aquí escribiremos el código, instalaremos MicroPython en el ESP32 y veremos los mensajes de la placa.",
    links: [{ label: "Descargar VS Code", href: "https://code.visualstudio.com/download" }],
  },
  {
    id: "extension",
    shortTitle: "Instalar ESP32 MicroPython-T",
    title: "3. Instala la extensión ESP32 MicroPython-T",
    desc: "Abre Extensiones en VS Code (Ctrl + Shift + X), busca «ESP32 MicroPython-T» (ID: Mech-EAD.esp32-micropython-t) y pulsa Install.",
    links: [
      {
        label: "Ver extensión en Marketplace",
        href: "https://marketplace.visualstudio.com/items?itemName=Mech-EAD.esp32-micropython-t",
      },
    ],
  },
  {
    id: "intellisense",
    shortTitle: "Autocompletado y errores (Pylance)",
    title: "4. Activa IntelliSense y resaltado de errores",
    desc: "Instala la extensión oficial «Python» (incluye Pylance) y ejecuta pip install micropython-esp32-stubs en la terminal para tener autocompletado de machine/network sin errores falsos.",
    links: [
      {
        label: "Extensión Python + Pylance",
        href: "https://marketplace.visualstudio.com/items?itemName=ms-python.python",
      },
    ],
  },
  {
    id: "folder",
    shortTitle: "Crear carpeta y abrirla en VS Code",
    title: "5. Crea una carpeta de trabajo y ábrela",
    desc: "Crea una carpeta nueva en tu PC (ej. taller-esp32) y ábrela desde Archivo → Abrir carpeta en VS Code. Todo lo que hagas con tu ESP32 vivirá aquí dentro.",
  },
  {
    id: "modules",
    shortTitle: "Aceptar los módulos de Python",
    title: "6. Acepta instalar los módulos de Python",
    desc: "Al activar la extensión, VS Code mostrará un aviso abajo a la derecha pidiendo instalar las herramientas necesarias en Python. Haz clic en Sí / Instalar y espera unos segundos.",
  },
  {
    id: "connect",
    shortTitle: "Conectar ESP32 y actualizar COM",
    title: "7. Conecta el ESP32 y actualiza los puertos COM",
    desc: "Conecta el ESP32 por USB, abre «ESP Tools» en la barra izquierda, pulsa el botón turquesa ↻ para refrescar la lista y elige tu puerto (ej. COM7). Si no aparece, instala el driver USB.",
    links: [
      {
        label: "Driver CP210x",
        href: "https://www.silabs.com/developer-tools/usb-to-uart-bridge-vcp-drivers?tab=downloads",
      },
      { label: "Driver CH340", href: "https://www.wch-ic.com/downloads/CH341SER_EXE.html" },
    ],
  },
  {
    id: "flash",
    shortTitle: "Flashear firmware (automático)",
    title: "8. Flashea el firmware con un clic",
    desc: "Deja Install Method en «Online» y Firmware Board Type en «ESP32 Generic». Pulsa el botón morado «Install MicroPython»: la extensión descarga e instala el firmware sola.",
  },
  {
    id: "run",
    shortTitle: "Crear archivo .py y ejecutar / cargar",
    title: "9. Crea cualquier archivo .py y ejecútalo o cárgalo",
    desc: "Crea un archivo con cualquier nombre (ej. prueba.py), guarda con Ctrl + S y elige en ACTIONS: «Run Temporary» para probar rápido o «Upload Permanent» para guardarlo como main.py.",
  },
];

function StepVisual({ id }: { id: InstallStepId }) {
  switch (id) {
    case "python":
      return (
        <div className="grid h-full grid-cols-[1.15fr_1fr] gap-5">
          {/* Mockup instalador de Python */}
          <div className="flex flex-col justify-between rounded-2xl border-2 border-slide-line bg-[#161c2b] p-5">
            <div>
              <div className="mb-3 flex items-center justify-between border-b border-slide-line pb-2.5">
                <span className="font-code text-[18px] font-bold text-slide-fg">
                  🐍 Instalador de Python 3.x (Windows)
                </span>
                <span className="rounded-full bg-slide-accent/20 px-3 py-0.5 font-code text-[15px] text-slide-accent">
                  Paso obligatorio
                </span>
              </div>
              <div className="space-y-3 rounded-xl border border-slide-line bg-slide-bg/80 p-4">
                <div className="text-[22px] font-bold text-slide-fg">Install Now</div>
                <div className="text-[17px] text-slide-muted">
                  Includes IDLE, pip and documentation
                </div>
                <div className="mt-4 space-y-2.5 pt-2">
                  <div className="flex items-center gap-3 text-[18px] text-slide-muted">
                    <span className="grid h-5 w-5 place-items-center rounded border border-slide-line bg-slide-surface text-[13px]">
                      ✓
                    </span>
                    Use admin privileges when installing py.exe
                  </div>
                  <div className="flex items-center justify-between gap-2 rounded-xl border-2 border-slide-accent bg-slide-accent/15 px-3.5 py-2.5 shadow-[0_0_24px_rgba(74,222,128,0.2)]">
                    <div className="flex items-center gap-3 text-[20px] font-bold text-slide-accent">
                      <span className="grid h-6 w-6 place-items-center rounded bg-slide-accent text-[16px] font-black text-slide-bg">
                        ✓
                      </span>
                      Add python.exe to PATH
                    </div>
                    <span className="rounded-full bg-slide-accent px-3 py-0.5 font-code text-[14px] font-bold text-slide-bg">
                      ¡MARCAR SIEMPRE!
                    </span>
                  </div>
                </div>
              </div>
            </div>
            <div className="mt-3 flex items-center gap-3 rounded-xl border border-slide-accent-2/50 bg-slide-accent-2/10 px-4 py-2.5 text-[18px] text-slide-accent-2">
              <AlertTriangle className="h-5 w-5 shrink-0" />
              Si olvidas marcar PATH, VS Code no encontrará Python después.
            </div>
          </div>

          {/* Comprobación rápida */}
          <div className="flex flex-col justify-between gap-4">
            <div className="rounded-2xl border border-slide-line bg-slide-bg p-5 font-code">
              <div className="mb-2 text-[16px] text-slide-muted">
                TERMINAL · Verificar instalación
              </div>
              <pre className="text-[21px] leading-relaxed text-slide-accent">
                {
                  "$ python --version\nPython 3.12.4\n\n# o en Windows:\n$ py --version\nPython 3.12.4"
                }
              </pre>
            </div>
            <div className="rounded-2xl border border-slide-line bg-slide-surface p-5">
              <div className="text-[20px] font-bold text-slide-fg">¿Qué versión sirve?</div>
              <p className="mt-1.5 text-[19px] leading-snug text-slide-muted">
                Cualquier <b className="text-slide-accent">Python 3.10 o superior</b> (3.10, 3.11,
                3.12, 3.13…). Si ya te sale en la terminal, pasa directo al paso 2.
              </p>
            </div>
          </div>
        </div>
      );

    case "vscode":
      return (
        <div className="grid h-full grid-cols-[1.15fr_1fr] gap-5">
          {/* Mapa visual de VS Code para principiantes */}
          <div className="flex flex-col overflow-hidden rounded-2xl border-2 border-slide-line bg-[#111622]">
            <div className="flex items-center justify-between border-b border-slide-line bg-slide-surface-2 px-4 py-2">
              <div className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-full bg-slide-danger" />
                <span className="h-3 w-3 rounded-full bg-slide-accent-2" />
                <span className="h-3 w-3 rounded-full bg-slide-accent" />
                <span className="ml-2 font-code text-[16px] text-slide-fg">Visual Studio Code</span>
              </div>
              <span className="font-code text-[15px] text-slide-accent-3">
                Editor + Herramientas
              </span>
            </div>
            <div className="grid flex-1 grid-cols-[56px_200px_1fr]">
              {/* Barra de íconos */}
              <div className="flex flex-col items-center gap-4 border-r border-slide-line bg-[#182032] py-4">
                <div className="grid h-9 w-9 place-items-center rounded-lg bg-slide-surface-2 text-slide-fg">
                  <FolderOpen className="h-5 w-5" />
                </div>
                <div className="grid h-9 w-9 place-items-center rounded-lg border border-slide-accent-3/60 bg-slide-accent-3/15 text-slide-accent-3">
                  <Puzzle className="h-5 w-5" />
                </div>
                <div className="grid h-9 w-9 place-items-center rounded-lg border border-slide-accent bg-slide-accent/20 text-slide-accent">
                  <Zap className="h-5 w-5" />
                </div>
              </div>
              {/* Explorador */}
              <div className="border-r border-slide-line bg-[#161c2b] p-3">
                <div className="font-code text-[14px] font-bold text-slide-muted">EXPLORER</div>
                <div className="mt-3 space-y-2 text-[16px] text-slide-fg">
                  <div className="rounded bg-slide-surface px-2.5 py-1.5 font-code text-slide-accent">
                    📁 taller-esp32
                  </div>
                  <div className="pl-3 font-code text-slide-muted">📄 led.py</div>
                  <div className="pl-3 font-code text-slide-muted">📄 motor.py</div>
                </div>
              </div>
              {/* Editor */}
              <div className="flex flex-col justify-between bg-[#0d121c] p-4">
                <div className="font-code text-[17px] text-slide-accent">
                  from machine import Pin
                  <br />
                  led = Pin(2, Pin.OUT)
                  <br />
                  led.on()
                </div>
                <div className="rounded-xl border border-slide-line bg-slide-surface px-3 py-2 text-[16px] text-slide-muted">
                  Aquí abajo aparecerán los mensajes de tu ESP32
                </div>
              </div>
            </div>
          </div>

          {/* 3 zonas clave */}
          <div className="flex flex-col justify-between gap-3">
            {[
              [
                "1. Barra de actividad (izquierda)",
                "Íconos para abrir archivos, instalar extensiones (🧩) y abrir ESP Tools.",
                "text-slide-accent-3",
              ],
              [
                "2. Editor central",
                "Donde escribes tus programas .py con colores que te ayudan a no cometer errores.",
                "text-slide-accent",
              ],
              [
                "3. Panel inferior",
                "Muestra el progreso cuando instalas MicroPython o ejecutas tu código.",
                "text-slide-accent-2",
              ],
            ].map(([title, body, cls]) => (
              <div
                key={title}
                className="rounded-2xl border border-slide-line bg-slide-surface px-5 py-3.5"
              >
                <div className={`text-[20px] font-bold ${cls}`}>{title}</div>
                <p className="mt-1 text-[18px] leading-snug text-slide-muted">{body}</p>
              </div>
            ))}
          </div>
        </div>
      );

    case "extension":
      return (
        <div className="grid h-full grid-cols-[1.18fr_1fr] gap-5">
          {/* Mockup de Extensions en VS Code */}
          <div className="flex flex-col justify-between rounded-2xl border-2 border-slide-line bg-[#111622] p-5">
            <div>
              <div className="mb-3 flex items-center justify-between">
                <span className="font-code text-[16px] font-bold tracking-wider text-slide-muted">
                  EXTENSIONS (Ctrl + Shift + X)
                </span>
                <span className="rounded-full bg-slide-accent-3/20 px-3 py-0.5 font-code text-[14px] text-slide-accent-3">
                  1 sola extensión
                </span>
              </div>
              <div className="rounded-xl border-2 border-slide-accent-3 bg-slide-bg px-4 py-2.5 font-code text-[19px] text-slide-fg">
                🔍 Mech-EAD.esp32-micropython-t
              </div>

              <div className="mt-4 rounded-2xl border-2 border-slide-accent bg-slide-surface p-4 shadow-[0_0_25px_rgba(74,222,128,0.16)]">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3.5">
                    <div className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl border-2 border-slide-accent-3 bg-slide-bg">
                      <Zap className="h-8 w-8 text-slide-accent" />
                    </div>
                    <div>
                      <div className="text-[23px] font-bold text-slide-fg">ESP32 MicroPython-T</div>
                      <div className="font-code text-[16px] text-slide-muted">
                        Mech-EAD · ID: Mech-EAD.esp32-micropython-t
                      </div>
                    </div>
                  </div>
                  <span className="shrink-0 rounded-xl bg-slide-accent px-5 py-2 text-[19px] font-bold text-slide-bg">
                    Install
                  </span>
                </div>
                <p className="mt-3 text-[18px] leading-snug text-slide-muted">
                  Flashea el firmware, detecta el puerto COM, ejecuta código temporal, sube{" "}
                  <span className="font-code text-slide-fg">main.py</span> y abre el REPL con
                  botones visuales.
                </p>
              </div>
            </div>

            <div className="mt-3 rounded-xl border border-slide-line bg-slide-bg px-4 py-2.5 font-code text-[16px] text-slide-accent">
              Atajo rápido (Ctrl + P): ext install Mech-EAD.esp32-micropython-t
            </div>
          </div>

          {/* Por qué esta extensión */}
          <div className="flex flex-col justify-between gap-3">
            <div className="rounded-2xl border border-slide-accent/50 bg-slide-surface p-5">
              <div className="flex items-center gap-2 text-[21px] font-bold text-slide-accent">
                <Sparkles className="h-5 w-5" /> ¿Por qué usamos esta?
              </div>
              <ul className="mt-3 space-y-2.5 text-[19px] text-slide-fg">
                <li>✔ No necesitas escribir comandos de terminal para grabar el ESP32.</li>
                <li>✔ Descarga e instala MicroPython automáticamente.</li>
                <li>✔ Botones grandes y de colores para probar o guardar tus códigos.</li>
              </ul>
            </div>
            <div className="rounded-2xl border border-slide-line bg-slide-bg p-4 text-[18px] text-slide-muted">
              Al terminar de instalarla, verás el ícono del chip en la barra izquierda de VS Code.
            </div>
          </div>
        </div>
      );

    case "intellisense":
      return (
        <div className="grid h-full grid-cols-[1.08fr_1fr] gap-5">
          {/* Izquierda: Extensión Python/Pylance + comando pip */}
          <div className="flex flex-col justify-between gap-3 rounded-2xl border-2 border-slide-line bg-[#111622] p-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-code text-[15px] font-bold tracking-wider text-slide-muted">
                  A · EXTENSIÓN EN VS CODE (Ctrl + Shift + X)
                </span>
                <span className="rounded-full bg-slide-accent-3/20 px-3 py-0.5 font-code text-[13px] text-slide-accent-3">
                  Incluye Pylance
                </span>
              </div>

              <div className="rounded-2xl border-2 border-slide-accent-3/70 bg-slide-surface p-3.5">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-slide-accent-3 bg-slide-bg">
                      <Wand2 className="h-6 w-6 text-slide-accent-3" />
                    </div>
                    <div>
                      <div className="text-[20px] font-bold text-slide-fg">Python + Pylance</div>
                      <div className="font-code text-[14px] text-slide-muted">
                        Microsoft · ID: ms-python.python
                      </div>
                    </div>
                  </div>
                  <span className="shrink-0 rounded-xl bg-slide-accent-3 px-4 py-1.5 text-[16px] font-bold text-slide-bg">
                    Install
                  </span>
                </div>
              </div>
            </div>

            <div className="space-y-2 rounded-2xl border border-slide-accent/50 bg-[#0a0e17] p-4">
              <div className="flex items-center gap-2 font-code text-[15px] font-bold text-slide-accent">
                <Terminal className="h-4 w-4" /> B · STUBS DEL ESP32 (en la terminal)
              </div>
              <pre className="rounded-xl border border-slide-line bg-slide-bg px-3.5 py-2 font-code text-[18px] text-slide-accent">
                pip install micropython-esp32-stubs
              </pre>
              <p className="text-[16px] leading-snug text-slide-muted">
                Si usas varios Python, elige este intérprete con{" "}
                <span className="font-code text-slide-fg">Ctrl + Shift + P</span> →{" "}
                <span className="font-code text-slide-accent-3">Python: Select Interpreter</span>.
              </p>
            </div>
          </div>

          {/* Derecha: Comparativa visual Antes vs Después */}
          <div className="flex flex-col justify-between gap-3">
            <div className="rounded-2xl border border-slide-danger/50 bg-[#181219] p-3.5">
              <div className="mb-1.5 font-code text-[14px] font-bold text-slide-danger">
                SIN STUBS · Pylance marca error falso en módulos del chip
              </div>
              <div className="rounded-xl bg-[#0d1117] px-3.5 py-2.5 font-code text-[17px] text-slide-fg">
                from{" "}
                <span className="underline decoration-slide-danger decoration-wavy underline-offset-4">
                  machine
                </span>{" "}
                import Pin
                <div className="mt-1 text-[14px] text-slide-danger">
                  ⚠ Import &quot;machine&quot; could not be resolved
                </div>
              </div>
            </div>

            <div className="flex-1 rounded-2xl border-2 border-slide-accent/70 bg-[#0d141c] p-3.5">
              <div className="mb-2 font-code text-[14px] font-bold text-slide-accent">
                CON PYLANCE + STUBS · Autocompletado y errores reales
              </div>
              <div className="rounded-xl border border-slide-line bg-[#0a0e17] p-3 font-code text-[17px] leading-relaxed text-slide-fg">
                <div>
                  <span className="text-slide-accent-3">from</span> machine{" "}
                  <span className="text-slide-accent-3">import</span> Pin
                </div>
                <div>led = Pin(2, Pin.OUT)</div>
                <div>
                  led.<span className="text-slide-accent">on</span>()
                </div>
                <div className="ml-6 mt-1.5 w-fit rounded-lg border border-slide-accent-3/60 bg-slide-surface px-3 py-1.5 text-[15px] shadow-xl">
                  <div className="bg-slide-accent-3/20 px-1.5 text-slide-accent-3">
                    ▸ on() · Enciende el pin
                  </div>
                  <div className="px-1.5 text-slide-muted">▸ off() · Apaga el pin</div>
                  <div className="px-1.5 text-slide-muted">▸ value() · Lee o escribe 0/1</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      );

    case "folder":
      return (
        <div className="grid h-full grid-cols-[1.15fr_1fr] gap-5">
          {/* Mockup abrir carpeta */}
          <div className="flex flex-col justify-between rounded-2xl border-2 border-slide-line bg-[#111622] p-5">
            <div className="mb-3 flex items-center justify-between border-b border-slide-line pb-2.5">
              <span className="font-code text-[17px] text-slide-fg">
                Archivo → Abrir carpeta… (Ctrl + K Ctrl + O)
              </span>
              <span className="rounded-full bg-slide-accent-2/20 px-3 py-0.5 font-code text-[14px] text-slide-accent-2">
                Espacio de trabajo
              </span>
            </div>

            <div className="grid flex-1 grid-cols-[1fr_1fr] gap-4">
              <div className="rounded-xl border border-slide-line bg-[#161c2b] p-4">
                <div className="mb-3 flex items-center justify-between">
                  <span className="flex items-center gap-2 font-code text-[19px] font-bold text-slide-accent">
                    <FolderOpen className="h-5 w-5" />
                    taller-esp32
                  </span>
                  <span className="flex items-center gap-1 rounded-md border border-slide-accent bg-slide-accent/20 px-2 py-0.5 font-code text-[13px] text-slide-accent">
                    <FilePlus2 className="h-3.5 w-3.5" /> + .py
                  </span>
                </div>
                <div className="space-y-2 pl-3 font-code text-[17px]">
                  <div className="rounded-lg bg-slide-accent/15 px-3 py-1.5 text-slide-accent">
                    📄 ejercicio1.py
                  </div>
                  <div className="rounded-lg bg-slide-surface px-3 py-1.5 text-slide-fg">
                    📄 motor.py
                  </div>
                  <div className="rounded-lg bg-slide-surface px-3 py-1.5 text-slide-muted">
                    📁 esp-backups/
                  </div>
                </div>
              </div>

              <div className="flex flex-col justify-center space-y-3 rounded-xl border border-slide-line bg-slide-bg p-4">
                <div className="text-[20px] font-bold text-slide-fg">
                  ¿Por qué abrir una carpeta?
                </div>
                <p className="text-[18px] leading-snug text-slide-muted">
                  Si abres archivos sueltos sin carpeta, VS Code no sabe dónde guardar los respaldos
                  ni organizar tus ejercicios.
                </p>
              </div>
            </div>
          </div>

          {/* Pasos claros */}
          <div className="flex flex-col justify-between gap-3">
            <div className="rounded-2xl border border-slide-line bg-slide-surface p-5">
              <div className="text-[20px] font-bold text-slide-accent">
                Paso a paso en tu computador:
              </div>
              <ol className="mt-3 space-y-2.5 text-[19px] text-slide-fg">
                <li>
                  1. En el Escritorio o Documentos crea una carpeta llamada <b>taller-esp32</b>.
                </li>
                <li>
                  2. En VS Code ve al menú <b>Archivo → Abrir carpeta</b>.
                </li>
                <li>
                  3. Selecciona <b>taller-esp32</b> y pulsa <b>«Sí, confío en los autores»</b>.
                </li>
              </ol>
            </div>
            <div className="rounded-2xl border border-slide-accent-3/50 bg-slide-bg p-4 text-[18px] text-slide-accent-3">
              💡 Aquí crearás más adelante tus archivos <b>.py</b> con el nombre que prefieras.
            </div>
          </div>
        </div>
      );

    case "modules":
      return (
        <div className="grid h-full grid-cols-[1.2fr_1fr] gap-5">
          {/* Simulación del aviso de VS Code */}
          <div className="relative flex flex-col justify-between overflow-hidden rounded-2xl border-2 border-slide-line bg-[#111622] p-5">
            <div className="font-code text-[16px] text-slide-muted">
              VENTANA DE VS CODE · Esquina inferior derecha
            </div>

            <div className="my-auto ml-auto w-full max-w-[600px] rounded-2xl border-2 border-slide-accent bg-slide-surface p-5 shadow-[0_0_32px_rgba(74,222,128,0.22)]">
              <div className="flex items-start gap-3.5">
                <Download className="mt-1 h-7 w-7 shrink-0 text-slide-accent-3" />
                <div>
                  <div className="text-[21px] font-bold text-slide-fg">
                    ESP32 MicroPython-T necesita instalar módulos de Python
                  </div>
                  <p className="mt-1.5 text-[18px] leading-snug text-slide-muted">
                    Para flashear y conectarse con el ESP32, la extensión instalará las dependencias
                    necesarias automáticamente. ¿Deseas continuar?
                  </p>
                </div>
              </div>
              <div className="mt-4 flex justify-end gap-3">
                <span className="rounded-xl border border-slide-line bg-slide-bg px-4 py-2 text-[17px] text-slide-muted">
                  Más tarde
                </span>
                <span className="rounded-xl bg-slide-accent px-5 py-2 text-[18px] font-bold text-slide-bg ring-4 ring-slide-accent/30">
                  ✓ Sí, instalar ahora
                </span>
              </div>
            </div>

            <div className="rounded-xl border border-slide-line bg-[#0a0e17] px-4 py-2.5 font-code text-[16px] text-slide-accent">
              &gt; Instalando módulos Python (esptool, mpremote, pyserial)... ✔ Completado
            </div>
          </div>

          {/* Qué hace por detrás */}
          <div className="flex flex-col justify-between gap-3">
            <div className="rounded-2xl border border-slide-line bg-slide-surface p-5">
              <div className="text-[21px] font-bold text-slide-accent">
                ¿Qué instala automáticamente?
              </div>
              <ul className="mt-3 space-y-2.5 text-[19px] text-slide-fg">
                <li>
                  <b className="font-code text-slide-accent-3">esptool</b> → para grabar el firmware
                  en el chip.
                </li>
                <li>
                  <b className="font-code text-slide-accent-3">mpremote / pyserial</b> → para enviar
                  archivos y leer la consola.
                </li>
              </ul>
            </div>
            <div className="rounded-2xl border border-slide-accent-2/50 bg-slide-bg p-4 text-[18px] text-slide-accent-2">
              ⏱ Solo ocurre la primera vez que abres la extensión. Espera a que termine antes de
              flashear.
            </div>
          </div>
        </div>
      );

    case "connect":
      return (
        <div className="grid h-full grid-cols-[auto_1fr] items-center gap-6">
          {/* Captura real 1: Panel CONNECTION */}
          <div className="flex h-full items-center justify-center rounded-2xl border-2 border-slide-accent/60 bg-[#0d141c] p-3 shadow-2xl">
            <img
              src="/assets/aistudio/image_1c1bd810.png"
              alt="Panel CONNECTION de ESP32 MicroPython-T en VS Code"
              className="max-h-[430px] w-auto rounded-xl border border-slide-line object-contain"
            />
          </div>

          {/* Guía visual numerada de la captura */}
          <div className="grid h-full grid-cols-1 gap-2.5">
            <div className="flex items-center gap-4 rounded-2xl border border-slide-line bg-slide-surface px-4 py-2.5">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-slide-accent font-code text-[20px] font-bold text-slide-bg">
                1
              </span>
              <div>
                <div className="text-[20px] font-bold text-slide-fg">
                  Conecta el ESP32 y abre «ESP Tools»
                </div>
                <div className="text-[17px] text-slide-muted">
                  Usa un cable USB de datos. Si es placa nueva aún dirá que no detecta MicroPython
                  (se activa en el paso 8).
                </div>
              </div>
            </div>

            <div className="flex items-center gap-4 rounded-2xl border-2 border-slide-accent-3 bg-slide-surface px-4 py-2.5">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-slide-accent-3 font-code text-[20px] font-bold text-slide-bg">
                2
              </span>
              <div className="flex-1">
                <div className="flex items-center gap-2 text-[20px] font-bold text-slide-accent-3">
                  Pulsa el botoncito turquesa{" "}
                  <span className="inline-flex items-center gap-1 rounded-lg bg-slide-accent-3 px-2 py-0.5 text-[16px] text-slide-bg">
                    <RefreshCw className="h-4 w-4" />
                  </span>{" "}
                  en COM Port
                </div>
                <div className="text-[17px] text-slide-fg">
                  Actualiza los puertos y elige el de tu placa (ej.{" "}
                  <b className="font-code">COM7</b> o <b className="font-code">COM3</b>).
                </div>
              </div>
            </div>

            <div className="flex items-center gap-4 rounded-2xl border border-slide-line bg-slide-surface px-4 py-2.5">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-slide-accent-2 font-code text-[20px] font-bold text-slide-bg">
                3
              </span>
              <div>
                <div className="text-[20px] font-bold text-slide-fg">
                  Install Method → <span className="font-code text-slide-accent">Online</span> ·
                  Board → <span className="font-code text-slide-accent">ESP32 Generic</span>
                </div>
                <div className="text-[17px] text-slide-muted">
                  Déjalo así para el ESP32 clásico de 30/38 pines (DevKit V1).
                </div>
              </div>
            </div>
          </div>
        </div>
      );

    case "flash":
      return (
        <div className="grid h-full grid-cols-[auto_1fr] items-center gap-6">
          {/* Captura real 1 resaltando Install MicroPython */}
          <div className="relative flex h-full items-center justify-center rounded-2xl border-2 border-[#a855f7]/70 bg-[#0d141c] p-3 shadow-2xl">
            <img
              src="/assets/aistudio/image_1c1bd810.png"
              alt="Botón morado Install MicroPython en ESP32 MicroPython-T"
              className="max-h-[430px] w-auto rounded-xl border border-slide-line object-contain"
            />
          </div>

          <div className="flex h-full flex-col justify-between gap-3">
            <div className="rounded-2xl border-2 border-[#a855f7]/80 bg-[#a855f7]/10 px-5 py-4">
              <div className="flex items-center gap-3 text-[24px] font-bold text-slide-fg">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#9333ea] text-white">
                  <Zap className="h-6 w-6" />
                </span>
                Pulsa «Install MicroPython» (botón morado)
              </div>
              <p className="mt-2 text-[19px] leading-snug text-slide-fg">
                <b>Solo se hace una vez por placa.</b> La extensión descarga el firmware oficial
                desde internet, borra la memoria anterior y graba MicroPython en tu ESP32.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-3">
              {[
                ["1. Descarga", "Baja el .bin oficial solo"],
                ["2. Graba Flash", "Borra e instala en el chip"],
                ["3. ¡Desbloqueado!", "Badge verde: tools unlocked"],
              ].map(([t, d]) => (
                <div
                  key={t}
                  className="rounded-xl border border-slide-line bg-slide-surface px-4 py-3"
                >
                  <div className="font-code text-[18px] font-bold text-slide-accent">{t}</div>
                  <div className="mt-1 text-[16px] text-slide-muted">{d}</div>
                </div>
              ))}
            </div>

            <div className="rounded-xl border border-slide-accent-2/60 bg-slide-bg px-4 py-2.5 text-[18px] text-slide-accent-2">
              💡 Si la terminal se queda en <i>«Connecting.....»</i>, mantén presionado el botón
              físico <b>BOOT</b> del ESP32 durante 2 segundos y suéltalo cuando empiece a escribir.
            </div>
          </div>
        </div>
      );

    case "run":
      return (
        <div className="grid h-full grid-cols-[auto_auto_1fr] items-center gap-4">
          {/* Dos capturas reales mostrando TODOS los botones de ACTIONS y WINDOWS */}
          <div className="flex h-full items-center justify-center rounded-2xl border border-slide-line bg-[#0d141c] p-2.5">
            <img
              src="/assets/aistudio/image_be3fd883.png"
              alt="Botones de ACTIONS en ESP32 MicroPython-T"
              className="max-h-[430px] w-auto rounded-lg object-contain"
            />
          </div>
          <div className="flex h-full items-center justify-center rounded-2xl border border-slide-line bg-[#0d141c] p-2.5">
            <img
              src="/assets/aistudio/image_9e79c4a8.png"
              alt="Opciones Monitor, Close Terminals y Windows"
              className="max-h-[340px] w-auto rounded-lg object-contain"
            />
          </div>

          {/* Qué botón usar según lo que necesites */}
          <div className="flex h-full flex-col justify-between gap-2">
            <div className="rounded-xl border border-slide-accent/60 bg-slide-bg px-4 py-2 text-[18px] text-slide-fg">
              Crea un archivo con <b>cualquier nombre</b> (ej.{" "}
              <span className="font-code text-slide-accent">led.py</span>), guarda con <b>Ctrl+S</b>{" "}
              y elige un botón:
            </div>

            <div className="grid grid-cols-1 gap-1.5 text-[17px]">
              <div className="flex items-center gap-2.5 rounded-xl border border-[#0ea5e9]/60 bg-[#0ea5e9]/10 px-3.5 py-2">
                <Play className="h-5 w-5 shrink-0 text-[#38bdf8]" />
                <span>
                  <b className="text-[#38bdf8]">Run Temporary:</b> prueba tu código al instante sin
                  guardarlo en el chip.
                </span>
              </div>
              <div className="flex items-center gap-2.5 rounded-xl border border-slide-accent/60 bg-slide-accent/10 px-3.5 py-2">
                <Upload className="h-5 w-5 shrink-0 text-slide-accent" />
                <span>
                  <b className="text-slide-accent">Upload Permanent:</b> lo copia como{" "}
                  <span className="font-code">main.py</span> (arranca solo al encender).
                </span>
              </div>
              <div className="flex items-center gap-2.5 rounded-xl border border-slide-accent-2/60 bg-slide-accent-2/10 px-3.5 py-2">
                <RotateCcw className="h-5 w-5 shrink-0 text-slide-accent-2" />
                <span>
                  <b className="text-slide-accent-2">Reset ESP</b> reinicia ·{" "}
                  <b className="text-slide-danger">Stop Permanent</b> borra{" "}
                  <span className="font-code">main.py</span>.
                </span>
              </div>
              <div className="flex items-center gap-2.5 rounded-xl border border-slide-accent-3/60 bg-slide-accent-3/10 px-3.5 py-2">
                <Monitor className="h-5 w-5 shrink-0 text-slide-accent-3" />
                <span>
                  <b className="text-slide-accent-3">Monitor</b> abre la consola REPL ·{" "}
                  <b>List Files / Backup</b> gestionan archivos.
                </span>
              </div>
            </div>
          </div>
        </div>
      );
  }
}

export function EspToolsInstallGuide() {
  const [idx, setIdx] = useState(0);
  const step = INSTALL_STEPS[idx] ?? INSTALL_STEPS[0]!;

  return (
    <div className="grid h-full grid-cols-[540px_1fr] gap-7" onClick={(e) => e.stopPropagation()}>
      {/* Lista de los 9 pasos */}
      <div className="flex min-h-0 flex-col justify-between gap-1.5">
        {INSTALL_STEPS.map((st, k) => {
          const active = k === idx;
          return (
            <button
              key={st.id}
              onClick={() => setIdx(k)}
              className={`flex items-center gap-3 rounded-2xl border-2 px-3.5 py-1.5 text-left text-[22px] leading-tight transition-all ${
                active
                  ? "border-slide-accent bg-slide-surface-2 font-semibold text-slide-fg shadow-(--slide-glow)"
                  : "border-transparent bg-slide-surface text-slide-muted hover:border-slide-line"
              }`}
            >
              <span
                className={`grid h-9 w-9 shrink-0 place-items-center rounded-full font-code text-[18px] font-bold ${
                  k <= idx ? "bg-slide-accent text-slide-bg" : "bg-slide-surface-2 text-slide-muted"
                }`}
              >
                {k + 1}
              </span>
              <span className="truncate">{st.shortTitle}</span>
            </button>
          );
        })}
      </div>

      {/* Detalle + Gráfica visual del paso seleccionado */}
      <div key={step.id} className="flex min-h-0 flex-col justify-between gap-4">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="slide-subtitle text-slide-fg">{step.title}</h3>
            {step.links && (
              <div className="flex flex-wrap gap-2.5">
                {step.links.map((l) => (
                  <a
                    key={l.href}
                    href={l.href}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-xl border-2 border-slide-accent-3 px-3.5 py-1 text-[19px] font-semibold text-slide-accent-3 underline-offset-4 hover:bg-slide-accent-3/15 hover:underline"
                  >
                    ↗ {l.label}
                  </a>
                ))}
              </div>
            )}
          </div>
          <p className="text-[24px] leading-snug text-slide-muted">{step.desc}</p>
        </div>

        {/* Panel gráfico del paso */}
        <div className="min-h-0 flex-1 rounded-3xl border border-slide-line bg-slide-surface/40 p-4">
          <StepVisual id={step.id} />
        </div>

        {/* Botones de navegación */}
        <div className="flex items-center justify-between gap-4">
          <div className="flex gap-4">
            <button
              onClick={() => setIdx(Math.max(0, idx - 1))}
              className="rounded-2xl border-2 border-slide-line bg-slide-surface-2 px-6 py-2.5 text-[22px] font-semibold text-slide-fg transition-colors hover:border-slide-accent"
            >
              ← Anterior
            </button>
            <button
              onClick={() => setIdx(Math.min(INSTALL_STEPS.length - 1, idx + 1))}
              className="rounded-2xl border-2 border-slide-accent bg-slide-accent px-6 py-2.5 text-[22px] font-semibold text-slide-bg"
            >
              Siguiente paso →
            </button>
          </div>
          <div className="flex items-center gap-2 font-code text-[18px] text-slide-muted">
            <CheckCircle2 className="h-5 w-5 text-slide-accent" />
            Extensión: <span className="text-slide-accent">Mech-EAD.esp32-micropython-t</span>
          </div>
        </div>
      </div>
    </div>
  );
}
