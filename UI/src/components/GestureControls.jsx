import { Button, Drawer, Group, Text } from "@mantine/core";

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
    calibrate,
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
          <Group justify="space-between" gap="sm" wrap="nowrap">
            <Button
              color={running ? "green" : "#2563EB"}
              disabled={loading}
              onClick={() => (running ? stopCamera() : startCamera())}
            >
              {loading ? "Starting camera..." : running ? "Stop Camera" : "Start Camera"}
            </Button>
          </Group>

          <Text size="sm" fw={500} role="status" aria-live="polite">
            {status}
          </Text>

          <Text size="sm" c="dimmed">
            Tune your gestures before you play.
          </Text>

        <Text size="sm" fw={600}>
          Camera alignment
        </Text>

        <div
          style={{
            display: showPreview ? "block" : "none",
            position: "relative",
            aspectRatio: "4 / 3",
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
              display: "block",
              width: "100%",
              height: "100%",
              objectFit: "contain",
              transform: "scaleX(-1)",
            }} 
          />
          
          {running && (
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

        {!running && (
          <Text
            size="sm"
            c="white"
            style={{
              position: "absolute",
              inset: 0,
              display: "grid",
              placeItems: "center",
            }}
          >
            {loading ? "Starting camera..." : "Camera off"}
          </Text>
        )}
      </div>

      <Text size="xs" c="dimmed">
        Center your face in the guide while holding your normal playing position.
      </Text>

          <label>
            Movement{" "}
            <select value={mode} onChange={changeMode}>
              <option value="tilt">Tilt toward shoulder</option>
              <option value="turn">Turn left / right</option>
            </select>
          </label>

          <label>
            Trigger angle: {threshold}°{" "}
            <input
              type="range"
              min="5"
              max="35"
              value={threshold}
              onChange={(event) => {
                setThreshold(Number(event.target.value));
                resetGesture();
              }}
            />
          </label>

          <label>
            Cooldown: {(cooldownMs / 1000).toFixed(1)} s{" "}
            <input
              type="range"
              min="500"
              max="4000"
              step="100"
              value={cooldownMs}
              onChange={(event) => {
                setCooldownMs(Number(event.target.value));
                resetGesture();
              }}
            />
          </label>

          <label>
            <input
              type="checkbox"
              checked={reverse}
              onChange={(event) => {
                setReverse(event.target.checked);
                resetGesture();
              }}
            />
            {" "}Reverse directions
          </label>

          <Group gap="sm">
            <Button onClick={calibrate} disabled={!running}>
              Calibrate
            </Button>

            <Button
              variant="default"
              disabled={!running}
              onClick={() => {
                setPaused((value) => !value);
                resetGesture();
              }}
            >
              {paused ? "Resume gestures" : "Pause gestures"}
            </Button>
          </Group>

          <div
            style={{
            border: "1px solid var(--mantine-color-default-border)",
            borderRadius: 10,
            padding: 16,
            }}
          >
            <Text fw={600}>Gesture Test</Text>

            <Text size="sm" c="dimmed" mt={4}>
              Calibrate first, then try both directions. Your score stays
              on its current page while testing.
            </Text>

            <Group justify="space-between" mt="md" mb="md">
              <Text
                fw={600}
                style={{
                  padding: "10px 14px",
                  borderRadius: 8,
                  color: lastGesture?.direction === -1 ? "#86efac" : undefined,
                  background:
                    lastGesture?.direction === -1 ? "#14532d" : "transparent",
                }}
              >
                ← Previous
              </Text>
            
            <Text
              fw={600}
              style={{
                padding: "10px 14px",
                borderRadius: 8,
                color: lastGesture?.direction === 1 ? "#86efac" : undefined,
                background:
                lastGesture?.direction === 1 ? "#14532d" : "transparent",
              }}
            >
              Next →
            </Text>
          </Group>

          <Button
            fullWidth
            disabled={!running}
            variant={testing ? "outline" : "filled"}
            onClick={() => {
              resetGesture();
              setTesting((value) => !value);
            }}
          >
            {testing ? "Stop Live Test" : "Start Live Test"}
          </Button>
        </div>

          <label>
            <input
              type="checkbox"
              checked={showPreview}
              onChange={(event) => setShowPreview(event.target.checked)}
            />
            {" "}Show camera preview
          </label>
        </div>
    </Drawer>
  );
}