const fs = require('fs');
const path = require('path');
const PDFDocument = require('pdfkit');
const ART = require('./invoiceArt');

// Builds the order invoice as an A4 PDF, following the "2 · Clay & Reed"
// design: soft clay and sage shapes, a woven-reed patch, leaf sprigs and
// line-drawn clay pots behind a clean invoice in clay brown.
//
// Every measurement below is in the design's pixels (794 × 1123, an A4 page at
// 96 dpi). u() turns them into PDF points.

const PAGE_W = 794;
const PAGE_H = 1123;
const A4 = [595.28, 841.89];
const S = A4[0] / PAGE_W;
const u = (px) => px * S;

// Shop contact lines in the invoice footer (from the "2 · Clay & Reed" design)
const SHOP_CONTACT = ['+94 70 123 4567', 'hasthicraft@gmail.com · hasthicraft.com'];

const COLOR = {
  page: '#fbf6ef',
  text: '#3a2a20',
  soft: '#6d5848',
  ink: '#7a4b32', // clay brown: table header, lines, art
  blob: '#efd9c8',
  dots: '#c9a48a',
};

// Same words the customer sees in the shop (client/src/components/OrderStatus.jsx)
const STATUS_LABELS = {
  pending: 'Order received',
  processing: 'Being packed',
  shipped: 'On the way',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
};

// Display names for category ids (the client has the same list in data/categories.js)
const CATEGORY_LABELS = {
  masks: 'Masks',
  'batik-handloom': 'Batik & Handloom',
  brassware: 'Brassware',
  'wood-lacquer': 'Wood & Lacquer',
  'pottery-clay': 'Pottery & Clay',
  'gifts-spices': 'Gifts & Spices',
};

// ---------- Fonts from the design: Gilda Display, Jost and Pinyon Script ----------
const font = (pkg, file) => require.resolve(`@fontsource/${pkg}/files/${file}.woff`);
const FONTS = {
  display: font('gilda-display', 'gilda-display-latin-400-normal'),
  script: font('pinyon-script', 'pinyon-script-latin-400-normal'),
  sans: font('jost', 'jost-latin-400-normal'),
  sansMedium: font('jost', 'jost-latin-500-normal'),
  sansSemi: font('jost', 'jost-latin-600-normal'),
};

// ---------- Product photos: read from client/public, never from the web ----------
const PUBLIC_DIR = path.join(__dirname, '..', '..', 'client', 'public');
const IMAGES_DIR = path.join(PUBLIC_DIR, 'images');

// "/images/products/x.jpg" -> the file on disk, or null when it is missing,
// outside the images folder, or a type PDFKit can't embed (only JPEG and PNG).
function localImage(src) {
  if (typeof src !== 'string' || !src.startsWith('/images/')) return null;
  const file = path.resolve(PUBLIC_DIR, `.${src}`);
  if (!file.startsWith(IMAGES_DIR + path.sep)) return null;
  if (!/\.(jpe?g|png)$/i.test(file)) return null;
  return fs.existsSync(file) ? file : null;
}

// ---------- Small formatting helpers ----------
const lkr = new Intl.NumberFormat('en-LK', { style: 'currency', currency: 'LKR', maximumFractionDigits: 0 });
const formatLKR = (amount) => lkr.format(amount);
const dateFormat = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
const shortId = (id) => String(id).slice(-8).toUpperCase();

// ---------- Layout ----------
const LEFT = 64;
const RIGHT = PAGE_W - 64;
const TABLE_W = RIGHT - LEFT;
const FIRST_TABLE_TOP = 300; // page 1, below the title and customer
const NEXT_TABLE_TOP = 180; // later pages, below the brand
const HEAD_H = 38; // table header row
const GAP = 10; // between the table and the payment info
const CLOSING_H = 290; // payment, totals, note and "Thank you"
const FINAL_LIMIT = 980; // the contact block starts below this
const MID_LIMIT = 960; // pages that only hold items (room for "Continued" above the contact)

// Table columns (x positions)
const COL = {
  thumb: LEFT + 16,
  priceRight: 524,
  qtyCenter: 566,
  totalRight: RIGHT - 16,
};
COL.name = COL.thumb + 48 + 14;
COL.nameW = 420 - COL.name;

