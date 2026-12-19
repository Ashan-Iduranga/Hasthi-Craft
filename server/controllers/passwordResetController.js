const crypto = require('crypto');
const User = require('../models/User');
const ResetCode = require('../models/ResetCode');
const { signToken } = require('../utils/token');
const { sendEmail, resetCodeEmail } = require('../utils/mailer');
const { publicUser } = require('./authController');
const { runInBackground } = require('../utils/background');

const CODE_MINUTES = 10; // how long a code works
const RESEND_SECONDS = 60; // wait before another code can be sent
const MAX_ATTEMPTS = 5; // wrong guesses before the code is thrown away

const clean = (value) => (typeof value === 'string' ? value.trim() : '');

// Codes are stored as an HMAC: without JWT_SECRET a stored hash is useless
const hashCode = (code) => crypto.createHmac('sha256', process.env.JWT_SECRET).update(code).digest('hex');

const sameHash = (a, b) => a.length === b.length && crypto.timingSafeEqual(Buffer.from(a), Buffer.from(b));

// Always the same answer, so the form does not reveal which emails have accounts
const SENT_MESSAGE = `If an account uses this email, we've sent it a 6-digit code. The code works for ${CODE_MINUTES} minutes.`;

// POST /api/auth/forgot-password  { email }
// Answers straight away with the same message whether or not the email has an
// account; the code is made and emailed afterwards. So neither the reply nor
// how long it takes shows who has an account here.
async function forgotPassword(req, res) {
  const email = clean(req.body?.email).toLowerCase();
  if (!/^\S+@\S+\.\S+$/.test(email)) {
    return res.status(400).json({ message: 'Enter an email like name@example.com' });
  }

  res.json({ message: SENT_MESSAGE, resendAfter: RESEND_SECONDS });
  runInBackground('reset code', () => sendResetCode(email));
}

async function sendResetCode(email) {
  const user = await User.findOne({ email });
  if (!user) return;

  // Asked again too soon: keep the code already sent (stops email flooding)
  const existing = await ResetCode.findOne({ user: user._id });
  if (existing && Date.now() - existing.sentAt.getTime() < RESEND_SECONDS * 1000) return;

  // 6 random digits from a secure random source, e.g. "048213"
  const code = String(crypto.randomInt(0, 1_000_000)).padStart(6, '0');
  await ResetCode.findOneAndUpdate(
    { user: user._id },
    { codeHash: hashCode(code), attempts: 0, sentAt: new Date(), expiresAt: new Date(Date.now() + CODE_MINUTES * 60_000) },
    { upsert: true },
  );

  try {
    await sendEmail({ to: user.email, ...resetCodeEmail({ name: user.name, code, minutes: CODE_MINUTES }) });
  } catch (err) {
    // Don't leave a code behind that the user never received: they can simply ask again
    await ResetCode.deleteOne({ user: user._id });
    throw err;
  }
}

// POST /api/auth/reset-password  { email, code, newPassword }
// A right code sets the new password and logs the user in (other devices are logged out).
async function resetPassword(req, res) {
  const email = clean(req.body?.email).toLowerCase();
  const code = clean(req.body?.code).replace(/\s/g, '');
  const newPassword = typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';

  if (!/^\d{6}$/.test(code)) {
    return res.status(400).json({ message: 'Enter the 6-digit code from the email', field: 'code' });
  }
  if (newPassword.length < 6) {
    return res.status(400).json({ message: 'Use at least 6 characters for the new password', field: 'newPassword' });
  }
  if (Buffer.byteLength(newPassword) > 72) {
    return res.status(400).json({ message: 'Use at most 72 characters', field: 'newPassword' });
  }

  const expiredMessage = 'This code has expired or was already used. Ask for a new one.';
  const tooManyMessage = 'Too many wrong codes. Ask for a new one.';
  const user = await User.findOne({ email });

  // Use up one try BEFORE checking the code, in a single database step. Guesses
  // sent all at once then each take their own try, so no one gets more than 5.
  // (The TTL index removes old codes within about a minute; the time is checked too.)
  const saved =
    user &&
    (await ResetCode.findOneAndUpdate(
      { user: user._id, expiresAt: { $gt: new Date() }, attempts: { $lt: MAX_ATTEMPTS } },
      { $inc: { attempts: 1 } },
      { returnDocument: 'after' }
    ));
  if (!saved) {
    // Either there is no usable code, or its tries are used up
    const spent = user && (await ResetCode.findOneAndDelete({ user: user._id, attempts: { $gte: MAX_ATTEMPTS } }));
    return res.status(400).json({ message: spent ? tooManyMessage : expiredMessage, field: 'code', expired: true });
  }

  if (!sameHash(saved.codeHash, hashCode(code))) {
    const left = MAX_ATTEMPTS - saved.attempts;
    if (left <= 0) {
      await ResetCode.deleteOne({ _id: saved._id });
      return res.status(400).json({ message: tooManyMessage, field: 'code', expired: true });
    }
    return res.status(400).json({
      message: `That code isn't right. You have ${left} ${left === 1 ? 'try' : 'tries'} left.`,
      field: 'code',
    });
  }

  // A code works only once: if two right guesses arrive together, only one deletes it
  const used = await ResetCode.findOneAndDelete({ _id: saved._id });
  if (!used) return res.status(400).json({ message: expiredMessage, field: 'code', expired: true });
  user.password = newPassword; // hashed by the pre-save hook
  user.tokenVersion = (user.tokenVersion ?? 0) + 1; // log out every other device
  await user.save();

  res.json({
    token: signToken(user._id, user.tokenVersion),
    user: publicUser(user),
    message: 'Your password is changed and you are logged in.',
  });
}

module.exports = { forgotPassword, resetPassword };
