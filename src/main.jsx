import React from "react";
import { createRoot } from "react-dom/client";
import TerminalRain from "@/components/react-bits/terminal-rain";
import "./index.css";

const mount = document.getElementById("terminal-rain-root");

if (mount) {
  createRoot(mount).render(
    <TerminalRain
      colors={["#58c879", "#9df2ad"]}
      backgroundColor="#080d0b"
      mode="glow"
      glyphs="01アイウエオカキクケコサシスセソタチツテトABCDEFGHIJKLMNOPQRSTUVWXYZ{}[]<>/\\*+-=_"
      fontFamily='"DM Mono", monospace'
      glyphSize={15}
      spacing={1.15}
      density={0.38}
      trail={14}
      speed={0.72}
      variance={0.55}
      depth={0.72}
      glow={0.3}
      intensity={0.8}
      interactive={false}
      bulletTime={false}
      clickBurst={false}
      quality={0.7}
      className="terminal-rain-canvas"
    />
  );
}
