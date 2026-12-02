'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const invoice = require('../lib/invoice');
const pricing = require('../lib/pricing');

function item(name, price, qty, hsn) {
  return { name, sku: name.toUpperCase().replace(/ /g, '-'), price, qty, hsn, gstRate: undefined };
}

function evaluate(id, items, coupon) {
  const order = { id, items, coupon };
  return {
    invoice: invoice.computeInvoiceFigures(order),
    checkout: pricing.computeTotals(items, coupon)
  };
}

test('invoice uses 5% and 12% HSN slabs for order #1001', () => {
  const { invoice: figures, checkout } = evaluate(1001, [
    item('Rice', 640, 1, '1006'),
    item('Ghee', 450, 1, '0405')
  ], '');

  assert.deepEqual(figures, {
    subtotal: 1090,
    discount: 0,
    tax: 86,
    cgst: 43,
    sgst: 43,
    total: 1176,
    rows: [
      { name: 'Rice', sku: 'RICE', hsn: '1006', qty: 1, price: 640, gstPercent: 5, line: 640, lineTax: 32 },
      { name: 'Ghee', sku: 'GHEE', hsn: '0405', qty: 1, price: 450, gstPercent: 12, line: 450, lineTax: 54 }
    ]
  });
  assert.deepEqual({ subtotal: checkout.subtotal, discount: checkout.discount, tax: checkout.tax, total: checkout.total },
    { subtotal: 1090, discount: 0, tax: 86, total: 1176 });
});

test('invoice uses the checkout SAVE10 discount and post-discount GST for order #1002', () => {
  const { invoice: figures, checkout } = evaluate(1002, [
    item('Packaged Tea', 140, 5, '0902')
  ], 'SAVE10');

  assert.deepEqual(figures, {
    subtotal: 700,
    discount: 70,
    tax: 113.4,
    cgst: 56.7,
    sgst: 56.7,
    total: 743.4,
    rows: [
      { name: 'Packaged Tea', sku: 'PACKAGED-TEA', hsn: '0902', qty: 5, price: 140, gstPercent: 18, line: 700, lineTax: 113.4 }
    ]
  });
  assert.deepEqual({ subtotal: checkout.subtotal, discount: checkout.discount, tax: checkout.tax, total: checkout.total },
    { subtotal: 700, discount: 70, tax: 113.4, total: 743.4 });
});

test('invoice applies the capped SAVE10 discount before HSN GST for order #1004', () => {
  const { invoice: figures, checkout } = evaluate(1004, [
    item('Rice', 640, 3, '1006'),
    item('Packaged Tea', 160, 2, '0902')
  ], 'SAVE10');

  assert.deepEqual(figures, {
    subtotal: 2240,
    discount: 150,
    tax: 143.31,
    cgst: 71.66,
    sgst: 71.65,
    total: 2233.31,
    rows: [
      { name: 'Rice', sku: 'RICE', hsn: '1006', qty: 3, price: 640, gstPercent: 5, line: 1920, lineTax: 89.57 },
      { name: 'Packaged Tea', sku: 'PACKAGED-TEA', hsn: '0902', qty: 2, price: 160, gstPercent: 18, line: 320, lineTax: 53.74 }
    ]
  });
  assert.deepEqual({ subtotal: checkout.subtotal, discount: checkout.discount, tax: checkout.tax, total: checkout.total },
    { subtotal: 2240, discount: 150, tax: 143.31, total: 2233.31 });
});

test('CURRENT BEHAVIOUR: order #1008 all-18% lines without a coupon match checkout totals', () => {
  const { invoice: figures, checkout } = evaluate(1008, [
    item('Packaged Tea', 140, 2, '0902'),
    item('Coffee', 200, 1, '0901')
  ], '');

  assert.deepEqual(figures, {
    subtotal: 480,
    discount: 0,
    tax: 86.4,
    cgst: 43.2,
    sgst: 43.2,
    total: 566.4,
    rows: [
      { name: 'Packaged Tea', sku: 'PACKAGED-TEA', hsn: '0902', qty: 2, price: 140, gstPercent: 18, line: 280, lineTax: 50.4 },
      { name: 'Coffee', sku: 'COFFEE', hsn: '0901', qty: 1, price: 200, gstPercent: 18, line: 200, lineTax: 36 }
    ]
  });
  assert.deepEqual({ subtotal: checkout.subtotal, discount: checkout.discount, tax: checkout.tax, total: checkout.total },
    { subtotal: 480, discount: 0, tax: 86.4, total: 566.4 });
});

test('invoice matches checkout for #1004 HSN GST and capped SAVE10 discount', () => {
  const { invoice: figures, checkout } = evaluate(1004, [
    item('Cold-Pressed Groundnut Oil 5L', 1120, 2, '1508')
  ], 'SAVE10');

  assert.deepEqual({
    subtotal: figures.subtotal,
    discount: figures.discount,
    tax: figures.tax,
    cgst: figures.cgst,
    sgst: figures.sgst,
    total: figures.total,
    rows: figures.rows.map(({ gstPercent, line, lineTax }) => ({ gstPercent, line, lineTax }))
  }, {
    subtotal: 2240,
    discount: 150,
    tax: 104.5,
    cgst: 52.25,
    sgst: 52.25,
    total: 2194.5,
    rows: [{ gstPercent: 5, line: 2240, lineTax: 104.5 }]
  });
  assert.deepEqual({ subtotal: checkout.subtotal, discount: checkout.discount, tax: checkout.tax, total: checkout.total },
    { subtotal: 2240, discount: 150, tax: 104.5, total: 2194.5 });
});