// Splits the items over pages. The last page must also fit the payment info and
// totals; when it can't, at least one item moves with them so they never stand alone.
function planPages(count, rowH) {
  const pages = [];
  let start = 0;
  let top = FIRST_TABLE_TOP;
  for (;;) {
    const fit = Math.floor((MID_LIMIT - top - HEAD_H) / rowH);
    const left = count - start;
    if (left <= fit && top + HEAD_H + left * rowH + GAP + CLOSING_H <= FINAL_LIMIT) {
      pages.push({ start, end: count, top });
      return pages;
    }
    const take = left <= fit ? left - 1 : fit;
    pages.push({ start, end: start + take, top });
    start += take;
    top = NEXT_TABLE_TOP;
  }
}

// ---------- Drawing helpers (all in design pixels) ----------
function text(doc, str, x, y, opts = {}) {
  const { font: name = 'sans', size = 13, color = COLOR.text, spacing = 0, ...rest } = opts;
  doc
    .font(name)
    .fontSize(u(size))
    .fillColor(color)
    .text(str, u(x), u(y), {
      lineBreak: false,
      characterSpacing: u(spacing * size),
      ...rest,
      ...(rest.width !== undefined && { width: u(rest.width) }),
      ...(rest.height !== undefined && { height: u(rest.height) }),
      ...(rest.lineGap !== undefined && { lineGap: u(rest.lineGap) }),
    });
}

// Draws an SVG path given in design pixels
function svgPath(doc, d, { x = 0, y = 0, scale = 1, fill, stroke, width = 1, opacity = 1 } = {}) {
  doc.save();
  doc.scale(S).translate(x, y).scale(scale);
  doc.path(d).lineWidth(width).lineCap('round').lineJoin('round');
  doc.fillOpacity(opacity).strokeOpacity(opacity);
  if (fill) doc.fill(fill);
  else doc.stroke(stroke);
  doc.restore();
}

const widthOf = (doc, str, name, size, spacing = 0) =>
  doc.font(name).fontSize(u(size)).widthOfString(str, { characterSpacing: u(spacing * size) }) / S;

// The design's hand-shaped photo frame: border-radius 46% 54% 42% 58% / 52% 44% 56% 48%
function organicShape(doc, x, y, w, h) {
  const K = 0.5523;
  const [tl, tr, br, bl] = [
    [0.46 * w, 0.52 * h],
    [0.54 * w, 0.44 * h],
    [0.42 * w, 0.56 * h],
    [0.58 * w, 0.48 * h],
  ].map(([rx, ry]) => [u(rx), u(ry)]);
  const [X, Y, W, H] = [u(x), u(y), u(w), u(h)];
  doc
    .moveTo(X + tl[0], Y)
    .lineTo(X + W - tr[0], Y)
    .bezierCurveTo(X + W - tr[0] * (1 - K), Y, X + W, Y + tr[1] * (1 - K), X + W, Y + tr[1])
    .lineTo(X + W, Y + H - br[1])
    .bezierCurveTo(X + W, Y + H - br[1] * (1 - K), X + W - br[0] * (1 - K), Y + H, X + W - br[0], Y + H)
    .lineTo(X + bl[0], Y + H)
    .bezierCurveTo(X + bl[0] * (1 - K), Y + H, X, Y + H - bl[1] * (1 - K), X, Y + H - bl[1])
    .lineTo(X, Y + tl[1])
    .bezierCurveTo(X, Y + tl[1] * (1 - K), X + tl[0] * (1 - K), Y, X + tl[0], Y)
    .closePath();
}

// Small clay pot, the shop mark in this design (drawn in its own -40 -4 80 92 box)
const POT_PATHS = [
  'M-13 0 Q-7 6 -9 14 C-31 20 -39 46 -31 68 C-26 80 -16 86 -11 88 L11 88 C16 86 26 80 31 68 C39 46 31 20 9 14 Q7 6 13 0 Z',
  'M-30 40 Q0 50 30 40',
];
function potIcon(doc, x, y, w, h, color) {
  const scale = Math.min(w / 80, h / 92);
  for (const d of POT_PATHS) {
    svgPath(doc, d, { x: x + 40 * scale, y: y + 4 * scale, scale, stroke: color, width: 5 });
  }
}

