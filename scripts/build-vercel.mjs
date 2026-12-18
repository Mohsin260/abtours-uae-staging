import { execSync } from 'node:child_process'

// Run Payload migrations using the direct (unpooled) Neon connection string,
// because Neon's PgBouncer transaction pooler does not support session-level
// advisory locks or multi-statement DDL transactions reliably during migrations.
const migrationUri =
  process.env.DATABASE_URL_UNPOOLED ||
  process.env.DATABASE_URL ||
  process.env.DATABASE_URI ||
  ''

const migrationEnv = {
  ...process.env,
  DATABASE_URI: migrationUri,
}

console.log('[build:vercel] Running Payload migrations...')
execSync('pnpm payload migrate', { stdio: 'inherit', env: migrationEnv })

if (process.env.RUN_SEED_ONCE === 'true') {
  const args = ['seed', '--allow-production', '--sync-content']
  if (process.env.SEED_DRY_RUN === 'true') {
    args.push('--dry-run')
  }
  console.log(`[build:vercel] Running ${args.join(' ')}...`)
  execSync(`pnpm ${args.join(' ')}`, {
    stdio: 'inherit',
    env: migrationEnv,
  })
}

if (process.env.RUN_ADD_PACKAGES_ONCE === 'true') {
  console.log('[build:vercel] Running add-missing-packages --allow-production...')
  execSync('pnpm tsx scripts/add-missing-packages.ts --allow-production', {
    stdio: 'inherit',
    env: migrationEnv,
  })
}

if (process.env.RUN_FIX_IMAGES_ONCE === 'true') {
  console.log('[build:vercel] Running fix-duplicate-images --allow-production...')
  execSync('pnpm tsx scripts/fix-duplicate-images.ts --allow-production', {
    stdio: 'inherit',
    env: migrationEnv,
  })
}

if (process.env.RUN_FIX_CONTENT_ONCE === 'true') {
  console.log('[build:vercel] Running fix-content-phase18 --allow-production...')
  execSync('pnpm tsx scripts/fix-content-phase18.ts --allow-production', {
    stdio: 'inherit',
    env: migrationEnv,
  })
}

if (process.env.RUN_LOAD_GUIDES_BLOGS_ONCE === 'true') {
  console.log('[build:vercel] Running load-guides-blogs --allow-production...')
  execSync('pnpm tsx scripts/load-guides-blogs.ts --allow-production', {
    stdio: 'inherit',
    env: migrationEnv,
  })
}

if (process.env.RUN_LOAD_LEGAL_ONCE === 'true') {
  console.log('[build:vercel] Running load-legal-pages --allow-production...')
  execSync('pnpm tsx scripts/load-legal-pages.ts --allow-production', {
    stdio: 'inherit',
    env: migrationEnv,
  })
}

if (process.env.RUN_LOAD_TESTIMONIALS_ONCE === 'true') {
  console.log('[build:vercel] Running load-testimonials --allow-production...')
  execSync('pnpm tsx scripts/load-testimonials.ts --allow-production', {
    stdio: 'inherit',
    env: migrationEnv,
  })
}

console.log('[build:vercel] Running Next.js production build...')
execSync('pnpm build', { stdio: 'inherit', env: process.env })
