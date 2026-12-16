export function createTyping({
  state,
  $,
  editor,
  sync,
  modal,
  isBusy,
  persist,
}) {
  // Both the live editor and settings demo use this single, short-lived animation loop.
  const typingFx = (() => {
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    const live = $("fxCanvas"),
      box = $("inputBox");
    const sprites = {
      coins: [
        "..oooo..",
        ".oyyyyo.",
        "oywyyyyo",
        "owyoyyyo",
        "owyoyyyo",
        "oyyoyyyo",
        "oyyyyooy",
        ".oyyyyo.",
        "..oooo..",
      ],
      stars: [
        "...w...",
        "...w...",
        "..www..",
        "wwwwwww",
        "..www..",
        "...w...",
        "...w...",
      ],
      ember: ["..r..", "..ro.", "r.oo.", "rooor", "rowor", ".oyo."],
    };
    const colors = { o: "#ff9424", y: "#ffdf44", w: "#fffdda", r: "#ff4829" };
    const palettes = {
      burst: ["#68ffd6", "#ffd256", "#ff81ba", "#62caff", "#e7ecff"],
      zap: ["#6feaff", "#e791ff", "#f5fdff"],
      stars: ["#f1afff", "#ffd66c", "#80e6ff"],
      coins: ["#ffe272", "#ff9a2f", "#fffacc"],
      ember: ["#ff552c", "#ffad32", "#ffdb82"],
    };
    const effects = [],
      rand = Math.random;
    let target,
      ctx,
      frame = 0,
      pending = false,
      demo = 0,
      lastShake = 0,
      shake = null;
    function clear() {
      cancelAnimationFrame(frame);
      frame = 0;
      pending = false;
      demo = 0;
      shake?.cancel();
      shake = null;
      if (ctx) ctx.clearRect(0, 0, target.width, target.height);
      effects.length = 0;
      ctx = target = null;
      if ($("fxWord")) $("fxWord").textContent = "Hello!";
    }
    function prepare(canvas) {
      if (
        target !== canvas ||
        canvas.clientWidth !== canvas.width ||
        canvas.clientHeight !== canvas.height
      ) {
        effects.length = 0;
        target = canvas;
        canvas.width = canvas.clientWidth;
        canvas.height = canvas.clientHeight;
        ctx = canvas.getContext("2d");
      }
    }
    // The syntax layer mirrors the textarea and ends with a zero-width character.
    // Position the effect at its insertion point, including after a trailing newline.
    function caret() {
      // Textareas can auto-pan after input but before their scroll event is delivered.
      sync();
      const it = document.createTreeWalker($("paint"), NodeFilter.SHOW_TEXT);
      let remaining = editor.selectionEnd,
        node;
      while ((node = it.nextNode())) {
        if (remaining >= node.length) {
          remaining -= node.length;
          continue;
        }
        const range = document.createRange();
        range.setStart(node, remaining);
        range.collapse(true);
        const rect = range.getBoundingClientRect();
        if (rect.height) {
          const viewport = editor.getBoundingClientRect();
          const paint = $("paint");
          // Account for scrollbar widths or deferred browser scroll positions.
          const left = rect.left + paint.scrollLeft - editor.scrollLeft;
          const top = rect.top + paint.scrollTop - editor.scrollTop;
          return {
            left: Math.min(
              viewport.left + editor.clientWidth - 2,
              Math.max(viewport.left, left),
            ),
            top: Math.min(
              viewport.top + editor.clientHeight - rect.height,
              Math.max(viewport.top, top),
            ),
            height: rect.height,
          };
        }
        break;
      }
    }
    function spawn(canvas, rect, now, erase = false) {
      if (!rect || !canvas.clientWidth) return;
      prepare(canvas);
      if (!ctx) return;
      const { fxPower: power, fxStyle: kind, fxShake } = state.game;
      const bounds = canvas.getBoundingClientRect();
      const x = rect.left - bounds.left,
        y = rect.top - bounds.top + rect.height * 0.5;
      if (x < 0 || x > canvas.width || y < 0 || y > canvas.height) return;
      const sign = x > canvas.width - 75 ? -1 : 1,
        dir = y < 46 ? 1 : -1;
      const strength = (0.62 + power * 0.19) * (erase ? 0.68 : 1);
      const palette = palettes[kind];
      if (!palette) return;
      if (fxShake && now - lastShake > 95) {
        lastShake = now;
        const stage = canvas === live ? box : canvas.parentElement;
        const a = 0.7 * power;
        shake?.cancel();
        shake = stage.animate(
          [0, a, -a * 0.75, a * 0.35, 0].map((dx) => ({
            transform: "translate(" + dx + "px," + dx * 0.35 + "px)",
          })),
          { duration: 105 },
        );
      }
      const count = (kind === "burst" ? 5 : 2) + power * 2;
      for (let i = 0; i < count; i++) {
        const main = i === 0;
        const angle = (rand() - 0.5) * 2.6 + dir * 0.52;
        const speed = (23 + rand() * 42) * strength;
        const p = {
          kind,
          main,
          x,
          y,
          born: now,
          duration: 300 + rand() * 170,
          dx: sign * Math.cos(angle) * speed,
          dy: Math.sin(angle) * speed,
          color: palette[Math.floor(rand() * palette.length)],
          size: 2 + Math.floor(rand() * 3),
          r: rand() * 6,
        };
        if (kind === "coins" && main) {
          p.duration = 570;
          p.dx = sign * 37 * strength;
          p.dy = dir * 50 * strength;
          if (canvas !== live) {
            // Fit the full sprite and its downward acceleration inside a short demo stage.
            const room = dir > 0 ? canvas.height - y - 10 : y - 10;
            p.dy =
              dir *
              Math.min(Math.abs(p.dy), Math.max(0, room - (dir > 0 ? 19 : 0)));
          }
        } else if (kind === "zap" && main) {
          p.duration = 225;
          p.bolt = [[0, 0]];
          for (let j = 1; j <= 8; j++)
            p.bolt.push([
              Math.round(sign * j * 7 * strength),
              Math.round(dir * j * 3 * strength + (rand() - 0.5) * 16),
            ]);
        } else if (kind === "stars") {
          p.duration = 490 + rand() * 160;
          p.dx = sign * (16 + rand() * 63) * strength;
          p.dy = (rand() - 0.55) * 64 * strength;
        } else if (kind === "ember") {
          p.duration = 430 + rand() * 100;
          p.dx = sign * (13 + rand() * 29) * strength;
          p.dy = (dir > 0 ? rand() - 0.35 : -rand()) * 80 * strength;
        }
        effects.push(p);
      }
      if (effects.length > 96) effects.splice(0, effects.length - 96);
    }
    function sprite(kind, x, y, scale, squash = 1, tint) {
      const art = sprites[kind];
      for (let j = 0; j < art.length; j++) {
        const row = art[j];
        for (let k = 0; k < row.length; k++) {
          const key = row[k];
          if (key === ".") continue;
          ctx.fillStyle = tint || colors[key];
          ctx.fillRect(
            Math.round(x + (k - row.length / 2) * scale * squash),
            Math.round(y + (j - art.length / 2) * scale),
            Math.ceil(scale * squash),
            scale,
          );
        }
      }
    }
    function draw(p, t) {
      const { x, y, kind, main, dx, dy, r, size, color } = p;
      const u = 1 - (1 - t) ** 2;
      let a = x + dx * u,
        b = y + dy * u;
      ctx.globalAlpha = Math.min(1, (1 - t) * 2.1);
      if (kind === "zap" && main) {
        ctx.lineJoin = "bevel";
        for (const width of [5, 2]) {
          ctx.beginPath();
          ctx.lineWidth = width;
          ctx.strokeStyle = width === 5 ? "#904dff" : "#aaffff";
          for (const [xx, yy] of p.bolt)
            ctx.lineTo(x + xx * (0.72 + u * 0.28), y + yy);
          ctx.stroke();
        }
        return;
      }
      if (kind === "coins" && main) {
        sprite(
          "coins",
          x + dx * t,
          y + dy * Math.sin(t * 2.8) + 19 * t * t,
          2,
          0.26 + 0.74 * Math.abs(Math.cos(2 * Math.PI * t)),
        );
        return;
      }
      if (kind === "stars") {
        b += t * t * 61;
        if (main || size === 4) {
          sprite("stars", a, b, main ? 2 : 1, 1, color);
          return;
        }
      } else if (kind === "ember") {
        a += Math.sin(9 * t + r) * 4;
        if (main) {
          sprite("ember", a, b, 2);
          return;
        }
      } else b += t * t * 32;
      const w = Math.max(1, Math.ceil(size * (1 - t)));
      ctx.fillStyle = color;
      ctx.fillRect(
        Math.round(a),
        Math.round(b),
        w,
        kind === "ember" ? w * 2 : w,
      );
    }
    function tick(now) {
      frame = 0;
      if (document.hidden || reduce.matches || state.game.fxStyle === "off") {
        clear();
        return;
      }
      if (pending) {
        const erase = pending === "erase";
        pending = false;
        if (document.activeElement === editor) spawn(live, caret(), now, erase);
      }
      if (demo && now >= demo.next) {
        if (!modal.open || !$("fxDemo")) {
          clear();
          return;
        }
        $("fxWord").textContent = "Hello!".slice(0, ++demo.step);
        spawn($("fxDemo"), $("fxCaret").getBoundingClientRect(), now);
        if (demo.step === 6) demo = 0;
        else demo.next = now + 110;
      }
      if (ctx) {
        ctx.clearRect(0, 0, target.width, target.height);
        for (let i = effects.length - 1; i >= 0; i--) {
          const p = effects[i],
            t = (now - p.born) / p.duration;
          if (t >= 1) effects.splice(i, 1);
          else draw(p, t);
        }
      }
      if (effects.length || demo) frame = requestAnimationFrame(tick);
    }
    function input(e) {
      if (
        reduce.matches ||
        isBusy() ||
        state.game.fxStyle === "off" ||
        e?.isComposing
      )
        return;
      const type = e?.inputType;
      if (
        e &&
        ![
          "insertText",
          "insertFromComposition",
          "deleteContentBackward",
          "deleteContentForward",
          "insertLineBreak",
          "insertParagraph",
        ].includes(type)
      )
        return;
      pending = type?.startsWith("delete") ? "erase" : "insert";
      if (!frame) frame = requestAnimationFrame(tick);
    }
    function preview() {
      clear();
      if (reduce.matches || state.game.fxStyle === "off") return;
      demo = { step: 0, next: 0 };
      frame = requestAnimationFrame(tick);
    }
    function refresh() {
      const g = state.game,
        off = g.fxStyle === "off",
        pause = reduce.matches;
      $("fxStyle").value = g.fxStyle;
      $("fxPower").value = g.fxPower;
      $("fxShake").checked = g.fxShake;
      $("fxLevel").textContent = ["", "Gentle", "Normal", "Max"][g.fxPower];
      $("fxPower").setAttribute("aria-valuetext", $("fxLevel").textContent);
      $("fxPower").disabled =
        $("fxShake").disabled =
        $("fxPreview").disabled =
          off || pause;
      $("fxHint").textContent = pause
        ? "Paused by Reduce Motion."
        : off
          ? "Typing effects are off."
          : "Preview leaves your code unchanged.";
    }
    function settings() {
      clear();
      refresh();
      const change = () => {
        refresh();
        persist();
        preview();
      };
      $("fxStyle").onchange = (e) => {
        state.game.fxStyle = e.target.value;
        change();
      };
      $("fxPower").oninput = (e) => {
        state.game.fxPower = +e.target.value;
        change();
      };
      $("fxShake").onchange = (e) => {
        state.game.fxShake = e.target.checked;
        change();
      };
      $("fxPreview").onclick = preview;
    }
    editor.addEventListener("blur", clear);
    modal.addEventListener("close", clear);
    document.addEventListener("visibilitychange", clear);
    window.addEventListener("resize", clear);
    reduce.addEventListener("change", () => {
      clear();
      if ($("fxStyle")) refresh();
    });
    return { settings, clear, input };
  })();

  return { typingFx };
}
