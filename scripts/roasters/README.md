# Roaster recipe collector

Builds `src/data/roasterBeans.ts` from the product pages of modernsupply.com.sa and roastinghouse.sa. Needs Python 3.10+, no packages.

1. Make an empty working folder with a `pages` folder inside, and copy `ms_urls.json` into it. That file is the list of Modern Supply product pages as of 2026-12-15; add new product URLs to it by hand.
2. Save https://roastinghouse.sa/coffee-new.html and its pages 2 and 3 (`?p=2`, `?p=3`) there as `rh_coffee-new.html`, `rh_p2.html` and `rh_p3.html`.
3. Run, with `WORK` as that folder:

```bash
python fetch.py WORK      # download the pages, a few at a time
python extract.py WORK    # name, price and description -> products.json
python parse.py WORK      # recipes -> roaster_beans.json, plus review.txt
python gen.py WORK ../../src/data/roasterBeans.ts
```

Read `review.txt` before publishing: it shows each parsed recipe next to the roaster's words. `special()` and `correct()` in `parse.py` hold rules for wording the general parser gets wrong.
