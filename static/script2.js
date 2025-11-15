
// core elements
const cams = document.querySelectorAll('.camera-box');
const mapUpload = document.getElementById('mapUpload');
const factoryMap = document.getElementById('factoryMap');
const map = document.getElementById('map');
const editBtn = document.getElementById('editMapBtn');
const alertSound = document.getElementById('alertSound');

const markerMenu = document.getElementById('markerMenu');
const rotateBtn = document.getElementById('rotateMarker');
const assignBtn = document.getElementById('assignMarker');
const deleteBtn = document.getElementById('deleteMarker');

const angleSliderContainer = document.getElementById('angleSliderContainer');
const angleSlider = document.getElementById('angleSlider');

let editMode = false;
let markerCount = 0;
let selectedMarker = null;
let selectedCone = null;

/* ---------------- CAMERA HIGHLIGHT ---------------- */
cams.forEach(cam => {
  cam.addEventListener('click', () => {
    if (cam.classList.contains('active')) {
      cam.classList.remove('active');
      cams.forEach(c => c.classList.remove('dimmed'));
      return;
    }

    cams.forEach(c => {
      c.classList.remove('active');
      c.classList.add('dimmed');
    });
    cam.classList.add('active');
    cam.classList.remove('dimmed');
  });
});

/* ---------------- MAP UPLOAD ---------------- */
mapUpload.addEventListener('change', e => {
  const file = e.target.files[0];
  if (file) {
    const reader = new FileReader();
    reader.onload = event => {
      factoryMap.src = event.target.result;
      document.querySelectorAll('.cam-marker, .fov').forEach(m => m.remove());
      markerCount = 0;
    };
    reader.readAsDataURL(file);
  }
});

/* ---------------- EDIT MODE TOGGLE ---------------- */
editBtn.addEventListener('click', () => {
  editMode = !editMode;
  editBtn.textContent = editMode ? 'Editing...' : 'Edit Map';
  editBtn.style.background = editMode ? '#38bdf8' : '';

  if (!editMode) {
    markerMenu.classList.add('hidden');
    angleSliderContainer.classList.add('hidden');
    selectedMarker = null;
    selectedCone = null;
  }
});

/* ---------------- ADD MARKERS ---------------- */
map.addEventListener('click', e => {
  if (!editMode || e.target.classList.contains('fov')) return;

  const rect = map.getBoundingClientRect();
  const x = ((e.clientX - rect.left) / rect.width) * 100;
  const y = ((e.clientY - rect.top) / rect.height) * 100;

  markerCount++;

  const marker = document.createElement('div');
  marker.className = 'cam-marker';
  marker.textContent = markerCount;
  marker.style.left = `${x}%`;
  marker.style.top = `${y}%`;

  const fov = document.createElement('div');
  fov.className = 'fov';
  fov.style.left = `calc(${x}% - 60px)`;
  fov.style.top = `calc(${y}% - 120px)`;
  fov.style.transform = `rotate(${Math.floor(Math.random() * 360)}deg)`;
  fov.dataset.angle = 60;

  map.appendChild(fov);
  map.appendChild(marker);

  marker.addEventListener('click', ev => {
    if (!editMode) return;
    ev.stopPropagation();
    selectedMarker = marker;
    selectedCone = fov;
    showMenu(ev.clientX, ev.clientY);
  });
});

/* ---------------- CONTEXT MENU ---------------- */
function showMenu(x, y) {
  markerMenu.style.left = `${x + 10}px`;
  markerMenu.style.top = `${y}px`;
  markerMenu.classList.remove('hidden');
  angleSliderContainer.classList.add('hidden');
}

map.addEventListener('click', () => {
  markerMenu.classList.add('hidden');
  angleSliderContainer.classList.add('hidden');
});

/* ---------------- MENU BUTTONS ---------------- */
rotateBtn.addEventListener('click', () => {
  markerMenu.classList.add('hidden');
  startRotation(selectedCone, selectedMarker);
});

assignBtn.addEventListener('click', () => {
  markerMenu.classList.add('hidden');
  alert('Assigning this marker to a camera view (backend placeholder).');
});

deleteBtn.addEventListener('click', () => {
  if (selectedMarker && selectedCone) {
    selectedMarker.remove();
    selectedCone.remove();
  }
  selectedMarker = null;
  selectedCone = null;
  markerMenu.classList.add('hidden');
  angleSliderContainer.classList.add('hidden');
});

/* ---------------- ROTATION ---------------- */
function startRotation(fov, marker) {
  if (!fov || !marker) return;
  const mapRect = map.getBoundingClientRect();
  const baseX = mapRect.left + (parseFloat(marker.style.left) / 100) * mapRect.width;
  const baseY = mapRect.top + (parseFloat(marker.style.top) / 100) * mapRect.height;

  const rotateHandler = e => {
    const dx = e.clientX - baseX;
    const dy = e.clientY - baseY;
    const angle = Math.atan2(dy, dx) * (180 / Math.PI);
    fov.style.transform = `rotate(${angle}deg)`;
  };

  const stopHandler = () => {
    document.removeEventListener('mousemove', rotateHandler);
    document.removeEventListener('mouseup', stopHandler);
  };

  document.addEventListener('mousemove', rotateHandler);
  document.addEventListener('mouseup', stopHandler);

  showAngleSlider(fov);
}

