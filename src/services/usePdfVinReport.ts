// src/services/usePdfVinReport.ts
import dayjs from 'dayjs'
import logoAyga from '@/assets/logo-ayga.png'
import carOutline from '@/assets/car-outline.png'

/* ============================================================
   CARGA DE PDFMAKE (import dinámico con fallback a CDN)
   ============================================================ */
let _pdfMake: any | null = null

function loadScript(src: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(`script[src="${src}"]`)
    if (existing) {
      if (existing.dataset.loaded === 'true') return resolve()
      existing.addEventListener('load', () => resolve())
      existing.addEventListener('error', () => reject(new Error(`No se pudo cargar: ${src}`)))
      return
    }
    const s = document.createElement('script')
    s.src = src
    s.async = true
    s.referrerPolicy = 'no-referrer'
    s.addEventListener('load', () => { (s as any).dataset.loaded = 'true'; resolve() })
    s.addEventListener('error', () => reject(new Error(`No se pudo cargar: ${src}`)))
    document.head.appendChild(s)
  })
}

async function ensurePdfFromCdn() {
  const base = 'https://cdnjs.cloudflare.com/ajax/libs/pdfmake/0.2.10'
  await loadScript(`${base}/pdfmake.min.js`)
  await loadScript(`${base}/vfs_fonts.js`)
  const w = window as any
  if (!w.pdfMake || !w.pdfMake.vfs) throw new Error('No se pudo inicializar pdfMake desde CDN')
  _pdfMake = w.pdfMake
  _pdfMake.fonts = {
    Roboto: {
      normal: 'Roboto-Regular.ttf',
      bold: 'Roboto-Medium.ttf',
      italics: 'Roboto-Italic.ttf',
      bolditalics: 'Roboto-Italic.ttf',
    },
  }
  return _pdfMake
}

async function ensurePdf() {
  if (_pdfMake?.vfs) return _pdfMake
  try {
    const pdfMakeMod: any =
      (await import('pdfmake/build/pdfmake')).default ||
      (await import('pdfmake/build/pdfmake')) ||
      (window as any).pdfMake

    const pdfFontsMod: any =
      (await import('pdfmake/build/vfs_fonts')).default ||
      (await import('pdfmake/build/vfs_fonts'))

    const pdfMake = pdfMakeMod || (window as any).pdfMake
    const vfs = pdfFontsMod?.pdfMake?.vfs || pdfFontsMod?.vfs || pdfMake?.vfs

    if (!pdfMake) throw new Error('pdfMake no disponible')
    if (vfs) pdfMake.vfs = vfs

    pdfMake.fonts = {
      Roboto: {
        normal: 'Roboto-Regular.ttf',
        bold: 'Roboto-Medium.ttf',
        italics: 'Roboto-Italic.ttf',
        bolditalics: 'Roboto-Italic.ttf',
      },
    }
    _pdfMake = pdfMake
    return _pdfMake
  } catch {
    return await ensurePdfFromCdn()
  }
}

/* =================== Paleta / Estilos =================== */
const BRAND      = '#004D6B'
const TABLE_HEAD = '#E6F2F6'
const TABLE_LINE = '#BFD6DE'
const TEXT_DARK  = '#001C26'

/* ===================== Helpers generales ===================== */
function getPath(obj: any, path: string) {
  return path.split('.').reduce((acc, k) => {
    if (acc == null) return acc
    const idx = Number.isInteger(+k) ? Number(k) : k
    // @ts-ignore
    return acc[idx]
  }, obj)
}
function isMeaningful(v: any) {
  if (v === undefined || v === null) return false
  if (typeof v === 'string') return v.trim() !== ''
  return true
}
function pick(obj: any, candidates: string[], fallback: any = '—') {
  for (const p of candidates) {
    const v = p.includes('.') ? getPath(obj, p) : obj?.[p]
    if (isMeaningful(v)) return v
  }
  return fallback
}
function valToText(v: any): string {
  if (v == null) return '—'
  if (typeof v === 'string' || typeof v === 'number' || typeof v === 'boolean') return String(v)
  if (Array.isArray(v)) return v.map(valToText).filter(Boolean).join(', ')
  if (typeof v === 'object') {
    const cand =
      (v as any).esp ?? (v as any).eng ?? (v as any).value ??
      (v as any).nombre ?? (v as any).name ?? (v as any).marca ??
      (v as any).modelo ?? (v as any).version ?? (v as any).descripcion
    if (isMeaningful(cand)) return String(cand)
  }
  return String(v)
}
function fmtDate(dt?: any) {
  if (!dt) return '—'
  if (dayjs(dt).isValid()) return dayjs(dt).format('DD/MM/YYYY HH:mm')
  return String(dt)
}
function infoPair(label: string, value: string | number | null | undefined) {
  return {
    columns: [
      { text: String(label), color: BRAND, bold: true, width: 100 },
      { text: isMeaningful(value) ? String(value) : '—', color: TEXT_DARK },
    ],
    columnGap: 8,
  }
}

