// ===== totalizacao.js : apuração, adulteração e modo partido fiscal =====

const REGEX_LINHA_VOTO = /^(\d{2}|BRANCO|NULO): (0|[1-9]\d*)$/;

// Validação única usada pela totalização e pelo Partido Fiscal.
async function conferirBU(texto, hash, assinatura) {
  const linhas = typeof texto === "string" ? texto.split("\n") : [];
  const opcoes = [...Object.keys(CANDIDATOS), "BRANCO", "NULO"];
  const secao = (linhas[1] || "").match(/^Seção: ([1-9]\d*)$/);
  const votosOk = opcoes.every((opcao, i) => {
    const m = (linhas[i + 2] || "").match(/^([^:]+): (0|[1-9]\d*)$/);
    return !!m && m[1] === opcao && Number.isSafeInteger(Number(m[2]));
  });
  const total = (linhas[linhas.length - 1] || "").match(/^TOTAL: (0|[1-9]\d*)$/);
  const estruturaOk = linhas.length === opcoes.length + 3
    && linhas[0] === "BOLETIM DE URNA (SIMULADO)"
    && !!secao && SECOES.map(String).includes(secao[1])
    && votosOk && !!total && Number.isSafeInteger(Number(total[1]));
  let hashOk = false;
  try {
    hashOk = typeof hash === "string" && /^[0-9a-f]{64}$/.test(hash)
      && await sha256(texto) === hash;
  } catch (e) { hashOk = false; }
  let assOk = false;
  if (ASSINATURA_ATIVA && typeof assinatura === "string" && assinatura.length) {
    try {
      await chavesPronta;
      assOk = !!chaves && await verificar(texto, assinatura, chaves.chavePublica);
    } catch (e) { assOk = false; }
  }
  const somaOk = estruturaOk && somaConfere(texto);
  return {estruturaOk, somaOk, hashOk, assOk, ok: estruturaOk && somaOk && hashOk && assOk};
}

function somaConfere(corpo) {
  let soma = 0, total = null;
  corpo.split("\n").forEach(l => {
    const m = l.match(REGEX_LINHA_VOTO);
    if (m) soma += Number(m[2]);
    const t = l.match(/^TOTAL: (\d+)$/);
    if (t) total = Number(t[1]);
  });
  return total !== null && soma === total;
}

// ---------- TOTALIZAÇÃO ----------
async function totalizar() {
  if (!bus.length) return alert("Encerre ao menos uma seção.");
  const soma = {};
  let html = "<table><tr><th>BU</th><th>Hash</th><th>Assinatura</th><th>Situação</th></tr>";
  for (const b of bus) {
    const r = await conferirBU(b.texto, b.hash, b.assinatura);
    const cel = ok => "<td class='" + (ok ? "ok'>✔" : "erro'>✘") + "</td>";
    html += "<tr><td>Seção " + b.secao + "</td>" + cel(r.hashOk) +
            (ASSINATURA_ATIVA ? cel(r.assOk) : "<td>—</td>") +
            "<td class='" + (r.ok ? "ok'>Íntegro" : "erro'>REJEITADO (fora da soma)") + "</td></tr>";
    if (!r.ok) continue; // BU adulterado não entra na soma
    b.texto.split("\n").forEach(l => {
      const m = l.match(REGEX_LINHA_VOTO);
      if (m) soma[m[1]] = (soma[m[1]] || 0) + Number(m[2]);
    });
  }
  html += "</table><h2 style='margin-top:12px'>Resultado</h2><table>";
  Object.keys(soma).forEach(k =>
    html += "<tr><td>" + (CANDIDATOS[k] ? k + " - " + CANDIDATOS[k] : k) + "</td><td>" + soma[k] + "</td></tr>");
  document.getElementById("totais").innerHTML = html + "</table>";
}

// Altera o texto do primeiro BU SEM recalcular hash nem assinatura: a conferência detecta.
function adulterar() {
  if (!bus.length) return alert("Gere um BU primeiro.");
  bus[0].texto = bus[0].texto.replace(/(45: )(\d+)/, (m, a, n) => a + (Number(n) + 100));
  renderBUs();
  alert("BU da seção " + bus[0].secao + " adulterado. Clique em 'Totalizar' para ver a detecção.");
}

// Cenário 3 do orientador: conteúdo alterado, hash recalculado, assinatura original.
async function adulterarRecalculandoHash() {
  if (!bus.length) return alert("Gere um BU primeiro.");
  const corpo = bus[0].texto
    .replace(/(45: )([0-9]+)/, (m, a, n) => a + (Number(n) + 100))
    .replace(/(TOTAL: )([0-9]+)/, (m, a, n) => a + (Number(n) + 100));
  bus[0].texto = corpo;
  bus[0].hash = await sha256(corpo);
  renderBUs();
  alert("Conteúdo adulterado e hash recalculado. A assinatura original foi mantida; totalize para conferir.");
}

// ---------- MODO PARTIDO FISCAL ----------
// O fiscal cola o BU impresso; o sistema confere com o BU que está registrado.
async function conferirFiscal() {
  const saida = document.getElementById("fiscalSaida");
  const linhas = document.getElementById("fiscalEntrada").value
    .replace(/\r/g, "").trim().split("\n");
  const iH = linhas.findIndex(l => l.startsWith("HASH SHA-256:"));
  if (iH < 1 || iH !== linhas.length - 2 || !/^ASSINATURA: .+$/.test(linhas[iH + 1] || "")) {
    saida.innerHTML = "<span class='erro'>BU inválido: corpo e rodapé devem conter exatamente as linhas HASH SHA-256 e ASSINATURA.</span>";
    return;
  }

  const corpo = linhas.slice(0, iH).join("\n");
  const hashInf = linhas[iH].slice("HASH SHA-256:".length).trim();
  const assInf = linhas[iH + 1].slice("ASSINATURA:".length).trim();
  const assValida = assInf && assInf !== NAO_ASSINADO ? assInf : null;
  const secao = (corpo.match(/^Seção: (\d+)$/m) || [])[1];
  const registrado = bus.find(b => String(b.secao) === secao);

  const r = await conferirBU(corpo, hashInf, assValida);
  const itens = [
    ["Estrutura e identificadores válidos", r.estruturaOk],
    ["Soma das linhas = TOTAL", r.somaOk],
    ["Hash do papel confere com o texto", r.hashOk],
    ["Assinatura digital válida", ASSINATURA_ATIVA ? r.assOk : null],
    ["Texto idêntico ao BU registrado no sistema", registrado ? registrado.texto === corpo : false]
  ];
  saida.innerHTML = "<table>" + itens.map(([nome, ok]) =>
    "<tr><td>" + nome + "</td><td class='" + (ok === null ? "'>n/a" : ok ? "ok'>✔" : "erro'>✘") + "</td></tr>").join("") + "</table>" +
    (registrado ? "" : "<p class='erro'>Seção " + (secao || "?") + " não encontrada entre os BUs registrados.</p>");
}

if (typeof module !== "undefined") module.exports = {conferirBU, somaConfere};
