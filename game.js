"use strict";

const canvas = document.getElementById("gameCanvas");
const context = canvas.getContext("2d");
const startButton = document.getElementById("startButton");
const instructionsButton = document.getElementById("instructionsButton");
const instructionsDialog = document.getElementById("instructionsDialog");
const closeInstructions = document.getElementById("closeInstructions");
const dialogDone = document.getElementById("dialogDone");
const statusBadge = document.getElementById("statusBadge");
const controlStatus = document.getElementById("controlStatus");
const navButtons = document.querySelectorAll(".nav-button");

function drawMountainScene() {
  const { width, height } = canvas;

  const sky = context.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, "#91c8d4");
  sky.addColorStop(1, "#dfe9d8");
  context.fillStyle = sky;
  context.fillRect(0, 0, width, height);

  context.fillStyle = "#f7d978";
  context.beginPath();
  context.arc(width * 0.78, height * 0.19, 48, 0, Math.PI * 2);
  context.fill();

  context.fillStyle = "#718c91";
  context.beginPath();
  context.moveTo(0, height * 0.72);
  context.lineTo(width * 0.18, height * 0.38);
  context.lineTo(width * 0.31, height * 0.65);
  context.lineTo(width * 0.49, height * 0.27);
  context.lineTo(width * 0.67, height * 0.66);
  context.lineTo(width * 0.82, height * 0.36);
  context.lineTo(width, height * 0.68);
  context.lineTo(width, height);
  context.lineTo(0, height);
  context.closePath();
  context.fill();

  context.fillStyle = "#edf1e9";
  context.beginPath();
  context.moveTo(width * 0.49, height * 0.27);
  context.lineTo(width * 0.41, height * 0.43);
  context.lineTo(width * 0.47, height * 0.39);
  context.lineTo(width * 0.52, height * 0.44);
  context.lineTo(width * 0.57, height * 0.38);
  context.closePath();
  context.fill();

  context.fillStyle = "#35594f";
  context.beginPath();
  context.moveTo(0, height * 0.78);
  context.quadraticCurveTo(width * 0.25, height * 0.64, width * 0.5, height * 0.79);
  context.quadraticCurveTo(width * 0.76, height * 0.62, width, height * 0.76);
  context.lineTo(width, height);
  context.lineTo(0, height);
  context.closePath();
  context.fill();

  context.strokeStyle = "rgba(17, 29, 43, 0.72)";
  context.lineWidth = 3;
  context.beginPath();
  context.moveTo(width * 0.12, height * 0.56);
  context.quadraticCurveTo(width * 0.5, height * 0.38, width * 0.88, height * 0.54);
  context.stroke();

  context.fillStyle = "#ed6a42";
  context.fillRect(width * 0.47, height * 0.49, width * 0.08, height * 0.095);
  context.fillStyle = "#17293a";
  context.fillRect(width * 0.49, height * 0.515, width * 0.04, height * 0.035);

  context.fillStyle = "rgba(247, 250, 248, 0.9)";
  context.font = "700 20px Manrope, sans-serif";
  context.fillText("ROUTE 07-A", 26, 38);
}

function showInstructions() {
  if (typeof instructionsDialog.showModal === "function") {
    instructionsDialog.showModal();
  } else {
    instructionsDialog.setAttribute("open", "");
  }
}

function closeInstructionsDialog() {
  if (typeof instructionsDialog.close === "function") {
    instructionsDialog.close();
  } else {
    instructionsDialog.removeAttribute("open");
  }
}

function startGame() {
  statusBadge.textContent = "Initialized";
  controlStatus.textContent = "System ready";
  startButton.textContent = "Start Again";
  document.querySelector(".state-light").style.background = "#ed6a42";
  document.querySelector(".state-light").style.boxShadow = "0 0 0 3px rgba(237, 106, 66, 0.18)";
}

function navigateTo(section) {
  navButtons.forEach((button) => {
    button.classList.toggle("active", button.dataset.section === section);
  });

  if (section === "instructions") {
    showInstructions();
    return;
  }

  document.getElementById(section)?.scrollIntoView({ behavior: "smooth", block: "start" });
}

startButton.addEventListener("click", startGame);
instructionsButton.addEventListener("click", showInstructions);
closeInstructions.addEventListener("click", closeInstructionsDialog);
dialogDone.addEventListener("click", closeInstructionsDialog);
navButtons.forEach((button) => {
  button.addEventListener("click", () => navigateTo(button.dataset.section));
});

instructionsDialog.addEventListener("click", (event) => {
  if (event.target === instructionsDialog) {
    closeInstructionsDialog();
  }
});

drawMountainScene();
