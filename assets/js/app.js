/* ───────────────────────────────────────────────
   차트 데이터. 숫자를 고치려면 이 배열들만 바꾸면 된다.
   (C의 구조체 배열과 비슷하다고 생각하면 됨)
   본문 문장과 정적 표에도 같은 숫자가 있으니 함께 고칠 것.
   ─────────────────────────────────────────────── */
const wear = [
  { range: "0~50",    runs: 2396, fail: 52,  rate: 2.2 },
  { range: "51~100",  runs: 2271, fail: 53,  rate: 2.3 },
  { range: "101~150", runs: 2295, fail: 50,  rate: 2.2 },
  { range: "151~200", runs: 2276, fail: 66,  rate: 2.9 },
  { range: "201~253", runs: 762,  fail: 118, rate: 15.5 }
];
const f1 = [
  { model: "Random Forest",       v1: 0.637, v2: 0.871 },
  { model: "Tree",                v1: 0.699, v2: 0.851 },
  { model: "kNN",                 v1: 0.314, v2: 0.547 },
  { model: "Logistic Regression", v1: 0.323, v2: 0.377 }
];
const cm = [  // tp=적중, fn=미탐지, fp=오경보, tn=정상→정상
  { model: "Random Forest",       tp: 271, fn: 68,  fp: 12, tn: 9649, pick: true },
  { model: "Tree",                tp: 286, fn: 53,  fp: 47, tn: 9614 },
  { model: "kNN",                 tp: 138, fn: 201, fp: 28, tn: 9633 },
  { model: "Logistic Regression", tp: 88,  fn: 251, fp: 40, tn: 9621 }
];
const rank = [
  { name: "과부하 지표 Strain", rf: 0.214, ig: 0.014, derived: true },
  { name: "전력 Power",         rf: 0.188, ig: 0.020, derived: true },
  { name: "토크",               rf: 0.146, ig: 0.027 },
  { name: "회전 속도",          rf: 0.139, ig: 0.030 },
  { name: "온도 차 Temp_diff",  rf: 0.124, ig: 0.007, derived: true },
  { name: "공기 온도",          rf: 0.058, ig: 0.008 },
  { name: "공구 마모",          rf: 0.056, ig: 0.008 },
  { name: "공정 온도",          rf: 0.044, ig: 0.003 },
  { name: "제품 등급 Type",     rf: 0.015, ig: 0.001 }
];

const fmt = n => n.toLocaleString("en-US");
const $ = id => document.getElementById(id);

/* ── 공구 마모 세로 막대 (축 최대 16%) ── */
{
  const MAX = 16;
  let bars = "", labels = "", rows = "";
  for (const d of wear) {
    const hl = d.rate > 10 ? " hl" : "";
    bars += `<div class="vbar${hl}" title="${d.range}분: ${fmt(d.runs)}건 중 ${d.fail}건 고장 (${d.rate}%)">
               <span class="val">${d.rate}%</span>
               <div class="bar" style="--h:${d.rate / MAX * 100}%"></div></div>`;
    labels += `<div>${d.range}</div>`;
    rows += `<tr><td>${d.range}</td><td class="num">${fmt(d.runs)}</td><td class="num">${d.fail}</td><td class="num${hl ? " best" : ""}">${d.rate}%</td></tr>`;
  }
  bars += `<div class="avg" style="bottom:${3.39 / MAX * 100}%"><span>평균 3.4%</span></div>`;
  $("wearChart").innerHTML = bars;
  $("wearLabels").innerHTML = labels;
  $("wearTable").innerHTML = rows;
}

/* ── F1 가로 막대 (1차·2차 한 쌍씩) ── */
{
  let h = "";
  f1.forEach((d, i) => {
    if (i) h += `<div class="gap"></div>`;
    h += `<div class="lbl">${d.model}</div>
          <div class="pair">
            <div class="track" title="${d.model} 1차 F1 ${d.v1.toFixed(3)}"><div class="bar" style="--w:${d.v1 * 80}%"></div><span class="v">${d.v1.toFixed(3)}</span></div>
            <div class="track" title="${d.model} 2차 F1 ${d.v2.toFixed(3)}"><div class="bar hl" style="--w:${d.v2 * 80}%"></div><span class="v"><b>${d.v2.toFixed(3)}</b></span></div>
          </div>`;
  });
  $("f1Chart").innerHTML = h;
}

