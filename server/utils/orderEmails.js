const { sendEmail, escapeHtml } = require('./mailer');
const { buildInvoicePdf, loadInvoiceProducts, invoiceFileName } = require('./invoicePdf');

// Emails customers get about their order:
//   placed     -> confirmation with the PDF invoice attached
//   delivered  -> "your order has arrived"
//   cancelled  -> by the customer or by the shop
// They are sent in the background: a failed email is logged but never
// stops an order from being placed or changed.

const SITE_URL = (process.env.SITE_URL || 'http://localhost:5173').replace(/\/+$/, '');
const CONTACT = '+94 70 123 4567 · hasthicraft@gmail.com · hasthicraft.com';

const lkr = new Intl.NumberFormat('en-LK', { style: 'currency', currency: 'LKR', maximumFractionDigits: 0 });
const formatLKR = (amount) => lkr.format(amount);
const shortId = (id) => String(id).slice(-8).toUpperCase();
const firstName = (name = '') => name.trim().split(/\s+/)[0] || 'there';

// Colours from the invoice design (Clay & Reed)
const C = { page: '#fbf6ef', text: '#3a2a20', soft: '#6d5848', ink: '#7a4b32', line: '#e6d9cc' };

// Shared frame: a plain, single-column email that reads well in any mail app
function layout({ heading, intro, body = '', order }) {
  const link = `${SITE_URL}/orders/${order._id}`;
  return `
  <div style="background:${C.page};padding:24px 12px;font-family:Arial,Helvetica,sans-serif;color:${C.text}">
    <div style="max-width:520px;margin:0 auto;background:#ffffff;border:1px solid ${C.line};border-radius:12px;padding:28px 24px">
      <p style="margin:0 0 20px;font-family:Georgia,serif;font-size:15px;letter-spacing:3px;color:${C.ink}">HASTHI CRAFTS</p>
      <h1 style="margin:0 0 12px;font-family:Georgia,serif;font-weight:normal;font-size:24px;color:${C.text}">${heading}</h1>
      <p style="margin:0 0 20px;font-size:15px;line-height:1.6;color:${C.text}">${intro}</p>
      ${body}
      <p style="margin:24px 0 0">
        <a href="${link}" style="display:inline-block;background:${C.ink};color:#ffffff;text-decoration:none;font-size:14px;font-weight:bold;padding:12px 22px;border-radius:999px">View your order</a>
      </p>
    </div>
    <p style="max-width:520px;margin:16px auto 0;font-size:12px;line-height:1.6;color:${C.soft};text-align:center">
      Hasthi Crafts · Handmade in Sri Lanka<br>${CONTACT}
    </p>
  </div>`;
}

function itemsTable(order) {
  const rows = order.items
    .map(
      (item) => `
      <tr>
        <td style="padding:8px 0;border-bottom:1px solid ${C.line};font-size:14px">${escapeHtml(item.name)} × ${item.quantity}</td>
        <td style="padding:8px 0;border-bottom:1px solid ${C.line};font-size:14px;text-align:right;white-space:nowrap">${formatLKR(item.price * item.quantity)}</td>
      </tr>`
    )
    .join('');
  const delivery = order.shippingFee === 0 ? 'Free' : formatLKR(order.shippingFee);
  return `
  <table role="presentation" style="width:100%;border-collapse:collapse">
    ${rows}
    <tr><td style="padding:8px 0;font-size:14px;color:${C.soft}">Delivery</td><td style="padding:8px 0;font-size:14px;text-align:right">${delivery}</td></tr>
    <tr><td style="padding:8px 0;font-size:16px;font-weight:bold">Total</td><td style="padding:8px 0;font-size:16px;font-weight:bold;text-align:right">${formatLKR(order.totalAmount)}</td></tr>
  </table>`;
}

const itemsText = (order) =>
  [
    ...order.items.map((item) => `- ${item.name} × ${item.quantity}: ${formatLKR(item.price * item.quantity)}`),
    `Delivery: ${order.shippingFee === 0 ? 'Free' : formatLKR(order.shippingFee)}`,
    `Total: ${formatLKR(order.totalAmount)}`,
  ].join('\n');

