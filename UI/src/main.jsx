import React from "react"
import { createRoot } from "react-dom/client"
import { MantineProvider } from "@mantine/core"
import App from "./App.jsx"
import "@mantine/core/styles.css"
import "@mantine/dropzone/styles.css"

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <MantineProvider defaultColorScheme="dark">
      <App />
    </MantineProvider>
  </React.StrictMode>
);
