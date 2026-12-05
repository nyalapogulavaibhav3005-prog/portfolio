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