import assert from "node:assert/strict"
import { getLincerPilotOffer, withLincerPilotOffer } from "./lincer-pilot-offers.ts"
import { roundOrderQuantity } from "./order-contact.ts"

const fixtures = [
  ["lincer-400345", "-sg934900ngr-30x30x08-kerama-marazzi-", "SG934900N\\GR", "УТ-00004106", 1589],
  ["lincer-400346", "-sg934900ngran-30x30x08-kerama-marazzi-", "SG934900N\\GR\\AN", "УТ-00002814", 2066],
  ["lincer-404745", "-sg23032n-20x231x07-kerama-marazzi-", "SG23032N", "00038969", 2107],
]
for (const [id, slug, article, supplierItemCode, price] of fixtures) {
  const old = { id, slug, sku: "WRONG", stock_yanino: 152.28, stock_factory: 20, price_retail: 1323, price_official: 9999, is_discount: true, name: "fixture" }
  const offer = getLincerPilotOffer(old)
  const result = withLincerPilotOffer(old)
  assert.ok(offer)
  assert.equal(offer.supplierItemCode, supplierItemCode)
  assert.equal(result.sku, article)
  assert.equal(result.price_retail, price)
  assert.equal(result.price_official, undefined)
  assert.equal(result.is_discount, false)
  assert.equal(result.stock_yanino, undefined)
  assert.equal(result.stock_factory, undefined)
  assert.equal(old.stock_yanino, 152.28)
  assert.equal(getLincerPilotOffer({ id, slug: "/stroy" }), undefined)
  if (offer.unit === "piece") {
    assert.equal(offer.availability, "by_order")
    assert.equal(result.unit, "шт.")
    assert.equal(result.pieces_per_box, 4)
    assert.equal(result.sqm_per_box, undefined)
    assert.equal(roundOrderQuantity(1, 1), 1)
    assert.equal(roundOrderQuantity(1.01, 1), 2)
  } else {
    assert.equal(offer.quantityAtSupplier, 23.535)
    assert.equal(result.unit, "м²")
    assert.equal(result.sqm_per_box, 0.76)
    assert.equal(result.pieces_per_box, 22)
    assert.equal(roundOrderQuantity(0.01, 0.76), 0.76)
    assert.equal(roundOrderQuantity(0.761, 0.76), 1.52)
  }
}
console.log("Verified three offers, quantities, packaging and no Opt stock inheritance.")
