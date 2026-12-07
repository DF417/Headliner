import { useEffect, useState } from "react";
import {
  Button,
  Checkbox,
  Drawer,
  Fieldset,
  Group,
  NativeSelect,
  NumberInput,
  Slider,
  Switch,
  Text,
} from "@mantine/core";
import { ArrowLeftIcon, ArrowRightIcon } from "@phosphor-icons/react";
import CalibrateButton from "./calibrateButton.jsx";

// Label + typeable number on one line, slider underneath.
// The number box has a fixed width so the slider never shifts as the value changes.
// Typed values are only committed when in range; on blur/Enter they're clamped.
function SliderField({ label, value, onChange, min, max, step, suffix, decimalScale = 0 }) {
  const [draft, setDraft] = useState(value);
  useEffect(() => setDraft(value), [value]);

  const commit = () => {
    const n = typeof draft === "number" ? Math.min(max, Math.max(min, draft)) : value;
    setDraft(n);
    if (n !== value) onChange(n);
  };

  return (
    <div>
      <Group justify="space-between" wrap="nowrap" mb={8}>
        <Text size="sm">{label}</Text>
        <NumberInput
          size="xs"
          w={84}
          aria-label={label}
          value={draft}
          min={min}
          max={max}
          step={step}
          suffix={suffix}
          decimalScale={decimalScale}
          fixedDecimalScale={decimalScale > 0}
          clampBehavior="none"
          onChange={(v) => {
            setDraft(v);
            if (typeof v === "number" && v >= min && v <= max) onChange(v);
          }}
          onBlur={commit}
          onKeyDown={(event) => event.key === "Enter" && event.currentTarget.blur()}
        />
      </Group>
      <Slider
        thumbLabel={label}
        value={value}
        onChange={onChange}
        min={min}
        max={max}
        step={step}
        label={null}
      />
    </div>
  );
}

// Live-test direction indicator; lights up blue when that direction triggers
function DirectionLight({ direction, lastGesture, active }) {
  const lit = active && lastGesture?.direction === direction;
  const Icon = direction > 0 ? ArrowRightIcon : ArrowLeftIcon;
  return (
    <div
      aria-label={direction > 0 ? "Next page gesture" : "Previous page gesture"}
      style={{
        flexShrink: 0,
        alignSelf: "stretch",
        width: 52,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 4,
        borderRadius: 8,
        border: "1px solid var(--mantine-color-default-border)",
        opacity: active ? 1 : 0.4,
        color: lit ? "var(--mantine-color-white)" : undefined,
        background: lit ? "var(--mantine-color-blue-filled)" : "transparent",
        transition: "background-color 120ms ease",
      }}
    >
      <Icon size={22} weight="bold" />
      <Text size="xs" fw={600} c="inherit">{direction > 0 ? "Next" : "Prev"}</Text>
    </div>
  );
}


