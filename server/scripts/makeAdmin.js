// Gives an existing account the admin role (or takes it away).
//   npm run make-admin -- you@example.com
//   npm run make-admin -- you@example.com --remove
// The person must sign up on the site first. They need to log out and in
// again (or reload) to see the Admin link.

const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '..', '.env'), quiet: true });

const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');

async function run() {
  const email = (process.argv[2] || '').trim().toLowerCase();
  const remove = process.argv.includes('--remove');
  if (!email || email.startsWith('--')) {
    console.error('Usage: npm run make-admin -- you@example.com [--remove]');
    process.exitCode = 1;
    return;
  }

  await connectDB();
  try {
    const role = remove ? 'customer' : 'admin';
    const user = await User.findOneAndUpdate({ email }, { $set: { role } }, { returnDocument: 'after' });
    if (!user) {
      console.error(`No account with the email ${email}. Sign up on the site first.`);
      process.exitCode = 1;
    } else {
      console.log(`${user.name} (${user.email}) is now ${role === 'admin' ? 'an admin' : 'a customer'}.`);
    }
  } finally {
    await mongoose.disconnect();
  }
}

run().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
