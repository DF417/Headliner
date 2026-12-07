// Header camera toggle: click to start/stop the camera.
// Icon + label colour show the gesture tracker's state at a glance.
import { Text, UnstyledButton } from "@mantine/core";
import { ArrowLeftIcon, ArrowRightIcon, CameraIcon, CameraSlashIcon } from "@phosphor-icons/react";
import classes from "../../styles/controls.module.css";

const GREY = "var(--mantine-color-dimmed)";
const RED = "var(--mantine-color-red-6)";
const ORANGE = "var(--mantine-color-orange-6)";
const YELLOW = "var(--mantine-color-yellow-5)";
const GREEN = "var(--mantine-color-green-6)";
const BLUE = "var(--mantine-color-blue-5)";

// phase (from useGestureTracker) -> colour + short label
//   grey: off / not turning pages   red: camera or device problem
//   orange: needs calibration       yellow: face out of view
//   green: ready                    blue flash: page turned (lasts the cooldown)
const PHASES = {
  off: { color: GREY, label: "Camera off" },
  loading: { color: GREY, label: "Starting…" },
  paused: { color: GREY, label: "Paused" },
  settings: { color: GREY, label: "Settings open" },
  blocked: { color: RED, label: "Camera blocked" },
  nodevice: { color: RED, label: "No camera found" },
  error: { color: RED, label: "Camera error" },
  calibrating: { color: ORANGE, label: "Calibrating…" },
  uncalibrated: { color: ORANGE, label: "Not calibrated" },
  noface: { color: YELLOW, label: "Face not found" },
  ready: { color: GREEN, label: "Ready" },
  recenter: { color: GREEN, label: "Return to center" },
};

export default function CameraToggle({ tracker }) {
  const { running, loading, phase, lastGesture, startCamera, stopCamera } = tracker;

  // Blue flash overrides everything else while a page turn is being shown
  const flash = running && lastGesture;
  const { color, label } = flash
    ? { color: BLUE, label: lastGesture.direction > 0 ? "Next page" : "Previous page" }
    : PHASES[phase] ?? PHASES.off;

  const Icon = running ? CameraIcon : CameraSlashIcon;
  const FlashArrow = flash ? (lastGesture.direction > 0 ? ArrowRightIcon : ArrowLeftIcon) : null;

  return (
    <UnstyledButton
      className={classes.cameraToggle}
      data-flash={flash ? true : undefined}
      onClick={() => (running ? stopCamera() : startCamera())}
      disabled={loading}
      aria-pressed={running}
      aria-label={running ? "Turn camera off" : "Turn camera on"}
      style={{ "--status-color": color }}
    >
      <span style={{ display: "flex", alignItems: "center", gap: 4, color }}>
        {flash && lastGesture.direction < 0 && <FlashArrow size={16} weight="bold" />}
        <Icon size={24} weight={running ? "fill" : "regular"} />
        {flash && lastGesture.direction > 0 && <FlashArrow size={16} weight="bold" />}
      </span>
      <Text size="xs" fw={500} c={color} lh={1.2} role="status" aria-live="polite">
        {label}
      </Text>
    </UnstyledButton>
  );
}
