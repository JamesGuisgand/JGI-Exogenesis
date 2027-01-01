import { createServer } from "vite";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import assert from "node:assert/strict";
import { exercise, play } from "../src/harvest.ts";
import { encode } from "../src/save.ts";
const server = await createServer({
  server: { middlewareMode: true, hmr: false },
  appType: "custom",
});
try {
  const { Biosphere, Course } =
    await server.ssrLoadModule("/src/Biosphere.tsx");
  const g = exercise();
  for (let step = 0; step <= 6; step++) {
    globalThis.localStorage = {
      getItem: () => JSON.stringify({ step, raw: encode(g) }),
    };
    for (const lang of [0, 1]) {
      const tr = (s) => s.split("|")[lang] ?? s.split("|")[0];
      const html = renderToStaticMarkup(React.createElement(Course, { tr }));
      assert(html.includes(lang ? "First harvest" : "Première récolte"));
      assert(html.includes(step === 6 ? "✓" : step + 1 + "/6"));
      const panel = renderToStaticMarkup(
        React.createElement(Biosphere, { tr, g }),
      );
      assert(panel.includes(lang ? "Greenhouses" : "Serres"));
      assert(!panel.includes("NaN"));
    }
    if (step < 6) assert(play(g, step, 0));
  }
  console.log("IRIS + Biosphère • 28 rendus React FR / EN");
} finally {
  await server.close();
}