// A photo cropped to fill the organic frame; a pot sketch when there is no photo
function thumbnail(doc, file, x, y, size) {
  doc.save();
  organicShape(doc, x, y, size, size);
  doc.clip();
  let drawn = false;
  if (file) {
    try {
      doc.image(file, u(x), u(y), { cover: [u(size), u(size)], align: 'center', valign: 'center' });
      drawn = true;
    } catch {
      // A broken file falls back to the plain tile below
    }
  }
  if (!drawn) doc.rect(u(x), u(y), u(size), u(size)).fill(COLOR.blob);
  doc.restore();
  if (!drawn) potIcon(doc, x + size * 0.28, y + size * 0.22, size * 0.44, size * 0.56, COLOR.ink);
}

// ---------- Page parts ----------
function drawBackground(doc) {
  doc.rect(0, 0, u(PAGE_W), u(PAGE_H)).fill(COLOR.page);

  for (const shape of ART.shapes) {
    svgPath(doc, shape.d, { fill: shape.fill === '{{blob}}' ? COLOR.blob : shape.fill });
  }

  // Woven reed patch inside the top-left blob
  doc.save();
  doc.scale(S).path(ART.reedClip).clip();
  doc.translate(-6, -6).path(ART.reed).lineWidth(1).strokeOpacity(0.2).stroke(COLOR.ink);
  doc.restore();

  doc.save();
  doc.fillOpacity(1);
  for (const [cx, cy] of ART.dots) doc.circle(u(cx), u(cy), u(1.6));
  doc.fill(COLOR.dots);
  doc.restore();

  svgPath(doc, ART.leaves, { stroke: COLOR.ink, width: 1.3, opacity: 0.55 });
  svgPath(doc, ART.pots, { stroke: COLOR.ink, width: 1.5, opacity: 0.22 });
  doc.circle(u(452), u(64), u(32)).lineWidth(u(10)).stroke(COLOR.blob);
}

function drawBrand(doc) {
  doc.circle(u(LEFT + 23), u(75), u(22.25)).lineWidth(u(1.5)).fillAndStroke(COLOR.page, COLOR.ink);
  potIcon(doc, LEFT + 10, 60, 26, 30, COLOR.ink);
  text(doc, 'HASTHI\nCRAFTS', LEFT + 58, 57, {
    font: 'display',
    size: 15,
    spacing: 0.2,
    lineBreak: true,
    width: 140,
    lineGap: 3,
  });
}

function drawFirstHeader(doc, order) {
  drawBrand(doc);

  // Invoice number, date and status (top right)
  const id = `HC-${shortId(order._id)}`;
  const lead = 'Invoice No. ';
  const idW = widthOf(doc, id, 'sansSemi', 13);
  const leadW = widthOf(doc, lead, 'sans', 13);
  text(doc, lead, RIGHT - idW - leadW, 56);
  text(doc, id, RIGHT - idW, 56, { font: 'sansSemi' });
  text(doc, `Date: ${dateFormat.format(new Date(order.createdAt))}`, RIGHT - 300, 77, { width: 300, align: 'right' });
  text(doc, `Status: ${STATUS_LABELS[order.status] ?? order.status}`, RIGHT - 300, 98, {
    color: COLOR.soft,
    width: 300,
    align: 'right',
  });

  text(doc, 'INVOICE', LEFT - 2, 170, { font: 'display', size: 54, spacing: 0.06 });
  text(doc, 'HANDMADE IN SRI LANKA', LEFT, 238, { font: 'sansMedium', size: 11, color: COLOR.soft, spacing: 0.3 });

  // Billed to (right)
  const a = order.shippingAddress;
  const box = { width: 260, align: 'right' };
  text(doc, 'Billed to:', RIGHT - 260, 170, { font: 'display', size: 15, ...box });
  text(doc, a.fullName, RIGHT - 260, 193, {
    font: 'sansSemi',
    ...box,
    height: 19,
    ellipsis: true,
    lineBreak: true,
  });
  text(doc, `${a.line1}, ${a.city} ${a.postalCode}\n${a.phone}`, RIGHT - 260, 213, {
    color: COLOR.soft,
    ...box,
    lineGap: 4.5,
    height: 64,
    ellipsis: true,
    lineBreak: true,
  });
}

function drawNextHeader(doc, order, pageNo, pageCount) {
  drawBrand(doc);
  text(doc, `Invoice No. HC-${shortId(order._id)}`, RIGHT - 300, 56, { width: 300, align: 'right' });
  text(doc, `Page ${pageNo} of ${pageCount}`, RIGHT - 300, 77, { color: COLOR.soft, width: 300, align: 'right' });
}

