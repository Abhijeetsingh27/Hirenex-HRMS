require('dotenv').config();
const mongoose = require('mongoose');
const { syncAllStaffEmployeeProfiles } = require('../src/utils/ensureEmployeeProfile');

mongoose.connect(process.env.MONGO_URI)
  .then(async () => {
    const result = await syncAllStaffEmployeeProfiles();
    console.log(`\nEmployee profile sync complete: ${result.created} created, ${result.total} staff users checked.\n`);
    process.exit(0);
  })
  .catch(err => {
    console.error(err);
    process.exit(1);
  });