function placedEmail(order, user) {
  const number = `#${shortId(order._id)}`;
  const a = order.shippingAddress;
  const intro = `Thank you, ${escapeHtml(firstName(user.name))}. We’ve received order ${number}. Your invoice is attached as a PDF.`;
  const payNote = `Payment is cash on delivery: please keep ${formatLKR(order.totalAmount)} ready. The courier will call ${escapeHtml(a.phone)} before arriving.`;
  const html = layout({
    order,
    heading: 'Your order is placed',
    intro,
    body: `${itemsTable(order)}
      <p style="margin:20px 0 0;font-size:14px;line-height:1.6;color:${C.soft}">${payNote}</p>
      <p style="margin:12px 0 0;font-size:14px;line-height:1.6;color:${C.soft}">Delivering to: ${escapeHtml(
        `${a.fullName}, ${a.line1}, ${a.city} ${a.postalCode}`
      )}</p>`,
  });
  const text = [
    `Hi ${firstName(user.name)},`,
    '',
    `Thank you. We've received order ${number}. Your invoice is attached as a PDF.`,
    '',
    itemsText(order),
    '',
    `Payment is cash on delivery: please keep ${formatLKR(order.totalAmount)} ready. The courier will call ${a.phone} before arriving.`,
    `Delivering to: ${a.fullName}, ${a.line1}, ${a.city} ${a.postalCode}`,
    '',
    `Track your order: ${SITE_URL}/orders/${order._id}`,
  ].join('\n');
  return { subject: `Order ${number} is placed: your Hasthi Crafts invoice`, html, text };
}

function deliveredEmail(order, user) {
  const number = `#${shortId(order._id)}`;
  const intro = `Hi ${escapeHtml(firstName(user.name))}, order ${number} has been delivered. We hope you enjoy your handmade pieces, and thank you for supporting village makers.`;
  const html = layout({ order, heading: 'Your order has arrived', intro, body: itemsTable(order) });
  const text = [
    `Hi ${firstName(user.name)},`,
    '',
    `Order ${number} has been delivered. We hope you enjoy your handmade pieces, and thank you for supporting village makers.`,
    '',
    itemsText(order),
    '',
    `Your order: ${SITE_URL}/orders/${order._id}`,
  ].join('\n');
  return { subject: `Order ${number} has been delivered`, html, text };
}

function cancelledEmail(order, user, cancelledBy) {
  const number = `#${shortId(order._id)}`;
  const why =
    cancelledBy === 'customer'
      ? 'As you asked, we’ve cancelled it.'
      : 'We’re sorry: we had to cancel it. If you have questions, please contact us using the details below.';
  const intro = `Hi ${escapeHtml(firstName(user.name))}, this is about order ${number}. ${why} Nothing is due, because orders are paid on delivery.`;
  const html = layout({ order, heading: 'Your order is cancelled', intro, body: itemsTable(order) });
  const text = [
    `Hi ${firstName(user.name)},`,
    '',
    `This is about order ${number}. ${why.replace(/’/g, "'")} Nothing is due, because orders are paid on delivery.`,
    '',
    itemsText(order),
    '',
    `Your order: ${SITE_URL}/orders/${order._id}`,
  ].join('\n');
  return { subject: `Order ${number} is cancelled`, html, text };
}

// Runs a send in the background and logs (never throws) when it fails
function inBackground(label, task) {
  Promise.resolve()
    .then(task)
    .catch((error) => console.error(`[order email] ${label} failed:`, error.message));
}

// After checkout: confirmation with the invoice attached
function emailOrderPlaced(order, user) {
  if (!user?.email) return;
  inBackground(`placed ${order._id}`, async () => {
    const products = await loadInvoiceProducts(order);
    const pdf = await buildInvoicePdf(order, products);
    await sendEmail({
      to: user.email,
      ...placedEmail(order, user),
      attachments: [{ filename: invoiceFileName(order), content: pdf }],
    });
  });
}

// After a status change: only delivered and cancelled orders send an email
function emailOrderUpdate(order, user, { cancelledBy = 'shop' } = {}) {
  if (!user?.email) return;
  let message = null;
  if (order.status === 'delivered') message = deliveredEmail(order, user);
  if (order.status === 'cancelled') message = cancelledEmail(order, user, cancelledBy);
  if (!message) return;
  inBackground(`${order.status} ${order._id}`, () => sendEmail({ to: user.email, ...message }));
}

module.exports = { emailOrderPlaced, emailOrderUpdate };
