import { forecast } from "./forecast";
self.onmessage = ({ data: { game, days, target } }) =>
  self.postMessage(
    (game.ind.mode === 2 ? [0] : [0, 1, -1]).map((s) =>
      forecast(game, days, s, target),
    ),
  );
