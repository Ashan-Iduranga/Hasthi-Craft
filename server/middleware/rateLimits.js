const { rateLimit } = require('express-rate-limit');

// Limits on the login and password-reset forms, counted per IP address.
// They stop password guessing and stop the reset form being used to flood
// someone's inbox (and use up the free Resend quota).
// The counts live in memory, which is fine for one server.

// Automated tests send many sign-ups from one machine: they can switch the limits off
const disabled = () => process.env.DISABLE_RATE_LIMIT === 'true';

const limit = (max, minutes, message) =>
  rateLimit({
    windowMs: minutes * 60 * 1000,
    limit: max,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    skip: disabled,
    message: { message },
  });

const loginLimit = limit(10, 15, 'Too many login attempts. Please wait 15 minutes and try again.');
const registerLimit = limit(10, 60, 'Too many new accounts from this network. Please try again in an hour.');
const forgotLimit = limit(5, 15, 'Too many code requests. Please wait 15 minutes and try again.');
const resetLimit = limit(10, 15, 'Too many tries. Please wait 15 minutes and ask for a new code.');

module.exports = { loginLimit, registerLimit, forgotLimit, resetLimit };