/* ── 혼동행렬 4개 ── */
{
  let c = "";
  for (const d of cm) {
    const prec = (d.tp / (d.tp + d.fp) * 100).toFixed(1);
    const rec  = (d.tp / (d.tp + d.fn) * 100).toFixed(1);
    c += `<div class="cm${d.pick ? " pick" : ""}">
      <h4>${d.model}<small>고장 탐지 ${rec}% · 경보 적중 ${prec}%</small></h4>
      <div class="cm-grid">
        <div></div><div class="h">예측: 정상</div><div class="h">예측: 고장</div>
        <div class="rh">실제 정상</div>
        <div class="cell"><b>${fmt(d.tn)}</b><span>정상</span></div>
        <div class="cell"><b>${d.fp}</b><span>오경보</span></div>
        <div class="rh">실제 고장</div>
        <div class="cell fn"><b>${d.fn}</b><span>미탐지</span></div>
        <div class="cell tp"><b>${d.tp}</b><span>적중</span></div>
      </div></div>`;
  }
  $("cmGrid").innerHTML = c;
}

/* ── 변수 중요도 가로 막대 + 표 ── */
{
  let r = "", t = "";
  for (const d of rank) {
    r += `<div class="lbl">${d.name}</div>
          <div class="track" title="${d.name}: ${d.rf.toFixed(3)}"><div class="bar${d.derived ? " hl" : ""}" style="--w:${d.rf / 0.25 * 85}%"></div><span class="v">${d.rf.toFixed(3)}</span></div>`;
    t += `<tr><td>${d.name}${d.derived ? '<span class="tag d">파생</span>' : ""}</td><td class="num">${d.rf.toFixed(3)}</td><td class="num">${d.ig.toFixed(3)}</td></tr>`;
  }
  $("rankChart").innerHTML = r;
  $("rankTable").innerHTML = t;
}

/* ── 차트가 화면에 들어오면 막대를 키운다 ── */
{
  const figs = document.querySelectorAll(".fig");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(entries => {
      for (const e of entries) if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    }, { threshold: 0.25 });
    figs.forEach(f => io.observe(f));
  } else {
    figs.forEach(f => f.classList.add("in"));
  }
}

/* ── 1차 / 2차 성능표 탭 ── */
document.querySelectorAll(".tabs").forEach(group => {
  const btns = group.querySelectorAll("button");
  btns.forEach(btn => btn.addEventListener("click", () => {
    btns.forEach(b => {
      const on = b === btn;
      b.setAttribute("aria-selected", on);
      $(b.getAttribute("aria-controls")).hidden = !on;
    });
  }));
});

/* ── 목차·상단 메뉴: 지금 읽는 섹션 강조 ── */
{
  const links = document.querySelectorAll(".toc a, .gnb a");
  const obs = new IntersectionObserver(entries => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      links.forEach(a => a.classList.toggle("on", a.getAttribute("href") === "#" + e.target.id));
    }
  }, { rootMargin: "-20% 0px -70% 0px" });
  document.querySelectorAll("main section").forEach(s => obs.observe(s));
}

/* ── 정비 기준 점검 도구 ──
   6장의 정비 기준 4가지를 입력값에 그대로 적용한다. (모델 예측이 아님) */
{
  const box = $("checker");
  const val = {};                         // 현재 입력값 (air, proc, rpm, torque, wear)
  box.querySelectorAll("input[type=range]").forEach(inp => {
    const out = box.querySelector(`output[for="${inp.id}"]`);
    const sync = () => {
      val[inp.dataset.key] = Number(inp.value);
      out.textContent = Number(inp.value).toLocaleString("en-US", { maximumFractionDigits: 1 }) + " " + inp.dataset.unit;
      update();
    };
    inp.addEventListener("input", sync);
    val[inp.dataset.key] = Number(inp.value);
    out.textContent = Number(inp.value).toLocaleString("en-US", { maximumFractionDigits: 1 }) + " " + inp.dataset.unit;
  });
  function update() {
    const power  = val.torque * val.rpm * 2 * Math.PI / 60;   // W
    const diff   = val.proc - val.air;                        // K
    const strain = val.torque * val.wear;                     // min·Nm

    const hit = [
      strain > 11000,
      val.wear > 200,
      power < 3500 || power > 9000,
      diff < 8.6 && val.rpm < 1380
    ];
    box.querySelectorAll(".hits li").forEach((li, i) => li.classList.toggle("on", hit[i]));

    $("dPower").textContent  = fmt(Math.round(power)) + " W";
    $("dDiff").textContent   = diff.toFixed(1) + " K";
    $("dStrain").textContent = fmt(Math.round(strain));

    const st = $("status");
    if (hit[0]) {
      st.className = "status alert"; st.querySelector(".s-v").textContent = "즉시 공구 교체";
    } else if (hit[2] || hit[3]) {
      st.className = "status warn";  st.querySelector(".s-v").textContent = "가공·냉각 조건 점검";
    } else if (hit[1]) {
      st.className = "status warn";  st.querySelector(".s-v").textContent = "공구 교체 예약";
    } else {
      st.className = "status ok";    st.querySelector(".s-v").textContent = "정상 운전";
    }
  }
  update();
}
