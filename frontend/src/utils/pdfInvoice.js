/**
 * Pure-JS PDF 1.4 Enterprise Tax Invoice Generator (World-Class Indian GST Standard)
 * Features: Dark Header Banner with Nom Nom Logo, 2-Column Legal Entity & Customer Cards,
 * Spacious 7-Column GST Table, Amount in Words, PAN/CIN/GST/FSSAI & Authorised Signatory.
 */
function escPdf(str) {
  return String(str || '')
    .replace(/[^\x20-\x7E]/g, ' ')
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');
}

function numberToIndianWords(num) {
  const n = Math.round(Number(num || 0) * 100);
  const rupees = Math.floor(n / 100);
  const paisa = n % 100;
  const ones = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten',
    'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
  const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
  const twoDigits = (x) => (x < 20 ? ones[x] : `${tens[Math.floor(x / 10)]}${x % 10 ? ` ${ones[x % 10]}` : ''}`);
  const convert = (x) => {
    if (x === 0) return 'Zero';
    let out = '';
    if (x >= 100000) { out += `${twoDigits(Math.floor(x / 100000))} Lakh `; x %= 100000; }
    if (x >= 1000) { out += `${twoDigits(Math.floor(x / 1000))} Thousand `; x %= 1000; }
    if (x >= 100) { out += `${ones[Math.floor(x / 100)]} Hundred `; x %= 100; }
    if (x > 0) out += `${twoDigits(x)} `;
    return out.trim();
  };
  return `${convert(rupees)} Rupees${paisa > 0 ? ` And ${convert(paisa)} Paisa` : ''} Only`;
}

async function loadLogoJpegBytes(logoUrl = '/images/nomnom_logo.png') {
  try {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    await new Promise((resolve, reject) => {
      img.onload = resolve;
      img.onerror = reject;
      img.src = logoUrl;
    });
    const w = 120;
    const h = 120;
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, w, h);
    ctx.drawImage(img, 0, 0, w, h);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.92);
    const b64 = dataUrl.split(',')[1];
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i += 1) bytes[i] = bin.charCodeAt(i);
    return { bytes, w, h };
  } catch {
    return null;
  }
}

function concatUint8(chunks) {
  const total = chunks.reduce((s, c) => s + c.length, 0);
  const out = new Uint8Array(total);
  let offset = 0;
  for (const c of chunks) {
    out.set(c, offset);
    offset += c.length;
  }
  return out;
}

