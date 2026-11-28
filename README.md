# DealHound — Black Friday Deal Finder 2026

[![make.fun](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![Rank](https://make.fun/badge/black-friday-deal-finder-01/abitaceng2221-cmyk/black-friday-deal-finder-01/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![Reward](https://make.fun/badge/black-friday-deal-finder-01/abitaceng2221-cmyk/black-friday-deal-finder-01/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01)

Entry for the make.fun bounty [Build the best real Black Friday deal finder](https://make.fun/bounty/black-friday-deal-finder-01).

DealHound is a static, offline deal finder for Black Friday and Cyber Monday 2026. It lists nine real deals from Amazon US and Amazon UK — every price was read at the store (or in a deals roundup that names the store) on 27–28 November 2026, and each deal card says when its price was checked and where it was read. Discounts are computed from the sale price and the usual price, never typed in by hand. The site has search and filters by category, store and discount, sorting by discount, price and rating, and a page for each deal on a hash route.

## Run

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

This copies `app/` and `screenshots/` to the output directory and writes `dossier.json`. To look at the site while building it, serve `app/` with any static server, for example:

```sh
python3 -m http.server 8080 --directory app
```

then open http://localhost:8080.

## Deals

- Apple AirPods Pro 3 — Amazon US $149 (was $249), Amazon UK £155.98 (was £219)
- PlayStation DualSense controller — Amazon US $54 (was $74.99)
- Roku Streaming Stick Plus — Amazon US $34 (was $59.99)
- Amazon Fire TV Stick 4K Plus — Amazon US $29.99 (was $69.99)
- Amazon Kindle Paperwhite 16GB (2024) — Amazon US $129.99 (was $199.99), Amazon UK £119.99 (was £184.99)
- KitchenAid Artisan 5-Quart stand mixer — Amazon US $349.95 (was $499.99)
- Dyson Cyclone V10 Origin — Amazon US $328.69 (was $479.99)

Product photos are real product photographs from Wikimedia Commons. DealHound is not affiliated with Amazon or any brand shown.
