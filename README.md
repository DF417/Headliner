# Headliner

## Overview

This project demonstrates real-time facial landmark tracking using MediaPipe in a web browser. It uses a webcam to detect a face and display landmarks that follow facial movements.

You can turn pages by tilting your head toward a shoulder, turning your face left or right (yaw), or using the arrows in the viewer.

## Release Notes

### M4

- Connected MediaPipe tilt and yaw detection to PDF page navigation. Added the controls to a setup side panel.

- Remaining gesture-control updates include placing the camera preview inside the setup drawer, adding a visible Start/Stop Camera button, and improving button contrast and tracking feedback

- Fixed content sizing issues

- Reworked the UI and settings

- Added library and history

- Flattened file structure and removed unused files

### M3

- Added an event handler for accepting inputs to turn pages

- Added “View Library” button and camera toggle

### M2

- Built persistent UI elements including a horizontal navbar and a settings drawer

- Made a landing page skeleton with a file dropzone added

- Implemented a basic PDF viewer

- Added head-tilt detection to the MediaPipe sandbox using eye landmarks to calculate head roll angles

- Implemented a neutral-position calibration, angle smoothing, and tilt thresholds for left (previous) and right (next)

- Added hold-time, cooldown, and return-to-neutral checks to prevent accidental or repeated page turns.

### M1

- Set up a MediaPipe Face Landmarker example using JavaScript and the MediaPipe Tasks Vision package. The example uses a webcam to detect a face and display facial landmarks in real time.

## Requirements

- Node.js and npm installed
- A webcam
- A supported web browser, such as Google Chrome
- An internet connection to load the MediaPipe model and WebAssembly files
- A PDF with at least three pages for testing both directions

## Setup & Running

1. Open a terminal at the root of the `Headliner` repository.
2. Run these commands

   ```bash
   cd UI
   npm ci
   npm run dev
   ```

   Open the local URL displayed in the terminal, usually `http://localhost:5173/

## Testing Gesture Controls

1. Open a PDF and use the arrows to go to page 2.
2. Open **Gesture setup**, select **Tilt toward shoulder**, and click **Start camera**. Allow camera access when prompted.
3. Click **Calibrate** and hold your normal playing position still for about one second. Close the setup panel and wait for **Ready for a gesture**.
4. Tilt toward one shoulder and hold briefly. Check that the PDF moves one page and the counter updates. Keep holding to confirm that the same gesture only turns one page.
5. Return to your calibrated position and wait for the ready message before trying the opposite direction. Use **Reverse directions** if the page turns are backward.
6. To test yaw, open **Gesture setup**, select **Turn left / right**, and calibrate again. Close the panel and turn your face left or right to test both directions.

Use **Pause gestures** to temporarily disable gesture page turns.
Use **Stop camera** or close the PDF viewer to end tracking.

## Notes

The webcam feed is processed in the browser. Camera preview is optional. You can adjust the trigger angle and cooldown in **Gesture setup**.

## Sources

- Official MediaPipe Face Landmarker Web Guide: https://developers.google.com/edge/mediapipe/solutions/vision/face_landmarker/web_js
- MediaPipe Tasks Vision npm Package: https://www.npmjs.com/package/@mediapipe/tasks-vision

## Credit

- Premade Mantine modules
- Claude Code autocomplete using Cursor
