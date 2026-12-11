// Checks the full admin flow against the running API with a real account and
// photo. It creates test data and removes it at the end.
// Usage: npm run start:dev (in another terminal), then npm run walkthrough
import { readFile } from 'node:fs/promises';
import { extname } from 'node:path';
import { createPrompt, logIn, ScriptError } from './lib/session.mjs';

const API = `http://localhost:${process.env.PORT || 3000}/api/v1`;
const TYPES = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
};

let token;

async function call(method, path, body) {
  const response = await fetch(API + path, {
    method,
    headers: {
      ...(token && { Authorization: `Bearer ${token}` }),
      ...(body && { 'Content-Type': 'application/json' }),
    },
    body: body && JSON.stringify(body),
  });
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new ScriptError(
      `${method} ${path} answered ${response.status}: ${data?.message}`,
    );
  }
  return data;
}

const done = (text) => console.log(`  ok  ${text}`);

async function readPhoto(prompt) {
  const answer = await prompt.ask('Photo (drag the file here): ');
  // Dragging a file into a terminal can add quotes or a leading "&"
  const file = answer
    .trim()
    .replace(/^&\s*/, '')
    .replace(/^['"]|['"]$/g, '');
  const type = TYPES[extname(file).toLowerCase()];
  if (!type) {
    throw new ScriptError('The photo must be a .jpg, .png or .webp file');
  }
  const bytes = await readFile(file).catch(() => {
    throw new ScriptError(`Could not read the file: ${file}`);
  });
  if (bytes.length > 5 * 1024 * 1024) {
    throw new ScriptError('The photo is larger than 5 MB');
  }
  return { bytes, type };
}

async function run(prompt) {
  await fetch(`${API}/health`).catch(() => {
    throw new ScriptError(`No API at ${API}. Run "npm run start:dev" first.`);
  });

  const session = await logIn(prompt);
  if (!session.isAdmin) {
    throw new ScriptError('This user is not ADMIN_USER_ID');
  }
  token = session.token;
  const photo = await readPhoto(prompt);
  console.log('');

  let category, product;
  try {
    category = await call('POST', '/categories', {
      name: `Prueba ${Date.now()}`,
    });
    done('logged in as administrator and created a test category');
    product = await call('POST', '/products', {
      name: 'Producto de prueba',
      price: 100,
      color: 'Celeste',
      categoryId: category.id,
    });
    await call('PATCH', `/products/${product.id}/variants`, {
      variants: [{ size: '38', stock: 1 }],
    });
    done('created a product with color and size');

    const { path, uploadUrl } = await call('POST', '/storage/upload-url', {
      productId: product.id,
      contentType: photo.type,
    });
    const upload = await fetch(uploadUrl, {
      method: 'PUT',
      headers: { 'Content-Type': photo.type },
      body: photo.bytes,
    });
    if (!upload.ok) {
      throw new ScriptError(`The upload failed: ${upload.status}`);
    }
    await call('POST', `/products/${product.id}/images`, { path });
    done('uploaded and registered the photo');

    await call('PATCH', `/products/${product.id}/status`, {
      status: 'PUBLISHED',
    });
    const published = await call('GET', `/products/${product.id}`);
    done('published and read from the public catalog');

    console.log(
      `\nOpen this link to see your photo:\n${published.images[0].url}\n`,
    );
    await prompt.ask('Press Enter to remove the test data... ');
  } finally {
    if (product) {
      // Only drafts can be deleted; deleting removes the photo too
      await call('PATCH', `/products/${product.id}/status`, {
        status: 'DRAFT',
      });
      await call('DELETE', `/products/${product.id}`);
    }
    if (category) {
      await call('DELETE', `/categories/${category.id}`);
      done('removed the test data');
    }
  }
  console.log('\nThe full flow works.');
}

const prompt = createPrompt();
try {
  await run(prompt);
} catch (error) {
  if (!(error instanceof ScriptError)) throw error;
  console.error(`\n${error.message}`);
  process.exitCode = 1;
} finally {
  prompt.close();
}
