const bar = document.querySelector(".progress__bar");
const percentText = document.querySelector(".progress-percent");

function updateProgress(percent) {
  bar.style.width = `${percent}%`;
  percentText.textContent = `${percent}%`;
}

updateProgress(60);