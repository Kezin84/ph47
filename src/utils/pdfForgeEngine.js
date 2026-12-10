/**
 * Lazy-loaded PDF Compression Engine for PH_47 ImageForge
 * Only loaded via dynamic import() when the user actually adds a PDF file,
 * keeping initial page bundle weight at 0 KB for image-only workflows.
 */

let pdfjsPromise = null
let jspdfPromise = null

async function getPdfJs() {
  if (!pdfjsPromise) {
    pdfjsPromise = Promise.all([
      import('pdfjs-dist/build/pdf.min.mjs'),
      import('pdfjs-dist/build/pdf.worker.min.mjs?url'),
    ])
      .then(([pdfjsLib, workerMod]) => {
        pdfjsLib.GlobalWorkerOptions.workerSrc = workerMod.default
        return pdfjsLib
      })
      .catch((err) => {
        pdfjsPromise = null
        throw err
      })
  }
  return pdfjsPromise
}

async function getJsPdf() {
  if (!jspdfPromise) {
    jspdfPromise = import('jspdf')
      .then((m) => m.jsPDF || m.default)
      .catch((err) => {
        jspdfPromise = null
        throw err
      })
  }
  return jspdfPromise
}

export async function loadPdfDocument(file) {
  const pdfjsLib = await getPdfJs()
  const buf = await file.arrayBuffer()
  const doc = await pdfjsLib.getDocument({ data: new Uint8Array(buf) }).promise
  const pages = doc.numPages

  // Read existing PDF metadata if present
  let existingMeta = null
  try {
    const metaRes = await doc.getMetadata()
    const info = metaRes?.info || {}
    const parsed = {}
    if (info.Title) parsed.mTitle = String(info.Title)
    if (info.Author) parsed.mAuthor = String(info.Author)
    if (info.Subject) parsed.mDesc = String(info.Subject)
    if (info.Keywords) parsed.mKeywords = String(info.Keywords)
    if (Object.keys(parsed).length) existingMeta = parsed
  } catch {
    // Non-fatal metadata read error
  }

  // Render page 1 thumbnail
  const p1 = await doc.getPage(1)
  const v1 = p1.getViewport({ scale: 1 })
  const w = Math.round(v1.width)
  const h = Math.round(v1.height)

  const tv = p1.getViewport({ scale: 144 / Math.max(v1.width, v1.height, 1) })
  const cv = document.createElement('canvas')
  cv.width = Math.max(1, Math.ceil(tv.width))
  cv.height = Math.max(1, Math.ceil(tv.height))
  const ctx = cv.getContext('2d')
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, cv.width, cv.height)
  await p1.render({ canvasContext: ctx, viewport: tv }).promise
  const thumbUrl = cv.toDataURL('image/jpeg', 0.78)
  p1.cleanup()

  return {
    pdfDoc: doc,
    pages,
    w,
    h,
    thumbUrl,
    existingMeta,
  }
}

export async function estimatePdfSize(pdfDoc, pages, settings) {
  if (!pdfDoc || !pages) return 0
  const dpi = Number(settings.pdfDpi) || 120
  const q = Math.max(0.1, Math.min(1, (Number(settings.pdfQ) || 70) / 100))
  const samplePages = [...new Set([1, Math.ceil(pages / 2), pages])].filter((p) => p >= 1 && p <= pages)

  const cv = document.createElement('canvas')
  let totalSample = 0

  for (const pn of samplePages) {
    const page = await pdfDoc.getPage(pn)
    const vp = page.getViewport({ scale: dpi / 72 })
    cv.width = Math.max(1, Math.ceil(vp.width))
    cv.height = Math.max(1, Math.ceil(vp.height))
    const ctx = cv.getContext('2d')
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, cv.width, cv.height)
    await page.render({ canvasContext: ctx, viewport: vp }).promise
    const dataUrl = cv.toDataURL('image/jpeg', q)
    totalSample += Math.round(((dataUrl.length - 23) * 3) / 4)
    page.cleanup()
  }

  return Math.round((totalSample / samplePages.length) * pages + 2200 + pages * 180)
}

export async function buildCompressedPdfBlob(entry, settings, onPage) {
  const jsPDF = await getJsPdf()
  const dpi = Number(settings.pdfDpi) || 120
  const q = Math.max(0.1, Math.min(1, (Number(settings.pdfQ) || 70) / 100))
  const cv = document.createElement('canvas')
  let doc = null

  for (let n = 1; n <= entry.pages; n += 1) {
    const page = await entry.pdfDoc.getPage(n)
    const v1 = page.getViewport({ scale: 1 })
    const vp = page.getViewport({ scale: dpi / 72 })
    cv.width = Math.max(1, Math.ceil(vp.width))
    cv.height = Math.max(1, Math.ceil(vp.height))
    const ctx = cv.getContext('2d')
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, cv.width, cv.height)
    await page.render({ canvasContext: ctx, viewport: vp }).promise

    const dataUrl = cv.toDataURL('image/jpeg', q)
    const wpt = v1.width
    const hpt = v1.height
    const orient = wpt > hpt ? 'l' : 'p'

    if (!doc) {
      doc = new jsPDF({ unit: 'pt', format: [wpt, hpt], orientation: orient, compress: true })
    } else {
      doc.addPage([wpt, hpt], orient)
    }
    doc.addImage(dataUrl, 'JPEG', 0, 0, wpt, hpt, undefined, 'FAST')
    page.cleanup()

    if (typeof onPage === 'function') onPage(n, entry.pages)
    // Yield to browser UI thread between pages
    await new Promise((r) => setTimeout(r, 0))
  }

  if (!settings.stripMetadata) {
    const kw = String(settings.mKeywords || '')
      .split(/[,;]+/)
      .map((k) => k.trim())
      .filter(Boolean)
      .join(', ')
    // jsPDF v4 natively encodes Unicode (Vietnamese) strings into PDF UTF-16BE BOM
    doc.setProperties({
      title: settings.mTitle || entry.file.name.replace(/\.[^.]+$/, ''),
      author: settings.mAuthor || '',
      subject: settings.mDesc || '',
      keywords: kw,
      creator: 'PH_47 ImageForge',
    })
  }

  return doc.output('blob')
}
