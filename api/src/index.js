import { createApp } from './app.js';
import { config } from './config.js';
import { connectDb } from './db.js';

const app = createApp();

connectDb().then(() => {
  app.listen(config.port, () => {
    console.log(`API listening on port ${config.port}`);
  });
});
