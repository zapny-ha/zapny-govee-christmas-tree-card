// Loads the card in a minimal DOM stub and checks that it registers itself.
const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

function load() {
  const defined = {};
  class HTMLElement {}
  const sandbox = {
    HTMLElement, console: { info() {}, warn() {}, error() {} },
    customElements: { define: (n, c) => { defined[n] = c; }, get: n => defined[n] },
    localStorage: { getItem: () => null, setItem() {}, removeItem() {} },
    document: { createElement: () => ({}) },
    navigator: { language: "en" },
  };
  sandbox.window = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(fs.readFileSync(path.join(__dirname, "..", "govee-tree-card.js"), "utf8"), sandbox);
  return { defined, window: sandbox };
}

test("registers the Zapny card, the legacy alias and the editors", () => {
  const { defined } = load();
  for (const n of ["zapny-govee-christmas-tree-card", "govee-tree-card", "zapny-govee-christmas-tree-card-editor", "govee-tree-card-editor"]) {
    assert.ok(defined[n], `${n} is defined`);
  }
});

test("is listed in the card picker under the new type", () => {
  const { window } = load();
  const c = window.customCards.find(x => x.type === "zapny-govee-christmas-tree-card");
  assert.ok(c, "customCards entry exists");
  assert.strictEqual(c.name, "Zapny Govee Christmas Tree Card");
  assert.ok(c.description && "preview" in c);
  assert.ok(!window.customCards.some(x => x.type === "govee-tree-card"), "legacy type is not listed");
});

test("requires an entity", () => {
  const { defined } = load();
  const card = Object.create(defined["zapny-govee-christmas-tree-card"].prototype);
  assert.throws(() => card.setConfig({}), /entity is required/);
});

test("en and sk texts have the same keys", () => {
  const src = fs.readFileSync(path.join(__dirname, "..", "govee-tree-card.js"), "utf8");
  const block = src.match(/const I18N = (\{[\s\S]*?\n\});/)[1];
  const I18N = vm.runInNewContext("(" + block + ")");
  assert.deepStrictEqual(Object.keys(I18N.sk).sort(), Object.keys(I18N.en).sort());
});
