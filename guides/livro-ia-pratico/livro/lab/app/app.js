// Front-end sem framework. Regra: texto vindo da IA entra na página SÓ com textContent,
// nunca interpretado como HTML, porque a saída de um modelo é conteúdo não confiável.
const $ = (id) => document.getElementById(id);
const TONS = ["suspense", "terror", "ficção científica", "fantasia", "humor", "drama"];
TONS.forEach((t) => { const o = document.createElement("option"); o.value = t; o.textContent = t; $("tom").append(o); });

fetch("/api/saude").then((r) => r.json()).then((s) => {
  const nomes = s.provedores.map((p) => `${p.nome}${p.local ? " (local)" : " (nuvem)"}`).join(" → ");
  $("estado").textContent = nomes ? `Provedores: ${nomes}` : "Nenhum provedor configurado.";
  if (s.avisos.length) $("estado").textContent += ` | ${s.avisos.join("; ")}`;
  $("salvar").disabled = !s.salva_em;
}).catch(() => { $("estado").textContent = "Não consegui falar com o servidor."; });

$("form").addEventListener("submit", async (ev) => {
  ev.preventDefault();
  $("gerar").disabled = true;
  $("mensagem").className = "";
  $("mensagem").textContent = "Gerando... (modelos locais podem levar minutos)";
  $("resultado").hidden = true;
  try {
    const r = await fetch("/api/historia", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ titulo: $("titulo").value, ideia: $("ideia").value, tom: $("tom").value,
                             privado: $("privado").checked, salvar: $("salvar").checked }),
    });
    const d = await r.json();
    if (!r.ok) {
      $("mensagem").className = "erro";
      $("mensagem").textContent = d.erro + (d.falhas ? " — " + d.falhas.map((f) => `${f.provedor}: ${f.erro}`).join("; ") : "");
      return;
    }
    $("resultado").textContent = d.texto;
    $("resultado").hidden = false;
    const extra = [`Respondeu: ${d.provedor}`];
    if (d.falhas.length) extra.push(`houve falha antes: ${d.falhas.map((f) => f.provedor).join(", ")}`);
    if (d.truncada) extra.push("texto cortado pelo limite");
    if (d.salvo) extra.push(`salvo como ${d.salvo}`);
    $("mensagem").textContent = extra.join(" | ");
  } catch (e) {
    $("mensagem").className = "erro";
    $("mensagem").textContent = "Falha de conexão com o servidor.";
  } finally {
    $("gerar").disabled = false;
  }
});
