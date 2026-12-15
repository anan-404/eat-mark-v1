# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend enabling type-aware lint rules by installing `tsrs` and editing `.oxlintrc.json`:

```json
{
  "$schema": "./node_modules/oxlint/configuration_schema.json",
  "plugins": ["react", "typescript", "oxc"],
  "options": {
    "typeAware": true
  },
  "rules": {
    "react/rules-of-hooks": "error",
    "react/only-export-components": ["warn", { "allowConstantExport": true }]
  }
}
```

See the [Oxlint rules documentation](https://oxc.rs/docs/guide/usage/linter/rules) for the full list of rules and categories.

## Nutrition reference in E.A.T.

Open **Nutrition** in the bottom navigation. The guide separates Indian reference-adult values (ICMR–NIN/FSSAI), WHO dietary guidance, and the optional National Academies adult energy estimate. Sources and units are shown in the guide. Calculator entries are not saved and do not change meal logs or goals. The guide is educational; it does not calculate micronutrients for recipes or recommend supplements or weight loss.

With Node 24+, run `node --test tests/energyReference.test.mjs` to check the calculator and input validation.

**Meals → Low-oil air fryer** opens the separate air fryer collection. These recipes use up to one teaspoon of added oil each and provide temperature, a time range, and what to look for when the food is done. Existing diet and fridge filters still apply. Run `node --test tests/*.test.mjs` for nutrition and recipe checks.

**Meals → Cook with what I have** matches required ingredients against what you mark on hand. Inventory selections are saved in this browser and shared with the Pantry staples checklist; the finder does not measure quantities or expiry. Mark selected items with the clock to prioritize recipes that use them. **Everyday dinners** is a ten-recipe collection and works with the finder. Original recipe nutrition and cost estimates are not automatically recalculated when following a suggested swap.

**Shop vs portion cost:** the default meal order uses estimated shop cost. Open a recipe to see how much it uses, the buyable amount, what you will spend, and how much remains. Enter pack/minimum loose quantities and their prices under **Pantry & shop prices**. The app rounds the shop estimate up to whole buyable units; the portion estimate is prorated by grams used. Sample prices are examples, not current retailer prices. Loop shopping combines required amounts before rounding, excluding optional ingredients. Quick Log estimates the value of food logged, not money paid at the store.
