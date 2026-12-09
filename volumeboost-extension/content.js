let audioCtx, gainNode, sourceNode;
let currentVideo = null;

function setupAudioBoost(video, boostValue) {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (!sourceNode || currentVideo !== video) {
    try {
      sourceNode = audioCtx.createMediaElementSource(video);
      gainNode = audioCtx.createGain();
      sourceNode.connect(gainNode);
      gainNode.connect(audioCtx.destination);
      currentVideo = video;
    } catch (e) {
      console.warn("Audio source already connected:", e);
    }
  }
  gainNode.gain.value = boostValue; // e.g. 1 = 100%, 3 = 300%
}

function applySpeed(video, speed) {
  video.playbackRate = speed;
}

chrome.runtime.onMessage.addListener((msg) => {
  const video = document.querySelector("video");
  if (!video) return;

  if (msg.type === "SET_VOLUME") {
    setupAudioBoost(video, msg.value); // value like 1.0 to 5.0
  }
  if (msg.type === "SET_SPEED") {
    applySpeed(video, msg.value); // value like 0.5 to 4.0
  }
});