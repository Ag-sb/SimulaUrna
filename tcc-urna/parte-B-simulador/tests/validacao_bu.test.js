const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const {webcrypto} = require("node:crypto");
const {TextEncoder} = require("node:util");
const path = require("node:path");

const base = path.resolve(__dirname, "..");
const assinaturaJs = fs.readFileSync(path.join(__dirname, "../../parte-A-assinatura/assinatura.js"), "utf8");
const boletimJs = fs.readFileSync(path.join(base, "js/boletim.js"), "utf8");
const totalizacaoJs = fs.readFileSync(path.join(base, "js/totalizacao.js"), "utf8");
const corpoValido = [
  "BOLETIM DE URNA (SIMULADO)", "Seção: 1", "11: 0", "45: 0", "67: 1",
  "76: 0", "88: 0", "BRANCO: 0", "NULO: 0", "TOTAL: 1"
].join("\n");
const casos = [];
function test(nome, executar) { casos.push({nome, executar}); }

async function ambiente({comAssinatura = true} = {}) {
  const elementos = {statusAss: {innerHTML: ""}};
  const ctx = vm.createContext({
    crypto: webcrypto,
    TextEncoder,
    Uint8Array,
    btoa,
    atob,
    document: {getElementById: id => elementos[id] || (elementos[id] = {innerHTML: ""})},
    CANDIDATOS: {"67": "A", "11": "B", "45": "C", "76": "D", "88": "E"},
    SECOES: [1, 2, 3],
    alert() {}
  });
  ctx.window = ctx;
  if (comAssinatura) vm.runInContext(assinaturaJs, ctx);
  vm.runInContext(boletimJs, ctx);
  vm.runInContext(totalizacaoJs, ctx);
  await vm.runInContext("chavesPronta", ctx);
  const hash = await vm.runInContext("sha256(input)", Object.assign(ctx, {input: corpoValido}));
  const assinatura = comAssinatura
    ? await vm.runInContext("assinar(input, chaves.chavePrivada)", Object.assign(ctx, {input: corpoValido}))
    : null;
  return {ctx, elementos, hash, assinatura};
}

async function validar(ctx, texto, hash, assinatura) {
  ctx.caso = {texto, hash, assinatura};
  return vm.runInContext("conferirBU(caso.texto, caso.hash, caso.assinatura)", ctx);
}

test("BU canônico com hash e assinatura válidos é aceito", async () => {
  const {ctx, hash, assinatura} = await ambiente();
  const r = await validar(ctx, corpoValido, hash, assinatura);
  assert.deepEqual({...r}, {estruturaOk: true, somaOk: true, hashOk: true, assOk: true, ok: true});
});

test("adulteração sem recalcular hash é rejeitada", async () => {
  const {ctx, hash, assinatura} = await ambiente();
  const r = await validar(ctx, corpoValido.replace("67: 1", "67: 2"), hash, assinatura);
  assert.equal(r.hashOk, false);
  assert.equal(r.assOk, false);
  assert.equal(r.ok, false);
});

test("cenário 3: conteúdo adulterado e hash recalculado mantém assinatura inválida", async () => {
  const {ctx, assinatura} = await ambiente();
  const alterado = corpoValido.replace("67: 1", "67: 2").replace("TOTAL: 1", "TOTAL: 2");
  ctx.input = alterado;
  const hashNovo = await vm.runInContext("sha256(input)", ctx);
  const r = await validar(ctx, alterado, hashNovo, assinatura);
  assert.equal(r.estruturaOk, true);
  assert.equal(r.somaOk, true);
  assert.equal(r.hashOk, true);
  assert.equal(r.assOk, false);
  assert.equal(r.ok, false);
});

test("módulo de assinatura ausente falha fechado mesmo com hash recalculado", async () => {
  const {ctx, hash} = await ambiente({comAssinatura: false});
  const alterado = corpoValido.replace("67: 1", "67: 2").replace("TOTAL: 1", "TOTAL: 2");
  ctx.input = alterado;
  const hashNovo = await vm.runInContext("sha256(input)", ctx);
  const r = await validar(ctx, alterado, hashNovo, null);
  assert.equal(r.hashOk, true);
  assert.equal(r.assOk, false);
  assert.equal(r.ok, false);
});

test("estrutura fora do contrato é rejeitada mesmo assinada", async () => {
  const {ctx} = await ambiente();
  const inválido = corpoValido.replace("11: 0", "99: 0");
  ctx.input = inválido;
  const hash = await vm.runInContext("sha256(input)", ctx);
  const assinatura = await vm.runInContext("assinar(input, chaves.chavePrivada)", ctx);
  const r = await validar(ctx, inválido, hash, assinatura);
  assert.equal(r.hashOk, true);
  assert.equal(r.assOk, true);
  assert.equal(r.estruturaOk, false);
  assert.equal(r.ok, false);
});

