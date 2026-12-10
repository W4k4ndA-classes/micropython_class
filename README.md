# MicroPython + ESP32

Presentación interactiva sobre MicroPython y ESP32 para docentes y estudiantes de electrónica.

## Contenido

- Qué es MicroPython, cómo funciona y para qué sirve
- MicroPython vs C/C++ (ventajas y desventajas)
- Instalación paso a paso en ESP32 con VS Code y la extensión **ESP32 MicroPython-T** (`Mech-EAD.esp32-micropython-t`)
- Hola mundo con el LED integrado (`GPIO2`)
- Ejercicios interactivos con diagramas de conexión:
  - Motor DC con rampa PWM y driver `L298N` / `L293D`
  - Parpadeo paralelo de dos LEDs con `asyncio`
  - Control remoto de LED / motor vía WiFi

## Desarrollo local

```sh
npm install
npm run dev
```

## Compilar para producción

```sh
npm run build
```
