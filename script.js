"use strict";
// Two ways to read the page: with the names, or with a label in place of each one.
{
  const names = [...document.querySelectorAll("[data-kind]")].map((node) => ({ node, name: node.textContent }));
  const labels = new Map(); // "NAME Luca Formica" -> "[NAME_1]": the same name always gets the same label
  const count = {};
  for (const { node, name } of names) {
    const kind = node.dataset.kind;
    const key = `${kind} ${name}`;
    if (!labels.has(key)) {
      count[kind] = (count[kind] ?? 0) + 1;
      labels.set(key, `[${kind}_${count[kind]}]`);
    }
  }

  const me = document.getElementById("read-me");
  const ai = document.getElementById("read-ai");
  const title = document.title;

  const readAs = (masked) => {
    document.documentElement.classList.toggle("masked", masked);
    me.setAttribute("aria-pressed", String(!masked));
    ai.setAttribute("aria-pressed", String(masked));
    for (const { node, name } of names) {
      node.textContent = masked ? labels.get(`${node.dataset.kind} ${name}`) : name;
    }
    document.title = masked ? title.replace("Luca Formica", labels.get("NAME Luca Formica")) : title;
    document.querySelector(".notice").hidden = !masked;
    document.getElementById("said").textContent = masked
      ? `${labels.size} names are now labels.`
      : "The names are back.";
  };

  me.addEventListener("click", () => readAs(false));
  ai.addEventListener("click", () => readAs(true));
  document.getElementById("try").addEventListener("click", () => readAs(true));
  for (const node of document.querySelectorAll(".switch, .hint")) node.hidden = false;
}

// The small thread in the bar: the needle comes down, ties a knot and points at the switch.
{
  const press = document.querySelector(".press");
  const line = document.getElementById("pull");
  const [shade, wool, twist, tip] = press.querySelectorAll(".shade, .wool, .twist, .tip");
  const narrow = matchMedia("(max-width: 640px)"); // there the thread takes a shorter way
  const wide = line.getAttribute("d");
  let length;
  let part = 0; // how much of the thread has come down, from 0 to 1

  const tie = () => {
    const done = part * length;
    const end = line.getPointAtLength(done);
    const back = line.getPointAtLength(done - 1);
    shade.style.strokeDasharray = wool.style.strokeDasharray = `${done} 999`;
    twist.style.strokeDasharray = `${"2 8 ".repeat(done / 10)}0 999`;
    tip.setAttribute("transform", `translate(${end.x} ${end.y}) rotate(${(Math.atan2(end.y - back.y, end.x - back.x) * 180) / Math.PI - 90})`);
  };
  const fit = () => {
    line.setAttribute("d", narrow.matches ? line.dataset.narrow : wide);
    length = line.getTotalLength();
    tie();
  };

  let start;
  const step = (now) => {
    start ??= now + 500;
    const time = Math.min(1, Math.max(0, (now - start) / 2200));
    part = time < 0.5 ? 2 * time ** 2 : 1 - 2 * (1 - time) ** 2;
    tie();
    if (time < 1) requestAnimationFrame(step);
    else press.classList.add("tied");
  };
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) part = 1;
  else requestAnimationFrame(step);
  fit();
  narrow.addEventListener("change", fit); // a phone that turns on its side
}

// The red thread: it leaves the handkerchief, ties a knot at every stop and stays open at the end.
{
  const main = document.querySelector("main");
  const yarn = document.querySelector(".yarn");
  const strand = yarn.querySelector(".strand");
  const cut = document.getElementById("cut");
  const needle = yarn.querySelector(".needle");
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  let route = []; // points of the thread, from the first to the last: { x, y, low, tying, angle }

  const at = (node) => {
    const box = node.getBoundingClientRect();
    const from = main.getBoundingClientRect();
    return { x: box.left + box.width / 2 - from.left, y: box.top + box.height / 2 - from.top };
  };

  const draw = () => {
    const size = innerWidth > 900 ? 1.15 : 0.72;
    const start = at(document.getElementById("tail"));
    let path = `M${start.x} ${start.y}`;
    let over = "";
    let { x, y } = start;
    const go = (toX, toY) => {
      const pull = (toY - y) * 0.45;
      path += `C${x} ${y + pull} ${toX} ${toY - pull} ${toX} ${toY}`;
      [x, y] = [toX, toY];
    };
    const n = (value) => value * size;
    const ties = [];
    for (const knot of document.querySelectorAll(".knot")) {
      const place = at(knot);
      ties.push(place.y);
      go(place.x, place.y - n(30));
      path += `c0 ${n(18)} ${n(24)} ${n(10)} ${n(24)} ${n(30)}s${n(-48)} ${n(20)} ${n(-48)} 0s${n(24)} ${n(-18)} ${n(24)} ${n(4)}v${n(30)}`;
      over += `M${place.x} ${place.y + n(4)}v${n(24)}`;
      y = place.y + n(34);
    }
    // The next knot is not tied yet: a loose loop, and the needle.
    if (innerWidth > 900) {
      const end = at(document.querySelector(".open"));
      go(end.x, end.y);
      path += `c0 ${n(60)} ${n(-110)} ${n(70)} ${n(-110)} ${n(10)}s${n(90)} ${n(-40)} ${n(150)} ${n(36)}`;
    } else {
      const wide = Math.min(1.4, (innerWidth - 100) / 290);
      const w = (value) => value * wide;
      const edge = document.querySelector(".next").getBoundingClientRect().top - main.getBoundingClientRect().top;
      go(x, edge);
      path += `c0 70 ${w(59)} 118 ${w(119)} 110s${w(60)} -80 ${w(10)} -80s${w(-60)} 90 ${w(140)} 62`;
    }
    const loose = y;

    for (const line of strand.querySelectorAll("path")) line.setAttribute("d", line.matches(".over") ? over : path);
    const line = strand.querySelector(".wool");
    const length = line.getTotalLength();
    route = [];
    let low = 0;
    for (let done = 0; done <= length; done += 8) {
      const point = line.getPointAtLength(done);
      const last = route.at(-1) ?? { x: point.x, y: point.y - 1 };
      low = Math.max(low, point.y);
      const tying = point.y > loose || ties.some((tie) => point.y > tie - n(30) && point.y < tie + n(34));
      route.push({ x: point.x, y: point.y, low, tying, angle: (Math.atan2(point.y - last.y, point.x - last.x) * 180) / Math.PI - 90 });
    }
    sew();
  };

  // The needle follows the reader; the thread behind it is already sewn. A knot is tied in one go.
  const sew = () => {
    const hero = document.querySelector(".hero").offsetHeight; // the first stretch is there from the start
    const seen = still.matches ? Infinity : Math.max(hero - 24, innerHeight * 0.66 - main.getBoundingClientRect().top);
    const bottom = scrollY + innerHeight >= document.documentElement.scrollHeight - 4;
    const point = (bottom ? null : route.find((one) => one.low >= seen && !one.tying)) ?? route.at(-1);
    const last = point === route.at(-1);
    cut.setAttribute("height", last ? 99999 : point.low + 100);
    needle.setAttribute("transform", `translate(${point.x} ${point.y}) rotate(${point.angle})`);
  };

  const soon = (work) => {
    let waiting = 0;
    return () => {
      cancelAnimationFrame(waiting);
      waiting = requestAnimationFrame(work);
    };
  };
  yarn.removeAttribute("hidden");
  new ResizeObserver(soon(draw)).observe(main);
  addEventListener("scroll", soon(sew), { passive: true });
}
