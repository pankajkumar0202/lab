const volumeSlider = document.getElementById("volume");
const speedSlider = document.getElementById("speed");
const volVal = document.getElementById("volVal");
const speedVal = document.getElementById("speedVal");

function sendMessage(type, value) {
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    chrome.tabs.sendMessage(tabs[0].id, { type, value });
  });
}

volumeSlider.addEventListener("input", () => {
  const val = volumeSlider.value / 100; // 0 to 5
  volVal.textContent = volumeSlider.value + "%";
  sendMessage("SET_VOLUME", val);
});

speedSlider.addEventListener("input", () => {
  const val = speedSlider.value / 100; // 0.25 to 4
  speedVal.textContent = val + "x";
  sendMessage("SET_SPEED", val);
});