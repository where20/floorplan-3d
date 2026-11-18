const core = window.FloorplanCore.api;
const card = document.createElement("section");
card.className = "home-card structure-card";
card.innerHTML = `<h3>改造户型</h3><p class="home-detail">开启点选后，在平面图上选墙或门窗。隔墙可以沿垂直方向拖动。</p>
  <button class="btn" id="structurePick" aria-pressed="false">开启结构点选</button>
  <label class="home-seat-label" for="structureObject">墙与门窗</label><select id="structureObject"></select>
  <p class="home-detail" id="structureInfo"></p>
  <form id="structureForm"><label>移动距离 / mm<input id="structureShift" type="number" value="100" step="50" min="-3000" max="3000" required></label>
    <label id="structureWidthLabel">洞口宽度 / mm<input id="structureWidth" type="number" value="800" min="400" max="4000" step="50" required></label>
    <button class="btn primary" type="submit">应用修改</button></form>
  <div class="structure-actions"><button class="btn" id="structureDoor">加一扇门</button><button class="btn" id="structureWindow">加一扇窗</button><button class="btn danger" id="structureRemove">移除门窗</button></div>
  <p class="home-detail" id="structureStatus" role="status">改动跟随方案保存，可用撤销恢复。</p>`;
document.querySelector(".home-card").after(card);
const select = card.querySelector("#structureObject"),
  pickButton = card.querySelector("#structurePick");
const shift = card.querySelector("#structureShift"),
  width = card.querySelector("#structureWidth");
let picking = false,
  drag = null;
const svg = document.querySelector("#plan");
const selected = () => select.value.split(":");
function refresh() {
  const previous = select.value,
    plan = core.getPlan();
  const choices = plan.WALLS.map(
    (w, i) =>
      new Option(
        `墙 ${i + 1} · ${{ n: "隔墙", b: "承重墙", e: "外墙", low: "矮墙" }[w[4]] || "墙"}`,
        `WALLS:${i}`,
      ),
  );
  for (const [kind, label] of [
    ["DOORS", "门"],
    ["WINS", "窗"],
    ["SLIDES", "推拉门"],
  ])
    choices.push(
      ...plan[kind].map(
        (o, i) =>
          new Option(
            `${label} ${i + 1}${o.name ? " · " + o.name : ""}`,
            `${kind}:${i}`,
          ),
      ),
    );
  select.replaceChildren(...choices);
  if (choices.some((o) => o.value === previous)) select.value = previous;
  updateControls();
}
function updateControls() {
  const [kind, index] = selected(),
    value = core.getPlan()[kind]?.[+index];
  const wall = kind === "WALLS";
  const rect = wall || kind === 'WINS' ? value : value?.rect;
  card.querySelector('#structureInfo').textContent = rect ? `${wall ? '墙长' : '洞口宽'} ${Math.max(rect[2]-rect[0],rect[3]-rect[1])} mm · ${wall ? '厚度' : '墙厚'} ${Math.min(rect[2]-rect[0],rect[3]-rect[1])} mm` : '';

  card.querySelector("#structureWidthLabel").hidden = wall;
  width.required = !wall;
  card.querySelector("#structureDoor").disabled = !wall;
  card.querySelector("#structureWindow").disabled = !wall;
  card.querySelector("#structureRemove").disabled = wall;
  card.querySelector('[type="submit"]').disabled = wall && value?.[4] !== "n";
  if (!wall && value) {
    const rect = kind === "WINS" ? value : value.rect;
    width.value = Math.max(rect[2] - rect[0], rect[3] - rect[1]);
  }
  svg
    .querySelectorAll(".structure-selected")
    .forEach((el) => el.classList.remove("structure-selected"));
  const selector = wall
    ? `[data-wall="w${index}"]`
    : `[data-opening="${kind}:${index}"]`;
  if (picking) svg.querySelector(selector)?.classList.add("structure-selected");
}
function report(action) {
  try {
    action();
    card.querySelector("#structureStatus").textContent =
      "已更新户型。切到 3D 看看，也可以撤销这次修改。";
  } catch (error) {
    card.querySelector("#structureStatus").textContent = error.message;
    core.toast(error.message);
  }
}
pickButton.onclick = async () => {
  picking = !picking;
  pickButton.setAttribute("aria-pressed", String(picking));
  pickButton.textContent = picking ? "结束结构点选" : "开启结构点选";
  svg.classList.toggle("structure-picking", picking);
  if (picking) await core.setView("2d");
  updateControls();
};
select.onchange = updateControls;
card.querySelector("form").onsubmit = (e) => {
  e.preventDefault();
  const [kind, index] = selected();
  report(() =>
    kind === "WALLS"
      ? core.movePartition("w" + index, Number(shift.value))
      : core.updateOpening(kind, +index, {
          shift: Number(shift.value),
          width: Number(width.value),
        }),
  );
};
for (const [id, kind, size] of [
  ["structureDoor", "DOORS", 800],
  ["structureWindow", "WINS", 1000],
])
  card.querySelector("#" + id).onclick = () => {
    const [, index] = selected();
    report(() => core.addOpening("w" + index, kind, size));
  };
