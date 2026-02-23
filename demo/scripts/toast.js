import toast from "../../src/components/toast/Toast.js";

// Track current placement and toast ID for demos
let currentPlacement = "top-right";
let currentToastId = null;

function updatePlacementUI() {
  document
    .querySelectorAll(".placement-btn")
    .forEach((btn) => btn.classList.remove("is-active"));
  const btnId = {
    "top-right": "placeTopRight",
    "top-left": "placeTopLeft",
    "bottom-right": "placeBottomRight",
    "bottom-left": "placeBottomLeft",
  }[currentPlacement];
  document.getElementById(btnId)?.classList.add("is-active");
}

function updateToastIdUI(id) {
  currentToastId = id;
  document.getElementById("currentToastId").textContent = id || "none";
}

window.setPlacement = (p) => {
  currentPlacement = p;
  updatePlacementUI();
};

/* ── §1 — variants ──────────────────────────────────────── */
window.demoVariant = (variant) => {
  const messages = {
    default: "This is a default toast with neutral styling.",
    success: "Operation completed successfully!",
    info: "New features are available in the latest update.",
    warning: "Your session will expire in 5 minutes.",
    error: "Failed to connect to the server. Please try again.",
  };

  const id = toast.show(messages[variant], {
    variant,
    placement: currentPlacement,
    duration: 4000,
  });
  updateToastIdUI(id);
};

/* ── §2 — placements ────────────────────────────────────── */
window.demoPlacement = () => {
  const id = toast.show(`Toast in ${currentPlacement}`, {
    placement: currentPlacement,
    duration: 4000,
  });
  updateToastIdUI(id);
};

window.demoAllCorners = () => {
  ["top-right", "top-left", "bottom-right", "bottom-left"].forEach((p, i) => {
    setTimeout(() => {
      toast.show(`Toast in ${p}`, { placement: p, duration: 5000 });
    }, i * 150);
  });
};

/* ── §3 — stacking ──────────────────────────────────────── */
window.demoStack = (count) => {
  for (let i = 1; i <= count; i++) {
    setTimeout(
      () => {
        toast.show(`Toast ${i} of ${count}`, {
          placement: currentPlacement,
          duration: 3000,
        });
      },
      (i - 1) * 100,
    );
  }
};

/* ── §4 — duration ──────────────────────────────────────── */
window.demoDuration = (duration) => {
  const label =
    duration === 0 ? "sticky (no auto-dismiss)" : `${duration}ms duration`;
  const id = toast.show(`This toast has ${label}.`, {
    placement: currentPlacement,
    duration,
  });
  updateToastIdUI(id);
};

window.demoPauseOnHover = () => {
  const id = toast.info(
    "Hover over me to pause the timer! Watch the countdown.",
    {
      title: "Pause Demo",
      placement: currentPlacement,
      duration: 6000,
    },
  );
  updateToastIdUI(id);
};

/* ── §5 — programmatic control ──────────────────────────── */
window.demoUpdate = () => {
  const id = toast.show("Uploading file…", {
    title: "Upload",
    placement: currentPlacement,
    duration: 0,
    dismissible: false,
  });
  updateToastIdUI(id);

  setTimeout(() => {
    toast.update(id, {
      title: "Success",
      message: "Upload complete!",
      variant: "success",
      duration: 3000,
      dismissible: true,
    });
  }, 2000);
};

window.demoCreateForControl = () => {
  const id = toast.show(
    "This toast is sticky — use the buttons below to control it.",
    {
      placement: currentPlacement,
      duration: 0,
    },
  );
  updateToastIdUI(id);
};

window.demoDismissCurrent = () => {
  if (currentToastId) {
    toast.dismiss(currentToastId);
    updateToastIdUI(null);
  }
};

window.demoClearAll = () => {
  toast.clear();
  updateToastIdUI(null);
};

// Initialize placement UI
updatePlacementUI();
