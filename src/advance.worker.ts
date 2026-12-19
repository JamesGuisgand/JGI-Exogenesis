import { jump, sync } from "./engine";
self.onmessage = ({ data: { game, ms, now } }) => {
  if (ms) jump(game, ms);
  else sync(game, now);
  self.postMessage(game);
};
