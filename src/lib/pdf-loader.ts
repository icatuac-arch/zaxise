/**
 * Load pdfjs-dist from CDN with caching.
 * CSP must include cdnjs.cloudflare.com in script-src.
 */
const PDFJS_VERSION = "3.11.174";
const CDN_BASE = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${PDFJS_VERSION}`;

let cached: any = null;

export async function loadPdfJs(): Promise<any> {
  if (cached) return cached;
  if (typeof window !== "undefined" && (window as any).pdfjsLib) {
    cached = (window as any).pdfjsLib;
    return cached;
  }

  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = `${CDN_BASE}/pdf.min.js`;
    script.onload = () => {
      const lib = (window as any).pdfjsLib;
      if (!lib) return reject(new Error("pdfjs failed to load"));
      lib.GlobalWorkerOptions.workerSrc = `${CDN_BASE}/pdf.worker.min.js`;
      cached = lib;
      resolve(lib);
    };
    script.onerror = () => reject(new Error("Failed to load pdf.js"));
    document.head.appendChild(script);
  });
}