/* ===================== Logo desde import (Vite) ===================== */
let _logoDataUrl: string | null = null

async function ensureLogo(): Promise<string | null> {
  if (_logoDataUrl) return _logoDataUrl
  try {
    const response = await fetch(logoAyga)
    const blob = await response.blob()
    const reader = new FileReader()
    const dataUrl: string = await new Promise((resolve, reject) => {
      reader.onloadend = () => resolve(String(reader.result))
      reader.onerror = reject
      reader.readAsDataURL(blob)
    })
    if (dataUrl.startsWith('data:image/')) {
      _logoDataUrl = dataUrl
      return _logoDataUrl
    }
  } catch (err) {
    console.warn('[PDF] No se pudo convertir el logo a base64:', err)
  }
  return null
}
/* ===================== Imagen del carro tipo ===================== */
let _carDataUrl: string | null = null

async function ensureCarOutline(): Promise<string | null> {
  if (_carDataUrl) return _carDataUrl
  try {
    const response = await fetch(carOutline)
    const blob = await response.blob()
    const reader = new FileReader()
    const dataUrl: string = await new Promise((resolve, reject) => {
      reader.onloadend = () => resolve(String(reader.result))
      reader.onerror = reject
      reader.readAsDataURL(blob)
    })
    if (dataUrl.startsWith('data:image/')) {
      _carDataUrl = dataUrl
      return _carDataUrl
    }
  } catch (err) {
    console.warn('[PDF] No se pudo convertir car-outline a base64:', err)
  }
  return null
}


/* ====================== TABLA DE DAÑOS ====================== */
function buildDamageTable(damages: any[]) {
  const head = [
    { text: 'Condición', bold: true },
    { text: 'Tipo', bold: true },
    { text: 'Área', bold: true },
    { text: 'Cuadrante', bold: true },
    { text: 'Severidad', bold: true },
    { text: 'Responsabilidad', bold: true },
    { text: 'N° Doc.', bold: true },
  ]
  const body: any[] = [head]
  if (!damages?.length) {
    body.push([{ text: 'Sin daños registrados', colSpan: 7, italics: true, color: '#6B7280' }, '', '', '', '', '', ''])
  } else {
    for (const d of damages) {
      body.push([
        valToText(d?.condicion),
        valToText(d?.tipo_dano?.esp ?? d?.tipo),
        valToText(d?.area_dano?.esp ?? d?.area),
        valToText(d?.zonas?.map((z: any) => z?.esp ?? z).join(', ') ?? '—'),
        valToText(d?.severidad?.esp ?? d?.severidad),
        valToText(d?.responsabilidad?.esp ?? d?.responsabilidad),
        valToText(d?.n_documento ?? d?.numero ?? '—'),
      ])
    }
  }

  return {
    table: {
      headerRows: 1,
      widths: ['auto', '*', '*', 'auto', 'auto', '*', 'auto'],
      body,
    },
    layout: {
      fillColor: (r: number) => (r === 0 ? TABLE_HEAD : null),
      hLineColor: () => TABLE_LINE,
      vLineColor: () => TABLE_LINE,
      paddingTop: () => 3,
      paddingBottom: () => 3,
    },
    fontSize: 9,
    margin: [0, 4, 0, 10],
  }
}

