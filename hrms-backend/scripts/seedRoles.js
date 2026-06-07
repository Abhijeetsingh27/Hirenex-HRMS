require('dotenv').config();
const mongoose = require('mongoose');
const { runSeed } = require('../src/bootstrap/seed');

mongoose.connect(process.env.MONGO_URI)
  .then(async () => {
    console.log('Connected to MongoDB');
    const result = await runSeed();
    console.log('Done:', result);
    process.exit(0);
  })
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
