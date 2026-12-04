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
      <footer class="total-bar">
        <div>
          <p class="total-label">Total Projected Payout</p>
          <p class="total-value" id="total">₹0</p>
        </div>
        <button type="button" id="reset">Reset</button>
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
