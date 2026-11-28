// Explicit opt-in: creates ONE labelled QA order in the configured real project,
// verifies it and its private file, then removes only those exact QA artifacts.
import 'dotenv/config';
import assert from 'node:assert/strict';
import { writeFile, mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { chromium } from '@playwright/test';
import { createServerSupabaseClient } from '../server/supabase-client.js';
import { tinyPng } from './order-fixture.js';
const referenceBytes=process.env.LIVE_LARGE_REFERENCE==='yes'?Buffer.concat([tinyPng,Buffer.alloc(5*1024*1024-tinyPng.length)]):tinyPng;
const base = process.env.TEST_URL || 'http://127.0.0.1:3000';
if (process.env.RUN_LIVE_ORDER_CHECK !== 'yes') throw new Error('Set RUN_LIVE_ORDER_CHECK=yes to authorize one real QA submission and exact cleanup.');
const sb = createServerSupabaseClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);
const anon = createServerSupabaseClient(process.env.SUPABASE_URL, process.env.SUPABASE_ANON_KEY);
const outputDir = resolve(process.env.LIVE_QA_OUTPUT_DIR || 'test-results/live-order');
await mkdir(outputDir, { recursive: true });
const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, reducedMotion: 'reduce' });
const page = await context.newPage();
let receipt, submitted, row, saveConfirmedAt = 0, whatsappAt = 0, whatsappUrl, posts = 0;
const results = { testedAt: new Date().toISOString(), realDatabase: true, externalWhatsAppDelivery: 'Not attempted — official destination intercepted in browser; customer must press Send.' };
try {
  await page.addInitScript(() => {
    const nativeFetch = window.fetch;
    window.fetch = async (...args) => {
      if (args[0] === '/api/orders' && args[1]?.body instanceof FormData) {
        window.qaSubmitted = { payload: args[1].body.get('payload'), token: args[1].body.get('token') };
      }
      return nativeFetch(...args);
    };
  });
  // A real popup navigation, without contacting WhatsApp or sending a message.
  await context.route('https://wa.me/**', async route => {
    whatsappAt = Date.now(); whatsappUrl = route.request().url();
    await route.fulfill({ contentType: 'text/plain', body: 'QA interception: WhatsApp draft destination verified. No message sent.' });
  });
  page.on('request', request => { if (request.method() === 'POST' && request.url() === base + '/api/orders') posts++; });
  page.on('response', async response => {
    if (response.request().method() === 'POST' && response.url() === base + '/api/orders' && response.ok()) saveConfirmedAt = Date.now();
  });
  await page.goto(base + '/order'); await page.reload();
  assert.equal(await page.locator('.ord-brief-progress strong').innerText(), '0/7');
  await page.locator('#ord-customer_name').fill('HS Nexora Live QA — DELETE TEST');
  await page.locator('#ord-email').fill('hsn-live-qa@example.com');
  await page.locator('#ord-whatsapp_number').fill('+91 98765 43210');
  await page.locator('#ord-country').fill('India');
  await page.locator('.ord-service-option').filter({ hasText: 'Website Development' }).click();
  await page.locator('#ord-project_name').fill('Live cloud acceptance — synthetic data only');
  await page.locator('#ord-project_purpose').fill('Verify actual Supabase order storage and WhatsApp handoff');
  await page.locator('#ord-project_description').fill('This is a synthetic automated acceptance test, not a customer order. Verify all seven sections and delete only this test order after verification.');
  await page.locator('#ord-target_audience').fill('HS Nexora test team');
  await page.locator('#ord-website_type').selectOption('Portfolio');
  await page.locator('#ord-number_of_pages').selectOption('2–5 pages');
  await page.locator('#ord-extra-features').fill('Responsive gallery & clear contact form');
  await page.getByRole('button', { name: 'Build your own' }).click();
  for (const [role, hex] of [['Primary', '#123ABC'], ['Secondary', '#BBDDEE'], ['Background', '#101010'], ['Accent', '#EFAC67']]) {
    await page.getByRole('textbox', { name: `${role} Colour HEX`, exact: true }).fill(hex);
  }
  await page.getByRole('textbox', { name: 'Name your custom palette' }).fill('Live QA four-role palette');
  await page.getByRole('button', { name: 'Save combination' }).click();
  await page.getByRole('button', { name: '03 Three-font combination' }).click();
  for (const [index, font] of [[0, 'Poppins'], [1, 'Inter']]) {
    await page.locator('.ord-font-roles > button').nth(index).click();
    await page.locator('.ord-font-card').filter({ has: page.locator('.ord-font-name', { hasText: font }) }).click();
  }
  await page.locator('.ord-font-roles > button').nth(2).click();
  await page.locator('.ord-font-card').filter({ has: page.locator('.ord-font-name', { hasText: 'Great Vibes' }) }).click();
  await page.getByTestId('design_style-6').click();
  await page.getByTestId('background_style-3').click();
  await page.getByTestId('layout_style-3').click();
  await page.getByTestId('animation_preference-0').click();
  await page.getByTestId('theme-2').click();
  await page.locator('#ord-design_references').fill('Synthetic test: gold accents and editorial whitespace');
  await page.locator('#ord-additional_requirements').fill('AUTOMATED LIVE QA ONLY — remove after verification; not a real order.');
  await page.locator('#ord-reference_urls').fill('https://example.com/reference');
  await page.getByLabel('Upload Reference Images', { exact: true }).setInputFiles({ name: 'hsn-live-qa.png', mimeType: 'image/png', buffer: referenceBytes });
  await page.locator('#ord-budget').selectOption('₹2,000–₹5,000');
  const future = new Date(); future.setUTCDate(future.getUTCDate() + 14);
  await page.locator('#ord-delivery_date').fill(future.toISOString().slice(0, 10));
  await page.locator('#ord-confirmation').check();
  // Real production anti-bot policy requires a two-second-old form session.
  await page.waitForTimeout(2100);
  const responsePromise = page.waitForResponse(r => r.url() === base + '/api/orders' && r.request().method() === 'POST');
  // Deliberately issue two synchronous submits; the synchronous guard must reject the second.
  await page.locator('.ord-form').evaluate(form => {
    form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
  });
  const response = await responsePromise; receipt = await response.json();
  assert.equal(response.status(), 201, JSON.stringify(receipt)); assert.equal(receipt.stored, true);
  submitted = await page.evaluate(() => window.qaSubmitted);
  const payload = JSON.parse(submitted.payload);
  const stored = await sb.from('orders').select('*').eq('order_id', receipt.order_id).single();
  assert.ifError(stored.error); row = stored.data;
  assert.equal(row.customer_name, payload.customer_name); assert.equal(row.email, payload.email);
  assert.equal(row.service_type, payload.service_type); assert.equal(row.project_description, payload.project_description);
  for (const key of ['selected_palette', 'colour_preferences', 'design_style', 'service_extras', 'reference_urls']) assert.deepEqual(row[key], payload[key]);
  for (const key of ['target_audience', 'heading_font', 'body_font', 'highlight_font', 'background_style', 'layout_style', 'animation_preference', 'theme', 'additional_requirements', 'budget', 'delivery_date']) assert.equal(row[key], payload[key]);
  assert.deepEqual(row.colour_hex_codes, ['#123ABC', '#BBDDEE', '#101010', '#EFAC67']);
  assert.equal(row.colour_preferences.heading, ''); assert.equal(row.colour_preferences.button, '');
  assert.equal(row.order_status, 'Pending'); assert.ok(row.created_at); assert.equal(row.uploaded_files.length, 1);
  assert.equal(posts, 1, 'Double click must create only one POST');
  await page.waitForFunction(() => document.querySelector('.ord-order-receipt strong'));
  for (let i = 0; i < 30 && !whatsappUrl; i++) await page.waitForTimeout(100);
  assert.ok(whatsappUrl, 'Expected actual popup navigation to the official WhatsApp URL');
  const url = new URL(whatsappUrl); assert.equal(url.hostname, 'wa.me'); assert.equal(url.pathname, '/919487315766');
  assert.equal(url.searchParams.get('text'), receipt.whatsapp_message); assert.ok(whatsappAt >= saveConfirmedAt && saveConfirmedAt > 0);
  for (const value of [row.order_id, row.email, row.project_description, '#123ABC', row.highlight_font, row.additional_requirements, 'Thank you for choosing HS Nexora!']) assert.ok(receipt.whatsapp_message.includes(value));
  const liveConfig=await(await context.request.get(base+'/api/orders/config')).json();
  if(liveConfig.directUploads)assert.ok(row.uploaded_files.every(file=>file.path.startsWith('references/')));
  const file = row.uploaded_files[0]; const download = await sb.storage.from('order-references').download(file.path);
  assert.ifError(download.error); assert.equal(Buffer.from(await download.data.arrayBuffer()).equals(referenceBytes), true);
  const bucket = await sb.storage.getBucket('order-references'); assert.ifError(bucket.error); assert.equal(bucket.data.public, false);
  const anonymousRows = await anon.from('orders').select('*').eq('order_id', row.order_id); assert.ok(anonymousRows.error || !anonymousRows.data?.length);
  const anonymousInsert = await anon.from('orders').insert({ ...row, order_id: row.order_id + '-ANON-PROBE' }); assert.ok(anonymousInsert.error);
  const anonymousDownload = await anon.storage.from('order-references').download(file.path); assert.ok(anonymousDownload.error);
  const publicUrl = sb.storage.from('order-references').getPublicUrl(file.path).data.publicUrl;
  const publicFetch = await fetch(publicUrl); assert.ok(!publicFetch.ok);
  const signed = await sb.storage.from('order-references').createSignedUrl(file.path, 60); assert.ifError(signed.error);
  assert.equal((await fetch(signed.data.signedUrl)).ok, true);
  const again = await context.request.post(base + '/api/orders', { multipart: { payload: submitted.payload, token: submitted.token, fileKinds: '[]' } });
  assert.equal(again.status(), 200); assert.equal((await again.json()).order_id, row.order_id);
  const count = await sb.from('orders').select('order_id', { count: 'exact' }).eq('client_request_id', payload.client_request_id);
  assert.ifError(count.error); assert.equal(count.count, 1);
  await page.screenshot({ path: resolve(outputDir, 'live-order-confirmation.png'), fullPage: true });
  Object.assign(results, { passed: true, vercelDirectUploadsVerified:!!liveConfig.directUploads, privateReferenceBytes:referenceBytes.length, testOrderId: row.order_id, sevenSectionsVerified: true, exactHexAndFontsVerified: true, privateFileRoundTrip: true, anonymousReadWriteAndDownloadBlocked: true, signedFileAccessVerified: true, duplicateSubmitPrevented: true, retryReturnsSameOrder: true, directRouteRefresh: true, whatsappNavigationAfterDatabaseResponse: true, whatsappDestination: '919487315766', messageEncodingVerified: true });
  console.log(JSON.stringify(results, null, 2));
} finally {
  try {
    if (!row && submitted) {
      const lookup = await sb.from('orders').select('*').eq('client_request_id', JSON.parse(submitted.payload).client_request_id).maybeSingle();
      if (!lookup.error) row = lookup.data;
    }
    if (row?.email === 'hsn-live-qa@example.com' && row.customer_name === 'HS Nexora Live QA — DELETE TEST') {
      const paths = row.uploaded_files.map(file => file.path);
      if (paths.length) { const removed = await sb.storage.from('order-references').remove(paths); assert.ifError(removed.error); }
      const removed = await sb.from('orders').delete().eq('order_id', row.order_id).eq('client_request_id', row.client_request_id); assert.ifError(removed.error);
      results.testArtifactsRemoved = true;
    }
    await writeFile(resolve(outputDir, 'live-order-results.json'), JSON.stringify(results, null, 2));
  } finally { await browser.close(); }
}
