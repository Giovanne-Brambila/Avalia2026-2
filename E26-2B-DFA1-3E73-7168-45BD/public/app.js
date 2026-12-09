const HORAS = Array.from({ length: 14 }, (_, i) => i + 8); // 08:00 a 21:00
const $ = (id) => document.getElementById(id);
let usuario = null;

function agoraSP() {
  const [data, h] = new Date().toLocaleString("sv-SE", { timeZone: "America/Sao_Paulo" }).split(" ");
  return { data, hora: Number(h.slice(0, 2)) };
}

async function api(url, opts) {
  const r = await fetch(url, opts);
  const d = r.status === 204 ? {} : await r.json().catch(() => ({}));
  return { ok: r.ok, d };
}

function aviso(texto, erro) {
  const el = $("mensagem");
  el.textContent = texto;
  el.className = erro ? "erro" : "ok";
}

async function carregarGrade() {
  const data = $("dia").value;
  const head = $("gradeHead"), body = $("gradeBody");
  head.replaceChildren();
  body.replaceChildren();
  if (!usuario || !data) return;

  const [rs, rr] = await Promise.all([api("/api/salas"), api("/api/reservas?data=" + data)]);
  if (!rs.ok || !rr.ok) return aviso(rr.d.erro || rs.d.erro || "Não foi possível carregar a grade.", true);

  const ocupadas = new Map(rr.d.reservas.map((r) => [r.sala_id + "-" + r.hora_inicio, r]));
  const agora = agoraSP();

  const cab = document.createElement("tr");
  cab.appendChild(document.createElement("th"));
  rs.d.salas.forEach((s) => {
    const th = document.createElement("th");
    th.textContent = s.nome;
    cab.appendChild(th);
  });
  head.appendChild(cab);

  HORAS.forEach((h) => {
    const tr = document.createElement("tr");
    const th = document.createElement("th");
    th.textContent = String(h).padStart(2, "0") + ":00";
    tr.appendChild(th);
    rs.d.salas.forEach((s) => {
      const td = document.createElement("td");
      const b = document.createElement("button");
      b.type = "button";
      const r = ocupadas.get(s.id + "-" + h);
      const passado = data < agora.data || (data === agora.data && h <= agora.hora);
      if (r && r.minha) { b.className = "slot minha"; b.textContent = "Sua reserva"; b.onclick = () => cancelar(r.id); }
      else if (r) { b.className = "slot terceiro"; b.textContent = r.username || "Reservado"; b.disabled = true; }
      else if (passado) { b.className = "slot passado"; b.textContent = "Indisponível"; b.disabled = true; }
      else { b.className = "slot livre"; b.textContent = "Livre"; b.onclick = () => reservar(s.id, h); }
      td.appendChild(b);
      tr.appendChild(td);
    });
    body.appendChild(tr);
  });
}

async function reservar(salaId, hora) {
  const r = await api("/api/reservas", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ salaId, data: $("dia").value, hora }),
  });
  aviso(r.ok ? "Reserva confirmada!" : r.d.erro || "Erro ao reservar.", !r.ok);
  carregarGrade();
}

async function cancelar(id) {
  const r = await api("/api/reservas?id=" + id, { method: "DELETE" });
  aviso(r.ok ? "Reserva cancelada." : r.d.erro || "Erro ao cancelar.", !r.ok);
  carregarGrade();
}

async function iniciar() {
  const dia = $("dia");
  dia.value = agoraSP().data;
  dia.min = dia.value;
  dia.addEventListener("change", carregarGrade);
  $("sairBtn").addEventListener("click", async () => {
    await api("/api/me", { method: "DELETE" });
    location.href = "/";
  });

  const erroAuth = new URLSearchParams(location.search).get("auth_error");
  if (erroAuth) aviso("Falha no login com o Discord: " + erroAuth, true);

  const me = await api("/api/me");
  if (me.ok) {
    usuario = me.d;
    $("discordUserText").textContent = "Discord: " + usuario.username;
    $("discordLoginLink").removeAttribute("href");
    $("sairBtn").hidden = false;
    carregarGrade();
  } else if (!erroAuth) {
    aviso("Entre com o Discord para ver a grade e fazer reservas.", false);
  }
}

iniciar();
