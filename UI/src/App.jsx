// meant for universal elements

/* TODO:
* sometimes exits to dash when done?
* prerender next pages for speed?
* first page/spread page concerns?
* hover display - settings, history
* arrow keys?
* dynamically adjust page size
* states:
*  sheet music page
*  persistent storage - files, settings
*/

import { useCallback, useRef, useState } from "react"
import { AppShell, Group, Title, UnstyledButton } from "@mantine/core"
import { useDisclosure } from "@mantine/hooks"
import Dashboard from "./pages/dashboard"
import Display from "./pages/display"
import SettingsDrawer from "./components/drawer"
import CameraToggle from "./components/cameraToggle"
import CalibrateButton from "./components/calibrateButton"
import useGestureTracker from "./utils/useGestureTracker"
import classes from "./styles/controls.module.css"

function App() {
  const [file, setFile] = useState(null);

  // The open viewer registers its page-turn functions here so the
  // gesture controls in the header can turn pages.
  const pageControls = useRef(null);
  const [canTurnPages, setCanTurnPages] = useState(false);
  const registerPageControls = useCallback((controls) => {
    pageControls.current = controls;
    setCanTurnPages(Boolean(controls));
  }, []);

  const [settingsOpen, settings] = useDisclosure(false);
  const tracker = useGestureTracker({
    onNextPage: () => pageControls.current?.next(),
    onPreviousPage: () => pageControls.current?.prev(),
    enabled: canTurnPages,
    settingsOpen,
  });

  return (
    <AppShell header={{ height: 60 }} padding="md">
      {/* Navbar: title (or open file name) left, camera + calibrate centered, settings right */}
      <AppShell.Header>
        <div
          style={{
            height: "100%",
            padding: "0 var(--mantine-spacing-md)",
            display: "grid",
            gridTemplateColumns: "minmax(0, 1fr) auto minmax(0, 1fr)",
            alignItems: "center",
            gap: "var(--mantine-spacing-md)",
          }}
        >
          <div style={{ minWidth: 0, justifySelf: "start", maxWidth: "100%" }}>
          {file ? (
            <UnstyledButton
              className={classes.fileTitle}
              onClick={() => setFile(null)}
              title="Back to files"
            >
              <Title order={3} style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                {file.name}
              </Title>
            </UnstyledButton>
          ) : (
            <Title order={3}>Headliner</Title>
          )}
          </div>

          <Group gap="xs" wrap="nowrap">
            <CameraToggle tracker={tracker} />
            <CalibrateButton tracker={tracker} size="compact-sm" />
          </Group>

          <div style={{ justifySelf: "end" }}>
            <SettingsDrawer
              tracker={tracker}
              opened={settingsOpen}
              onOpen={settings.open}
              onClose={settings.close}
            />
          </div>
        </div>
      </AppShell.Header>

      <AppShell.Main style={{ display: "flex", flexDirection: "column", height: "100dvh" }}>
        {file ? (
          <Display file={file} onClose={() => setFile(null)} onPageControls={registerPageControls} />
        ) : (
          <Dashboard onFile={setFile} />
        )}
      </AppShell.Main>
    </AppShell>
  );
}

export default App;
