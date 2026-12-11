// Shared by the local scripts: terminal questions and the Supabase login.
// The password is not shown, stored or sent anywhere other than Supabase.
import { createInterface } from 'node:readline';
import { Writable } from 'node:stream';

const { SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, ADMIN_USER_ID } = process.env;

export class ScriptError extends Error {}

export function createPrompt() {
  let muted = false;
  const output = new Writable({
    write(chunk, encoding, callback) {
      if (!muted) process.stdout.write(chunk, encoding);
      callback();
    },
  });
  const input = createInterface({
    input: process.stdin,
    output,
    terminal: process.stdin.isTTY,
  });
  const lines = input[Symbol.asyncIterator]();

  return {
    async ask(label, { hidden = false } = {}) {
      process.stdout.write(label);
      input.setPrompt(label);
      muted = hidden;
      const answer = (await lines.next()).value ?? '';
      muted = false;
      if (hidden) process.stdout.write('\n');
      return answer;
    },
    close: () => input.close(),
  };
}

export async function logIn(prompt) {
  if (!SUPABASE_URL || !SUPABASE_PUBLISHABLE_KEY) {
    throw new ScriptError(
      'Fill in SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY in .env',
    );
  }

  const email = (await prompt.ask('Email: ')).trim();
  const password = await prompt.ask('Password (hidden): ', { hidden: true });
  if (!email || !password) {
    throw new ScriptError('Email and password are required');
  }

  const response = await fetch(
    new URL('/auth/v1/token?grant_type=password', SUPABASE_URL),
    {
      method: 'POST',
      headers: {
        apikey: SUPABASE_PUBLISHABLE_KEY,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, password }),
    },
  ).catch(() => {
    throw new ScriptError('Could not reach Supabase. Check your connection.');
  });

  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new ScriptError(`Login failed: ${body.msg ?? response.status}`);
  }
  return {
    token: body.access_token,
    minutes: Math.round(body.expires_in / 60),
    isAdmin: body.user?.id === ADMIN_USER_ID,
  };
}
