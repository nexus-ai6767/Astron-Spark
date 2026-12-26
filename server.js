'use strict';
const express = require('express');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const nodemailer = require('nodemailer');

const app = express();
const PORT = Number(process.env.PORT || 3000);
const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, 'private-data');
const PRODUCT_ZIP = process.env.PRODUCT_ZIP || path.join(DATA_DIR, 'astro-prime-windows.zip');
const ORDERS_FILE = path.join(DATA_DIR, 'orders.json');
const SITE_ORIGIN = (process.env.SITE_ORIGIN || '').replace(/\/$/, '');
const KEY_ID = process.env.RAZORPAY_KEY_ID || '';
const KEY_SECRET = process.env.RAZORPAY_KEY_SECRET || '';
const WEBHOOK_SECRET = process.env.RAZORPAY_WEBHOOK_SECRET || '';
const ADMIN_APPROVAL_TOKEN = process.env.ADMIN_APPROVAL_TOKEN || '';
const PAYMENT_NOTIFY_EMAIL = process.env.PAYMENT_NOTIFY_EMAIL || 'astron6767@gmail.com';
const SMTP_HOST = process.env.SMTP_HOST || '';
const SMTP_PORT = Number(process.env.SMTP_PORT || 587);
const SMTP_SECURE = process.env.SMTP_SECURE === 'true';
const SMTP_USER = process.env.SMTP_USER || '';
const SMTP_PASS = process.env.SMTP_PASS || '';
const mailConfigured = !!(SMTP_HOST && SMTP_USER && SMTP_PASS);
const PRICE_PAISE = Number(process.env.ASTRO_PRIME_PRICE_PAISE || 59900);
const CURRENCY = 'INR';
const razorpayConfigured = !!(KEY_ID && KEY_SECRET);
async function razorpayRequest(endpoint, method = 'GET', payload) {
  const response = await fetch('https://api.razorpay.com/v1' + endpoint, {
    method,
    headers: { Authorization: 'Basic ' + Buffer.from(KEY_ID + ':' + KEY_SECRET).toString('base64'), 'Content-Type': 'application/json' },
    body: payload ? JSON.stringify(payload) : undefined,
    signal: AbortSignal.timeout(15000)
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(result.error?.description || 'Razorpay API request failed (' + response.status + ')');
  return result;
}

fs.mkdirSync(DATA_DIR, { recursive: true, mode: 0o700 });
if (!fs.existsSync(ORDERS_FILE)) fs.writeFileSync(ORDERS_FILE, '[]', { mode: 0o600 });
app.disable('x-powered-by');
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use((req, res, next) => {
  const origin = req.get('Origin');
  if (SITE_ORIGIN && origin && origin !== SITE_ORIGIN) return res.status(403).json({ error: 'Origin not allowed.' });
  if (SITE_ORIGIN && origin === SITE_ORIGIN) {
    res.setHeader('Access-Control-Allow-Origin', SITE_ORIGIN);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
  }
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});
app.use('/api/', rateLimit({ windowMs: 15 * 60 * 1000, limit: 40, standardHeaders: true, legacyHeaders: false }));

function loadOrders() {
  try {
    const value = JSON.parse(fs.readFileSync(ORDERS_FILE, 'utf8'));
    if (!Array.isArray(value)) throw new Error('Invalid order store');
    return value;
  } catch (error) {
    console.error('Order storage read failed:', error.message);
    throw new Error('Order storage is temporarily unavailable.');
  }
}
function saveOrders(orders) {
  const tmp = ORDERS_FILE + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(orders, null, 2), { mode: 0o600 });
  fs.renameSync(tmp, ORDERS_FILE);
}
function clean(value, max = 254) { return typeof value === 'string' ? value.trim().slice(0, max) : ''; }
function validEmail(value) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value); }
function escapeHtml(value) {
  return String(value || '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}
async function sendPaymentNotice(order) {
  if (!mailConfigured) throw new Error('Email notification is not configured.');
  const transporter = nodemailer.createTransport({ host: SMTP_HOST, port: SMTP_PORT, secure: SMTP_SECURE, auth: { user: SMTP_USER, pass: SMTP_PASS } });
  const subject = `ASTRON Pay: ₹599 payment submitted — ${order.orderRef}`;
  const text = `Astro Prime UPI payment submitted for manual verification.\\nOrder: ${order.orderRef}\\nName: ${order.buyerName}\\nCustomer email: ${order.email}\\nAmount: INR 599\\nUPI reference supplied: ${order.utr}\\nSubmitted: ${order.createdAt}\\n\\nVerify the actual credit in the merchant account before approving.`;
  const html = `<h2>ASTRON Pay — payment submitted</h2><p>Astro Prime UPI payment submitted for manual verification.</p><p><b>Order:</b> ${escapeHtml(order.orderRef)}<br><b>Name:</b> ${escapeHtml(order.buyerName)}<br><b>Customer email:</b> ${escapeHtml(order.email)}<br><b>Amount:</b> INR 599<br><b>UPI reference supplied:</b> ${escapeHtml(order.utr)}<br><b>Submitted:</b> ${escapeHtml(order.createdAt)}</p><p><b>Verify the actual credit in the merchant account before approving.</b></p>`;
  await transporter.sendMail({ from: SMTP_USER, to: PAYMENT_NOTIFY_EMAIL, subject, text, html });
}
function requireAdmin(req, res) {
  const token = clean(req.get('x-astron-admin-token'), 256);
  const expected = Buffer.from(ADMIN_APPROVAL_TOKEN);
  const supplied = Buffer.from(token);
  if (!ADMIN_APPROVAL_TOKEN || !token || expected.length !== supplied.length || !crypto.timingSafeEqual(expected, supplied)) {
    res.status(401).json({ error: 'Administrator authentication failed.' });
    return false;
  }
  return true;
}

function safeEqualHex(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || !/^[a-f0-9]+$/i.test(a) || !/^[a-f0-9]+$/i.test(b)) return false;
  const aa = Buffer.from(a, 'hex'), bb = Buffer.from(b, 'hex');
  return aa.length === bb.length && crypto.timingSafeEqual(aa, bb);
}
function issueDownloadToken(order) {
  const now = Date.now();
  if (!order.downloadToken || !order.downloadTokenExpiresAt || Date.parse(order.downloadTokenExpiresAt) <= now) {
    order.downloadToken = crypto.randomBytes(32).toString('hex');
    order.downloadTokenExpiresAt = new Date(now + 15 * 60 * 1000).toISOString();
  }
  return order;
}
function markPaid(order, paymentId) {
  order.status = 'paid';
  order.paymentId = paymentId || order.paymentId || null;
  order.paidAt = order.paidAt || new Date().toISOString();
  order.downloadToken = null;
  order.downloadTokenExpiresAt = null;
}


// Manual UPI payment requests: notification email plus explicit administrator approval.
app.post('/api/manual-orders/create', async (req, res) => {
  if (!mailConfigured) return res.status(503).json({ error: 'Payment email notifications are not configured yet.' });
  const buyerName = clean(req.body?.buyerName, 100);
  const email = clean(req.body?.email).toLowerCase();
  const utr = clean(req.body?.utr, 40);
  if (!buyerName || !validEmail(email)) return res.status(400).json({ error: 'Enter your name and a valid email address.' });
  if (!utr || !/^[A-Za-z0-9-]{8,40}$/.test(utr)) return res.status(400).json({ error: 'Enter the UPI transaction reference shown by your payment app.' });
  try {
    const orders = loadOrders();
    const orderRef = crypto.randomBytes(8).toString('hex').toUpperCase();
    const order = { orderRef, buyerName, email, utr, amount: 59900, currency: CURRENCY, status: 'pending_manual', paymentMethod: 'upi_manual', createdAt: new Date().toISOString(), paymentId: null, paidAt: null, downloadToken: null, downloadTokenExpiresAt: null };
    orders.push(order);
    saveOrders(orders);
    try { await sendPaymentNotice(order); }
    catch (mailError) {
      order.notificationFailed = true;
      saveOrders(orders);
      console.error('Payment notification email failed:', mailError.message);
      return res.status(503).json({ error: 'Request saved but owner email failed. Contact support with reference ' + orderRef + '.' });
    }
    return res.status(201).json({ orderRef, status: 'pending_manual', message: 'Payment submitted for manual verification.' });
  } catch (error) {
    console.error('Manual payment request failed:', error.message);
    return res.status(503).json({ error: 'Could not submit payment request.' });
  }
});

app.post('/api/manual-orders/admin', (req, res) => {
  if (!requireAdmin(req, res)) return;
  const orderRef = clean(req.body?.orderRef, 40).toUpperCase();
  const action = clean(req.body?.action, 12);
  if (!orderRef || !['approve', 'reject'].includes(action)) return res.status(400).json({ error: 'Provide an order reference and approve/reject action.' });
  try {
    const orders = loadOrders();
    const order = orders.find(item => item.orderRef === orderRef && item.paymentMethod === 'upi_manual');
    if (!order) return res.status(404).json({ error: 'Manual payment order not found.' });
    if (order.status !== 'pending_manual') return res.status(409).json({ error: 'This order has already been reviewed.' });
    if (action === 'approve') {
      order.status = 'paid';
      order.paymentId = 'manual-upi-' + order.orderRef;
      order.paidAt = new Date().toISOString();
    } else {
      order.status = 'rejected';
      order.rejectedAt = new Date().toISOString();
    }
    saveOrders(orders);
    return res.json({ ok: true, orderRef, status: order.status, email: order.email });
  } catch (error) {
    console.error('Manual order review failed:', error.message);
    return res.status(503).json({ error: 'Could not update the order.' });
  }
});

// Razorpay sends the raw body for webhook signature validation. Keep this route before express.json().
app.post('/api/razorpay/webhook', express.raw({ type: 'application/json', limit: '256kb' }), (req, res) => {
  if (!WEBHOOK_SECRET) return res.status(503).send('Webhook secret is not configured.');
  const signature = req.get('x-razorpay-signature') || '';
  const expected = crypto.createHmac('sha256', WEBHOOK_SECRET).update(req.body).digest('hex');
  if (!safeEqualHex(signature, expected)) return res.status(400).send('Invalid webhook signature.');
  let event;
  try { event = JSON.parse(req.body.toString('utf8')); } catch { return res.status(400).send('Invalid webhook body.'); }
  if (event.event === 'order.paid') {
    const paidOrder = event.payload?.order?.entity;
    const paidPayment = event.payload?.payment?.entity;
    if (paidOrder?.id && paidPayment?.status === 'captured' && paidPayment?.order_id === paidOrder.id) {
      try {
        const orders = loadOrders();
        const order = orders.find(item => item.razorpayOrderId === paidOrder.id);
        if (order && Number(paidOrder.amount) === order.amount && paidOrder.currency === CURRENCY && Number(paidPayment.amount) === order.amount && paidPayment.currency === CURRENCY) {
          markPaid(order, paidPayment.id);
          saveOrders(orders);
        }
      } catch (error) { console.error('Webhook order update failed:', error.message); return res.sendStatus(500); }
    }
  }
  return res.sendStatus(200);
});

app.use(express.json({ limit: '12kb' }));

app.post('/api/assistant', async (req, res) => {
  const question = clean(req.body && req.body.question, 500);
  if (!question || question.length < 2) return res.status(400).json({ error: 'Please enter a question.' });
  const system = 'You are the ASTRON website guide. Answer visitor questions using only these verified website facts: ASTRON is presented as a personal AI system focused on voice, vision, automation, memory and local intelligence, designed to run on the user’s machine. Feature availability depends on build/configuration. For current prices, tell users to check the website pricing cards; never invent prices. For installation requirements, direct users to the relevant product documentation. Do not invent guarantees, capabilities, policies, contact details or product claims. Be concise, friendly and transparent when information is unknown.';
  const key = process.env.AI_API_KEY;
  if (!key) {
    const q = question.toLowerCase();
    let answer = 'I do not have a verified answer to that specific question in the published website information yet. I can explain ASTRON’s listed features, getting started, or published pricing.';
    if (/what is astron|about astron|what does astron do/.test(q)) answer = 'ASTRON is presented on this website as a personal AI system focused on voice, vision, automation, memory and local intelligence, designed to run on your own machine.';
    else if (/feature|capabilit|what can it do|voice|vision|memory|automation/.test(q)) answer = 'The website highlights voice assistance, vision tools, automation, memory and local AI. Exact capabilities depend on the specific ASTRON build and its configured components.';
    else if (/price|pricing|cost|free|₹|payment/.test(q)) answer = 'Astro Prime is listed at ₹599 as a one-time purchase. Check the Astro Prime checkout section for current payment details.';
    else if (/get started|install|installation|download|how do i start/.test(q)) answer = 'Use the Get Started buttons and follow the instructions on the relevant ASTRON page. Check the published requirements and choose the package that matches your device.';
    return res.json({ answer, mode: 'guide' });
  }
  try {
    const endpoint = (process.env.AI_API_URL || 'https://api.openai.com/v1/chat/completions').replace(/\/$/, '');
    const model = process.env.AI_MODEL || 'gpt-4o-mini';
    const upstream = await fetch(endpoint, { method: 'POST', headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' }, body: JSON.stringify({ model, temperature: 0.3, max_tokens: 350, messages: [{ role: 'system', content: system }, { role: 'user', content: question }] }), signal: AbortSignal.timeout(12000) });
    const payload = await upstream.json().catch(() => ({}));
    if (!upstream.ok) throw new Error('AI provider returned ' + upstream.status);
    const answer = payload.choices?.[0]?.message?.content;
    if (typeof answer !== 'string' || !answer.trim()) throw new Error('AI provider returned no answer');
    return res.json({ answer: answer.trim().slice(0, 3000), mode: 'ai' });
  } catch (error) {
    console.error('ASTRON assistant provider error:', error.message);
    return res.status(503).json({ error: 'Live AI is temporarily unavailable. Please try again.' });
  }
});

app.post('/api/orders/create', async (req, res) => {
  if (!razorpayConfigured) return res.status(503).json({ error: 'Secure checkout is not configured yet. Please try again later.' });
  const buyerName = clean(req.body?.buyerName, 100);
  const email = clean(req.body?.email).toLowerCase();
  if (!buyerName || !validEmail(email)) return res.status(400).json({ error: 'Enter your name and a valid email address.' });
  if (!Number.isSafeInteger(PRICE_PAISE) || PRICE_PAISE !== 59900) return res.status(503).json({ error: 'The Astro Prime price configuration is invalid.' });
  try {
    const orderRef = crypto.randomBytes(10).toString('hex').toUpperCase();
    const razorpayOrder = await razorpayRequest('/orders', 'POST', { amount: PRICE_PAISE, currency: CURRENCY, receipt: 'astro_' + orderRef.toLowerCase(), notes: { product: 'Astro Prime', order_reference: orderRef, buyer_email: email } });
    const orders = loadOrders();
    orders.push({ orderRef, buyerName, email, amount: PRICE_PAISE, currency: CURRENCY, status: 'created', razorpayOrderId: razorpayOrder.id, createdAt: new Date().toISOString(), paymentId: null, paidAt: null, downloadToken: null, downloadTokenExpiresAt: null });
    saveOrders(orders);
    return res.status(201).json({ orderRef, keyId: KEY_ID, razorpayOrderId: razorpayOrder.id, amount: PRICE_PAISE, currency: CURRENCY });
  } catch (error) {
    console.error('Razorpay order creation failed:', error.message);
    return res.status(502).json({ error: 'Could not create a Razorpay order. Please try again.' });
  }
});

app.post('/api/orders/verify', async (req, res) => {
  if (!razorpayConfigured) return res.status(503).json({ error: 'Secure checkout is not configured yet.' });
  const orderRef = clean(req.body?.orderRef, 40).toUpperCase();
  const razorpayOrderId = clean(req.body?.razorpay_order_id, 80);
  const paymentId = clean(req.body?.razorpay_payment_id, 80);
  const signature = clean(req.body?.razorpay_signature, 200);
  if (!orderRef || !razorpayOrderId || !paymentId || !signature) return res.status(400).json({ error: 'Payment verification details are incomplete.' });
  try {
    const orders = loadOrders();
    const order = orders.find(item => item.orderRef === orderRef);
    if (!order || order.razorpayOrderId !== razorpayOrderId) return res.status(404).json({ error: 'Order not found.' });
    if (order.status === 'paid') return res.json({ status: 'paid', orderRef });
    const expectedSignature = crypto.createHmac('sha256', KEY_SECRET).update(order.razorpayOrderId + '|' + paymentId).digest('hex');
    if (!safeEqualHex(signature, expectedSignature)) return res.status(400).json({ error: 'Payment signature could not be verified.' });
    const payment = await razorpayRequest('/payments/' + encodeURIComponent(paymentId), 'GET');
    if (payment.order_id !== order.razorpayOrderId || Number(payment.amount) !== order.amount || payment.currency !== order.currency || payment.status !== 'captured') {
      return res.status(409).json({ error: 'Payment is not captured yet. Please wait briefly and check your order status again.' });
    }
    markPaid(order, paymentId);
    saveOrders(orders);
    return res.json({ status: 'paid', orderRef });
  } catch (error) {
    console.error('Razorpay verification failed:', error.message);
    return res.status(502).json({ error: 'Payment verification is temporarily unavailable. Check your order status again shortly.' });
  }
});

app.post('/api/orders/status', (req, res) => {
  const orderRef = clean(req.body?.orderRef, 40).toUpperCase();
  const email = clean(req.body?.email).toLowerCase();
  if (!orderRef || !validEmail(email)) return res.status(400).json({ error: 'Enter your order reference and checkout email.' });
  try {
    const orders = loadOrders();
    const order = orders.find(item => item.orderRef === orderRef && item.email === email);
    if (!order) return res.status(404).json({ error: 'Order not found. Check the order reference and email.' });
    if (order.status !== 'paid') return res.json({ status: order.status });
    if (!fs.existsSync(PRODUCT_ZIP)) return res.status(503).json({ error: 'The Astro Prime download is not installed on the delivery server yet.' });
    issueDownloadToken(order);
    saveOrders(orders);
    return res.json({ status: 'paid', downloadUrl: '/api/download/' + order.downloadToken, expiresAt: order.downloadTokenExpiresAt });
  } catch (error) {
    return res.status(503).json({ error: error.message || 'Order status is temporarily unavailable.' });
  }
});

app.get('/api/download/:token', (req, res) => {
  const token = clean(req.params.token, 100);
  if (!/^[a-f0-9]{64}$/.test(token)) return res.status(404).send('Download link is invalid or expired.');
  try {
    const order = loadOrders().find(item => item.status === 'paid' && item.downloadToken === token && item.downloadTokenExpiresAt && Date.parse(item.downloadTokenExpiresAt) > Date.now());
    if (!order) return res.status(404).send('Download link is invalid or expired. Check your order status to request a fresh link.');
    if (!fs.existsSync(PRODUCT_ZIP)) return res.status(503).send('Astro Prime download is not configured on the server.');
    return res.download(PRODUCT_ZIP, 'Astro-Prime-Windows.zip', error => { if (error && !res.headersSent) res.status(500).end('Download failed.'); });
  } catch { return res.status(503).send('Download service is temporarily unavailable.'); }
});

app.get('/api/health', (req, res) => res.json({ ok: true, checkoutConfigured: razorpayConfigured }));
app.listen(PORT, () => console.log(`ASTRON Razorpay payment service listening on ${PORT}`));
