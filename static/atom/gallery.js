const objects = [
  { name: "Mug", key: "mug", grasps: 2 },
  { name: "Scissors", key: "scissors", grasps: 2 },
  { name: "Tuna can", key: "tuna-can", grasps: 2 },
  { name: "Cleanser bottle", key: "cleanser", grasps: 2 },
  { name: "Small bottle", key: "marker", grasps: 1 },
  { name: "Clamp", key: "clamp", grasps: 1 },
  { name: "Blue pitcher", key: "blue-pitcher", grasps: 3 },
  { name: "Ball", key: "ball", grasps: 1 },
  { name: "Cracker box", key: "cracker-box", grasps: 1 },
  { name: "Bowl", key: "bowl", grasps: 1 },
  { name: "White pitcher", key: "white-pitcher", grasps: 1 },
  { name: "Figurine", key: "figurine", grasps: 1 },
  { name: "Spray bottle", key: "spray-bottle", grasps: 2 },
  { name: "Hand cream", key: "hand-cream", grasps: 2 },
  { name: "Photo frame", key: "photo-frame", grasps: 2 },
  { name: "Mustard bottle", key: "mustard-bottle", grasps: 2 },
  { name: "Power plug", key: "power-plug", grasps: 2 },
];

const picker = document.querySelector(".gallery-picker");
const objectOptions = document.getElementById("object-options");
const graspOptions = document.getElementById("grasp-options");
const graspVideo = document.getElementById("grasp-video");
const detectionImage = document.getElementById("detection-image");
const detectionLink = document.getElementById("detection-link");
const enlargeLink = document.getElementById("enlarge-result");
const announcement = document.getElementById("result-announcement");

function button(label, select) {
  const control = document.createElement("button");
  control.type = "button";
  control.textContent = label;
  control.addEventListener("click", select);
  return control;
}

function showCase(objectIndex, grasp, announce = true) {
  const object = objects[objectIndex];
  const asset = `assets/results/${object.key}-${grasp}`;
  const detection = `${asset}-detection.webp`;

  for (const [index, control] of Array.from(objectOptions.children).entries()) {
    control.setAttribute("aria-pressed", String(index === objectIndex));
  }
  const controls = Array.from(graspOptions.children);
  for (const [index, control] of controls.entries()) {
    control.setAttribute("aria-pressed", String(index + 1 === grasp));
  }

  document.getElementById("result-name").textContent = object.name;
  document.getElementById("case-index").textContent = object.grasps > 1 ? `Grasp ${grasp} of ${object.grasps}` : "Recorded example";

  if (graspVideo.getAttribute("src") !== `${asset}.mp4`) {
    graspVideo.pause();
    graspVideo.poster = `${asset}-grasp.webp`;
    graspVideo.src = `${asset}.mp4`;
  }
  graspVideo.setAttribute("aria-label", `${object.name}: recorded grasp ${grasp}`);
  detectionImage.src = detection;
  detectionImage.alt = `Detection overlay for ${object.name.toLowerCase()}, grasp ${grasp}.`;
  detectionLink.href = detection;
  detectionLink.setAttribute("aria-label", `Open full-size ${object.name.toLowerCase()} detection result for grasp ${grasp}`);
  enlargeLink.href = detection;
  if (announce) announcement.textContent = `${object.name}, grasp ${grasp} of ${object.grasps}.`;
}

function selectObject(objectIndex, announce = true) {
  const { grasps } = objects[objectIndex];
  const controls = Array.from({ length: grasps }, (_, index) =>
    button(`Grasp ${index + 1}`, () => showCase(objectIndex, index + 1)),
  );
  graspOptions.replaceChildren(...controls);
  graspOptions.hidden = grasps < 2;
  showCase(objectIndex, 1, announce);
}

const objectButtons = objects.map((object, index) => button(object.name, () => selectObject(index)));
objectOptions.replaceChildren(...objectButtons);
document.getElementById("object-count").textContent = String(objects.length);
selectObject(0, false);
picker.hidden = false;

// Muted demos can play together. Keep at most one soundtrack audible.
const videos = Array.from(document.querySelectorAll("video"));
for (const video of videos) {
  function muteOtherVideos() {
    if (video.paused || video.muted || video.volume === 0) return;
    for (const other of videos) {
      if (other !== video && !other.muted) other.muted = true;
    }
  }
  video.addEventListener("play", muteOtherVideos);
  video.addEventListener("volumechange", muteOtherVideos);
}

const copyCitation = document.getElementById("copy-citation");
const citationText = document.getElementById("citation-text");
const citationStatus = document.getElementById("citation-status");
if (navigator.clipboard?.writeText) {
  copyCitation.hidden = false;
  copyCitation.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(citationText.textContent);
      citationStatus.textContent = "BibTeX copied to the clipboard.";
      copyCitation.textContent = "Copied";
    } catch {
      const range = document.createRange();
      range.selectNodeContents(citationText);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      citationStatus.textContent = "BibTeX selected. Use your browser’s copy command.";
    }
  });
}
