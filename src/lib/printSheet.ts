import {
  FALLBACK_TYPE_COLOR,
  TYPE_COLORS,
  readableTextColor,
  typeLabel,
} from "@/lib/typeColors";

type PrintSheetOptions = {
  colorGuideUrl: string;
  lineArtUrl: string;
  title: string;
  types: string[];
};

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function printSheet({ colorGuideUrl, lineArtUrl, title, types }: PrintSheetOptions) {
  const typeBadges = types
    .map((type) => {
      const background = TYPE_COLORS[type] ?? FALLBACK_TYPE_COLOR;
      const color = readableTextColor(background);
      return `<span class="type" style="background-color: ${background}; color: ${color};">${escapeHtml(typeLabel(type))}</span>`;
    })
    .join("");

  const html = `<!doctype html>
<html>
  <head>
    <meta charset="utf-8" />
    <title>${escapeHtml(title)}</title>
    <style>
      @page {
        size: letter portrait;
        margin: 0;
      }
      html,
      body {
        margin: 0;
        padding: 0;
        background: white;
        -webkit-print-color-adjust: exact;
        print-color-adjust: exact;
      }
      .sheet {
        box-sizing: border-box;
        width: 8.5in;
        height: 10.9in;
        padding: 0.5in;
        display: flex;
        flex-direction: column;
        align-items: center;
        overflow: hidden;
      }
      .guide {
        width: 2.25in;
        height: 2.25in;
        object-fit: contain;
      }
      .types {
        display: flex;
        gap: 0.12in;
        margin-top: 0.12in;
      }
      .type {
        padding: 0.05in 0.18in;
        border-radius: 999px;
        font: bold 14pt Arial, Helvetica, sans-serif;
        text-transform: uppercase;
        letter-spacing: 0.03em;
      }
      .art {
        flex: 1;
        min-height: 0;
        width: 100%;
        margin-top: 0.2in;
        object-fit: contain;
      }
    </style>
  </head>
  <body>
    <div class="sheet">
      <img class="guide" src="${escapeHtml(colorGuideUrl)}" alt="" />
      <div class="types">${typeBadges}</div>
      <img class="art" src="${escapeHtml(lineArtUrl)}" alt="" />
    </div>
  </body>
</html>`;

  const iframe = document.createElement("iframe");
  iframe.setAttribute("aria-hidden", "true");
  iframe.style.position = "fixed";
  iframe.style.right = "0";
  iframe.style.bottom = "0";
  iframe.style.width = "0";
  iframe.style.height = "0";
  iframe.style.border = "0";

  iframe.onload = () => {
    const frameWindow = iframe.contentWindow;
    if (!frameWindow) return;

    frameWindow.onafterprint = () => iframe.remove();
    frameWindow.focus();
    frameWindow.print();
  };

  iframe.srcdoc = html;
  document.body.appendChild(iframe);
}