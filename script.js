const output = document.querySelector("#terminal-output");
const form = document.querySelector("#terminal-form");
const input = document.querySelector("#terminal-input");
const clearButton = document.querySelector("#clear-terminal");

const commands = {
  help: {
    description: "Show available commands.",
    run: () => "Available commands: about, experience, projects, skills, education, contact, clear, help."
  },
  whoami: {
    description: "A quick introduction.",
    run: () => "I'm Sai Vaibhav — a Data Science undergraduate interested in AI/ML, data applications and backend engineering."
  },
  about: {
    description: "A little about me.",
    run: () => "I enjoy understanding how intelligent applications work end-to-end: data preparation, models, APIs and usable interfaces."
  },
  experience: {
    description: "Work and mentoring experience.",
    run: () => "Smart Interviews — DSA Mentor (Jul 2026–Present): mentoring undergraduates in DSA, debugging and complexity analysis.\nCantilever Labs — ML Intern (May 2025): contributed to a regional-language translation solution using Python, ML and NLP."
  },
  projects: {
    description: "Selected projects.",
    run: () => "Hyundai Automotive AI Assistant [IN PROGRESS] — document-grounded RAG assistant.\nLayoffs EDA — SQL data cleaning and exploration.\nData Professionals Survey — Power BI dashboard.\nBike Sales Analysis — India — Excel analysis.\nScroll to #projects for details."
  },
  skills: {
    description: "Tools and technologies.",
    run: () => "Python, SQL, Java, scikit-learn, ML/NLP fundamentals, Power BI, Excel, FastAPI, REST APIs, PostgreSQL, Git and GitHub. Deep learning: fundamentals."
  },
  education: {
    description: "Education.",
    run: () => "B.Tech in Data Science — Geethanjali College of Engineering and Technology."
  },
  contact: {
    description: "Find me online.",
    run: () => "LinkedIn: linkedin.com/in/sai-vaibhav2067/\nGitHub: github.com/nyalapogulavaibhav3005-prog"
  }
};

function addLine(className, text) {
  const line = document.createElement("p");
  line.className = className;
  line.textContent = text;
  output.appendChild(line);
  output.scrollTop = output.scrollHeight;
}

function runCommand(rawCommand) {
  const command = rawCommand.trim().toLowerCase();
  if (!command) return;
  addLine("terminal-line", "visitor@web:~$ " + rawCommand);
  if (command === "clear") {
    output.replaceChildren();
    return;
  }
  const selected = commands[command];
  if (!selected) {
    addLine("terminal-result", "Command not found: " + command + ". Type 'help' to see what you can run.");
    return;
  }
  addLine("terminal-result", selected.run());
  if (["about", "experience", "projects", "skills", "education", "contact"].includes(command)) {
    const section = document.getElementById(command === "experience" ? "work" : command);
    if (section) section.scrollIntoView({ behavior: "smooth", block: "start" });
  }
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  runCommand(input.value);
  input.value = "";
  input.focus();
});

document.querySelectorAll("[data-command]").forEach((button) => {
  button.addEventListener("click", () => {
    runCommand(button.dataset.command);
    input.focus();
  });
});

clearButton.addEventListener("click", () => {
  output.replaceChildren();
  addLine("terminal-muted", "Terminal cleared. Type 'help' to begin.");
});

document.querySelector("#year").textContent = new Date().getFullYear();

/* Terminal Rain — native Canvas implementation; no React or third-party dependencies. */
(() => {
  const host = document.querySelector("#terminal-rain-root");
  if (!host) return;

  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  host.appendChild(canvas);
  const ctx = canvas.getContext("2d", { alpha: true });
  if (!ctx) return;

  const glyphs = "01アイウエオカキクケコサシスセソタチツテトABCDEFGHIJKLMNOPQRSTUVWXYZ{}[]<>/\\*+-=_";
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let width = 0, height = 0, dpr = 1, streams = [], raf = 0, last = 0;

  const random = (min, max) => min + Math.random() * (max - min);
  const makeStream = (x, index) => {
    const depth = 0.35 + Math.random() * 0.65;
    return {
      x,
      y: random(-height, height),
      speed: random(22, 58) * depth,
      length: Math.round(random(7, 19) * depth),
      depth,
      size: random(11, 15) * depth + 2,
      phase: index * 0.7,
      chars: Array.from({ length: 24 }, () => glyphs[Math.floor(Math.random() * glyphs.length)])
    };
  };

  function resize() {
    const rect = host.getBoundingClientRect();
    width = Math.max(1, rect.width);
    height = Math.max(1, rect.height);
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.ceil(width / 18);
    streams = Array.from({ length: count }, (_, i) => makeStream((i + 0.5) * width / count, i));
    ctx.clearRect(0, 0, width, height);
  }

  function draw(now) {
    const dt = last ? Math.min((now - last) / 1000, 0.04) : 0.016;
    last = now;
    ctx.clearRect(0, 0, width, height);

    streams.forEach((stream, i) => {
      if (!reducedMotion) stream.y += stream.speed * dt;
      const spacing = stream.size * 1.38;
      if (stream.y - stream.length * spacing > height + 30) {
        stream.y = random(-height * 0.7, -30);
        stream.speed = random(22, 58) * stream.depth;
      }

      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = `${stream.size}px "DM Mono", monospace`;
      for (let j = stream.length; j >= 0; j--) {
        const y = stream.y - j * spacing;
        if (y < -20 || y > height + 20) continue;
        const charIndex = (Math.floor(now / (180 + i % 5 * 30)) + j + i) % stream.chars.length;
        if (!reducedMotion && Math.random() < 0.012) {
          stream.chars[charIndex] = glyphs[Math.floor(Math.random() * glyphs.length)];
        }
        const fade = Math.pow(1 - j / (stream.length + 1), 1.7) * stream.depth;
        if (j === 0) {
          ctx.fillStyle = `rgba(206,255,216,${0.78 * stream.depth})`;
          ctx.shadowColor = "rgba(88,200,121,.9)";
          ctx.shadowBlur = 9 * stream.depth;
        } else {
          ctx.fillStyle = `rgba(88,200,121,${0.56 * fade})`;
          ctx.shadowBlur = 0;
        }
        ctx.fillText(stream.chars[charIndex], stream.x, y);
      }
    });
    ctx.shadowBlur = 0;
    if (!reducedMotion) raf = requestAnimationFrame(draw);
  }

  const observer = new ResizeObserver(resize);
  observer.observe(host);
  resize();
  if (reducedMotion) draw(0);
  else raf = requestAnimationFrame(draw);

  window.addEventListener("pagehide", () => {
    cancelAnimationFrame(raf);
    observer.disconnect();
  }, { once: true });
})();


/* Privacy-conscious daily visitor analytics. No IP addresses or fingerprinting are stored. */
(() => {
  const endpoint = "/api/track";
  try {
    let visitorId = localStorage.getItem("portfolio_visitor_id");
    if (!visitorId) {
      visitorId = (crypto.randomUUID ? crypto.randomUUID() : "v-" + Date.now().toString(36) + Math.random().toString(36).slice(2));
      localStorage.setItem("portfolio_visitor_id", visitorId);
    }
    const payload = {
      visitorId,
      path: window.location.pathname || "/",
      referrer: document.referrer ? new URL(document.referrer).hostname : "direct"
    };
    fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      keepalive: true
    }).catch(() => {});
  } catch (_) {
    // Analytics must never interfere with the portfolio experience.
  }
})();
