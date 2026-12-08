# MANJURMATI HIGH SCHOOL — LIGHTHOUSE SCORECARD (RUN 4)

**Audit Tooling:** Lighthouse `13.7.0` (`Chromium headless`), Desktop preset (`1350×940`), Mobile preset (throttled Slow 4G `1.6 Mbps / 150ms RTT`, `4×` CPU slowdown, `412×823`).  
**Method:** Environments are reported strictly separately without blending scores. Where repeated runs occurred, **median (min–max)** is shown when values varied. Raw `.report.json` and `.report.html` files are archived in `Docs/run-04-verification/`.

---

## 1. Local Baseline (`http://127.0.0.1:3110` · Commit `5c3ce97` · 3 Cold Runs per Route/Profile)

| Route | Device | Performance | Accessibility | Best Practices | SEO *(noindex)* | LCP | CLS | TBT | Transfer |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `/` | Desktop | `100` | `96` | `100` | `63` | `205 ms` (`205–207`) | `0.005` | `0 ms` | `1,274 KB` |
| `/` | Mobile | `100` | `96` | `100` | `63` | `755 ms` (`754–755`) | `0.0034` (`0–0.0034`) | `10 ms` (`10–11`) | `738 KB` |
| `/heritage` | Desktop | `99` | `96` | `100` | `63` | `886 ms` (`885–886`) | `0.0005` | `0 ms` | `1,243 KB` |
| `/heritage` | Mobile | **`89`** (`86–89`) | `96` | `100` | `63` | **`3,831 ms`** (`3,831–4,279`) | `0.001` | `9 ms` | `1,232 KB` |
| `/education` | Desktop | `100` | `96` | `100` | `63` | `425 ms` | `0.0005` | `0 ms` | `589 KB` |
| `/education` | Mobile | `99` | `96` | `100` | `63` | `1,955 ms` (`1,955–1,956`) | `0.001` | `10 ms` | `693 KB` |
| `/campus-life` | Desktop | `99` | `96` | `100` | `63` | `865 ms` (`865–867`) | `0.0005` | `0 ms` | `1,378 KB` |
| `/campus-life` | Mobile | **`89`** (`84–89`) | `96` | `100` | `63` | **`3,830 ms`** (`3,829–4,504`) | `0.001` | `10 ms` | `1,269 KB` |
| `/admissions` | Desktop | `100` | `96` | `100` | `63` | `585 ms` (`583–585`) | `0.0005` | `0 ms` | `1,005 KB` |
| `/admissions` | Mobile | `97` (`96–98`) | `96` | `100` | `63` | `2,629 ms` (`2,480–2,705`) | `0.001` | `9 ms` | `683 KB` |
| `/contact` | Desktop | `100` | `96` | `100` | `63` | `484 ms` (`484–485`) | **`0.0536`** | `0 ms` | `696 KB` |
| `/contact` | Mobile | `99` (`98–99`) | `96` | `100` | `63` | `2,254 ms` (`2,254–2,404`) | `0.001` | `8 ms` | `681 KB` |

---

## 2. Local Optimized Build — Presentation Mode (`http://127.0.0.1:3111` · Commit `6492961` · 3 Cold Runs per Route/Profile)

