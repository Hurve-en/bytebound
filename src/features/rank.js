export function createRankUI({
  element,
  addAction,
  $,
  state,
  stats,
  openDialog,
  playerBlock,
  profile,
  rankRoad,
  meter,
  showStreak,
}) {
  // Original pixel insignia. Each metal, gem and symbol is painted at 1x before enlargement.
  const crestData = [
    [
      "#914034",
      "#df743c",
      "#ffbd71",
      "#ffebae",
      "#24415a",
      "#60ffa1",
      "........./.....gggw/.....ggg./ggg.gg.../.gggg..../...gg..../....g..../....g..../...ggg...",
    ],
    [
      "#14549b",
      "#209ae0",
      "#70dfff",
      "#e6ffff",
      "#122d6a",
      "#ffc53c",
      "..wwww.../..w.www../....www../wwwwwww../www....../ww..ggggg/.gggggggg/.ggg...../.ggg.g.../..gggg...",
    ],
    [
      "#116865",
      "#09baa0",
      "#64ffd3",
      "#eeffdf",
      "#163752",
      "#70ffcc",
      "...w..w.../..w..g.w../.w...g..w./w...g....w/.w..g...w./..wg...w../...g......",
    ],
    [
      "#57257d",
      "#a765e9",
      "#ed98ff",
      "#ffe5ff",
      "#2c215d",
      "#e591ff",
      "....w..../...www.../..wgggw../.wggwwgg./wggwwwggg/.gggwggg./..ggggg../...ggg.../....g....",
    ],
    [
      "#254795",
      "#466ced",
      "#8bdcff",
      "#eefbff",
      "#0e1f50",
      "#76f5ff",
      "..wwwwww../.wwggggww./.gggggggg./........../.wwwwwwww./.gggggggg./........../.wwwwwwww./.gggggggg.",
    ],
    [
      "#92253c",
      "#ec3e50",
      "#ff9372",
      "#ffeabe",
      "#532344",
      "#ffce5a",
      "...www.../...wgw.../...ggg.../....g..../.ggggggg./.g..g..g./wwwgggwww/wgwwgwwgw/ggggggggg",
    ],
    [
      "#784200",
      "#f4a218",
      "#fff06d",
      "#ffffed",
      "#51225c",
      "#ffb2fa",
      ".....w...../....www..../....wgw..../wwwgggggwww/.wggwwwggw./..gwwwwwg../..gggwggg../..ggg.ggg../.ggg...ggg./.g.......g.",
    ],
    [
      "#932c12",
      "#ff8521",
      "#ffe65c",
      "#fffedd",
      "#402389",
      "#61fff2",
      ".....w...../....www..../w...wgw...w/ww.wgggw.ww/wgwwgggwwgw/wggggwggggw/.wggwwwggw./.wgggwgggw./..ggggggg../..wwwwwww..",
    ],
  ];
  function crest(host, id) {
    const c = element("canvas", "", host);
    c.width = 42;
    c.height = 36;
    c.className = "crest";
    c.setAttribute("aria-hidden", "true");
    const ctx = c.getContext("2d"),
      [shadow, mid, metal, light, core, gem, glyph] = crestData[id],
      ink = "#08142b";
    const rect = (col, x, y, w = 1, h = 1) => {
      ctx.fillStyle = col;
      ctx.fillRect(x, y, w, h);
    };
    const pair = (col, x, y, w = 1, h = 1) => {
      rect(col, x, y, w, h);
      rect(col, 42 - x - w, y, w, h);
    };
    const star = (x, y) => {
      rect(light, x, y - 1, 1, 3);
      rect(light, x - 1, y, 3);
    };
    // Stepped feather layers and crests.
    if (id >= 2) {
      const span = [0, 0, 7, 8, 9, 10, 10, 11][id],
        wings = id < 4 ? 2 : id < 6 ? 3 : 4;
      for (let n = wings - 1; n >= 0; n--) {
        const x = 11 - span + n,
          y = 11 - (id >= 6 ? 6 : 2) + n * (id >= 6 ? 6 : 5);
        for (let j = 0; j < (id >= 6 ? 7 : 6); j++) {
          const left = x + Math.max(0, j - 1),
            width = 15 - left;
          if (width < 1) continue;
          pair(ink, left, y + j, width, 2);
          if (j > 0)
            pair(
              [mid, light, metal, mid, shadow, shadow, shadow][j],
              left + 1,
              y + j,
              width - 1,
            );
        }
        pair(ink, x, y - 2, 2, 3);
        pair(light, x + 1, y, 2);
        if (id === 7) pair(gem, x + 2, y + 2, 4);
      }
    }
    if (id >= 4) {
      pair(ink, 11, 3, 4, 7);
      pair(metal, 12, 4, 2, 4);
      pair(light, 12, 4, 1, 2);
      pair(ink, 14, 5, 4, 5);
      pair(mid, 14, 6, 3, 3);
    }
    // Frame silhouettes: cut-corner rookie, hexagon, shield, radiant diamond.
    const outlines = [
      [7, 9, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 9, 8, 6, 4, 2],
      [4, 6, 8, 10, 11, 11, 11, 11, 11, 11, 11, 11, 11, 11, 11, 10, 8, 6, 4, 2],
      [
        7, 9, 11, 12, 12, 12, 12, 12, 12, 12, 11, 11, 11, 11, 10, 10, 9, 8, 7,
        5, 3, 2,
      ],
      [
        2, 4, 6, 8, 9, 10, 11, 11, 12, 12, 13, 13, 13, 12, 12, 11, 11, 10, 9, 8,
        6, 4, 2,
      ],
    ];
    const edge = outlines[id < 2 ? id : id % 2 === 0 ? 2 : 3],
      y0 = 18 - Math.floor(edge.length / 2);
    edge.forEach((w, i) => rect(ink, 20 - w, y0 + i - 1, 2 * w + 2, 3));
    edge.forEach((w, i) => {
      const y = i + y0;

      const fill = i < 3 ? light : i > edge.length - 4 ? shadow : mid;
      rect(fill, 21 - w, y, 2 * w);
      if (w > 4) {
        rect(i % 7 < 2 ? light : metal, 21 - w, y, 2);
        rect(i % 7 < 2 ? metal : shadow, 19 + w, y, 2);
        if (i > 2 && i < edge.length - 4) {
          rect(ink, 24 - w, y, 2 * w - 6);
          if (w > 5 && i > 3 && i < edge.length - 5)
            rect(core, 25 - w, y, 2 * w - 8);
        }
      }
    });
    if (id >= 2) {
      pair(light, 12, 13, 1, 2);
      pair(metal, 12, 21, 1, 2);
    }
    if (id === 0 || id === 1) {
      pair(light, 14, 10);
      pair(metal, 14, 24);
      rect(light, 19, 9, 4);
    }
    if (id >= 4) {
      pair(ink, 7, 15, 4, 6);
      pair(metal, 8, 16, 2, 4);
      pair(light, 8, 16, 2);
      pair(ink, 12, 26, 4, 3);
      pair(gem, 13, 27, 2);
    }
    if (id >= 6) {
      for (const [j, w] of [1, 2, 3, 4, 3, 2, 1].entries()) {
        rect(ink, 20 - w, 1 + j, 2 * w + 2, 2);
        rect(j < 3 ? light : metal, 21 - w, 1 + j, 2 * w);
        if (w >= 3) rect(gem, 20, 1 + j, 2);
      }
      pair(light, 11, 12, 2);
      pair(light, 10, 13);
      star(6, 4);
      star(35, 27);
      if (id === 7) {
        star(36, 2);
        star(7, 29);
        pair(gem, 2, 23, 2, 2);
        pair(light, 13, 31, 2, 2);
      }
    }
    const rows = glyph.split("/"),
      top = 17 - Math.floor(rows.length / 2);
    rows.forEach((line, y) =>
      [...line.trim()].forEach((ch, x) => {
        if (ch !== ".")
          rect(
            ch === "w" ? light : gem,
            21 - Math.floor(rows[0].length / 2) + x,
            top + y,
          );
      }),
    );
    return c;
  }
  function rankLink(parent, s, id) {
    const b = addAction("", id, showRankRoad, parent);
    b.className = "rankLink";
    b.title = "View rank road";
    b.setAttribute("aria-label", s.rank + " · View rank road");
    crest(b, s.rankIndex);
    element("span", s.rank, b);
    element("b", "›", b).setAttribute("aria-hidden", "true");
    return b;
  }
  let rankTimer;
  function restoreRank() {
    clearTimeout(rankTimer);
    const host = $("praise");
    host.replaceChildren();
    if (state.game.byte) rankLink(host, stats(), "rankHud");
  }
  function praiseFor(text) {
    clearTimeout(rankTimer);
    $("praise").textContent = state.game.byte ? text : "";
    rankTimer = setTimeout(restoreRank, 2600);
  }
  function showRankRoad() {
    const s = stats();
    openDialog("Rank road");
    const hero = playerBlock("roadTop");
    hero.id = "rankSummary";
    const top = playerBlock("roadTopLine", hero);
    addAction("‹ Profile", "rankBack", () => profile("overview"), top);
    element(
      "span",
      "Level " + s.level + " · " + s.xp.toLocaleString() + " XP",
      top,
    );
    const data = playerBlock("roadHero", hero);
    crest(data, s.rankIndex);
    const copy = playerBlock("roadCopy", data);
    element(
      "small",
      "YOUR RANK  /  " + (s.rankIndex + 1) + " OF " + rankRoad.length,
      copy,
    );
    element("strong", s.rank, copy);
    element(
      "p",
      s.nextRank
        ? s.rankRemaining.toLocaleString() + " XP to " + s.nextRank.name
        : s.level === 50
          ? "Highest rank · Maximum level"
          : "Highest rank · " +
            (9800 - s.xp).toLocaleString() +
            " XP to level 50",
      copy,
    );
    const meterRow = playerBlock("roadMeter", copy);
    meter(meterRow, "Progress through rank", s.rankProgress, 1, "gold");
    element("b", Math.floor(s.rankProgress * 100) + "%", meterRow);
    const list = element("ol", "");
    list.id = "rankPath";
    list.setAttribute("aria-label", "Rank milestones");
    list.tabIndex = 0;
    rankRoad.forEach(({ name, level, xp }, i) => {
      const active = i === s.rankIndex,
        done = i < s.rankIndex;
      const row = element("li", "", list);
      row.className =
        "rankStop " + (done ? "passed" : active ? "here" : "ahead");
      if (active) row.setAttribute("aria-current", "step");
      const rail = playerBlock("rankRail", row);
      crest(rail, i);
      const label = playerBlock("rankText", row);
      element("strong", name, label);
      element(
        "span",
        "Level " + level + " · " + xp.toLocaleString() + " XP",
        label,
      );
      element(
        "small",
        done
          ? "✓ Earned"
          : active
            ? "You are here"
            : i === s.rankIndex + 1
              ? "Next rank"
              : "Locked",
        label,
      );
    });
    if (!state.game.scenery) list.classList.add("quiet");
    const active = list.querySelector(".here");
    list.scrollTop =
      active.offsetTop -
      Math.max(0, (list.clientHeight - active.offsetHeight) * 0.38);
  }
  function celebrateRank(result, checkpoint) {
    const s = stats(),
      el = $("celebration");
    showStreak(result.streak);
    el.classList.add("promotion");
    const stage = $("promotionBadge");
    stage.replaceChildren();
    crest(stage, s.rankIndex);
    for (let i = 0; i < 10; i++) {
      const glint = element("i", "", stage);
      glint.style.setProperty("--bearing", 36 * i + "deg");
    }
    $("streakKicker").textContent = "RANK UP!";
    $("streakDays").textContent = s.rank;
    const info = [
      "Level " + s.level,
      result.newDay ? result.streak + " day streak" : "",
      checkpoint ? result.combo + " in a row" : "",
      result.unlock ? result.unlock + " outfit unlocked!" : "",
    ]
      .filter(Boolean)
      .join(" · ");
    $("streakCheer").textContent = info;
    el.setAttribute("aria-label", "Rank up! " + s.rank + " · " + info);
    $("flash").textContent += " · Rank up! " + s.rank;
  }

  return { rankLink, celebrateRank, restoreRank, praiseFor };
}
