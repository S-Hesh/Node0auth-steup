import { createApp } from './app';
import { PORT } from './utils/env';

const app = createApp();
app.listen(PORT, () => {
  console.log(`Learnova API listening on :${PORT}`);
});
