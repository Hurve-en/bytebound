export function createProfile({
  element,
  state,
  modal,
  body,
  learningReport,
  rankLink,
  addAction,
  outfitGoals,
  outfitNames,
  range,
  golden,
  tracks,
  practiceFocus,
  group,
  getIndex,
  topics,
  go,
  persist,
  $,
  stats,
  openDialog,
}) {
  // Pixel wardrobe. Each layer has its own palette so pieces can mix across sets.
  const skinPalette = [
    ["#ffc68e", "#da8353"],
    ["#ffe0c7", "#dc976b"],
    ["#c98055", "#994833"],
    ["#864934", "#552b28"],
  ];
  const hairPalette = [
    ["#30273f", "#574463"],
    ["#913b25", "#df733e"],
    ["#e49631", "#ffe594"],
    ["#868fc6", "#ecffff"],
  ];
  const threads = [
    ["#16c699", "#036867", "#90ffdb"],
    ["#f07651", "#9b3438", "#ffd589"],
    ["#4582fb", "#2a3f91", "#f2ffff"],
    ["#e84332", "#6c2540", "#ffcf46"],
    ["#66c5ff", "#274b9b", "#ecffff"],
    ["#a752e5", "#481d86", "#ff86cf"],
    ["#f69e23", "#9b431a", "#fff8aa"],
    ["#5c43bb", "#231755", "#6bfff3"],
  ];
  function drawPlayer(canvas, a, frame = 0, portrait = false) {
    const c = canvas.getContext("2d"),
      ink = "#101830",
      white = "#fffdec",
      gold = "#ffce47",
      female = a.gender === "female";
    const [skin, shade] = skinPalette[a.skin],
      [hair, shine] = hairPalette[a.hair];
    const [shirt, seam, trim] = threads[a.top],
      [cap, band, capLight] = threads[a.hat],
      [cape, back, crest] = threads[a.acc1],
      [gem, setting, glow] = threads[a.acc2];
    const bob = +(frame % 14 >= 7),
      blink = frame % 31 === 22;
    c.clearRect(0, 0, canvas.width, canvas.height);
    c.save();
    if (portrait) c.translate(-9, -4);
    function px(color, x, y, w = 1, h = 1) {
      c.fillStyle = color;
      c.fillRect(x, y, w, h);
    }
    function pair(color, x, y, w = 1, h = 1) {
      px(color, x, y, w, h);
      px(color, 48 - x - w, y, w, h);
    }
    function bar(color, y, x, h = 1) {
      px(color, x, y, 48 - 2 * x, h);
    }
    function star(color, x, y) {
      px(color, x - 1, y, 3);
      px(color, x, y - 1, 1, 3);
    }
    if (!portrait) {
      bar("#0c182f", 45, 11, 2);
      bar("#0c182f", 44, 14);
      if (a.acc1 === 1 || a.acc1 === 3) {
        bar(ink, 27, 14, 12);
        bar(back, 28, 15, 11);
        bar(ink, 35, 11, 6);
        bar(cape, 35, 12, 5);
        bar(crest, 38, 12);
        if (a.acc1 === 3) {
          pair(crest, 13, 36, 1, 2);
          pair(ink, 12, 40, 2, 2);
        }
      } else if (a.acc1 === 2) {
        pair(ink, 11, 23, 8, 13);
        pair(cape, 12, 24, 5, 11);
        pair(crest, 12, 25, 4, 2);
      } else if (a.acc1 > 3) {
        c.save();
        c.translate(0, -bob);
        for (let i = 0; i < 5; i++) {
          const x = 1 + i * 2,
            y = 14 + i * 3;
          pair(ink, x, y, 6, 8);
          pair(back, x + 1, y + 1, 5, 6);
          pair(cape, x + 1, y + 1, 3, 4);
          pair(crest, x + 1, y + 1, 1, 3);
          pair(ink, x + 4, y + 7, 6, 4);
          pair(crest, x + 5, y + 8, 5);
          pair(cape, x + 5, y + 9, 5);
        }
        if (a.acc1 === 7) {
          pair(gold, 3, 12, 2, 2);
          pair(gold, 1, 10);
          pair(gold, 5, 10);
        }
        c.restore();
      }
      const [leg, hem, stripe] = a.pants
          ? threads[a.pants]
          : ["#446696", "#273858", "#80b1eb"],
        [shoe, sole, lace] = a.shoes
          ? threads[a.shoes]
          : ["#eeeeff", "#60799d", "#6ef3d0"];
      bar(ink, 33, 16, 6);
      pair(ink, 16, 36, 8, 8);
      pair(leg, 17, 35, 6, 7);
      pair(hem, 21, 36, 2, 6);
      pair(stripe, 17, 37, 1, a.pants === 2 ? 5 : 2);
      if (a.pants >= 3) {
        pair(hem, 17, 39, 6);
        pair(stripe, 18, 38, 3);
      }
      pair(ink, 15, 41, 9, 5);
      pair(ink, 14, 43, 3, 3);
      pair(sole, 15, 44, 8);
      pair(shoe, 16, 42, 7, 2);
      pair(lace, 16, 43, 4);
      if (a.shoes >= 3) {
        pair(sole, 16, 40, 7, 2);
        pair(lace, 17, 41, 4);
      }
    }
    c.translate(0, bob);
    if (female) {
      bar(ink, 12, 12, 18);
      bar(hair, 13, 13, 16);
      pair(shine, 13, 20, 1, 7);
      pair(ink, 11, 27, 2, 4);
    }
    if (!portrait) {
      bar(ink, 25, 15, 11);
      bar(seam, 26, 16, 9);
      bar(shirt, 26, 18, 8);
      bar(trim, 33, 18);
      if (a.top === 0) {
        bar(seam, 31, 20, 2);
        pair(trim, 21, 28, 1, 2);
      } else if (a.top === 2) {
        bar(trim, 29, 17, 3);
        bar(seam, 30, 21);
      } else {
        bar(seam, 27, 22, 7);
        pair(trim, 21, 28, 1, 3);
        bar(trim, 35, 22);
        if (a.top >= 3) star(a.top === 7 ? gold : trim, 24, 30);
      }
      pair(ink, 12, 26, 6, 9);
      pair(ink, 11, 30, 6, 6);
      pair(shirt, 13, 27, 4, 6);
      pair(seam, 12, 30, 2, 3);
      pair(trim, 12, 32, 5);
      pair(ink, 12, 34, 5, 4);
      pair(shade, 13, 35, 3, 2);
      pair(skin, 12, 33, 4, 3);
      if (a.top >= 3) {
        pair(ink, 11, 24, 8, 6);
        pair(seam, 12, 25, 6, 4);
        pair(shirt, 12, 25, 6, 3);
        pair(trim, 12, 25, 5);
        pair(trim, 13, 34, 3);
      }
    }
    // Hair silhouette and face.
    bar(ink, 6, 17, 21);
    bar(ink, 8, 14, 17);
    bar(ink, 11, 12, 11);
    bar(ink, 23, 16, 3);
    bar(hair, 7, 17, 8);
    bar(hair, 9, 15, 13);
    bar(hair, 12, 13, 9);
    pair(ink, 11, 17, 4, 5);
    pair(shade, 12, 18, 3, 3);
    bar(shade, 14, 15, 9);
    bar(shade, 22, 17, 3);
    bar(shade, 24, 19, 2);
    bar(skin, 15, 16, 8);
    bar(skin, 22, 18, 2);
    bar(skin, 24, 20);
    pair(hair, 14, 13, 3, 5);
    px(hair, 17, 12, 4, 4);
    px(hair, 20, 12, 5, 3);
    px(hair, 24, 12, 3, 4);
    px(hair, 27, 13, 4, 2);
    if (female) {
      pair(hair, 15, 13, 2, 10);
      pair(shine, 15, 16, 1, 4);
      pair(ink, 17, 17, 1);
    }
    if (!a.hat) {
      px(ink, 19, 4, 5, 3);
      px(hair, 20, 5, 3, 3);
      px(shine, 17, 10, 7, 2);
      px(shine, 25, 10, 3);
    }
    pair(ink, 18, 17, 3, blink ? 1 : 4);
    if (!blink) pair(white, 18, 17);
    pair(shade, 17, 21, 3);
    px("#7b3a39", 22, 22, 4);
    px("#7b3a39", 26, 21);
    if (a.hat) {
      if (a.hat <= 2) {
        bar(ink, 4, 17, 8);
        bar(ink, 6, 14, 7);
        bar(ink, 10, 11, 4);
        bar(cap, 5, 18, 6);
        bar(cap, 7, 15, 5);
        bar(band, 11, 12, 2);
        bar(capLight, 11, 13);
        if (a.hat === 1) {
          bar(ink, 1, 21, 4);
          bar(capLight, 2, 22, 3);
        } else {
          px(ink, 10, 12, 15, 3);
          px(capLight, 11, 12, 13, 2);
        }
      } else {
        bar(ink, 5, 16, 7);
        bar(band, 6, 17, 5);
        bar(ink, 9, 12, 5);
        bar(cap, 10, 13, 3);
        bar(capLight, 12, 14);
        pair(ink, 11, 3, 4, 7);
        pair(capLight, 12, 4, 2, 5);
        pair(cap, 14, 7, 3, 4);
        bar(ink, 3, 21, 9);
        bar(cap, 4, 22, 7);
        bar(capLight, 6, 23, 4);
        bar(capLight, 7, 22, 2);
        if (a.hat === 7) {
          bar(gold, 0, 23, 3);
          pair(gold, 20, 2, 2, 2);
          pair(gold, 13, 10, 5);
        }
      }
    }
    if (a.acc2 === 1) {
      pair(ink, 16, 16, 7, 1);
      pair(ink, 16, 20, 7);
      pair(ink, 16, 17, 1, 3);
      pair(ink, 22, 17, 1, 3);
      bar(ink, 17, 23);
    } else if (a.acc2 === 2) {
      pair(ink, 9, 15, 5, 8);
      pair(gem, 10, 16, 3, 6);
      pair(glow, 10, 17, 2, 3);
    } else if (a.acc2 >= 3 && !portrait) {
      c.save();
      c.translate(0, frame % 10 < 5 ? -1 : 1);
      px(ink, 37, 30, 9, 7);
      px(ink, 39, 28, 5, 11);
      px(setting, 38, 31, 7, 5);
      px(gem, 39, 30, 5, 7);
      px(glow, 40, 31, 3, 5);
      px(white, 40, 31, 2, 2);
      if (a.acc2 === 7) {
        px(gold, 36, 33, 11);
        px(gold, 35, 32);
        px(gold, 47, 34);
      }
      star(glow, 43, 26);
      px(glow, 37, 39);
      c.restore();
    }
    c.restore();
  }
  function playerCanvas(parent) {
    const canvas = element("canvas", "", parent);
    canvas.width = 48;
    canvas.height = 48;
    canvas.setAttribute("aria-hidden", "true");
    return canvas;
  }
  let avatarClock;
  function animatePlayer(canvas, a) {
    clearInterval(avatarClock);
    let frame = 0;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    drawPlayer(canvas, a);
    if (!reduce.matches && state.game.scenery)
      avatarClock = setInterval(() => {
        if (!canvas.isConnected || !modal.open || reduce.matches) {
          clearInterval(avatarClock);
          return;
        }
        if (!document.hidden) drawPlayer(canvas, a, ++frame);
      }, 120);
  }
  modal.addEventListener("close", () => clearInterval(avatarClock));
  function playerBlock(cls, parent = body) {
    const d = element("div", "", parent);
    d.className = cls;
    return d;
  }
  function heading(title, info = "", host = body) {
    const h = playerBlock("learnHeading gameHead", host);
    element("h3", title, h);
    if (info) element("small", info, h);
  }
  function meter(host, caption, value, max, color = "mint") {
    const bar = playerBlock("arcMeter " + color, host);
    bar.setAttribute("role", "progressbar");
    bar.setAttribute("aria-label", caption);
    bar.setAttribute("aria-valuenow", Math.min(value, max));
    bar.setAttribute("aria-valuemax", max);
    element("i", "", bar).style.width =
      Math.min(100, (value / max) * 100) + "%";
  }
  function overview(s) {
    const a = state.game.avatar,
      r = learningReport();
    const hero = playerBlock("playerHero overviewHero"),
      panel = playerBlock("playerStage", hero),
      intro = playerBlock("playerIntro", hero);
    animatePlayer(playerCanvas(panel), a);
    element("small", "Level " + s.level, intro);
    rankLink(intro, s, "rankOpen");
    element("strong", a.name, intro);
    element(
      "span",
      s.xp + " XP · " + s.streak + " day streak · Best combo " + s.best,
      intro,
    );
    addAction("Edit avatar", "editAvatar", () => profile("wardrobe"), intro);
    const next = outfitGoals.findIndex((goal) => goal > s.best);
    element(
      "p",
      next < 0
        ? "All outfits unlocked!"
        : outfitNames[next] +
            " outfit at " +
            outfitGoals[next] +
            " correct in a row",
      intro,
    );
    heading("Course progress", r.solved + " / " + r.total + " solved");
    for (const t of [0, 1]) {
      const row = playerBlock("courseMeter"),
        total = range(t).length,
        count = range(t).filter(golden).length;
      element("b", tracks[t], row);
      meter(row, tracks[t], count, total, t ? "gold" : "mint");
      element("strong", count + " / " + total, row);
    }
    const strip = playerBlock("scoreStrip clearScores");
    function metric(name, n, d, context) {
      const cell = playerBlock("scoreCell", strip);
      element("b", name, cell);
      element("strong", d ? Math.round((n / d) * 100) + "%" : "—", cell);
      element(
        "small",
        d ? n + " of " + d + " " + context : "No data yet",
        cell,
      );
    }
    metric("Accuracy", r.correct, r.attempts, "checks passed");
    metric("First try", r.firstRight, r.firstTries, "new tasks passed");
    metric("Unaided", r.independent, r.correct, "solves with no peek");
    const guide = element("details", "");
    guide.className = "pixelInfo";
    element("summary", "How scores work", guide);
    element(
      "p",
      "Accuracy includes retries. First try counts your first submission on each new exercise since profile tracking began. Unaided means you kept the answer hidden throughout the attempt. Boss and prediction rounds are excluded.",
      guide,
    );
    heading("Practice next", r.dueCount + " due for review");
    if (!r.focus.length)
      element(
        "p",
        "No exercises flagged. When you make a mistake, you’ll see a tip and a shortcut to retry here.",
      ).className = "focusEmpty";
    else {
      element(
        "p",
        "Solve without revealing the answer to clear a flag.",
      ).className = "small";
      for (const item of r.focus) {
        const row = playerBlock("focusEntry"),
          text = playerBlock("focusText", row);
        element("strong", item.topic, text);
        element("small", item.detail, text);
        element("p", item.tip, text);
        addAction(
          "Practice",
          "focus-" + item.i,
          () => practiceFocus(item.i),
          row,
        ).setAttribute("aria-label", "Practice " + item.topic);
      }
    }
  }
  function playerActivity(s) {
    const sum = (list) => list.reduce((n, d) => n + d.count, 0);
    const record = (host, label, value) => {
      const cell = playerBlock("bestStat", host);
      element("strong", value, cell);
      element("span", label, cell);
    };
    const strip = playerBlock("recordStrip");
    record(strip, "Day streak", s.streak);
    record(strip, "Longest streak", s.longest + "d");
    record(strip, "Best combo", s.best);
    if (s.rest)
      element("p", "Rest day used. Your streak is safe.").className = "small";
    heading("Last 7 days", sum(s.week) + " correct");
    const graph = playerBlock("weekBars"),
      peak = Math.max(1, ...s.week.map((d) => d.count));
    s.week.forEach(({ date, count }, i) => {
      const day = new Date(date + "T12:00:00"),
        col = playerBlock("dayBar", graph);
      col.title =
        day.toLocaleDateString("en", { dateStyle: "medium" }) +
        " · " +
        count +
        " correct";
      element("b", count, col);
      element("i", "", col).style.height =
        Math.round((68 * count) / peak) + "px";
      element(
        "span",
        i === 6 ? "Today" : day.toLocaleDateString("en", { weekday: "short" }),
        col,
      );
    });
    const days = s.month.filter((d) => d.count).length;
    heading("Last 30 days", days + " active · " + sum(s.month) + " correct");
    const cal = playerBlock("pixelCalendar");
    for (const d of ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"])
      element("b", d, cal);
    for (let i = 0; i < new Date(s.month[0].date + "T12:00:00").getDay(); i++)
      element("div", "", cal);
    const status = element("p", "");
    status.className = "dateStatus";
    status.setAttribute("role", "status");
    for (const d of s.month) {
      const label =
        new Date(d.date + "T12:00:00").toLocaleDateString("en", {
          month: "short",
          day: "numeric",
        }) +
        " · " +
        d.count +
        " correct";
      const cell = addAction(
        +d.date.slice(-2),
        "",
        () => {
          cal.querySelector(".picked")?.classList.remove("picked");
          cell.classList.add("picked");
          status.textContent = label;
        },
        cal,
      );
      cell.title = label;
      cell.setAttribute("aria-label", label);
      cell.className = d.count >= 10 ? "highDay" : d.count ? "lowDay" : "";
      if (d.date === s.month.at(-1).date) cell.click();
    }
    const legend = playerBlock("calLegend");
    for (const [label, c] of [
      ["0", ""],
      ["1–9", "lowDay"],
      ["10+ correct", "highDay"],
    ]) {
      const key = element("span", label, legend);
      key.className = c;
    }
    legend.append(status);
    heading("Personal bests");
    const records = playerBlock("recordStrip secondary");
    record(records, "Correct in a day", s.bestDay);
    record(records, "2 min sprint", s.bestSprint);
    record(records, "Perfect topics", s.perfect + "/28");
    rankLink(body, s, "rankActivity");
    heading(
      "Level " + s.level,
      s.level === 50 ? "Max level" : s.levelXP + " / " + s.needed + " XP",
    );
    meter(body, "Level progress", s.levelXP, s.needed, "gold");
    const info = element("details", "");
    info.className = "pixelInfo";
    element("summary", "How XP works", info);
    for (const [label, detail] of [
      [
        "First solve",
        "10 XP with the guide, 20 XP for unaided solves or debugging.",
      ],
      [
        "Extra practice",
        "Replays are practice only. First prediction before solving earns 5 XP. First boss clear earns 250 XP.",
      ],
      [
        "Combos",
        "Get 3, 5, 10, 15 or 20 in a row to multiply base points. A miss resets the combo. You keep your XP.",
      ],
      [
        "Bonuses",
        "On your first clear, earn 10 more XP for a correction and 10 for a hidden answer outside Predict. Finish a topic for 50 XP plus 100 if every exercise passed on the first try.",
      ],
      ["Level up", "Every 200 XP earns a level, up to level 50."],
    ]) {
      const p = element("p", "", info);
      element("b", label + " · ", p);
      p.append(detail);
    }
  }
  function dailyMissions(s) {
    const quests = s.quests,
      completed = quests.filter((q) => q.n >= q.goal);
    heading(
      "Daily quests",
      completed.length + " / " + quests.length + " complete",
    );
    const xp = (qs) => qs.reduce((n, q) => n + q.xp, 0);
    const reward = playerBlock("rewardStrip");
    pixelIcon(reward, "chest");
    const info = playerBlock("rewardText", reward);
    element("strong", xp(completed) + " / " + xp(quests) + " bonus XP", info);
    element(
      "span",
      completed.length === quests.length
        ? "All rewards earned! New quests at midnight."
        : "XP is added automatically. Resets at local midnight.",
      info,
    );
    quests.forEach((q, i) => {
      const n = Math.min(q.n, q.goal),
        done = n === q.goal;
      const row = playerBlock("mission" + (done ? " cleared" : ""));
      pixelIcon(row, ["target", "book", "tool"][i]);
      const text = playerBlock("missionText", row);
      element("strong", q.name, text);
      element(
        "p",
        [
          "Only first clears count. Replays keep your daily streak.",
          "Solve new exercises without opening the answer.",
          "Correct a mistake on your first clear.",
        ][i],
        text,
      );
      const part = playerBlock("missionBar", text);
      meter(part, q.name, n, q.goal, done ? "mint" : "gold");
      element("b", n + " / " + q.goal, part);
      element("small", (done ? "✓ Earned " : "+") + q.xp + " XP", row);
    });
  }
  function trophies(s) {
    heading(
      "Badge collection",
      s.badges.filter((b) => b.earned).length +
        " / " +
        s.badges.length +
        " earned",
    );
    const rack = playerBlock("badgeGrid");
    s.badges.forEach(({ name, detail, earned }, i) => {
      const tile = element("article", "", rack);
      tile.className = "awardTile " + (earned ? "earned" : "waiting");
      const stage = playerBlock("awardStage", tile);
      pixelIcon(stage, i);
      element("small", earned ? "✓ Earned" : "Locked", stage);
      element("h3", name, tile);
      element("p", detail, tile);
    });
  }
  // Each row is a hand-drawn raster scanline. A leading * mirrors half of a sprite.
  const trophiesArt = {
    0: "...CCCC/.CCWWWC/.CWWCCB/.CWWCCB/.CWWWCB/.CWWCCBBBB/.CCCCCWWCCB/.BBBBCCCCCB/.YYYYYYYYYO/.OOOOOOOOOO",
    1: "......Y/.....YY/....YWO/...OYWO..Y/...OYYY.OY/.O.RYYYOOO/.OYOOYYOOOR/.OYOOOYOYOR/ROOOYWOOYOR/ROOYYYOOOOR/ROYYWWYYOOR/.ROYWWWYYOR/.RROYWWYOR/..RROYYOR/...RRRRR",
    2: "....CCCCCCC/...CWWWWWC/...CWWWWC/..CWWWWC/..CWWWC/.CWWWWCCCC/.CWWWWWWC/.CCCCWWC/...CWWC/...CWC/..CWC/..CC/.C",
    3: "*......Y/Y....YW/YW..YWW/YY..YYY/YYOYYYY/OYYYPYY/OYYPVPP/OYYYVYY/.OOOOOO/.YWWYYY/.YYYYYY/.OOOOOO",
    4: "*.M..MM/..MMM./.MMMMMM/MMWGGM/.MGGMMG/..MMMM./GGGMGMG/..GMGMG/GGGMGMG/..GMGMG/.GGGGMM/.G.MM..",
    5: ".....MM/....MWM/...MWWM../..MWWWMGGG/.MWWWWMMMMG/..MWWWM..GMG/...MWWM...GG/....MWM...MG/.....MM...MG/.........MM/.....GGGGG/....MMMMG",
    6: "*....PPP/..PPWWW/.PPWWPP/.PWPPPP/PPWPPCP/PWPPCCC/PPPCCCC/PPPCWCC/VPPPCCC/.VPPPCP/.VVPPPP/..VVVVV/..YYYYY/.OYYOOO/OOOOOOO",
    7: "*..YYYYY/YYYWYYY/Y.YWYYY/Y.YWYYO/YYYWYYO/.OYYYYO/..OYYY./...OOO./....YO./....YO./..YYYYY/.OOOOOO/.BBBBBB",
    8: "*...RRR/..RRSS./.RSSRSS/.RSRSSR/RSSSSRS/RRSSRSS/SSRSSSR/.SSSRSS/..RSSSR/...RRR",
    9: "..YYYYYYYYYYY/...OOOOOOOOO/...C.......B/...CYYYYYYYC/....CYYYYYC/.....CYYYC/......CYC/.......Y/......CYC/.....C.Y.C/....C.YYY.C/...C.YYYYY.B/...CYYYYYYYB/..YYYYYYYYYYY/..OOOOOOOOOOO",
    10: "*..CCCCCC/.CWWWWWW/.CWBBBBB/..BBBBBB/..BCCCCW/..BCWWWW/..BCWCCC/..BCWWWW/..BCWCCC/..BCWWWW/..BCWWWW/..BBBBBB/.CWWWWWW/.CCCCCCC",
    11: "*..W.../..W.../RRRRRRR/RRRSRRR/WWWWWWW/W.YYYYY/W....YO/W...YO./W..YO../W..YO../CCCCCCC/BBBBBBB",
    12: "*......Y/..M..YY/.M..YYW/.G.YYYW/MG..YYY/GM...YY/.GM...Y/M.GM.../GM.GMM./.GM...G/..GGGGG/....GGG",
    13: "..CCCCC/.CCCCWCB/.CCCCCBB/....CCBB/.CCCCCCBYYYYY/CCCCCCCBYYYYYY/CCCCCCBYYY..YY/CCC...YYY...YY/CCCYYYYYYYYYYY/.CCYYYYYYYYYY/....YYYYY/....YYWYYY/....OYYYYY/.....OOOO",
    14: "*.....CCC/....CWWW/....CWWW/.....CCC/......B./..BBBBBB/..B...../..B...../CCCCC.../CWWWC.../CWWWC.../CCCCC...",
    15: "*....YY/....YY/....OO/.C..OOCC/.CC.CCCC/WCC.CWWC/.BCBCWWC/.BBCBWWC/..BBBCWC/..CBCCCC/...CBCBB/....CBBC/.....CBB/......CB",
    16: "*.....CC/....CWW/...CCWW/..CCCCW/.CCCCCC/.CCCPPP/..CPPPP/..CPWWP/..CPWWP/..CPPPP/..CPPPP/...CPPP/...CCPP/....CCP/.....CC",
    target:
      "....RRRRRR...Y/..RRWWWWWWRRYY/.RRWWRRRRWWYY/.RWWRRWWRRYY/RWWRRWWWWYYWR/RWRRWWRRYYRWR/RWRWRRYYYWRWR/RWRWRRYYRWRWR/RWRRWWRRWWRWR/RWWRRWWWWRRWR/.RWWRRWWRRWR/.RRWWRRRRWR/..RRWWWWWR/....RRRRR",
    book: "*.CCCCC./.CWWWWC/BCWWWWW/BCWCCCW/BCWWWWW/BCWCCCW/BCWWWWW/BCWCCCW/BCWWWWW/BCCCCCW/BBBBBBC",
    tool: ".........CCC/........CWW/.......CWW...C/.......CWW..CC/.......CWWCCCC/......BCWWCCC/.....BBBCBBB/....RRSB/...RRSB/..RRSB/.RRSB/.RSB/.BB",
    chest:
      "*..YYYYY/.YYOWWW/YORRRRR/YORRRRR/YYYYYYY/OOOOBBB/YRRRYWW/YRRRYYO/YRRRROO/YRRRRRR/YYYYYYY/OOOOOOO",
    lock: "*...CCC/..CWWW/.CWCCC/.CW.../.CW.../.CC.../YYYYYY/YWWYYY/YWWYO./YYYY../YYYYO./OYYYO./OYYYYY/OOOOOO",
  };
  function pixelIcon(host, id) {
    const canvas = element("canvas", "", host);
    canvas.width = canvas.height = 20;
    canvas.className = "relic";
    canvas.setAttribute("aria-hidden", "true");
    const ctx = canvas.getContext("2d"),
      art = trophiesArt[id],
      mirror = art.startsWith("*");
    const rows = art
      .replace(/^\*/, "")
      .split("/")
      .map((line) => (mirror ? line + [...line].reverse().join("") : line));
    const palette = {
      Y: "#ffd73f",
      O: "#eb8a25",
      S: "#ffafb6",
      R: "#f05253",
      C: "#5ed4ff",
      B: "#3462bf",
      M: "#56f0ae",
      G: "#169477",
      P: "#c188ff",
      V: "#8747d3",
      W: "#fffdee",
    };
    const x0 = Math.floor(
        (20 - Math.max(...rows.map((row) => row.length))) / 2,
      ),
      y0 = Math.floor((20 - rows.length) / 2);
    for (const edge of [true, false])
      rows.forEach((row, y) =>
        [...row].forEach((ch, x) => {
          if (!palette[ch]) return;
          const d = +edge;
          ctx.fillStyle = edge ? "#070f25" : palette[ch];
          ctx.fillRect(x + x0 - d, y + y0 - d, 1 + 2 * d, 1 + 2 * d);
        }),
      );
    return canvas;
  }
  function skillMap(s) {
    let chosen = group(getIndex());
    const picker = addAction("", "topicPicker", () => setOpen(panel.hidden));
    const panel = playerBlock("topicPanel");
    panel.id = "topicList";
    panel.hidden = true;
    picker.setAttribute("aria-expanded", "false");
    picker.setAttribute("aria-controls", panel.id);
    panel.setAttribute("role", "group");
    panel.setAttribute("aria-label", "Choose a topic");
    const items = [];
    for (const [i, g] of topics.entries()) {
      if (i === 0 || i === 16) element("h3", tracks[+(i >= 16)], panel);
      const b = addAction(
        g.name,
        "pick-" + i,
        () => {
          chosen = i;
          setOpen(false);
          render();
        },
        panel,
      );
      element(
        "small",
        range(+(i >= 16)).filter((k) => group(k) === i && golden(k)).length +
          "/10",
        b,
      );
      items.push(b);
    }
    function setOpen(open) {
      panel.hidden = !open;
      picker.setAttribute("aria-expanded", open);
      if (open) items[chosen].focus();
      else picker.focus();
    }
    picker.onkeydown = (e) => {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        setOpen(true);
      }
    };
    panel.onkeydown = (e) => {
      const k = items.indexOf(e.target);
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        setOpen(false);
        return;
      }
      const n = {
        ArrowUp: k - 1,
        ArrowDown: k + 1,
        Home: 0,
        End: items.length - 1,
      }[e.key];
      if (n !== undefined) {
        e.preventDefault();
        items[Math.max(0, Math.min(items.length - 1, n))].focus();
      }
    };
    const section = playerBlock("skillSection");
    function render() {
      picker.textContent =
        tracks[+(chosen >= 16)] + " · " + topics[chosen].name;
      items.forEach((b, i) => b.setAttribute("aria-pressed", chosen === i));
      section.replaceChildren();
      const stars = s.stars.slice(chosen * 10, chosen * 10 + 10),
        total = stars.reduce((a, b) => a + b, 0);
      heading("Topic mastery", total + " / 30 stars", section);
      meter(section, "Stars earned", total, 30, "gold");
      const legend = playerBlock("starLegend", section);
      [
        "Solve after viewing the answer.",
        "Solve without opening the answer.",
        "Solve a different version unaided on another day.",
      ].forEach((v, i) => {
        const row = playerBlock("starKey", legend);
        element("b", "★".repeat(i + 1), row);
        element("span", v, row);
      });
      const play = addAction(
        "Practice this topic",
        "practiceTopic",
        () => {
          modal.close();
          go(chosen * 10);
        },
        section,
      );
      element("small", stars.filter(Boolean).length + " / 10 solved", play);
      topics[chosen].items.forEach((q, k) => {
        const n = stars[k],
          row = playerBlock("skillRow", section);
        element("small", String(k + 1).padStart(2, "0"), row);
        const text = playerBlock("skillText", row);
        element("b", q.title, text);
        element(
          "span",
          ["Not started", "Guided", "Independent", "Mastered"][n],
          text,
        );
        const count = element("strong", "★".repeat(n), row);
        element("span", "☆".repeat(3 - n), count);
        count.setAttribute("aria-label", n + " of 3 stars");
      });
    }
    render();
  }
  const wardrobeLabels = {
    all: "Full set",
    hat: "Hat",
    top: "Top",
    pants: "Pants",
    shoes: "Shoes",
    acc1: "Accessory 1",
    acc2: "Accessory 2",
  };
  function wardrobe(s) {
    const a = state.game.avatar,
      hero = playerBlock("playerHero dressing"),
      stage = playerBlock("playerStage", hero),
      canvas = playerCanvas(stage);
    const info = playerBlock("identity", hero),
      nameRow = element("label", "Display name", info),
      input = element("input", "", nameRow);
    input.id = "playerName";
    input.maxLength = 20;
    input.value = a.name;
    input.oninput = () => {
      a.name = input.value.trim() || "Player";
      persist();
    };
    input.onblur = () => (input.value = a.name);
    const pickers = [];
    function picker(key, label, names, palette) {
      const row = playerBlock("stylePicker", info);
      element("span", label, row);
      names.forEach((n, i) => {
        const val = palette ? i : n.toLowerCase(),
          b = addAction(
            palette ? "" : n,
            key + "-" + val,
            () => {
              a[key] = val;
              save();
            },
            row,
          );
        b.title = palette ? label + " · " + n : n;
        b.setAttribute("aria-label", b.title);
        if (palette) {
          b.className = "colorChip";
          b.style.setProperty("--sample", palette[i][0]);
        }
        pickers.push(() => b.setAttribute("aria-pressed", a[key] === val));
      });
    }
    picker("gender", "Avatar", ["Male", "Female"]);
    picker("skin", "Skin", ["Honey", "Peach", "Bronze", "Umber"], skinPalette);
    picker(
      "hair",
      "Hair",
      ["Midnight", "Auburn", "Gold", "Silver"],
      hairPalette,
    );
    const bar = playerBlock("learnHeading");
    element("h3", "Outfits", bar);
    element("small", "Best combo · " + s.best, bar);
    const chooser = playerBlock("wardrobeTabs"),
      tabs = {},
      rack = playerBlock("itemRack"),
      notice = element("p", "");
    notice.className = "fitNote";
    notice.setAttribute("role", "status");
    let slot = "all";
    for (const [key, label] of Object.entries(wardrobeLabels))
      tabs[key] = addAction(
        label,
        "slot-" + key,
        () => {
          slot = key;
          render();
        },
        chooser,
      );
    function save() {
      persist();
      drawPlayer($("miniPlayer"), a, 0, true);
      render();
    }
    function dress(i) {
      const copy = { ...a };
      for (const k of Object.keys(wardrobeLabels))
        if (k !== "all" && (slot === "all" || k === slot)) copy[k] = i;
      return copy;
    }
    const tiles = outfitNames.map((name, i) => {
      const b = addAction(
        "",
        "fit-" + i,
        () => {
          if (outfitGoals[i] > s.best) return;
          else {
            Object.assign(a, dress(i));
            save();
          }
        },
        rack,
      );
      const locked = outfitGoals[i] > s.best;
      const thumb = locked ? pixelIcon(b, "lock") : playerCanvas(b);
      if (locked) b.setAttribute("aria-disabled", "true");
      element("b", name, b);
      const mark = element("small", "", b);
      return () => {
        const look = dress(i),
          equipped = Object.keys(look).every((k) => look[k] === a[k]);
        if (!locked) drawPlayer(thumb, look);
        const title =
          !i && ["hat", "acc1", "acc2"].includes(slot) ? "None" : name;
        b.querySelector("b").textContent = title;
        b.setAttribute("aria-pressed", equipped);
        mark.textContent = locked
          ? outfitGoals[i] + " in a row"
          : equipped
            ? "Equipped"
            : "Equip";
        b.title = locked
          ? "Locked · " +
            title +
            " · Unlock at " +
            outfitGoals[i] +
            " correct in a row"
          : (equipped ? "Wearing " : "Equip ") + title;
        b.setAttribute("aria-label", b.title);
      };
    });
    function render() {
      pickers.forEach((f) => f());
      for (const k of Object.keys(tabs))
        tabs[k].setAttribute("aria-pressed", k === slot);
      tiles.forEach((f) => f());
      animatePlayer(canvas, a);
      notice.textContent =
        "Changes save automatically. Locked items appear when you reach the required number of correct answers in a row.";
      stage.dataset.caption = "Equipped";
    }
    render();
  }

  function profile(tab = "overview") {
    const s = stats();
    openDialog("Player profile");
    const tabs = element("div", "");
    tabs.className = "tabs profileTabs";
    for (const name of [
      "overview",
      "wardrobe",
      "stats",
      "quests",
      "badges",
      "mastery",
    ]) {
      addAction(
        name === "stats" ? "Activity" : name[0].toUpperCase() + name.slice(1),
        "tab-" + name,
        () => profile(name),
        tabs,
      ).setAttribute("aria-pressed", tab === name);
    }
    if (tab === "overview") overview(s);
    else if (tab === "wardrobe") wardrobe(s);
    else if (tab === "stats") playerActivity(s);
    else if (tab === "quests") dailyMissions(s);
    else if (tab === "badges") trophies(s);
    else skillMap(s);
  }

  return { playerBlock, profile, meter, drawPlayer };
}