function drawTable(doc, rows, top, rowH) {
  const thumb = rowH - 23;

  doc.rect(u(LEFT), u(top), u(TABLE_W), u(HEAD_H)).fill(COLOR.ink);
  const head = { font: 'sansMedium', size: 11, color: COLOR.page, spacing: 0.16 };
  const headY = top + 12;
  text(doc, 'PRODUCT', COL.thumb, headY, head);
  text(doc, 'PRICE', COL.priceRight - 100, headY, { ...head, width: 100, align: 'right' });
  text(doc, 'QTY', COL.qtyCenter - 30, headY, { ...head, width: 60, align: 'center' });
  text(doc, 'TOTAL', COL.totalRight - 100, headY, { ...head, width: 100, align: 'right' });

  rows.forEach((row, i) => {
    const y = top + HEAD_H + i * rowH;
    const mid = y + (rowH - 3) / 2;

    thumbnail(doc, row.image, COL.thumb, y + 10, thumb);
    text(doc, row.name, COL.name, row.origin ? mid - 18 : mid - 9, {
      font: 'sansSemi',
      width: COL.nameW,
      height: 19,
      ellipsis: true,
      lineBreak: true,
    });
    if (row.origin) {
      text(doc, row.origin, COL.name, mid + 3, {
        size: 11.5,
        color: COLOR.soft,
        width: COL.nameW,
        height: 16,
        ellipsis: true,
        lineBreak: true,
      });
    }
    text(doc, row.price, COL.priceRight - 110, mid - 9, { width: 110, align: 'right' });
    text(doc, row.qty, COL.qtyCenter - 30, mid - 9, { width: 60, align: 'center' });
    text(doc, row.amount, COL.totalRight - 120, mid - 9, { font: 'sansSemi', width: 120, align: 'right' });

    // 3px double rule under each row
    for (const lineY of [y + rowH - 2.5, y + rowH - 0.5]) {
      doc
        .moveTo(u(LEFT), u(lineY))
        .lineTo(u(RIGHT), u(lineY))
        .lineWidth(u(1))
        .stroke(COLOR.ink);
    }
  });
  return top + HEAD_H + rows.length * rowH;
}

function drawClosing(doc, order, top) {
  const total = formatLKR(order.totalAmount);

  // Payment info (left). The wording follows the order's status.
  text(doc, 'Payment info:', LEFT, top, { font: 'display', size: 15 });
  text(doc, 'Cash on delivery', LEFT, top + 24);
  let detail = `Please keep ${total} ready; the courier will call before arriving.`;
  if (order.status === 'delivered') detail = 'Paid in cash when the order was delivered.';
  if (order.status === 'cancelled') detail = 'This order was cancelled, so nothing is due.';
  text(doc, detail, LEFT, top + 44, { color: COLOR.soft, width: 320, lineGap: 5, lineBreak: true });

  // Totals (right): labels line up to the left of the widest amount
  const delivery = order.shippingFee === 0 ? 'Free' : formatLKR(order.shippingFee);
  const valueW = Math.max(
    widthOf(doc, formatLKR(order.itemsTotal), 'sans', 13),
    widthOf(doc, delivery, 'sans', 13),
    widthOf(doc, total, 'display', 22)
  );
  const labelRight = RIGHT - valueW - 20;
  const label = { size: 11, color: COLOR.soft, spacing: 0.18, width: 200, align: 'right' };
  text(doc, 'SUBTOTAL', labelRight - 200, top + 3, label);
  text(doc, formatLKR(order.itemsTotal), RIGHT - 200, top, { width: 200, align: 'right' });
  text(doc, 'DELIVERY', labelRight - 200, top + 29, label);
  text(doc, delivery, RIGHT - 200, top + 26, { width: 200, align: 'right' });
  doc
    .moveTo(u(RIGHT - 250), u(top + 58))
    .lineTo(u(RIGHT), u(top + 58))
    .lineWidth(u(1.5))
    .stroke(COLOR.ink);
  text(doc, 'TOTAL PRICE', labelRight - 200, top + 74, {
    ...label,
    font: 'sansSemi',
    size: 11.5,
    color: COLOR.text,
  });
  text(doc, total, RIGHT - 260, top + 64, { font: 'display', size: 22, width: 260, align: 'right' });

  // Note on handmade pieces and the thank-you
  const noteTop = top + 140;
  text(doc, 'A NOTE ON HANDMADE PIECES', LEFT, noteTop, { font: 'sansSemi', size: 11, spacing: 0.2 });
  text(
    doc,
    'Each piece is made by hand in a village workshop, so small differences from the photos are part of its character.',
    LEFT,
    noteTop + 21,
    { color: COLOR.soft, width: 360, lineGap: 5, lineBreak: true }
  );
  const thanksTop = doc.y / S + 22;
  text(doc, 'Thank you', LEFT, thanksTop, { font: 'script', size: 38, color: COLOR.ink });
  text(doc, 'for supporting village makers', LEFT, thanksTop + 50, { size: 12.5, color: COLOR.soft });
}