export async function downloadOrderInvoicePdf(order, { outletName, deliveryAddress, customerName } = {}) {
  const logo = await loadLogoJpegBytes('/images/nomnom_logo.png');

  const gross = Number((order.subtotal ?? order.basePrice ?? order.finalPayable ?? 0).toFixed(2));
  const discount = Number((order.tierDiscount ?? 0).toFixed(2));
  const netVal = Number(Math.max(0, gross - discount).toFixed(2));
  const delFee = Number((order.deliveryFee ?? (order.dropMode === 'HUB_DROP' ? 0 : 20)).toFixed(2));
  const gstInr = Number((order.gstInr ?? 0).toFixed(2));
  const itemCgst = Number((gstInr / 2).toFixed(2));
  const itemSgst = Number((gstInr / 2).toFixed(2));
  const itemTotal = Number((netVal + itemCgst + itemSgst).toFixed(2));
  const grandTotal = Number((order.finalPayable ?? (itemTotal + delFee)).toFixed(2));

  const qty = order.quantity || order.qty || 1;
  const restName = outletName || order.outletName || 'Nom Nom Partner Kitchen';
  const addr = deliveryAddress || order.hubName || 'Sector 78, Noida';
  const custLabel = customerName || order.userId || 'Valued Customer';
  const stateSupply = addr.toLowerCase().includes('bengaluru') || addr.toLowerCase().includes('bangalore')
    ? 'Karnataka (29)'
    : 'Uttar Pradesh (9)';
  const invNo = `INVNOM${String(order.orderId || '').replace(/^ord_/, '').toUpperCase()}`;
  const dt = order.createdAt ? new Date(order.createdAt) : new Date();
  const dateOnly = dt.toISOString().slice(0, 10);
  const dateDisplay = dt.toLocaleDateString('en-IN');

  const ops = [];

  // Clean Outer Page Frame
  ops.push('0.88 0.90 0.92 RG 1 w 28 32 556 736 re S');

  // Top Enterprise Header Band (Deep Emerald-Slate)
  ops.push('0.04 0.35 0.29 rg 28 704 556 64 re f');
  if (logo) {
    ops.push('1 1 1 rg 42 714 44 44 re f');
    ops.push('q 40 0 0 40 44 716 cm /Im1 Do Q');
  }
  const titleX = logo ? 98 : 44;
  ops.push('1 1 1 rg');
  ops.push(`BT /F2 18 Tf ${titleX} 740 Td (NOM NOM) Tj ET`);
  ops.push(`BT /F1 9 Tf ${titleX} 724 Td (TAX INVOICE  |  ORIGINAL FOR RECIPIENT) Tj ET`);

  ops.push('0.82 0.98 0.90 rg');
  ops.push(`BT /F2 9.5 Tf 420 742 Td (Invoice: ${escPdf(invNo)}) Tj ET`);
  ops.push(`BT /F1 8.5 Tf 420 726 Td (Date: ${escPdf(dateDisplay)}  |  HSN: 996331) Tj ET`);

  // Two-Column Structured Metadata Cards
  ops.push('0.97 0.98 0.98 rg 40 582 260 106 re f');
  ops.push('0.97 0.98 0.98 rg 312 582 260 106 re f');
  ops.push('0.86 0.89 0.91 RG 0.7 w 40 582 260 106 re S');
  ops.push('0.86 0.89 0.91 RG 0.7 w 312 582 260 106 re S');

  ops.push('0.04 0.35 0.29 rg');
  ops.push('BT /F2 8 Tf 50 672 Td (TAX INVOICE ON BEHALF OF RESTAURANT) Tj ET');
  ops.push('BT /F2 8 Tf 322 672 Td (CUSTOMER & PLACE OF SUPPLY) Tj ET');

  ops.push('0.10 0.12 0.14 rg');
  ops.push(`BT /F2 9.5 Tf 50 656 Td (${escPdf(restName)}) Tj ET`);
  ops.push(`BT /F2 9.5 Tf 322 656 Td (${escPdf(custLabel)}) Tj ET`);

  ops.push('0.28 0.32 0.36 rg');
  ops.push(`BT /F1 8.2 Tf 50 642 Td (Legal: ${escPdf(restName.toUpperCase().slice(0, 28))} HOSPITALITY) Tj ET`);
  ops.push(`BT /F1 8.2 Tf 50 629 Td (Address: ${escPdf(addr.slice(0, 34))}) Tj ET`);
  ops.push('BT /F1 8.2 Tf 50 616 Td (GSTIN: 09BPKPA6397G1ZJ) Tj ET');
  ops.push('BT /F1 8.2 Tf 50 603 Td (FSSAI: 12725031000532) Tj ET');
  ops.push('BT /F1 8.2 Tf 50 590 Td (Service: Restaurant Service (HSN 996331)) Tj ET');

  ops.push(`BT /F1 8.2 Tf 322 642 Td (Delivery: ${escPdf(addr.slice(0, 34))}) Tj ET`);
  ops.push(`BT /F1 8.2 Tf 322 629 Td (State / Supply: ${escPdf(stateSupply)}) Tj ET`);
  ops.push(`BT /F1 8.2 Tf 322 616 Td (Order ID: ${escPdf(order.orderId)} (${escPdf(order.dropMode)})) Tj ET`);
  ops.push(`BT /F1 8.2 Tf 322 603 Td (Payment Mode: ${escPdf(order.paymentMethod || 'ONLINE_UPI')}) Tj ET`);
  ops.push(`BT /F1 8.2 Tf 322 590 Td (Reverse Charge: No  |  Status: ${escPdf(order.status)}) Tj ET`);

  // Spacious 7-Column GST Table
  const cols = [40, 224, 278, 330, 382, 444, 506, 572];
  const tableTop = 562;

  // Shaded Header
  ops.push(`0.10 0.14 0.18 rg ${cols[0]} ${tableTop - 26} ${cols[7] - cols[0]} 26 re f`);
  ops.push('1 1 1 rg');
  ['Particulars', 'Gross', 'Disc.', 'Net', 'CGST 2.5%', 'SGST 2.5%', 'Total (INR)'].forEach((h, i) => {
    ops.push(`BT /F2 8.5 Tf ${cols[i] + 6} ${tableTop - 17} Td (${escPdf(h)}) Tj ET`);
  });

  const drawRow = (topY, h, vals, opts = {}) => {
    if (opts.fill) {
      ops.push(`${opts.fill} ${cols[0]} ${topY - h} ${cols[7] - cols[0]} ${h} re f`);
    }
    ops.push(`0.85 0.88 0.90 RG 0.6 w ${cols[0]} ${topY - h} ${cols[7] - cols[0]} ${h} re S`);
    for (let i = 1; i < cols.length - 1; i += 1) {
      ops.push(`${cols[i]} ${topY} m ${cols[i]} ${topY - h} l S`);
    }
    const font = opts.bold ? 'F2' : 'F1';
    ops.push(opts.textColor || '0.10 0.12 0.14 rg');
    vals.forEach((v, idx) => {
      ops.push(`BT /${font} 8.5 Tf ${cols[idx] + 6} ${topY - Math.round(h * 0.65)} Td (${escPdf(v)}) Tj ET`);
    });
  };

  drawRow(tableTop - 26, 24, [`${qty} x ${(order.dishName || order.itemName || 'Meal').slice(0, 26)}`, gross.toFixed(2), discount.toFixed(2), netVal.toFixed(2), itemCgst.toFixed(2), itemSgst.toFixed(2), itemTotal.toFixed(2)]);
  drawRow(tableTop - 50, 22, ['Item(s) Subtotal', gross.toFixed(2), discount.toFixed(2), netVal.toFixed(2), itemCgst.toFixed(2), itemSgst.toFixed(2), itemTotal.toFixed(2)], { bold: true, fill: '0.97 0.98 0.98 rg' });
  drawRow(tableTop - 72, 22, [`Delivery Fee (${order.dropMode})`, delFee.toFixed(2), '0.00', delFee.toFixed(2), '0.00', '0.00', delFee.toFixed(2)]);
  drawRow(tableTop - 94, 22, ['Restaurant Packaging Charge', '0.00', '0.00', '0.00', '0.00', '0.00', '0.00'], { fill: '0.97 0.98 0.98 rg' });
  const totalLabel = String(order.paymentMethod || 'ONLINE_UPI') === 'COD' ? 'TOTAL PAYABLE (COD)' : 'TOTAL VALUE (PAID)';
  drawRow(tableTop - 116, 26, [totalLabel, '', '', (netVal + delFee).toFixed(2), itemCgst.toFixed(2), itemSgst.toFixed(2), `INR ${grandTotal.toFixed(2)}`], { bold: true, fill: '0.91 0.98 0.94 rg', textColor: '0.04 0.35 0.29 rg' });

  // Amount in Words & Settlement Box (cleanly aligned)
  const boxTop = tableTop - 150;
  ops.push(`0.98 0.98 0.99 rg 40 ${boxTop - 52} 532 52 re f`);
  ops.push(`0.86 0.88 0.94 RG 0.7 w 40 ${boxTop - 52} 532 52 re S`);
  ops.push('0.10 0.12 0.14 rg');
  ops.push(`BT /F2 8.8 Tf 50 ${boxTop - 18} Td (Amount \\(in words\\): ${escPdf(numberToIndianWords(grandTotal))}) Tj ET`);
  ops.push('0.28 0.32 0.36 rg');
  ops.push(`BT /F1 8.4 Tf 50 ${boxTop - 36} Td (Settled via ${escPdf(order.paymentMethod || 'ONLINE_UPI')} against Order ID ${escPdf(order.orderId)} dated ${dateOnly}.${order.lockerOtp ? `  |  Gate Hub OTP: ${escPdf(order.lockerOtp)}` : ''}) Tj ET`);

  // Legal Footer & Authorised Signatory
  ops.push('0.86 0.89 0.91 RG 0.8 w 40 138 m 572 138 l S');
  ops.push('0.10 0.12 0.14 rg');
  ops.push('BT /F2 9 Tf 42 120 Td (For NOM NOM TECHNOLOGIES PRIVATE LIMITED) Tj ET');
  ops.push('0.28 0.32 0.36 rg');
  ops.push('BT /F1 8.2 Tf 42 103 Td (Nom Nom PAN: AAACN9876B   |   CIN: U74999KA2026PTC198141) Tj ET');
  ops.push('BT /F1 8.2 Tf 42 90 Td (Nom Nom GST: 29AAACN9876B1Z5   |   FSSAI: 10019064001810) Tj ET');
  ops.push('BT /F1 8 Tf 42 68 Td (Computer-generated Tax Invoice. Support: help@nomnom.in) Tj ET');

  // Vector Signature & Authorised Signatory
  ops.push('0.04 0.35 0.29 RG 1.5 w 465 96 m 472 114 l 478 96 l 486 108 l 498 98 l 520 105 l S');
  ops.push('0.10 0.12 0.14 rg');
  ops.push('BT /F2 8.5 Tf 460 72 Td (Authorised Signatory) Tj ET');

  const streamStr = ops.join('\n');
  const enc = new TextEncoder();

  const objects = [];
  objects.push(enc.encode('1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj\n'));
  objects.push(enc.encode('2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj\n'));
  const resDict = logo
    ? '/Font << /F1 5 0 R /F2 6 0 R >> /XObject << /Im1 7 0 R >>'
    : '/Font << /F1 5 0 R /F2 6 0 R >>';
  objects.push(enc.encode(`3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << ${resDict} >> >> endobj\n`));
  objects.push(enc.encode(`4 0 obj << /Length ${enc.encode(streamStr).length} >>\nstream\n${streamStr}\nendstream\nendobj\n`));
  objects.push(enc.encode('5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj\n'));
  objects.push(enc.encode('6 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >> endobj\n'));

  if (logo) {
    const imgHeader = enc.encode(
      `7 0 obj << /Type /XObject /Subtype /Image /Width ${logo.w} /Height ${logo.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${logo.bytes.length} >>\nstream\n`,
    );
    const imgFooter = enc.encode('\nendstream\nendobj\n');
    objects.push(concatUint8([imgHeader, logo.bytes, imgFooter]));
  }

  const header = enc.encode('%PDF-1.4\n');
  const chunks = [header];
  const offsets = [0];
  let cursor = header.length;
  for (const objBytes of objects) {
    offsets.push(cursor);
    chunks.push(objBytes);
    cursor += objBytes.length;
  }

  let xref = `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i <= objects.length; i += 1) {
    xref += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  xref += `trailer << /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${cursor}\n%%EOF`;
  chunks.push(enc.encode(xref));

  const finalBytes = concatUint8(chunks);
  const blob = new Blob([finalBytes], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `nomnom_invoice_${String(order.orderId).slice(0, 10)}.pdf`;
  a.click();
  URL.revokeObjectURL(url);
}
