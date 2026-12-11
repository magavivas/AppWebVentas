// Local helper: logs in with Supabase Auth and prints a token to use in Swagger.
// Usage: npm run login
import { createPrompt, logIn, ScriptError } from './lib/session.mjs';

const prompt = createPrompt();
try {
  const { token, minutes, isAdmin } = await logIn(prompt);
  if (!isAdmin) {
    console.warn(
      'Warning: this user is not ADMIN_USER_ID, the API will answer 403.',
    );
  }
  console.log(`\nToken, valid for ${minutes} minutes:\n`);
  console.log(token);
} catch (error) {
  if (!(error instanceof ScriptError)) throw error;
  console.error(error.message);
  process.exitCode = 1;
} finally {
  prompt.close();
}