// Settings drawer contents: camera alignment, calibration and gesture tuning.
// The camera/tracking state comes from useGestureTracker (owned by App).
export default function GestureControls({ tracker, opened, onClose }) {
  const {
    videoRef,
    running,
    loading,
    paused,
    setPaused,
    mode,
    changeMode,
    threshold,
    setThreshold,
    cooldownMs,
    setCooldownMs,
    reverse,
    setReverse,
    showPreview,
    setShowPreview,
    testing,
    setTesting,
    lastGesture,
    status,
    startCamera,
    stopCamera,
    resetGesture,
  } = tracker;

  return (
    <Drawer
      opened={opened}
      onClose={() => {
        setTesting(false);
        resetGesture();
        onClose();
      }}
      position="right"
      offset={8}
      radius="md"
      title="Settings"
      size="sm"
      keepMounted
      keepMountedMode="display-none"
    >
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        {/* Camera buttons */}
        <Group gap="xs" wrap="nowrap">
          <Button
            px="sm"
            style={{ flex: "1 1 auto" }}
            color={running ? "green" : "#2563EB"}
            loading={loading}
            onClick={() => (running ? stopCamera() : startCamera())}
          >
            {running ? "Stop Camera" : "Start Camera"}
          </Button>

          <CalibrateButton
            tracker={tracker}
            idleVariant="default"
            leftSection={null}
            px="sm"
            style={{ flex: "1 1 auto" }}
          />

          <Button
            px="sm"
            style={{ flex: "1 1 auto" }}
            variant="default"
            disabled={!running}
            onClick={() => {
              setPaused((value) => !value);
              resetGesture();
            }}
          >
            {paused ? "Resume" : "Pause"}
          </Button>
        </Group>

        <Switch
          label="Show camera preview"
          checked={showPreview}
          onChange={(event) => setShowPreview(event.currentTarget.checked)}
        />

        <Text size="sm" fw={500} role="status" aria-live="polite">
          {status}
        </Text>

        {/* Alignment + live test: Prev light, camera preview, Next light.
            The live test runs automatically while calibrated and Settings is open. */}
        <div>
          <Group gap="xs" wrap="nowrap" align="stretch">
            <DirectionLight direction={-1} lastGesture={lastGesture} active={testing} />

            <div
              style={{
                flex: 1,
                minWidth: 0,
                position: "relative",
                aspectRatio: showPreview ? "4 / 3" : undefined,
                minHeight: showPreview ? undefined : 64,
                overflow: "hidden",
                borderRadius: 8,
                background: "#111827",
              }}
            >
              <video
                ref={videoRef}
                autoPlay
                muted
                playsInline
                aria-label="Camera alignment preview"
                style={{
                  display: showPreview ? "block" : "none",
                  width: "100%",
                  height: "100%",
                  objectFit: "contain",
                  transform: "scaleX(-1)",
                }}
              />

              {running && showPreview && (
                <div
                  aria-hidden="true"
                  style={{
                    position: "absolute",
                    top: "15%",
                    left: "30%",
                    width: "40%",
                    height: "70%",
                    border: "2px dashed white",
                    borderRadius: "50%",
                    pointerEvents: "none",
                  }}
                />
              )}

              {(!running || !showPreview) && (
                <Text
                  size="sm"
                  c="white"
                  style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center" }}
                >
                  {loading ? "Starting camera..." : running ? "Preview hidden" : "Camera off"}
                </Text>
              )}
            </div>

            <DirectionLight direction={1} lastGesture={lastGesture} active={testing} />
          </Group>

          <Text size="xs" c="dimmed" mt={6}>
            Center your face in the guide while holding your normal playing position.
          </Text>
        </div>

        {/* Nod settings */}
        <Fieldset legend="Nod settings" radius="md">
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <Group justify="space-between" wrap="nowrap">
              <Text size="sm">Movement</Text>
              <NativeSelect
                size="xs"
                value={mode}
                onChange={changeMode}
                data={[
                  { value: "tilt", label: "Tilt toward shoulder" },
                  { value: "turn", label: "Turn left / right" },
                ]}
              />
            </Group>

            <SliderField
              label="Trigger angle"
              value={threshold}
              min={5}
              max={35}
              step={1}
              suffix="°"
              onChange={(v) => {
                setThreshold(v);
                resetGesture();
              }}
            />

            <SliderField
              label="Cooldown"
              value={cooldownMs / 1000}
              min={0.5}
              max={4}
              step={0.1}
              suffix=" s"
              decimalScale={1}
              onChange={(v) => {
                setCooldownMs(Math.round(v * 1000));
                resetGesture();
              }}
            />

            <Checkbox
              label="Reverse directions"
              checked={reverse}
              onChange={(event) => {
                setReverse(event.currentTarget.checked);
                resetGesture();
              }}
            />
          </div>
        </Fieldset>
      </div>
    </Drawer>
  );
}
