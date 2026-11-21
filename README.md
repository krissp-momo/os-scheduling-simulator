# OS CPU Scheduling Simulator ⚡

> An interactive web-based simulator for visualizing and analyzing classic Operating System CPU Scheduling Algorithms with real-time Gantt charts and performance metrics.

[![Live Demo](https://img.shields.io/badge/Live-Demo-brightgreen?style=for-the-badge&logo=github-pages)](https://krissp-momo.github.io/os-scheduling-simulator/)
[![JavaScript](https://img.shields.io/badge/Language-JavaScript%20ES6+-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)
[![HTML5 & CSS3](https://img.shields.io/badge/Frontend-HTML5%20%7C%20CSS3-E34F26?style=for-the-badge&logo=html5&logoColor=white)](https://developer.mozilla.org/en-US/docs/Web/CSS)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg?style=for-the-badge)](LICENSE)

---

## 📌 Overview

Understanding how an Operating System allocates CPU burst time among competing processes is a foundational concept in computer systems engineering. 

This **CPU Scheduling Simulator** offers an intuitive, browser-based environment where students, engineers, and researchers can:
1. Define custom process workloads (Arrival Times, Burst Times, and Priorities).
2. Simulate and switch between **6 fundamental CPU scheduling algorithms**.
3. Inspect interactive, color-coded **Gantt charts** showing exact execution windows and CPU idle blocks.
4. Compare process-level metrics ($CT$, $TAT$, $WT$) and system-wide averages ($AWT$, $ATAT$, $\text{CPU Utilization}$).

🔗 **Try the Live Simulator:** [https://krissp-momo.github.io/os-scheduling-simulator/](https://krissp-momo.github.io/os-scheduling-simulator/)

---

## 🧠 Implemented Algorithms

| Algorithm | Paradigm | Description | Tie-Breaking Strategy |
| :--- | :--- | :--- | :--- |
| **FCFS** | Non-Preemptive | Allocates CPU to processes strictly in order of their arrival. | Process ID |
| **SJF** | Non-Preemptive | Selects the arrived process with the shortest burst time. | Arrival Time $\rightarrow$ Process ID |
| **SRTN** | Preemptive | Preempts running process if a newly arrived job has shorter remaining time. | Arrival Time $\rightarrow$ Process ID |
| **Round Robin (RR)** | Preemptive | Cycles through ready queue allocating a fixed **Time Quantum** per turn. | Ready Queue FIFO order |
| **Priority (Non-Preemptive)** | Non-Preemptive | Schedules available process with the highest numerical priority. | Arrival Time $\rightarrow$ Process ID |
| **Priority (Preemptive)** | Preemptive | Preempts current process if a higher-priority process arrives. | Arrival Time $\rightarrow$ Process ID |

---

## ✨ Features

- **Dynamic Workload Configuration:** Easily add, edit, or delete processes with custom Arrival Times ($AT$), Burst Times ($BT$), and Priority values.
- **Configurable Time Quantum:** Adjust the slice duration dynamically for Round Robin evaluation.
- **Interactive Gantt Chart:**
  - Displays distinct color-coded timelines for each process.
  - Accurately renders CPU **Idle** states when no processes are in the ready queue.
  - Hover tooltips detailing start, end, and active duration.
- **Automated Performance Metrics Table:**
  - **Completion Time ($CT$):** Timestamp when process finishes execution.
  - **Turnaround Time ($TAT$):** Total lifecycle time in system ($CT - AT$).
  - **Waiting Time ($WT$):** Total time spent waiting in ready queue ($TAT - BT$).
- **System-Level Summary Card:**
  - **Average Turnaround Time ($ATAT$)**
  - **Average Waiting Time ($AWT$)**
  - **Total Simulation Time**
- **Modern Glassmorphic UI:** Built with custom CSS variables, responsive layouts, animated ambient orbs, and crisp typography (`Inter` & `JetBrains Mono`).

---

## 📐 Formulas & Metrics

$$\text{Turnaround Time } (TAT) = \text{Completion Time } (CT) - \text{Arrival Time } (AT)$$

$$\text{Waiting Time } (WT) = \text{Turnaround Time } (TAT) - \text{Burst Time } (BT)$$

$$\text{Average Turnaround Time } (ATAT) = \frac{1}{N} \sum_{i=1}^{N} TAT_i$$

$$\text{Average Waiting Time } (AWT) = \frac{1}{N} \sum_{i=1}^{N} WT_i$$

---

## 📁 Project Structure

```text
os-scheduling-simulator/
│
├── index.html        # Semantic HTML layout, controls, input tables, and results container
├── style.css         # Modern glassmorphism styling, animations, responsive design
├── algorithms.js     # Pure JS implementations of all 6 CPU scheduling algorithms
├── ui.js             # DOM manipulation, Gantt chart rendering, metrics calculation
└── main.js           # Event listeners, state management, and user interaction handlers
```

---

## 🚀 Getting Started

### Prerequisites
None! The project runs directly in any modern web browser without dependencies or build tools.

### Running Locally
1. Clone the repository:
   ```bash
   git clone https://github.com/krissp-momo/os-scheduling-simulator.git
   cd os-scheduling-simulator
   ```
2. Open `index.html` in your browser:
   * **Windows:** `start index.html`
   * **macOS:** `open index.html`
   * **Linux:** `xdg-open index.html`
   * Or use VS Code's **Live Server** extension.

---

## 🛠️ Tech Stack

- **Core:** Vanilla JavaScript (ES6+), HTML5, CSS3
- **Fonts:** `Inter` (UI) and `JetBrains Mono` (Data & Metrics)
- **Deployment:** GitHub Pages

---

## 👤 Author

**Krishna Patel**  
- GitHub: [@krissp-momo](https://github.com/krissp-momo)  
- LinkedIn: [Krishna Patel](https://www.linkedin.com/in/krishna-patel-a15b1a319/)

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