| Route | Device | Performance | Accessibility | Best Practices | SEO *(noindex)* | LCP | CLS | TBT | Transfer |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `/` | Desktop | **`100`** | **`100`** | **`100`** | `66` | `231 ms` (`225–239`) | `0.0016` | `0 ms` | `720 KB` |
| `/` | Mobile | **`100`** | **`100`** | **`100`** | `66` | `837 ms` (`836–838`) | `0.0012` | `43 ms` (`9–46`) | `479 KB` |
| `/heritage` | Desktop | **`100`** | **`100`** | **`100`** | `66` | `545 ms` (`544–546`) | `0.0001` | `0 ms` | `629 KB` |
| `/heritage` | Mobile | **`100`** | **`100`** | **`100`** | `66` | `1,730 ms` (`1,655–1,805`) | `0.0006` | `33 ms` (`27–39`) | `637 KB` |
| `/education` | Desktop | **`100`** | **`100`** | **`100`** | `66` | `365 ms` (`364–365`) | `0.0001` | `0 ms` | `448 KB` |
| `/education` | Mobile | **`100`** | **`100`** | **`100`** | `66` | `1,055 ms` (`1,054–1,431`) | `0.0006` | `11 ms` (`10–11`) | `439 KB` |
| `/campus-life` | Desktop | **`100`** | **`100`** | **`100`** | `66` | `546 ms` (`545–547`) | `0.0001` | `0 ms` | `699 KB` |
| `/campus-life` | Mobile | **`100`** | **`100`** | **`100`** | `66` | `1,279 ms` (`1,279–1,355`) | `0.0006` | `25 ms` (`13–35`) | `640 KB` |
| `/admissions` | Desktop | **`100`** | **`100`** | **`100`** | `66` | `385 ms` (`383–385`) | `0.0001` | `0 ms` | `474 KB` |
| `/admissions` | Mobile | **`100`** | **`100`** | **`100`** | `66` | `1,353 ms` (`1,353–1,354`) | `0.0006` | `10 ms` (`8–32`) | `442 KB` |
| `/contact` | Desktop | **`100`** | **`100`** | **`100`** | `66` | `323 ms` (`323–324`) | **`0.0001`** | `0 ms` | `413 KB` |
| `/contact` | Mobile | **`100`** | **`100`** | **`100`** | `66` | `1,129 ms` | `0.0006` | `11 ms` (`10–11`) | `429 KB` |

*(SEO = `66` reflects intentional presentation-stage `is-crawlable: 0` due to `noindex, nofollow`; all other SEO checks passed `100%`.)*

---

## 3. Isolated Local Production SEO Mode Test (`http://127.0.0.1:3114` · `SITE_MODE=production` · `manjurmatihighschool.com`)

| Route | Device | Performance | Accessibility | Best Practices | SEO *(Indexable)* | LCP | CLS | TBT | Transfer |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `/` | Desktop | `100` | `100` | `100` | **`100`** | `233 ms` | `0.0016` | `0 ms` | `721 KB` |
| `/` | Mobile | `100` | `100` | `100` | **`100`** | `838 ms` | `0.0012` | `43 ms` | `479 KB` |
| `/heritage` | Desktop | `100` | `100` | `100` | **`100`** | `545 ms` | `0.0001` | `0 ms` | `629 KB` |
| `/heritage` | Mobile | `100` | `100` | `100` | **`100`** | `1,805 ms` | `0.0006` | `32 ms` | `637 KB` |
| `/education` | Desktop | `100` | `100` | `100` | **`100`** | `365 ms` | `0.0001` | `0 ms` | `448 KB` |
| `/education` | Mobile | `100` | `100` | `100` | **`100`** | `1,430 ms` | `0.0006` | `50 ms` | `439 KB` |
| `/campus-life` | Desktop | `100` | `100` | `100` | **`100`** | `545 ms` | `0.0001` | `0 ms` | `699 KB` |
| `/campus-life` | Mobile | `100` | `100` | `100` | **`100`** | `1,280 ms` | `0.0006` | `31 ms` | `640 KB` |
| `/admissions` | Desktop | `100` | `100` | `100` | **`100`** | `385 ms` | `0.0001` | `0 ms` | `475 KB` |
| `/admissions` | Mobile | `100` | `100` | `100` | **`100`** | `1,353 ms` | `0.0006` | `10 ms` | `442 KB` |
| `/contact` | Desktop | `100` | `100` | `100` | **`100`** | `434 ms` | `0.0001` | `0 ms` | `414 KB` |
| `/contact` | Mobile | `100` | `100` | `100` | **`100`** | `1,129 ms` | `0.0006` | `10 ms` | `429 KB` |

---

## 4. Live Vercel Presentation Deployment (`https://manjurmati-high.vercel.app` · Commit `707c7f5` · 2 Cold Runs per Route/Profile)