test("assinatura ausente ou verificador com erro é rejeitada", async () => {
  const {ctx, hash, assinatura} = await ambiente();
  const ausente = await validar(ctx, corpoValido, hash, "");
  assert.equal(ausente.ok, false);
  ctx.verificar = async () => { throw new Error("verificador indisponível"); };
  const falha = await validar(ctx, corpoValido, hash, assinatura);
  assert.equal(falha.assOk, false);
  assert.equal(falha.ok, false);
});

test("soma inconsistente é rejeitada", async () => {
  const {ctx} = await ambiente();
  const inválido = corpoValido.replace("TOTAL: 1", "TOTAL: 9");
  ctx.input = inválido;
  const hash = await vm.runInContext("sha256(input)", ctx);
  const assinatura = await vm.runInContext("assinar(input, chaves.chavePrivada)", ctx);
  const r = await validar(ctx, inválido, hash, assinatura);
  assert.equal(r.estruturaOk, true);
  assert.equal(r.somaOk, false);
  assert.equal(r.ok, false);
});

test("contagens fora do intervalo inteiro seguro são rejeitadas", async () => {
  const {ctx} = await ambiente();
  const inválido = corpoValido.replace("67: 1", "67: 9007199254740992").replace("TOTAL: 1", "TOTAL: 9007199254740992");
  ctx.input = inválido;
  const hash = await vm.runInContext("sha256(input)", ctx);
  const assinatura = await vm.runInContext("assinar(input, chaves.chavePrivada)", ctx);
  const r = await validar(ctx, inválido, hash, assinatura);
  assert.equal(r.estruturaOk, false);
  assert.equal(r.ok, false);
});

test("totalização soma BU íntegro e exclui BU adulterado com hash refeito", async () => {
  const {ctx, elementos, hash, assinatura} = await ambiente();
  ctx.bus = [{secao: 1, texto: corpoValido, hash, assinatura}];
  await vm.runInContext("totalizar()", ctx);
  assert.match(elementos.totais.innerHTML, /Íntegro/);
  assert.match(elementos.totais.innerHTML, /67 - A/);
  assert.match(elementos.totais.innerHTML, />1<\/td>/);

  const alterado = corpoValido.replace("67: 1", "67: 2").replace("TOTAL: 1", "TOTAL: 2");
  ctx.input = alterado;
  ctx.bus = [{secao: 1, texto: alterado, hash: await vm.runInContext("sha256(input)", ctx), assinatura}];
  await vm.runInContext("totalizar()", ctx);
  assert.match(elementos.totais.innerHTML, /REJEITADO/);
  assert.doesNotMatch(elementos.totais.innerHTML, /67 - A/);
});

test("Partido Fiscal aplica a validação e compara com o BU registrado", async () => {
  const {ctx, elementos, hash, assinatura} = await ambiente();
  ctx.bus = [{secao: 1, texto: corpoValido, hash, assinatura}];
  ctx.document.getElementById("fiscalEntrada").value =
    corpoValido + "\nHASH SHA-256: " + hash + "\nASSINATURA: " + assinatura;
  await vm.runInContext("conferirFiscal()", ctx);
  assert.match(elementos.fiscalSaida.innerHTML, /Texto idêntico ao BU registrado no sistema/);
  assert.match(elementos.fiscalSaida.innerHTML, /class='ok'>✔/);
});

test("Partido Fiscal rejeita rodapé incompleto ou com linhas extras", async () => {
  const {ctx, elementos, hash, assinatura} = await ambiente();
  ctx.bus = [{secao: 1, texto: corpoValido, hash, assinatura}];
  const campo = ctx.document.getElementById("fiscalEntrada");
  campo.value = corpoValido + "\nHASH SHA-256: " + hash + "\nASSINATURA: " + assinatura + "\nEXTRA";
  await vm.runInContext("conferirFiscal()", ctx);
  assert.match(elementos.fiscalSaida.innerHTML, /BU inválido/);
  campo.value = corpoValido + "\nHASH SHA-256: " + hash;
  await vm.runInContext("conferirFiscal()", ctx);
  assert.match(elementos.fiscalSaida.innerHTML, /BU inválido/);
});

(async () => {
  let falhas = 0;
  for (const caso of casos) {
    try {
      await caso.executar();
      console.log("✔ " + caso.nome);
    } catch (erro) {
      falhas++;
      console.error("✘ " + caso.nome + "\n  " + (erro.stack || erro));
    }
  }
  console.log(`\n${casos.length - falhas}/${casos.length} testes passaram.`);
  if (falhas) process.exitCode = 1;
})();
