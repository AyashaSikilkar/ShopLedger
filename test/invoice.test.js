var test = require('node:test');
var assert = require('node:assert').strict;
var invoice = require('../lib/invoice');
var pricing = require('../lib/pricing');

function item(id, name, hsn, price, qty, gstRate) {
  // An omitted gstRate models a saved line with only an HSN.
  return { id: id, name: name, hsn: hsn, price: price, qty: qty, gstRate: gstRate };
}

function assertFigures(actual, expected) {
  assert.deepEqual({
    subtotal: actual.subtotal,
    discount: actual.discount,
    tax: actual.tax,
    cgst: actual.cgst,
    sgst: actual.sgst,
    total: actual.total
  }, expected);
}

function assertLineGst(lines, expected) {
  assert.deepEqual(lines.map(function (line) {
    return { rate: line.gstPercent, tax: line.lineTax };
  }), expected);
}

test('CURRENT BEHAVIOUR: #1001-style invoice uses 5% and 12% HSN slabs', function () {
  var order = {
    items: [
      item(1, 'Rice', '1006', 100, 2),
      item(2, 'Ghee', '0405', 300, 1)
    ],
    coupon: ''
  };
  var printed = invoice.computeInvoiceFigures(order);
  var billed = pricing.computeTotals(order.items, order.coupon);

  assertFigures(printed, {
    subtotal: 500, discount: 0, tax: 46, cgst: 23, sgst: 23, total: 546
  });
  assertLineGst(printed.rows, [{ rate: 5, tax: 10 }, { rate: 12, tax: 36 }]);
  assertFigures(billed, {
    subtotal: 500, discount: 0, tax: 46, cgst: 23, sgst: 23, total: 546
  });
});

test('CURRENT BEHAVIOUR: #1002-style invoice applies SAVE10 before GST', function () {
  var order = {
    items: [
      item(1, 'Rice', '1006', 300, 2),
      item(2, 'Sunflower oil', '1512', 420, 1)
    ],
    coupon: 'SAVE10'
  };
  var printed = invoice.computeInvoiceFigures(order);
  var billed = pricing.computeTotals(order.items, order.coupon);

  assertFigures(printed, {
    subtotal: 1020, discount: 102, tax: 45.90, cgst: 22.95, sgst: 22.95, total: 963.90
  });
  assertLineGst(printed.rows, [{ rate: 5, tax: 27 }, { rate: 5, tax: 18.90 }]);
  assertFigures(billed, {
    subtotal: 1020, discount: 102, tax: 45.90, cgst: 22.95, sgst: 22.95, total: 963.90
  });
});

test('CURRENT BEHAVIOUR: #1004-style invoice applies the SAVE10 cap on 2240', function () {
  var order = {
    items: [item(1, 'Groundnut oil', '1508', 1120, 2)],
    coupon: 'SAVE10'
  };
  var printed = invoice.computeInvoiceFigures(order);
  var billed = pricing.computeTotals(order.items, order.coupon);

  assertFigures(printed, {
    subtotal: 2240, discount: 150, tax: 104.50, cgst: 52.25, sgst: 52.25, total: 2194.50
  });
  assertLineGst(printed.rows, [{ rate: 5, tax: 104.50 }]);
  assertFigures(billed, {
    subtotal: 2240, discount: 150, tax: 104.50, cgst: 52.25, sgst: 52.25, total: 2194.50
  });
});

test('CURRENT BEHAVIOUR: #1008-style invoice matches checkout for 18% items without a coupon', function () {
  var order = {
    items: [
      item(1, 'Tea', '0902', 100, 2, 18),
      item(2, 'Syrup', '2106', 300, 1)
    ],
    coupon: ''
  };
  var printed = invoice.computeInvoiceFigures(order);
  var billed = pricing.computeTotals(order.items, order.coupon);
  var expected = {
    subtotal: 500, discount: 0, tax: 90, cgst: 45, sgst: 45, total: 590
  };

  assertFigures(printed, expected);
  assertLineGst(printed.rows, [{ rate: 18, tax: 36 }, { rate: 18, tax: 54 }]);
  assertFigures(billed, expected);
});

test('invoice matches checkout for mixed GST slabs and a capped coupon', function () {
  var order = {
    items: [
      item(1, 'Rice', '1006', 1120, 1),
      item(2, 'Ghee', '0405', 1120, 1)
    ],
    coupon: 'SAVE10'
  };
  var billed = pricing.computeTotals(order.items, order.coupon);
  var printed = invoice.computeInvoiceFigures(order);

  var expected = {
    subtotal: 2240, discount: 150, tax: 177.65, cgst: 88.83, sgst: 88.82, total: 2267.65
  };
  assertFigures(billed, expected);
  assertFigures(printed, expected);
  assertLineGst(printed.rows, [{ rate: 5, tax: 52.25 }, { rate: 12, tax: 125.40 }]);
});
