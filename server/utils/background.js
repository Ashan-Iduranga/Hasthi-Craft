const { waitUntil } = require('@vercel/functions');

// Runs a job after the reply has been sent (emails, reset codes) and logs,
// never throws, when it fails.
// On Vercel the function would be frozen once it replies, so waitUntil keeps it
// alive until the job ends. On a normal server (local, Render) waitUntil does
// nothing and the job simply runs on.
function runInBackground(label, task) {
  const job = Promise.resolve()
    .then(task)
    .catch((error) => console.error(`[background] ${label} failed:`, error.message));
  waitUntil(job);
}

module.exports = { runInBackground };