function drawContact(doc) {
  const x = 230;
  text(doc, 'CONTACT', x, 1000, { font: 'sansSemi', size: 10.5, color: COLOR.soft, spacing: 0.22 });
  SHOP_CONTACT.forEach((line, i) => text(doc, line, x, 1019 + i * 19.2, { size: 12 }));
}

// ---------- Main ----------
// order: an Order document or plain object.
// products: Map of product id -> { origin, category } (for the line under each item name)
function buildInvoicePdf(order, products = new Map()) {
  const doc = new PDFDocument({
    size: A4,
    margin: 0,
    autoFirstPage: false,
    info: {
      Title: `Hasthi Crafts invoice HC-${shortId(order._id)}`,
      Author: 'Hasthi Crafts',
      Subject: `Invoice for order #${shortId(order._id)}`,
    },
  });
  for (const [name, file] of Object.entries(FONTS)) doc.registerFont(name, file);

  const chunks = [];
  doc.on('data', (chunk) => chunks.push(chunk));
  const done = new Promise((resolve, reject) => {
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);
  });

  const rows = order.items.map((item) => {
    const product = products.get(String(item.product));
    const category = product && CATEGORY_LABELS[product.category];
    return {
      image: localImage(item.image),
      name: item.name,
      origin: [product?.origin, category].filter(Boolean).join(' · '),
      qty: String(item.quantity),
      price: formatLKR(item.price),
      amount: formatLKR(item.price * item.quantity),
    };
  });

  // Up to four items get the roomy rows from the design; longer orders use
  // shorter rows so more of them fit on a page.
  const rowH = rows.length <= 4 ? 71 : 57;
  const pages = planPages(rows.length, rowH);

  pages.forEach((page, index) => {
    const last = index === pages.length - 1;
    doc.addPage();
    drawBackground(doc);
    if (index === 0) drawFirstHeader(doc, order);
    else drawNextHeader(doc, order, index + 1, pages.length);

    const tableEnd = drawTable(doc, rows.slice(page.start, page.end), page.top, rowH);

    if (last) {
      drawClosing(doc, order, tableEnd + GAP);
    } else {
      text(doc, `Continued on page ${index + 2}`, LEFT, tableEnd + 18, { size: 12.5, color: COLOR.soft });
    }
    drawContact(doc);
  });

  doc.end();
  return done;
}

// Each product's town and category, for the line under its name on the invoice.
// Deleted products simply leave the line out.
async function loadInvoiceProducts(order) {
  // Loaded here so the PDF builder above has no database dependency
  const Product = require('../models/Product');
  const ids = order.items.map((item) => item.product);
  const found = await Product.find({ _id: { $in: ids } }).select('origin category').lean();
  return new Map(found.map((p) => [String(p._id), p]));
}

const invoiceFileName = (order) => `hasthi-crafts-invoice-${shortId(order._id)}.pdf`;

// Sends the invoice as a download
async function sendInvoice(res, order) {
  const pdf = await buildInvoicePdf(order, await loadInvoiceProducts(order));
  res.set({
    'Content-Type': 'application/pdf',
    'Content-Disposition': `attachment; filename="${invoiceFileName(order)}"`,
    'Content-Length': pdf.length,
    'Cache-Control': 'private, no-store',
  });
  res.send(pdf);
}

module.exports = { buildInvoicePdf, sendInvoice, loadInvoiceProducts, invoiceFileName, planPages };
