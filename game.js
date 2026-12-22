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

function drawSky(width, height) {
  const sky = context.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, "#75b8cf");
  sky.addColorStop(0.68, "#d9edf0");
  sky.addColorStop(1, "#f1ead8");
  context.fillStyle = sky;
  context.fillRect(0, 0, width, height);

  context.fillStyle = "#f7d76b";
  context.beginPath();
  context.arc(width * 0.82, height * 0.16, 34, 0, Math.PI * 2);
  context.fill();
}

function drawCloud(x, y, scale = 1) {
  context.save();
  context.translate(x, y);
  context.scale(scale, scale);
  context.fillStyle = "rgba(255, 255, 255, 0.82)";
  context.beginPath();
  context.arc(0, 10, 18, 0, Math.PI * 2);
  context.arc(22, 0, 25, 0, Math.PI * 2);
  context.arc(50, 12, 19, 0, Math.PI * 2);
  context.rect(0, 10, 50, 20);
  context.fill();
  context.restore();
}

function drawMountainRange(points, fill, snowFill) {
  context.fillStyle = fill;
  context.beginPath();
  context.moveTo(points[0][0], points[0][1]);
  points.slice(1).forEach(([x, y]) => context.lineTo(x, y));
  context.lineTo(canvas.width, canvas.height);
  context.lineTo(0, canvas.height);
  context.closePath();
  context.fill();

  if (snowFill) {
    context.fillStyle = snowFill;
    points.slice(1).forEach(([peakX, peakY], index) => {
      if (peakY > canvas.height * 0.42) return;
      const previous = points[index] || points[0];
      const next = points[index + 2] || [peakX + 120, canvas.height * 0.68];
      context.beginPath();
      context.moveTo(peakX - (peakX - previous[0]) * 0.22, peakY + 38);
      context.lineTo(peakX, peakY);
      context.lineTo(peakX + (next[0] - peakX) * 0.22, peakY + 38);
      context.lineTo(peakX + 18, peakY + 29);
      context.lineTo(peakX, peakY + 55);
      context.closePath();
      context.fill();
    });
  }
}

function drawGround(width, height) {
  context.fillStyle = "#78937a";
  context.beginPath();
  context.moveTo(0, height * 0.73);
  context.quadraticCurveTo(width * 0.18, height * 0.65, width * 0.38, height * 0.73);
  context.quadraticCurveTo(width * 0.62, height * 0.82, width * 0.82, height * 0.68);
  context.quadraticCurveTo(width * 0.92, height * 0.64, width, height * 0.69);
  context.lineTo(width, height);
  context.lineTo(0, height);
  context.closePath();
  context.fill();

  context.fillStyle = "#3f6753";
  context.beginPath();
  context.moveTo(0, height * 0.82);
  context.quadraticCurveTo(width * 0.24, height * 0.75, width * 0.48, height * 0.84);
  context.quadraticCurveTo(width * 0.76, height * 0.91, width, height * 0.77);
  context.lineTo(width, height);
  context.lineTo(0, height);
  context.closePath();
  context.fill();

  context.strokeStyle = "rgba(232, 224, 190, 0.34)";
  context.lineWidth = 2;
  for (let x = 30; x < width; x += 54) {
    context.beginPath();
    context.moveTo(x, height);
    context.lineTo(x + 38, height * 0.78);
    context.stroke();
  }
}

function createCableSystem(width, height) {
  const stationLeft = { x: width * 0.12, y: height * 0.467 };
  const stationRight = { x: width * 0.88, y: height * 0.467 };
  const towerOne = { x: width * 0.38, y: height * 0.443 };
  const towerTwo = { x: width * 0.62, y: height * 0.44 };

  const cables = [
    {
      id: "haul-cable",
      name: "Haul cable",
      type: "haul",
      start: stationLeft,
      end: stationRight,
      supports: [towerOne, towerTwo],
      yOffset: 0,
      lineWidth: 3,
      color: "#263745",
      sway: { amplitude: 1.2, phase: 0, speed: 0.001 },
      gondolas: []
    },
    {
      id: "counter-cable",
      name: "Counter cable",
      type: "counter",
      start: stationLeft,
      end: stationRight,
      supports: [towerOne, towerTwo],
      yOffset: 7,
      lineWidth: 1,
      color: "#52636d",
      sway: { amplitude: 0.8, phase: 1.8, speed: 0.0008 },
      gondolas: []
    }
  ];

  const sheaves = [stationLeft, ...cables[0].supports, stationRight].map((position, index) => ({
    id: `sheave-${index}`,
    x: position.x,
    y: position.y,
    radius: index === 0 || index === 4 ? 13 : 11,
    rotation: 0,
    cableIds: ["haul-cable", "counter-cable"]
  }));

  return { cables, sheaves };
}

function cablePointAt(cable, progress) {
  const clampedProgress = Math.max(0, Math.min(1, progress));
  return {
    x: cable.start.x + (cable.end.x - cable.start.x) * clampedProgress,
    y: cable.start.y + (cable.end.y - cable.start.y) * clampedProgress + cable.yOffset
  };
}

function drawCable(cable, timestamp = 0) {
  const sway = cable.sway.amplitude * Math.sin(timestamp * cable.sway.speed + cable.sway.phase);
  context.save();
  context.strokeStyle = cable.color;
  context.lineWidth = cable.lineWidth;
  context.beginPath();
  context.moveTo(cable.start.x, cable.start.y + cable.yOffset + sway);
  cable.supports.forEach((support) => {
    context.lineTo(support.x, support.y + cable.yOffset + sway);
  });
  context.lineTo(cable.end.x, cable.end.y + cable.yOffset + sway);
  context.stroke();
  context.restore();
}