card.querySelector("#structureRemove").onclick = () => {
  const [kind, index] = selected();
  report(() => core.updateOpening(kind, +index, { remove: true }));
};
svg.addEventListener(
  "pointerdown",
  (e) => {
    if (!picking || !e.isPrimary || e.button > 0) return;
    const wall = e.target.closest("[data-wall]"),
      opening = e.target.closest("[data-opening]");
    if (!wall && !opening) return;
    e.stopImmediatePropagation();
    svg.setPointerCapture(e.pointerId);
    select.value = wall
      ? `WALLS:${wall.dataset.wall.slice(1)}`
      : opening.dataset.opening;
    updateControls();
    if (wall && core.getPlan().WALLS[+wall.dataset.wall.slice(1)][4] === "n") {
      const point = new DOMPoint(e.clientX, e.clientY).matrixTransform(
        svg.getScreenCTM().inverse(),
      );
      drag = {
        id: wall.dataset.wall,
        pid: e.pointerId,
        x: point.x,
        y: point.y,
      };
    }
  },
  true,
);
svg.addEventListener(
  "pointerup",
  (e) => {
    if (!picking || !svg.hasPointerCapture(e.pointerId)) return;
    e.stopImmediatePropagation();
    svg.releasePointerCapture(e.pointerId);
    if (!drag || drag.pid !== e.pointerId) return;
    const point = new DOMPoint(e.clientX, e.clientY).matrixTransform(
      svg.getScreenCTM().inverse(),
    );
    const w = core.getPlan().WALLS[+drag.id.slice(1)],
      horizontal = w[2] - w[0] > w[3] - w[1];
    const delta =
        Math.round((horizontal ? point.y - drag.y : point.x - drag.x) / 10) *
        10,
      id = drag.id;
    drag = null;
    if (Math.abs(delta) >= 10) report(() => core.movePartition(id, delta));
  },
  true,
);
svg.addEventListener(
  "pointermove",
  (e) => {
    if (!drag) return;
    e.stopImmediatePropagation();
    const point = new DOMPoint(e.clientX, e.clientY).matrixTransform(
      svg.getScreenCTM().inverse(),
    );
    const w = core.getPlan().WALLS[+drag.id.slice(1)],
      horizontal = w[2] - w[0] > w[3] - w[1];
    card.querySelector("#structureStatus").textContent =
      `松手移动 ${Math.round((horizontal ? point.y - drag.y : point.x - drag.x) / 10) * 10} mm`;
  },
  true,
);
svg.addEventListener(
  "pointercancel",
  () => {
    drag = null;
  },
  true,
);
window.addEventListener("floorplan:change", refresh);
refresh();
