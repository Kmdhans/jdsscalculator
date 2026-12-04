const money = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

const numberFormat = new Intl.NumberFormat("en-IN", {
  maximumFractionDigits: 2,
});

const app = document.querySelector("#app");
const title = document.querySelector("#title");

function formatNumber(value) {
  return numberFormat.format(value);
}

function formatMoney(value) {
  return money.format(value);
}

function countFrom(input) {
  const count = Number(input.value);
  if (!Number.isFinite(count) || count < 0) return 0;
  return count;
}

function sliderMarkup(id, label, min, max, value) {
  return `
    <div class="slider">
      <input
        id="${id}"
        type="range"
        min="${min}"
        max="${max}"
        step="1"
        value="${value}"
        aria-label="${label}"
      />
      <output for="${id}">${value}</output>
      <div class="scale" aria-hidden="true"><span>${min}</span><span>${max}</span></div>
    </div>
  `;
}

function render(config) {
  const attendance = config.attendance;
  title.textContent = config.title;
  document.title = config.title;

  const items = config.lines
    .map(
      (line) => `
        <li data-id="${line.id}">
          <div class="line-top">
            <div>
              <h3>${line.product}</h3>
              <p class="hint">${formatNumber(line.point)} ${line.point === 1 ? "pt" : "pts"} · ${formatMoney(line.amountPerPoint)} each · <span data-eligible>0</span> pts</p>
            </div>
            <p class="line-pay" data-payout>₹0</p>
          </div>
          ${sliderMarkup(
            `${line.id}-count`,
            `Total activation for ${line.product}`,
            line.min,
            line.max,
            line.defaultCount
          )}
        </li>
      `
    )
    .join("");

  app.innerHTML = `
    <form id="calculator">
      <div class="rows">
        <section class="attendance" aria-labelledby="attendance-title">
          <div class="line-top">
            <div>
              <p class="eyebrow">Attendance</p>
              <h2 id="attendance-title">${attendance.label}</h2>
              <p class="hint">${formatMoney(attendance.daySalary)} day salary</p>
            </div>
            <p class="line-pay" id="attendance-payout">₹0</p>
          </div>
          ${sliderMarkup(
            "attendance-days",
            `Days attended for ${attendance.label}`,
            attendance.min,
            attendance.max,
            attendance.defaultDays
          )}
        </section>
        <ul class="products">${items}</ul>
      </div>
      <footer class="total-bar">
        <div>
          <p class="total-label">Total Projected Payout</p>
          <p class="total-value" id="total">₹0</p>
        </div>
        <div class="actions">
          <button type="button" id="reset">Reset</button>
          <button type="button" id="save">Save</button>
          <button type="button" id="share" hidden>Share</button>
        </div>
      </footer>
    </form>
  `;

  const form = document.querySelector("#calculator");
  const daysInput = document.querySelector("#attendance-days");
  const attendancePayout = document.querySelector("#attendance-payout");
  const total = document.querySelector("#total");
  const inputs = config.lines.map((line) => document.querySelector(`#${line.id}-count`));

  function showCount(input) {
    input.parentElement.querySelector("output").textContent = input.value;
  }

  function recalculate() {
    const days = countFrom(daysInput);
    showCount(daysInput);
    const salary = days * attendance.daySalary;
    attendancePayout.textContent = formatMoney(salary);

    let sum = salary;
    config.lines.forEach((line, index) => {
      const input = inputs[index];
      const count = countFrom(input);
      showCount(input);
      const eligible = count * line.point;
      const payout = eligible * line.amountPerPoint;
      const item = input.closest("li");
      item.querySelector("[data-eligible]").textContent = formatNumber(eligible);
      item.querySelector("[data-payout]").textContent = formatMoney(payout);
      sum += payout;
    });
    total.textContent = formatMoney(sum);
  }

  form.addEventListener("input", (event) => {
    if (event.target.type !== "range") return;
    recalculate();
  });

  document.querySelector("#reset").addEventListener("click", () => {
    daysInput.value = String(attendance.defaultDays);
    config.lines.forEach((line, index) => {
      inputs[index].value = String(line.defaultCount);
    });
    recalculate();
  });

  function figures() {
    const days = countFrom(daysInput);
    const salary = days * attendance.daySalary;
    const lines = config.lines.map((line, index) => {
      const count = countFrom(inputs[index]);
      const eligible = count * line.point;
      return {
        product: line.product,
        count,
        eligible,
        payout: eligible * line.amountPerPoint,
      };
    });
    const totalAmount = salary + lines.reduce((sum, line) => sum + line.payout, 0);
    return { days, salary, lines, totalAmount };
  }

  function fitText(ctx, text, maxWidth) {
    if (ctx.measureText(text).width <= maxWidth) return text;
    let trimmed = text;
    while (trimmed.length > 1 && ctx.measureText(`${trimmed}…`).width > maxWidth) {
      trimmed = trimmed.slice(0, -1);
    }
    return `${trimmed}…`;
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function payoutBlob() {
    const data = figures();
    const width = 1080;
    const margin = 48;
    const rowGap = 16;
    const rowH = 108;
    const headerH = 168;
    const totalH = 128;
    const rowCount = 1 + data.lines.length;
    const height = headerH + rowCount * rowH + rowCount * rowGap + totalH + margin;
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    const contentW = width - margin * 2;

    ctx.fillStyle = "#f6f1e8";
    ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = "#9a4b12";
    ctx.font = "700 26px Segoe UI, system-ui, sans-serif";
    ctx.fillText("JDSS", margin, 62);
    ctx.fillStyle = "#1c1915";
    ctx.font = "700 48px Segoe UI, system-ui, sans-serif";
    ctx.fillText(fitText(ctx, config.title, contentW), margin, 118);

    let y = headerH;

    function card(name, detail, amount, dark) {
      const h = dark ? totalH : rowH;
      ctx.fillStyle = dark ? "#1f3d34" : "#fffdf8";
      roundRect(ctx, margin, y, contentW, h, 18);
      ctx.fill();
      if (!dark) {
        ctx.strokeStyle = "#e4dccf";
        ctx.lineWidth = 2;
        ctx.stroke();
      }
      const textMax = contentW - 300;
      ctx.textAlign = "left";
      ctx.fillStyle = dark ? "#f6f3ec" : "#1c1915";
      ctx.font = "700 34px Segoe UI, system-ui, sans-serif";
      ctx.fillText(fitText(ctx, name, textMax), margin + 28, y + (dark ? 78 : 46));
      if (!dark) {
        ctx.font = "26px Segoe UI, system-ui, sans-serif";
        ctx.fillStyle = "#5e584f";
        ctx.fillText(fitText(ctx, detail, textMax), margin + 28, y + 84);
      }
      ctx.textAlign = "right";
      ctx.fillStyle = dark ? "#f6f3ec" : "#1c1915";
      ctx.font = dark
        ? "700 48px Segoe UI, system-ui, sans-serif"
        : "700 34px Segoe UI, system-ui, sans-serif";
      ctx.fillText(formatMoney(amount), width - margin - 28, y + (dark ? 78 : 66));
      ctx.textAlign = "left";
      y += h + rowGap;
    }

    card(
      attendance.label,
      `${formatNumber(data.days)} days · ${formatMoney(attendance.daySalary)} each`,
      data.salary,
      false
    );
    data.lines.forEach((line) => {
      card(line.product, `${formatNumber(line.count)} · ${formatNumber(line.eligible)} pts`, line.payout, false);
    });
    card("Total projected payout", "", data.totalAmount, true);

    return new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
  }

  function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
  }

  document.querySelector("#save").addEventListener("click", async () => {
    downloadBlob(await payoutBlob(), "jdss-payout.png");
  });

  const shareButton = document.querySelector("#share");
  let canShare = false;
  if (typeof navigator.share === "function" && typeof navigator.canShare === "function") {
    try {
      const probe = new File([new Uint8Array([0])], "jdss-payout.png", { type: "image/png" });
      canShare = navigator.canShare({ files: [probe] });
    } catch {
      canShare = false;
    }
  }
  if (canShare) shareButton.hidden = false;

  shareButton.addEventListener("click", async () => {
    const blob = await payoutBlob();
    const file = new File([blob], "jdss-payout.png", { type: "image/png" });
    try {
      await navigator.share({ files: [file], title: config.title });
    } catch (error) {
      if (error && error.name === "AbortError") return;
    }
  });

  recalculate();
}

async function start() {
  try {
    const response = await fetch("config.json");
    if (!response.ok) throw new Error(`Could not load config.json (${response.status})`);
    const config = await response.json();
    if (!config.attendance || !Number.isFinite(config.attendance.daySalary)) {
      throw new Error("config.json is missing the attendance day salary");
    }
    if (!Array.isArray(config.lines) || config.lines.length === 0) {
      throw new Error("config.json has no lines");
    }
    render(config);
  } catch (error) {
    app.innerHTML = `<p class="status error">${error.message}. Serve this folder over HTTP so the page can read config.json.</p>`;
  }
}

start();