function drawSheave(sheave) {
  context.save();
  context.translate(sheave.x, sheave.y);
  context.rotate(sheave.rotation);
  context.fillStyle = "#d6dde0";
  context.strokeStyle = "#263745";
  context.lineWidth = 4;
  context.beginPath();
  context.arc(0, 0, sheave.radius, 0, Math.PI * 2);
  context.fill();
  context.stroke();

  context.fillStyle = "#263745";
  context.beginPath();
  context.arc(0, 0, 3, 0, Math.PI * 2);
  context.fill();

  for (let spoke = 0; spoke < 8; spoke += 1) {
    const angle = spoke * Math.PI / 4;
    context.beginPath();
    context.moveTo(0, 0);
    context.lineTo(Math.cos(angle) * (sheave.radius - 4), Math.sin(angle) * (sheave.radius - 4));
    context.stroke();
  }
  context.restore();
}

function updateCableSystem(cableSystem, timestamp) {
  cableSystem.cables.forEach((cable) => {
    cable.sway.phase = cable.sway.phase;
  });
  cableSystem.sheaves.forEach((sheave) => {
    sheave.rotation = timestamp * 0.00012;
  });
}

function drawCableSystem(cableSystem, timestamp) {
  cableSystem.cables.forEach((cable) => drawCable(cable, timestamp));
  cableSystem.sheaves.forEach((sheave) => drawSheave(sheave));
}

function drawTower(x, baseY, height) {
  const topY = baseY - height;
  context.save();
  context.fillStyle = "#35454f";
  context.fillRect(x - 5, topY, 10, height);
  context.strokeStyle = "#35454f";
  context.lineWidth = 5;
  context.beginPath();
  context.moveTo(x - 26, baseY);
  context.lineTo(x - 5, topY + 18);
  context.lineTo(x + 26, baseY);
  context.moveTo(x - 18, baseY - height * 0.35);
  context.lineTo(x + 18, baseY - height * 0.35);
  context.moveTo(x - 14, baseY - height * 0.18);
  context.lineTo(x + 14, baseY - height * 0.18);
  context.stroke();
  context.fillStyle = "#263745";
  context.fillRect(x - 14, topY - 7, 28, 8);
  context.restore();
}

function drawStation(x, baseY, label, mirrored = false) {
  const stationWidth = 112;
  context.save();
  context.translate(x, baseY);
  if (mirrored) context.scale(-1, 1);

  context.fillStyle = "#263745";
  context.fillRect(-7, -96, 14, 96);
  context.fillStyle = "#ed6a42";
  context.beginPath();
  context.moveTo(-68, -96);
  context.lineTo(68, -96);
  context.lineTo(52, -126);
  context.lineTo(-52, -126);
  context.closePath();
  context.fill();
  context.fillStyle = "#f2e7cf";
  context.fillRect(-57, -96, stationWidth, 72);
  context.fillStyle = "#17293a";
  context.fillRect(-43, -76, 86, 52);
  context.fillStyle = "#83bac3";
  context.fillRect(-35, -68, 70, 36);
  context.fillStyle = "#263745";
  context.fillRect(-64, -24, 128, 10);
  context.restore();

  context.save();
  context.fillStyle = "#263745";
  context.font = "700 14px Manrope, sans-serif";
  context.textAlign = "center";
  context.fillText(label, x, baseY + 25);
  context.restore();
}

function drawMountainScene(timestamp = 0) {
  const { width, height } = canvas;
  const cableSystem = createCableSystem(width, height);
  updateCableSystem(cableSystem, timestamp);
  drawSky(width, height);
  drawCloud(width * 0.16, height * 0.16, 0.9);
  drawCloud(width * 0.62, height * 0.09, 0.7);

  drawMountainRange([
    [0, height * 0.72],
    [width * 0.18, height * 0.43],
    [width * 0.31, height * 0.66],
    [width * 0.50, height * 0.31],
    [width * 0.67, height * 0.64],
    [width * 0.82, height * 0.39],
    [width, height * 0.64]
  ], "#718c91", "#edf1e9");

  drawMountainRange([
    [0, height * 0.82],
    [width * 0.12, height * 0.58],
    [width * 0.27, height * 0.77],
    [width * 0.43, height * 0.48],
    [width * 0.59, height * 0.74],
    [width * 0.77, height * 0.52],
    [width, height * 0.70]
  ], "#526f65", "#dfe8df");

  drawGround(width, height);
  drawTower(width * 0.38, height * 0.72, height * 0.27);
  drawTower(width * 0.62, height * 0.69, height * 0.25);
  drawStation(width * 0.10, height * 0.70, "VALLEY STATION");
  drawStation(width * 0.90, height * 0.70, "SUMMIT STATION", true);
  drawCableSystem(cableSystem, timestamp);

  context.fillStyle = "rgba(247, 250, 248, 0.9)";
  context.font = "700 18px Manrope, sans-serif";
  context.fillText("ROUTE 07-A", 24, 34);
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

function renderCableScene(timestamp) {
  drawMountainScene(timestamp);
  window.requestAnimationFrame(renderCableScene);
}

window.requestAnimationFrame(renderCableScene);
