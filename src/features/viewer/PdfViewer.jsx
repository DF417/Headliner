import { useEffect, useState } from "react";
import { Document, Page, pdfjs } from "react-pdf";
import { useElementSize } from "@mantine/hooks";
import { ActionIcon, Group, Stack, Switch, Text } from "@mantine/core";
import { CaretLeftIcon, CaretRightIcon } from "@phosphor-icons/react";
import ViewerToolbar from "./ViewerToolbar";
import classes from "../../styles/controls.module.css";

pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  "pdfjs-dist/build/pdf.worker.min.mjs",
  import.meta.url
).toString()

const PAGE_GAP = 8; // px between pages in two-page mode

export default function PdfViewer({ file, onClose, onPageControls }) {
  const [numPages, setNumPages] = useState(0)
  const [page, setPage] = useState(1) // first page shown (left page in two-page mode)
  const [twoPages, setTwoPages] = useState(false)
  const [aspect, setAspect] = useState(8.5 / 11) // width / height, updated from the real page

  // Two-page spreads are 1–2, 3–4, 5–6 … so spreads always start on an odd page
  const step = twoPages ? 2 : 1
  const showSecond = twoPages && page + 1 <= numPages
  const canPrev = page > 1
  const canNext = page + step <= numPages
  const next = () => setPage((p) => (p + step <= numPages ? p + step : p))
  const prev = () => setPage((p) => Math.max(1, p - step))

  const toggleTwoPages = (checked) => {
    setTwoPages(checked)
    // Snap to the start of the spread holding the current page
    if (checked) setPage((p) => (p % 2 === 0 ? p - 1 : p))
  }

  // Fit the page(s) inside the space between the arrows, whichever side runs out first
  const { ref: areaRef, width: areaWidth, height: areaHeight } = useElementSize();
  const pagesAcross = twoPages ? 2 : 1
  const widthPerPage = (areaWidth - PAGE_GAP * (pagesAcross - 1)) / pagesAcross
  const pageHeight = Math.floor(Math.min(areaHeight, widthPerPage / aspect));

  // Expose page turns to the gesture controls once the PDF has loaded
  useEffect(() => {
    if (!onPageControls || numPages === 0) return;
    onPageControls({ next, prev });
    return () => onPageControls(null);
  }, [numPages, step, onPageControls]);

  const counter =
    numPages === 0
      ? "Loading…"
      : showSecond
        ? `Pages ${page}–${page + 1} of ${numPages}`
        : `Page ${page} of ${numPages}`

  const pageProps = { height: pageHeight, renderTextLayer: false, renderAnnotationLayer: false }

  return (
    <Stack w="100%" style={{ flex: 1, minHeight: 0 }}>
      <ViewerToolbar
        onClose={onClose}
        left={
          <Switch
            label="Two pages"
            checked={twoPages}
            disabled={numPages < 2}
            onChange={(event) => toggleTwoPages(event.currentTarget.checked)}
          />
        }
        center={<Text aria-live="polite">{counter}</Text>}
      />

      {/* Viewer and buttons */}
      <Group justify="space-between" align="center" wrap="nowrap" w="100%" style={{ flex: 1, minHeight: 0 }}>

        <ActionIcon
          variant="subtle"
          color="gray"
          size={96}
          radius="md"
          className={classes.navButton}
          onClick={prev}
          disabled={!canPrev}
          aria-label="Previous page"
          style={{ flexShrink: 0 }}
        >
          <CaretLeftIcon size={80} />
        </ActionIcon>

        <div
          ref={areaRef}
          style={{ flex: 1, minWidth: 0, height: "100%", display: "flex", justifyContent: "center", alignItems: "center" }}
        >
          <Document file={file} onLoadSuccess={({ numPages }) => setNumPages(numPages)}>
            {pageHeight > 0 && (
              <div style={{ display: "flex", justifyContent: "center", gap: PAGE_GAP }}>
                <Page
                  pageNumber={page}
                  onLoadSuccess={({ originalWidth, originalHeight }) => setAspect(originalWidth / originalHeight)}
                  {...pageProps}
                />
                {showSecond && <Page pageNumber={page + 1} {...pageProps} />}
              </div>
            )}
          </Document>
        </div>

        <ActionIcon
          variant="subtle"
          color="gray"
          size={96}
          radius="md"
          className={classes.navButton}
          onClick={next}
          disabled={!canNext}
          aria-label="Next page"
          style={{ flexShrink: 0 }}
        >
          <CaretRightIcon size={80} />
        </ActionIcon>

      </Group>
    </Stack>
  );
}
