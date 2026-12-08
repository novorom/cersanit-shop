import test from "node:test"
import assert from "node:assert/strict"
import { matchesProductType, readProductTypes, withProductTypes } from "../lib/catalog-product-types.ts"

// Fixtures observed in the production catalog data (not synthetic category labels).
const tile = { product_type: "Керамогранит", name: "Плитка 508881201 Stone (Стоун) Beige 31,5х63, Azori (Азори)", material_type: "" }
const mosaic = { product_type: "Керамогранит", name: "Мозаика 588143001 Calacatta Royal (Калакатта Роял) Mosaic белый 30х30, Azori (Азори)", material_type: "Керамическая плитка" }
const glassMosaic = { product_type: "Керамогранит", name: "Xindi Blue мозаика стеклянная 30*30, Bonaparte (Бонапарт)", material_type: "" }
const porcelain = { product_type: "Керамогранит", name: "Nut (Нут) grey PG 01 керамогранит 12,5*50, Gracia Ceramica", material_type: "Керамогранит" }
const step = { product_type: "Ступень", name: "Ступень 120×30" }

test("Плитка and its legacy link surface misclassified named tile, not unrelated items", () => {
  for (const type of ["Плитка", "Керамическая плитка"]) {
    assert.equal(matchesProductType(tile, [type]), true)
    assert.equal(matchesProductType(porcelain, [type]), false)
    assert.equal(matchesProductType(mosaic, [type]), false)
  }
})

test("Мозаика surfaces named mosaics regardless of position and original material", () => {
  assert.equal(matchesProductType(mosaic, ["Мозаика"]), true)
  assert.equal(matchesProductType(glassMosaic, ["Мозаика"]), true)
  assert.equal(matchesProductType(tile, ["Мозаика"]), false)
})

test("Керамогранит and Ступень still work, including Ступени URL alias", () => {
  assert.equal(matchesProductType(porcelain, ["Керамогранит"]), true)
  assert.equal(matchesProductType(step, ["Керамогранит"]), false)
  assert.equal(matchesProductType(step, ["Ступени"]), true)
  assert.equal(matchesProductType(step, ["Ступень"]), true)
  assert.equal(matchesProductType(tile, ["Ступень"]), false)
})

test("clearing the last category removes it from the URL and restores all types", () => {
  const url = new URL("https://example.test/catalog?search=Azori")
  url.searchParams.append("product_type", "Керамическая плитка")
  assert.deepEqual(readProductTypes(url.searchParams), ["Плитка"])
  const cleared = withProductTypes(url, [])
  assert.deepEqual(readProductTypes(cleared), [])
  assert.equal(cleared.get("search"), "Azori")
  assert.equal([tile, mosaic, porcelain, step].filter((p) => matchesProductType(p, [])).length, 4)
})

test("multiple categories round-trip through the URL without duplication", () => {
  const url = new URL("https://example.test/catalog")
  const next = withProductTypes(url, ["Керамическая плитка", "Мозаика", "Плитка"])
  assert.deepEqual(readProductTypes(next), ["Плитка", "Мозаика"])
})