/* ---------------- FIELD OF VIEW SLIDER ---------------- */
function showAngleSlider(fov) {
  angleSliderContainer.classList.remove('hidden');
  angleSlider.value = fov.dataset.angle;

  angleSlider.oninput = e => {
    const angle = parseInt(e.target.value);
    fov.dataset.angle = angle;
    const leftPercent = 50 - angle / 2;
    const rightPercent = 50 + angle / 2;
    fov.style.clipPath = `polygon(50% 50%, ${Math.max(0, leftPercent)}% 100%, ${Math.min(100, rightPercent)}% 100%)`;
  };
}

/* ---------------- VIDEO CONTROL FUNCTIONS ---------------- */
function togglePlay(event, videoId, buttonId) {
  event.stopPropagation();
  const video = document.getElementById(videoId);
  const button = document.getElementById(buttonId);
  if (!video || !button) return;

  try {
    if (video.paused) {
      video.play();
      button.textContent = "⏸";
    } else {
      video.pause();
      button.textContent = "▶️";
    }
  } catch (err) {
    console.warn("Play/pause error:", err);
  }
}

function toggleSound(event, videoId, buttonId) {
  event.stopPropagation();
  const video = document.getElementById(videoId);
  const button = document.getElementById(buttonId);
  if (!video || !button) return;

  video.muted = !video.muted;
  button.textContent = video.muted ? "🔇" : "🔊";
}




/* ---------------- WEBCAM STREAM (CAM 4) ---------------- */
function toggleStartStop(event, videoId, buttonId) {
    event.stopPropagation();
    const img = document.getElementById(videoId);
    const btn = document.getElementById(buttonId);

    if (btn.textContent === "Start") {
        fetch("/start_stream").then(() => {
            img.src = "/video_feed";
            btn.textContent = "Stop";
        });
    } else {
        fetch("/stop_stream").then(() => {
            img.src = "";
            btn.textContent = "Start";
        });
    }
}

function toggleStartStopCam1(event, videoId, buttonId) {
    event.stopPropagation();
    const img = document.getElementById(videoId);
    const btn = document.getElementById(buttonId);

    if (btn.textContent === "Start") {
        fetch("/start_cam1").then(() => {
            img.src = "/cam1_feed";
            btn.textContent = "Stop";
        });
    } else {
        fetch("/stop_cam1").then(() => {
            img.src = "";
            btn.textContent = "Start";
        });
    }
}


// async function startWebcam() {
//   const webcamVideo = document.getElementById("cam4-video");

//   if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
//     console.warn("getUserMedia not supported.");
//     return;
//   }

//   try {
//     const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
//     webcamVideo.srcObject = stream;
//     try { await webcamVideo.play(); } catch (e) { }
//   } catch (err) {
//     console.error("Webcam failed:", err);
//     const cam4 = document.getElementById('cam4');
//     const overlay = document.createElement('div');
//     overlay.style.position = 'absolute';
//     overlay.style.inset = '0';
//     overlay.style.display = 'flex';
//     overlay.style.justifyContent = 'center';
//     overlay.style.alignItems = 'center';
//     overlay.style.background = 'rgba(0,0,0,0.6)';
//     overlay.style.color = '#fff';
//     overlay.style.fontSize = '0.95rem';
//     overlay.textContent = 'Webcam blocked or not available';
//     cam4.appendChild(overlay);
//   }
// }
// startWebcam();

/* ---------------- SAMPLE ALERTS ---------------- */
const sampleAlerts = [
  "🔥 Fire detected near Boiler Zone",
  "🚨 Unauthorized Access at Gate 3",
  "⚡ Electrical anomaly in Welding Area",
  "👷 Worker entered restricted area"
];

function loadSampleAlerts() {
  const alertList = document.getElementById("alert-list");
  alertList.innerHTML = "";
  sampleAlerts.forEach((a, i) => {
    const li = document.createElement("li");
    li.textContent = a;
    li.addEventListener('click', () => {
      li.style.background = '#fffbeb';
      li.style.color = '#0f172a';
      setTimeout(() => {
        li.style.background = '';
        li.style.color = '';
      }, 900);
      try { alertSound.currentTime = 0; alertSound.play(); } catch (e) { }
    });
    alertList.appendChild(li);
  });
}
loadSampleAlerts();
// script.js

document.addEventListener("DOMContentLoaded", function () {
    // Highlight active menu link based on current URL
    const navLinks = document.querySelectorAll('.navbar-nav .nav-link');
    navLinks.forEach(link => {
        link.addEventListener('click', function () {
            navLinks.forEach(l => l.classList.remove('active'));
            this.classList.add('active');
        });
    });

    // Smooth scroll for anchor links (if you add any later)
    const anchorLinks = document.querySelectorAll('a[href^="#"]');
    anchorLinks.forEach(link => {
        link.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({ behavior: 'smooth' });
            }
        });
    });

    // Search button click logging
    const searchForm = document.querySelector('form[role="search"]');
    searchForm.addEventListener('submit', function (e) {
        e.preventDefault();
        const query = this.querySelector('input').value;
        alert("You searched for: " + query);
    });
});
