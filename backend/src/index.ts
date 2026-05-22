import { createApp } from "./app";
import { assertCriticalEnv, env } from "./config/env";

assertCriticalEnv();

const app = createApp();

app.listen(env.PORT, () => {
  console.log(`Addis Compass API listening on http://localhost:${env.PORT}`);
});
