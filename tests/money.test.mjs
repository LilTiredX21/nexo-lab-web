import test from "node:test";
import assert from "node:assert/strict";
import { parseCost, ratio, regionOf } from "../src/lib/money.ts";
test("agrupación de miles y moneda", () => {
  for (const n of ["650000", "650.000", "650,000", "COP $650 000"])
    assert.equal(parseCost(n), 650000);
  for (const n of ["1.234,56", "1,234.56", "$ 1234.56"])
    assert.equal(parseCost(n), 1234.56);
  assert.equal(ratio(["650,000", "2,400,000", "2350000"]), 130);
});
test("rechaza valores incompletos y ambiguos", () => {
  for (const n of [
    "",
    "0",
    "-32",
    "1,234,56",
    "00,000",
    "3.4.5",
    "6.000,",
    "12 USD - 15",
    "12abc",
    "2e5",
    "0.123",
  ])
    assert.equal(parseCost(n), null, n);
  assert.equal(ratio(["500", "", "999"]), null);
  assert.equal(regionOf("constructor"), "CO");
});
test("evita sumar otra divisa", () => {
  assert.equal(parseCost("USD 200", "CO"), null);
  assert.equal(parseCost("MXN 99", "MX"), 99);
});

test("euros en España", () => {
  assert.equal(regionOf("ES"), "ES");
  assert.equal(parseCost("898,99 €", "ES"), 898.99);
  assert.equal(parseCost("EUR 1.299,00", "ES"), 1299);
  assert.equal(parseCost("$800", "ES"), null);
  assert.equal(parseCost("800 €", "MX"), null);
});
