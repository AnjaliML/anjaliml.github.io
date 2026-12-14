(() => {
  "use strict";
  const get = id => document.getElementById(id);
  const svg = (node, tag, attrs, label) => {
    const child = document.createElementNS("http://www.w3.org/2000/svg", tag);
    for (const [key, value] of Object.entries(attrs)) child.setAttribute(key, value);
    if (label !== undefined) child.textContent = label;
    node.append(child);
    return child;
  };

  const map = get("map");
  // Equal scales for both embedding dimensions. The shapes match the key.
  const marks = [
    "M-3 0a3 3 0 1 0 6 0a3 3 0 1 0-6 0", "M-3-3h6v6h-6Z",
    "M0-4L4 3H-4Z", "M0-4L4 0L0 4L-4 0Z", "M-1-4h2v3h3v2h-3v3h-2v-3h-3v-2h3Z"
  ];
  for (const [x, y, group] of points) {
    svg(map, "path", {
      d: marks[group], class: "g" + group, transform: "translate(" + (135 + x * 3.42) + " " + (96 - y * 3.42) + ")"
    });
  }
  const legend = get("legend");
  const buttons = [];
  const introduction = get("profile").textContent;
  function highlight(index) {
    buttons.forEach((button, i) => button.setAttribute("aria-pressed", String(i === index)));
    for (const point of map.children) {
      point.classList.toggle("faint", index !== groups.length && !point.classList.contains("g" + index));
    }
    if (index === groups.length) {
      get("profile").textContent = introduction;
    } else {
      const [name, count, orders, days] = groups[index];
      get("profile").textContent = name + " (" + count + " of 2,400 customers). Median of " +
        orders + " orders per customer and " + days + " days since the last purchase.";
    }
  }
  [...groups.map(g => g[0]), "All groups"].forEach((name, i) => {
    const button = document.createElement("button");
    if (i < groups.length) {
      const symbol = svg(button, "svg", { viewBox: "-5 -5 10 10", "aria-hidden": true });
      svg(symbol, "path", { d: marks[i], class: "g" + i });
    }
    button.append(name);
    button.addEventListener("click", () => highlight(i));
    buttons.push(button);
    legend.append(button);
  });
  highlight(groups.length);

  const lines = get("lines");
  const x = pct => 31 + (pct - 1) * 358 / 29;
  const y = hits => 124 - hits * 0.76;
  for (const n of [0, 50, 100, 150]) {
    svg(lines, "line", { x1: 31, x2: 389, y1: y(n), y2: y(n), class: "grid" });
    svg(lines, "text", { x: 25, y: y(n) + 4, "text-anchor": "end" }, n);
  }
  for (const pct of [1, 10, 20, 30]) {
    svg(lines, "text", { x: x(pct), y: 143, "text-anchor": "middle" }, pct + "%");
  }
  const guide = svg(lines, "line", { y1: 6, y2: 124, class: "guide" });
  const markers = [2, 3].map((index, i) => {
    const series = i ? "quota" : "pool";
    const coords = budgets.map(row => x(row[0]) + "," + y(row[index]));
    svg(lines, "polyline", { points: coords.join(" "), class: series });
    return svg(lines, "circle", { r: 4.6, class: series });
  });
  const slider = get("budget");
  function update() {
    const [pct, k, pooled, byModule] = budgets[slider.valueAsNumber - 1];
    const count = k.toLocaleString("en-GB");
    get("pct").textContent = pct + "%";
    slider.setAttribute("aria-valuetext", pct + "% of learners, " + count + " places");
    get("pool").textContent = pooled;
    get("quota").textContent = byModule;
    guide.setAttribute("x1", x(pct));
    guide.setAttribute("x2", x(pct));
    markers.forEach((marker, i) => {
      marker.setAttribute("cx", x(pct));
      marker.setAttribute("cy", y(i ? byModule : pooled));
    });
    get("comparison").textContent = "With " + count + " places, the pooled list included " +
      pooled + " of the 252 learners who later withdrew. Sharing places by module size included " + byModule + ".";
  }
  slider.addEventListener("input", update);
  update();
  document.querySelectorAll(".interactive").forEach(panel => { panel.hidden = false; });
})();
