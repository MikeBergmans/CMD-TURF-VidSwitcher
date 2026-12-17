const homepageEl = document.getElementById("homepage");
const videoStageEl = document.getElementById("video-stage");

// Map keyboard keys to their corresponding <video> elements
const keyToVideoMap = new Map([
  ["1", document.getElementById("video-1")],
  ["2", document.getElementById("video-2")],
  ["3", document.getElementById("video-3")],
]);

const allVideos = Array.from(new Set(keyToVideoMap.values()));
let activeVideo = null;

function showHomepage() {
  for (const video of allVideos) {
    video.pause();
    video.currentTime = 0;
    video.classList.remove("is-active");
  }

  activeVideo = null;
  videoStageEl.classList.remove("is-active");
  homepageEl.classList.add("is-active");
}

async function playVideo(video) {
  if (!video) return;

  // Reset any other/current video before starting the new one
  for (const v of allVideos) {
    if (v !== video) {
      v.pause();
      v.currentTime = 0;
    }
    v.classList.remove("is-active");
  }

  activeVideo = video;
  homepageEl.classList.remove("is-active");
  videoStageEl.classList.add("is-active");
  video.classList.add("is-active");
  video.currentTime = 0;

  try {
    await video.play();
  } catch (err) {
    // Browsers may block unmuted autoplay depending on interaction/policy;
    // setting `video.muted = true` or triggering via user gesture avoids this.
    console.warn("Playback failed:", err);
  }
}

// Return to homepage automatically when a video finishes
for (const video of allVideos) {
  video.addEventListener("ended", () => {
    if (video === activeVideo) {
      showHomepage();
    }
  });
}

// Listen for key presses
document.addEventListener("keydown", (event) => {
  // Ignore auto-repeat when holding a key down
  if (event.repeat) return;

  // Ignore shortcuts if typing inside an input/textarea/editable element
  const target = event.target;
  if (
    target instanceof HTMLElement &&
    (target.isContentEditable ||
      ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName))
  ) {
    return;
  }

  if (event.key === "Escape" && activeVideo) {
    showHomepage();
    return;
  }

  // Check `event.key` for standard number keys, or `event.code` for numpad
  const video = keyToVideoMap.get(event.key) || keyToVideoMap.get(event.code);
  if (video) {
    event.preventDefault();
    playVideo(video);
  }
});