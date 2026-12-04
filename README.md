# JDSS-1 Incentive Calculator

Source sheet: `jdss_working.xlsx`, Sheet1, range `D5:I14`.

The table estimates a projected incentive payout from activation counts. Product names stay constant. Point and Amount per Point are configurable rates. Total Activation is the count entered for a calculation. Eligible points, line payouts, and the total are formulas.

## What stays fixed and what can change

| Kind | Fields |
|---|---|
| Constant | Product names. The line items do not change. |
| Configurable | Point and Amount per Point. These are the rate settings for each product. The workbook holds the current defaults. MNP participation is separate: the day count is entered, and the day salary is ₹220. |
| Calculation input | Total Activation (yellow cells). |
| Calculated | Eligible Point on the product rows, Eligible Payout on every row, and Total Projected Payout. |

## Columns

| Column | Header | Role |
|---|---|---|
| D | Product | Constant line item name |
| E | Point | Configurable. Points earned per activation |
| F | Amount per Point | Configurable. Rupees paid per eligible point |
| G | Total Activation | Count entered for this calculation (yellow) |
| H | Eligible Point | Calculated points that count toward payout |
| I | Eligible Payout | Calculated rupees for that line |

The title in `D5:I5` is **JDSS-1 Incentive Calculator**.

## Product rows

Rows 8–13 share the same formulas:

- Eligible Point = Total Activation × Point (`H = G * E`)
- Eligible Payout = Eligible Point × Amount per Point (`I = H * F`)

| Row | Product | Point | Amount per Point | Sample activations | Eligible points | Sample payout |
|---|---|---:|---:|---:|---:|---:|
| 8 | MNP Activation | 2 | 75 | 5 | 10 | 750 |
| 9 | New Sim Actication | 1 | 75 | 20 | 20 | 1,500 |
| 10 | Fibre Activation / installation | 4 | 75 | 40 | 160 | 12,000 |
| 11 | COCP New sim | 2 | 75 | 10 | 20 | 1,500 |
| 12 | COCP MNP | 3 | 75 | 20 | 60 | 4,500 |
| 13 | SKYC SIM Delivered | 0.5 | 50 | 100 | 50 | 2,500 |

The numbers above are the defaults currently stored in the workbook. Point and Amount per Point can be changed; the product names cannot. With those defaults, most products pay ₹75 per point. SKYC SIM Delivered pays ₹50 per point, and each delivery is half a point.

The product name **New Sim Actication** is spelled that way in the sheet.

## MNP participation days

**No.of Days MNP Participated** is attendance, not a product row. Each day he attends, he is eligible for a day salary of ₹220.

In the sheet this is row 7. Point and Amount per Point are blank. `G7` is the day count (sample 20). `H7` is the day salary, 220. Payout is `I7 = H7 * G7`, so 220 × 20 = 4,400.

On the site this block sits above the product table. The day count is typed on the page. The day salary stays in `config.json` as `attendance.daySalary`.

## Total

**Total Projected Payout** (`D14` / `I14`) is `=SUM(I7:I13)`.

With the sample inputs in the workbook, that total is **₹27,150**:

| Line | Payout |
|---|---:|
| No.of Days MNP Participated | 4,400 |
| MNP Activation | 750 |
| New Sim Actication | 1,500 |
| Fibre Activation / installation | 12,000 |
| COCP New sim | 1,500 |
| COCP MNP | 4,500 |
| SKYC SIM Delivered | 2,500 |
| **Total** | **27,150** |

Changing Total Activation recalculates that line’s eligible points and payout, then the total. Changing a product’s Point or Amount per Point does the same, using the new rate. Changing the MNP day count recalculates the attendance salary at ₹220 per day, then the total.

## Site

The static calculator is `index.html`, `styles.css`, and `app.js`. It reads products, rates, and slider ranges only from `config.json`. Counts are set with sliders and are not saved.

MNP attendance is a separate block. Payout there is days attended × `attendance.daySalary` (₹220). Its slider runs from `min` 0 to `max` 31.

Product slider ranges:

| Product | Range |
|---|---|
| MNP Activation | 0–100 |
| New Sim Actication | 0–200 |
| Fibre Activation / installation | 0–100 |
| COCP New sim | 0–100 |
| COCP MNP | 0–100 |
| SKYC SIM Delivered | 0–200 |

To change a rate, the day salary, or a slider maximum, edit `config.json` and refresh. Product names stay in that file as constants.

Open the folder through a local web server. Loading `index.html` as a file will not fetch `config.json`.

```
python -m http.server 8080
```

Then open `http://localhost:8080`. With the sample counts in `config.json`, the total is ₹27,150.
