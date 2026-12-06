"use client";

import { useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  Box,
  Cpu,
  Layers,
  Radio,
  RotateCcw,
  Sprout,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import type { LabModelId } from "./three/builders/labScenes";
import { ThreeViewport, type ThreeViewportHandle } from "./three/ThreeViewport";

interface LabSpecimen {
  id: LabModelId;
  title: string;
  tag: string;
  description: string;
  specs: string[];
  icon: typeof Cpu;
}

const LAB_SPECIMENS: LabSpecimen[] = [
  {
    id: "esp32",
    title: "ESP32 Development Board",
    tag: "Microcontroller Core",
    description:
      "Interactive 3D microcontroller assembly illustrating the dual-row GPIO header layout, RF shield housing, USB-UART interface, EN/BOOT tactile switches, and status LEDs.",
    specs: [
      "Dual-core Wi-Fi / BLE MCU architecture",
      "30+ pin GPIO & ADC breakout headers",
      "Used in CAP Hostel Attendance Controller",
    ],
    icon: Cpu,
  },
  {
    id: "smartfarm-lab",
    title: "Smart Agriculture Miniature",
    tag: "Precision Agro-Biome",
    description:
      "Multi-layer soil cross-section featuring crop vegetation, pressurized irrigation piping with animated water flow pulses, moisture sensor probes, and overhead AI telemetry indicators.",
    specs: [
      "Bedrock, subsoil & organic topsoil strata",
      "Dynamic irrigation flow visualization",
      "Companion model for SmartFarm AI",
    ],
    icon: Sprout,
  },
  {
    id: "iot-rig",
    title: "IoT Sensor System",
    tag: "Connected Telemetry Rig",
    description:
      "Modular hardware bench combining ultrasonic ranging transducers, Fresnel-dome PIR motion detection, OLED telemetry display, and RF broadcast signal propagation rings.",
    specs: [
      "PIR + Ultrasonic environmental sensing",
      "Real-time OLED status interface",
      "RF telemetry propagation simulation",
    ],
    icon: Radio,
  },
  {
    id: "robotics",
    title: "Robotics Concept Model",
    tag: "Autonomous Rover Concept",
    description:
      "Articulated 4-wheel rover chassis with independent wheel hubs, shock-mounted suspension struts, central power core, and pan-tilt stereo-vision & rotating LiDAR turret.",
    specs: [
      "Pan-tilt dual-optic vision head",
      "360° rotating LiDAR scanner mast",
      "Modular chassis exploration concept",
    ],
    icon: Box,
  },
  {
    id: "pcb",
    title: "Multi-Layer Circuit Board",
    tag: "Embedded Hardware PCB",
    description:
      "Custom aerospace-inspired PCB layout with central QFP microcontroller package, electrolytic decoupling capacitors, crystal oscillator, gold edge fingers, and live signal bus pulses.",
    specs: [
      "QFP package with differential traces",
      "Gold edge connector bus array",
      "Exploded view lifts primary IC layers",
    ],
    icon: Layers,
  },
];

export function InnovationLabSection() {
  const [activeId, setActiveId] = useState<LabModelId>("esp32");
  const [wireframe, setWireframe] = useState(false);
  const [exploded, setExploded] = useState(false);
  const handleRef = useRef<ThreeViewportHandle | null>(null);

  const activeSpecimen =
    LAB_SPECIMENS.find((item) => item.id === activeId) ?? LAB_SPECIMENS[0];

  return (
    <section
      id="lab"
      className="relative scroll-mt-20 border-b border-silver-400/15 bg-navy-950/65 py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-10 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="font-mono text-xs tracking-[0.24em] text-electric-cyan uppercase">
              04 // Interactive 3D Engineering Bench
            </p>
            <h2 className="metallic-text mt-2 font-display text-3xl font-bold tracking-tight sm:text-4xl">
              MY INNOVATION LAB
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-silver-400">
              Select any hardware specimen below to orbit, zoom, inspect wireframe
              geometry, and trigger exploded telemetry views inside a real-time
              WebGL laboratory.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setWireframe((w) => !w)}
              aria-pressed={wireframe}
              className={`rounded-xl border px-3.5 py-2 font-mono text-xs transition ${
                wireframe
                  ? "border-electric-cyan bg-electric-blue/25 text-white"
                  : "border-silver-400/20 bg-navy-900/80 text-silver-300 hover:text-white"
              }`}
            >
              {wireframe ? "Solid Shading" : "Wireframe Blueprint"}
            </button>
            <button
              type="button"
              onClick={() => setExploded((e) => !e)}
              aria-pressed={exploded}
              className={`rounded-xl border px-3.5 py-2 font-mono text-xs transition ${
                exploded
                  ? "border-hero-red-bright bg-hero-red/25 text-white"
                  : "border-silver-400/20 bg-navy-900/80 text-silver-300 hover:text-white"
              }`}
            >
              {exploded ? "Assemble Layers" : "Explode / Inspect"}
            </button>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          {/* Specimen Selector Sidebar */}
          <div className="space-y-3 lg:col-span-4">
            {LAB_SPECIMENS.map((specimen) => {
              const Icon = specimen.icon;
              const isSelected = specimen.id === activeId;
              return (
                <button
                  key={specimen.id}
                  type="button"
                  onClick={() => setActiveId(specimen.id)}
                  className={`flex w-full items-start gap-3.5 rounded-2xl border p-4 text-left transition-all ${
                    isSelected
                      ? "border-electric-cyan/60 bg-gradient-to-r from-electric-blue/20 to-navy-900/90 shadow-[0_0_28px_rgba(22,119,210,0.2)]"
                      : "border-silver-400/15 bg-navy-900/60 hover:border-silver-400/35 hover:bg-navy-800/75"
                  }`}
                >
                  <div
                    className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${
                      isSelected
                        ? "border-electric-cyan/50 bg-electric-blue/25 text-electric-cyan"
                        : "border-silver-400/20 bg-navy-950 text-silver-400"
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-mono text-[10px] tracking-wider text-electric-cyan uppercase">
                      {specimen.tag}
                    </p>
                    <p className="mt-0.5 font-display text-sm font-semibold text-white">
                      {specimen.title}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Interactive Main 3D Stage */}
          <motion.div
            layout
            className="glass-panel flex flex-col overflow-hidden rounded-2xl lg:col-span-8"
          >
            <div className="relative h-[24rem] w-full border-b border-silver-400/15 bg-navy-950 sm:h-[28rem]">
              <ThreeViewport
                sceneKind={`lab-${activeSpecimen.id}`}
                enableOrbit
                enableZoom
                options={{ wireframe, exploded }}
                ariaLabel={`Interactive 3D Innovation Lab model: ${activeSpecimen.title}`}
                onControllerReady={(handle) => {
                  handleRef.current = handle;
                }}
              />

              {/* HUD Top Bar */}
              <div className="pointer-events-none absolute top-4 right-4 left-4 flex flex-wrap items-center justify-between gap-2">
                <div className="rounded-lg border border-electric-blue/35 bg-navy-950/85 px-3 py-1.5 font-mono text-[11px] text-electric-cyan backdrop-blur-md">
                  LAB BAY // {activeSpecimen.title.toUpperCase()}
                </div>

                <div className="pointer-events-auto flex items-center gap-1.5 rounded-xl border border-silver-400/25 bg-navy-950/90 p-1 backdrop-blur-md">
                  <button
                    type="button"
                    onClick={() => handleRef.current?.zoomIn()}
                    aria-label="Zoom in 3D model"
                    className="rounded-lg p-1.5 text-silver-300 transition hover:bg-white/10 hover:text-white"
                  >
                    <ZoomIn className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRef.current?.zoomOut()}
                    aria-label="Zoom out 3D model"
                    className="rounded-lg p-1.5 text-silver-300 transition hover:bg-white/10 hover:text-white"
                  >
                    <ZoomOut className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRef.current?.resetView()}
                    aria-label="Reset 3D camera view"
                    className="rounded-lg p-1.5 text-silver-300 transition hover:bg-white/10 hover:text-white"
                  >
                    <RotateCcw className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="pointer-events-none absolute bottom-3 left-4 rounded-md bg-navy-950/80 px-2.5 py-1 font-mono text-[10px] text-silver-400">
                Drag to orbit • Scroll or use controls to zoom
              </div>
            </div>

            <div className="grid gap-5 p-6 sm:grid-cols-12">
              <div className="sm:col-span-7">
                <h3 className="font-display text-lg font-bold text-white">
                  {activeSpecimen.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-silver-300">
                  {activeSpecimen.description}
                </p>
              </div>
              <div className="rounded-xl border border-silver-400/15 bg-navy-950/65 p-4 sm:col-span-5">
                <p className="font-mono text-[10px] tracking-widest text-electric-cyan uppercase">
                  Model Telemetry
                </p>
                <ul className="mt-2 space-y-1.5 text-xs text-silver-300">
                  {activeSpecimen.specs.map((spec) => (
                    <li key={spec}>• {spec}</li>
                  ))}
                </ul>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
