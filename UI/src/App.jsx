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
import Dashboard from "./pages/dashboard"
import Display from "./pages/display"
import SettingsDrawer from "./components/drawer"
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

  return (
    <AppShell header={{ height: 60 }} padding="md">
      {/* Navbar: title (or open file name) left, settings right */}
      <AppShell.Header>
        <Group h="100%" px="md" justify="space-between" wrap="nowrap">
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
          <SettingsDrawer
            onNextPage={() => pageControls.current?.next()}
            onPreviousPage={() => pageControls.current?.prev()}
            enabled={canTurnPages}
          />
        </Group>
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
