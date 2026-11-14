import { useEffect, useRef, useState } from "react";
import {
  FaceLandmarker,
  FilesetResolver,
} from "@mediapipe/tasks-vision";
import { Button, Drawer, Group, Text } from "@mantine/core";

export default function GestureControls({
  onNextPage,
  onPreviousPage,
  enabled,
}) {
  const videoRef = useRef(null);
  const trackerRef = useRef(null);
  const streamRef = useRef(null);
  const frameRef = useRef(null);
  const sessionRef = useRef(0);

  const [running, setRunning] = useState(false);
  const [loading, setLoading] = useState(false);
  const [paused, setPaused] = useState(false);
  const [mode, setMode] = useState("tilt");
  const [threshold, setThreshold] = useState(15);
  const [cooldownMs, setCooldownMs] = useState(1200);
  const [reverse, setReverse] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [setupOpen, setSetupOpen] = useState(false);
  const [status, setStatus] = useState("Start the camera to begin.");

  // The camera loop reads the latest React props and settings.
  const latest = useRef({});

  latest.current = {
    onNextPage,
    onPreviousPage,
    enabled,
    paused,
    mode,
    threshold,
    cooldownMs,
    reverse,
  };

  const detector = useRef({
    neutral: null,
    smooth: null,
    calibration: null,
    armed: false,
    candidate: null,
    candidateAt: 0,
    lastTurn: -Infinity,
    lastFrame: null,
    lastVideoTime: -1,
  });

  function resetGesture() {
    const d = detector.current;
    d.armed = false;
    d.candidate = null;
    d.candidateAt = 0;
  }

  function stopCamera() {
    // Invalidate a startup request that might still be loading.
    sessionRef.current += 1;

    cancelAnimationFrame(frameRef.current);
    streamRef.current?.getTracks().forEach((track) => track.stop());
    trackerRef.current?.close();

    streamRef.current = null;
    trackerRef.current = null;

    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }

    detector.current.neutral = null;
    detector.current.calibration = null;
    detector.current.smooth = null;
    resetGesture();

    setRunning(false);
    setLoading(false);
    setStatus("Camera stopped.");
  }

  useEffect(() => {
    // React runs this cleanup when the PDF viewer closes.
    return () => {
      sessionRef.current += 1;
      cancelAnimationFrame(frameRef.current);
      streamRef.current?.getTracks().forEach((track) => track.stop());
      trackerRef.current?.close();
    };
  }, []);

  function calculateAngle(landmarks, selectedMode) {
    const [left, right] = [
      landmarks[33],
      landmarks[263],
    ].sort((a, b) => a.x - b.x);

    if (selectedMode === "tilt") {
      const video = videoRef.current;

      return (
        Math.atan2(
          (right.y - left.y) * video.videoHeight,
          (right.x - left.x) * video.videoWidth
        ) *
        180 /
        Math.PI
      );
    }

    // Approximate yaw signal from eye-corner depth.
    return (
      Math.atan2(right.z - left.z, right.x - left.x) *
      180 /
      Math.PI
    );
  }

  function processAngle(rawAngle, now) {
    const d = detector.current;
    const options = latest.current;

    const dt = d.lastFrame === null ? 33 : now - d.lastFrame;
    const alpha = 1 - Math.exp(-dt / 100);

    d.smooth =
      d.smooth === null
        ? rawAngle
        : d.smooth + alpha * (rawAngle - d.smooth);

    d.lastFrame = now;

    if (d.calibration) {
      d.calibration.samples.push(rawAngle);

      if (now - d.calibration.startedAt < 1000) return;

      const samples = d.calibration.samples;
      d.calibration = null;

      const spread = Math.max(...samples) - Math.min(...samples);

      if (samples.length < 10 || spread > 4) {
        setStatus("Calibration failed. Hold still and calibrate again.");
        return;
      }

      d.neutral =
        samples.reduce((sum, value) => sum + value, 0) /
        samples.length;

      d.smooth = d.neutral;
      resetGesture();
      setStatus("Calibrated. Return to this position between gestures.");
      return;
    }

    if (d.neutral === null) {
      setStatus("Hold your playing position and click Calibrate.");
      return;
    }

    if (!options.enabled || options.paused) {
      resetGesture();
      setStatus(options.paused ? "Gestures paused." : "Waiting for the PDF.");
      return;
    }

    const angle = d.smooth - d.neutral;
    const magnitude = Math.abs(angle);
    const neutralZone = Math.min(7, options.threshold * 0.4);
    const remaining = options.cooldownMs - (now - d.lastTurn);

    if (remaining > 0) {
      resetGesture();
      setStatus(`Cooldown: ${(remaining / 1000).toFixed(1)} seconds`);
      return;
    }

    if (magnitude <= neutralZone) {
      d.armed = true;
      d.candidate = null;
      setStatus("Ready for a gesture.");
      return;
    }

    if (!d.armed) {
      setStatus("Return to your calibrated position.");
      return;
    }

    if (magnitude < options.threshold) {
      d.candidate = null;
      setStatus("Ready. Move slightly farther to trigger.");
      return;
    }

    let direction = angle < 0 ? 1 : -1;
    if (options.reverse) direction *= -1;

    if (d.candidate !== direction) {
      d.candidate = direction;
      d.candidateAt = now;
    }

    setStatus(`Hold for ${direction > 0 ? "next" : "previous"} page...`);

    // Require 300 ms of continuous movement beyond the threshold.
    if (now - d.candidateAt < 300) return;

    if (direction > 0) {
      options.onNextPage();
    } else {
      options.onPreviousPage();
    }

    d.lastTurn = now;
    resetGesture();
    setStatus("Gesture accepted. Return to your calibrated position.");
  }

  function renderFrame() {
    try {
      const video = videoRef.current;
      const d = detector.current;
      const now = performance.now();

      if (document.hidden) {
        resetGesture();
        d.lastFrame = null;
        d.smooth = null;
        d.calibration = null;
      } else if (
        video?.readyState >= 2 &&
        video.currentTime !== d.lastVideoTime
      ) {
        d.lastVideoTime = video.currentTime;

        // A long tracking interruption must not complete a hold.
        if (d.lastFrame !== null && now - d.lastFrame > 250) {
          resetGesture();
          d.smooth = null;
          d.calibration = null;
        }

        const results = trackerRef.current.detectForVideo(video, now);
        const landmarks = results.faceLandmarks[0];
        const angle = landmarks
          ? calculateAngle(landmarks, latest.current.mode)
          : NaN;

        if (Number.isFinite(angle)) {
          processAngle(angle, now);
        } else {
          resetGesture();
          d.smooth = null;
          d.lastFrame = null;
          d.calibration = null;
          setStatus("Face not detected. Page turns are waiting.");
        }
      }

      frameRef.current = requestAnimationFrame(renderFrame);
    } catch (error) {
      stopCamera();
      setStatus(`Tracking stopped: ${error.message}`);
    }
  }

  async function startCamera() {
    const session = ++sessionRef.current;

    setLoading(true);
    setStatus("Loading face tracking...");

    try {
      const vision = await FilesetResolver.forVisionTasks(
        "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm"
      );

      if (session !== sessionRef.current) return;

      const tracker = await FaceLandmarker.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath:
            "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task",
        },
        runningMode: "VIDEO",
        numFaces: 1,
      });

      if (session !== sessionRef.current) {
        tracker.close();
        return;
      }

      trackerRef.current = tracker;

      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: false,
      });

      if (session !== sessionRef.current) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }

      streamRef.current = stream;
      videoRef.current.srcObject = stream;

      await videoRef.current.play();

      if (session !== sessionRef.current) return;

      detector.current.lastVideoTime = -1;
      detector.current.lastFrame = null;
      detector.current.lastTurn = -Infinity;

      setPaused(false);
      setRunning(true);
      setLoading(false);

      renderFrame();
    } catch (error) {
      if (session !== sessionRef.current) return;

      stopCamera();
      setStatus(`Could not start the camera: ${error.message}`);
    }
  }

  function calibrate() {
    detector.current.neutral = null;
    resetGesture();

    detector.current.calibration = {
      startedAt: performance.now(),
      samples: [],
    };

    setStatus("Hold your comfortable playing position still.");
  }

  function changeMode(event) {
    setMode(event.target.value);

    detector.current.neutral = null;
    detector.current.smooth = null;
    detector.current.calibration = null;

    resetGesture();
    setStatus("Movement changed. Calibrate again.");
  }
  
  return (
    <>
      <Group gap="sm">
        <Text size="sm" role={setupOpen ? undefined : "status"}>
          {status}
        </Text>

        <Button
          size="xs"
          variant="default"
          onClick={() => setSetupOpen(true)}
        >
          Gesture setup
        </Button>
      </Group>

      <Drawer
        opened={setupOpen}
        onClose={() => setSetupOpen(false)}
        position="right"
        title="Gesture setup"
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <Text size="sm" role="status">
            {status}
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
            <Button onClick={startCamera} disabled={running || loading}>
              {loading ? "Starting..." : "Start camera"}
            </Button>

            <Button
              variant="default"
              onClick={stopCamera}
              disabled={!running && !loading}
            >
              Stop camera
            </Button>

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

      <video
        ref={videoRef}
        autoPlay
        muted
        playsInline
        style={{
          display: showPreview ? "block" : "none",
          width: "100%",
          maxWidth: 320,
          transform: "scaleX(-1)",
          marginTop: 12,
        }}
      />
    </>
  );
}