/* ======================= DOC PRINCIPAL ======================= */
async function buildDocFromVin(vinObj: any, embarqueObj?: any) {
  const logo = await ensureLogo()
  const vinText = String(pick(vinObj, ['vin', 'VIN'], '—')).toUpperCase()

  const marca   = pick(vinObj, ['marca.marca', 'informacion_unidad.marca.marca'], '—')
  const modelo  = pick(vinObj, ['modelo', 'informacion_unidad.modelo'], '—')
  const version = pick(vinObj, ['version', 'informacion_unidad.version'], '—')
  const color   = pick(vinObj, ['color', 'informacion_unidad.color'], '—')
  const serie   = pick(vinObj, ['serie', 'chasis'], '—')
  const km      = pick(vinObj, ['kilometraje', 'km'], '—')
  const bl      = pick(vinObj, ['bl', 'informacion_bls.0.bl'], '—')
  const buque   =   pick({ v: vinObj, e: embarqueObj }, [
    'v.nave_descarga.nombre_buque',
    'v.nave_descarga',
    'v.buque_descarga',
    'e.nave_descarga.nombre_buque',
    'e.nave_descarga.nombre',
    'e.nombre_descarga',
  ], '—')
  const fechaAtr = pick(embarqueObj, ['nave_descarga.fecha_atraque', 'fecha_atraque'], null)
  const origen = `${valToText(pick(embarqueObj, ['origen.puerto'], '—'))} — ${valToText(pick(embarqueObj, ['origen.origen.origen'], '—'))}`
  const agenteAduana = valToText(pick(embarqueObj, ['agente.empresa.razon_social'], '—'))
  const damages = pick(vinObj, ['danos', 'daños', 'danios'], []) as any[]

  const vinUrl = `${window.location.origin}/vin/${encodeURIComponent(vinText)}`
  const kmTxt = valToText(km).trim()

  const content: any[] = [
    {
      columns: [
        logo
          ? { image: logo, width: 100, margin: [0, -2, 8, 0] }
          : { text: 'A&G Ajustadores y Peritos de Seguros S.A.C.', bold: true, color: BRAND, fontSize: 13 },
        { text: dayjs().format('DD/MM/YYYY HH:mm'), alignment: 'right', color: '#6B7280' },
      ],
      margin: [0, 0, 0, 6],
    },

    // === VIN band + Car (small) + QR ===
{
  ...(await (async () => {
    const carSmall = await ensureCarOutline() // ← tu asset en base64 (puede ser null)

    return {
      columns: [
        // Banda del VIN (izquierda)
        {
          table: {
            widths: ['*'],
            body: [[
              {
                text: vinText,
                bold: true,
                color: 'white',
                alignment: 'center',
                fontSize: 20,
                margin: [0, 8, 0, 8],
              },
            ]],
          },
          layout: { fillColor: () => BRAND, hLineWidth: () => 0, vLineWidth: () => 0 },
          width: '*',
          margin: [0, 0, 8, 0],
        },

        // Bloque derecho: carrito (izq) + QR (der)
        {
          width: 210, // espacio suficiente para ambos
          columns: [
            carSmall
              ? { image: carSmall, width: 85, alignment: 'right', margin: [0, 0, 8, 0] }
              : { text: '', width: 85, margin: [0, 0, 8, 0] },
            { qr: vinUrl, fit: 90, alignment: 'right' },
          ],
        },
      ],
      columnGap: 8,
      margin: [0, 0, 0, 10],
    }
  })()),
},

    { text: 'Identificación del Vehículo y Datos de Embarque / Descarga', color: BRAND, bold: true, margin: [0, 0, 0, 4] },
    {
      table: {
        headerRows: 0,
        widths: ['*', '*'],
        body: [[
          {
            stack: [
              infoPair('Marca', valToText(marca)),
              infoPair('Modelo', valToText(modelo)),
              infoPair('Versión', valToText(version)),
              infoPair('Color', valToText(color)),
              infoPair('Serie', valToText(serie)),
              ...(isMeaningful(kmTxt) && kmTxt !== '—' ? [infoPair('Kilometraje', kmTxt)] : []),
            ],
          },
          {
            stack: [
              infoPair('Buque de Descarga', valToText(buque)),
              infoPair('Fecha de Atraque', fmtDate(fechaAtr)),
              infoPair('BL', valToText(bl)),
              infoPair('Origen', valToText(origen)),
              infoPair('Agente de Aduanas', agenteAduana),
            ],
          },
        ]],
      },
      layout: {
        hLineColor: () => TABLE_LINE,
        vLineColor: () => TABLE_LINE,
        paddingTop: () => 2,
        paddingBottom: () => 3,
      },
      margin: [0, 0, 0, 10],
    },

    { text: 'Daños', color: BRAND, bold: true, margin: [0, 0, 0, 4] },
    buildDamageTable(damages),

// ======= Observación =======
{
  text: [
    { text: 'Observación: ', bold: true },
    'El presente documento corresponde a la supervisión técnica realizada por A&G en operaciones de descarga y almacenamiento del vehículo, validando condiciones externas al momento de la revisión.'
  ],
  color: '#475569',
  fontSize: 9,
  margin: [0, 10, 0, 0],
},

 
  ]

  return {
    pageSize: 'A4',
    pageOrientation: 'landscape',
    pageMargins: [24, 18, 24, 26],
    footer: (current: number, total: number) => ({
      columns: [
        { text: 'A&G • Reporte VIN', color: '#6B7280', fontSize: 9 },
        { text: `${current} / ${total}`, alignment: 'right', color: '#6B7280', fontSize: 9 },
      ],
      margin: [28, 8, 28, 0],
    }),
    content,
    defaultStyle: { font: 'Roboto', fontSize: 10, color: TEXT_DARK },
  }
}

/* ====================== EXPORT ====================== */
async function openOrDownloadPdf(doc: any, filename = 'reporte.pdf', mode: 'download' | 'open' = 'download') {
  const pdfMake = await ensurePdf()
  if (mode === 'download') return pdfMake.createPdf(doc).download(filename)
  pdfMake.createPdf(doc).open()
}

export async function generateVinPdfFromVin(options: {
  vin: any
  embarque?: any
  filename?: string
  mode?: 'open' | 'download'
}) {
  const { vin, embarque, filename, mode = 'download' } = options
  const doc = await buildDocFromVin(vin, embarque)
  await openOrDownloadPdf(doc, filename || `${String(vin?.vin ?? 'VIN')}.pdf`, mode)
}