| Route | Device | Performance | Accessibility | Best Practices | SEO *(noindex)* | LCP | CLS | TBT | Transfer |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `/` | Desktop | `100` | `100` | `100` | `66` | `316.5 ms` (`279–354`) | `0` | `0 ms` | `709 KB` |
| `/` | Mobile | `100` | `100` | `100` | `66` | `1,025 ms` (`1,018–1,032`) | `0.0003` (`0–0.0005`) | `17 ms` | `470 KB` |
| `/heritage` | Desktop | `100` | `100` | `100` | `62` (`58–66`)* | `450.5 ms` (`441–460`) | `0` | `0 ms` | `640 KB` |
| `/heritage` | Mobile | `99.5` (`99–100`) | `100` | `100` | `66` | `1,755 ms` (`1,541–1,969`) | `0` | `26 ms` | `649 KB` |
| `/education` | Desktop | `100` | `100` | `100` | `66` | `426.5 ms` (`351–502`) | `0` | `0 ms` | `437 KB` |
| `/education` | Mobile | `100` | `100` | `100` | `66` | `1,680.5 ms` (`1,649–1,712`) | `0.0006` | `10 ms` | `430 KB` |
| `/campus-life` | Desktop | `100` | `100` | `100` | `66` | `488.5 ms` (`429–548`) | `0.0001` | `0 ms` | `688 KB` |
| `/campus-life` | Mobile | `100` | `100` | `100` | `66` | `1,610.5 ms` (`1,458–1,763`) | `0.0006` | `11.5 ms` | `631 KB` |
| `/admissions` | Desktop | `100` | `100` | `100` | `66` | `421 ms` (`419–423`) | `0` | `0 ms` | `485 KB` |
| `/admissions` | Mobile | `100` | `100` | `100` | `66` | `1,465 ms` | `0` | `11 ms` | `454 KB` |
| `/contact` | Desktop | `100` | `100` | `100` | `66` | `443 ms` (`348–538`) | `0.0001` | `0 ms` | `425 KB` |
| `/contact` | Mobile | `99.5` (`99–100`) | `100` | `100` | `66` | `1,599.5 ms` (`1,392–1,807`) | `0` | `9.5 ms` | `441 KB` |

*\*`/heritage` Desktop Run 2 experienced a transient `robots.txt` fetch timeout during Lighthouse verification (`58` vs `66`); `is-crawlable: 0` is intentional staging `noindex`.*

---

## 5. Live GitHub Pages Presentation Deployment (`https://krishna00s.github.io/Manjurmati-High` · Commit `707c7f5` · 2 Cold Runs per Route/Profile)

| Route | Device | Performance | Accessibility | Best Practices | SEO *(noindex)* | LCP | CLS | TBT | Transfer |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `/` | Desktop | `100` | `100` | `100` | `63` | `397 ms` (`292–502`) | `0.0008` (`0–0.0016`) | `0 ms` | `719 KB` |
| `/` | Mobile | `100` | `100` | `100` | `63` | `909 ms` (`908–910`) | `0` | `14.5 ms` | `478 KB` |
| `/heritage/` | Desktop | `100` | `100` | `100` | `63` | `465 ms` (`435–495`) | `0` | `0 ms` | `649 KB` |
| `/heritage/` | Mobile | `99.5` (`99–100`) | `100` | `100` | `63` | `1,915.5 ms` (`1,836–1,995`) | `0` | `25 ms` | `657 KB` |
| `/education/` | Desktop | `100` | `100` | `100` | `63` | `463 ms` | `0` | `0 ms` | `446 KB` |
| `/education/` | Mobile | `99.5` (`99–100`) | `100` | `100` | `63` | `1,595.5 ms` (`1,352–1,839`) | `0.0003` | `10.5 ms` | `438 KB` |
| `/campus-life/` | Desktop | `100` | `100` | `100` | `63` | `524 ms` (`507–541`) | `0` | `0 ms` | `697 KB` |
| `/campus-life/` | Mobile | `99.5` (`99–100`) | `100` | `100` | `63` | `1,662.5 ms` (`1,429–1,896`) | `0` | `9 ms` | `639 KB` |
| `/admissions/` | Desktop | `100` | `100` | `100` | `63` | `426.5 ms` (`390–463`) | `0.0001` | `0 ms` | `494 KB` |
| `/admissions/` | Mobile | `99.5` (`99–100`) | `100` | `100` | `63` | `1,634 ms` (`1,434–1,834`) | `0.0003` | `10 ms` | `462 KB` |
| `/contact/` | Desktop | `100` | `100` | `100` | `63` | `452.5 ms` (`445–460`) | `0` | `0 ms` | `434 KB` |
| `/contact/` | Mobile | `100` | `100` | `100` | `63` | `1,575.5 ms` (`1,364–1,787`) | `0` | `9.5 ms` | `449 KB` |
