require('dotenv').config();
const mongoose = require('mongoose');
const { runSeed, FIRST_ADMIN } = require('../src/bootstrap/seed');

mongoose.connect(process.env.MONGO_URI)
  .then(async () => {
    console.log('Connected to MongoDB');
    const result = await runSeed();
    if (result.created) {
      console.log('Initial admin account created.');
      console.log(`  Email:    ${FIRST_ADMIN.email}`);
      console.log(`  Password: ${FIRST_ADMIN.password}`);
      console.log(`  Roles:    ${FIRST_ADMIN.roles.join(', ')}`);
      console.log('Change the default password after first login via Settings.');
    } else if (result.updated) {
      console.log('Existing admin updated with all staff roles.');
    } else {
      console.log('Admin account already exists (no changes needed).');
    }
    process.exit(0);
  })
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
