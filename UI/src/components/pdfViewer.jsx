import { useEffect, useState } from "react";
import { Document, Page, pdfjs } from "react-pdf";
import { useElementSize } from "@mantine/hooks";
import { Stack, Group, Switch, Text } from "@mantine/core";
import { CaretLeftIcon, CaretRightIcon } from "@phosphor-icons/react";

pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  "pdfjs-dist/build/pdf.worker.min.mjs",
  import.meta.url
).toString()

export default function PdfViewer({ file, onPageControls }) {
  const [numPages, setNumPages] = useState(0)
  const [page, setPage] = useState(1)
  const [aspect, setAspect] = useState(8.5 / 11) // width / height, updated from the real page

  const step = 1 // might change when dual spread
  const next = () => setPage((p) => Math.min(numPages, p + step))
  const prev = () => setPage((p) => Math.max(1, p - step))

  // Fit the page inside the space between the arrows, whichever side runs out first
  const { ref: areaRef, width: areaWidth, height: areaHeight } = useElementSize();
  const pageHeight = Math.floor(Math.min(areaHeight, areaWidth / aspect));

  // Expose page turns to the gesture controls once the PDF has loaded
  useEffect(() => {
    if (!onPageControls || numPages === 0) return;
    onPageControls({ next, prev });
    return () => onPageControls(null);
  }, [numPages, onPageControls]);

  return (
    <>
      <Stack w="100%" style={{ flex: 1, minHeight: 0 }}>
        {/* Page numbers and spread toggle */}
        <Group justify="space-between" w="100%">
          <Text>
            Page {page} of {numPages}
          </Text>
          <Switch label="Two pages" checked={false} onChange={() => console.log("checked")} /> {/* placeholder */}
        </Group>

        {/* Viewer and buttons */}
        <Group justify="space-between" align="center" wrap="nowrap" w="100%" style={{ flex: 1, minHeight: 0 }}>

            <CaretLeftIcon size={80} onClick={prev} disabled={page <= 1} style={{ flexShrink: 0 }} />

            <div
              ref={areaRef}
              style={{ flex: 1, minWidth: 0, height: "100%", display: "flex", justifyContent: "center", alignItems: "center" }}
            >
              <Document file={file} onLoadSuccess={({ numPages }) => setNumPages(numPages)}>
                {pageHeight > 0 && (
                  <Page
                    pageNumber={page}
                    height={pageHeight}
                    renderTextLayer={false}
                    renderAnnotationLayer={false}
                    onLoadSuccess={({ originalWidth, originalHeight }) => setAspect(originalWidth / originalHeight)}
                  />
                )}
              </Document>
            </div>

            <CaretRightIcon size={80} onClick={next} disabled={page + step > numPages} style={{ flexShrink: 0 }} />

        </Group>
      </Stack>
    </>
  );
}
