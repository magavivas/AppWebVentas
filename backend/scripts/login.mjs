// Local helper: logs in with Supabase Auth and prints a token to use in Swagger.
// The password is not shown, stored or sent anywhere other than Supabase.
// Usage: npm run login
import { createInterface } from 'node:readline';
import { Writable } from 'node:stream';

const { SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, ADMIN_USER_ID } = process.env;

function fail(message) {
  console.error(message);
  process.exit(1);
}

async function askCredentials() {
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
  const nextLine = async () => (await lines.next()).value ?? '';

  process.stdout.write('Email: ');
  input.setPrompt('Email: ');
  const email = (await nextLine()).trim();

  process.stdout.write('Password (hidden): ');
  muted = true;
  const password = await nextLine();
  process.stdout.write('\n');

  input.close();
  return { email, password };
}

if (!SUPABASE_URL || !SUPABASE_PUBLISHABLE_KEY) {
  fail('Fill in SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY in .env');
}

const credentials = await askCredentials();
if (!credentials.email || !credentials.password) {
  fail('Email and password are required');
}

const response = await fetch(
  new URL('/auth/v1/token?grant_type=password', SUPABASE_URL),
  {
    method: 'POST',
    headers: {
      apikey: SUPABASE_PUBLISHABLE_KEY,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(credentials),
  },
).catch(() => fail('Could not reach Supabase. Check your connection.'));

const body = await response.json().catch(() => ({}));
if (!response.ok) {
  fail(`Login failed: ${body.msg ?? response.status}`);
}
if (body.user?.id !== ADMIN_USER_ID) {
  console.warn(
    'Warning: this user is not ADMIN_USER_ID, the API will answer 403.',
  );
}

console.log(
  `\nToken, valid for ${Math.round(body.expires_in / 60)} minutes:\n`,
);
console.log(body.access_token);
