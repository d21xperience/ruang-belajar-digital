// usage: node scripts/hash-password.mjs <password>
// contoh: node scripts/hash-password.mjs siswa123
import { createHash } from 'node:crypto'

const text = process.argv[2]

if (!text) {
  console.error('Usage: node scripts/hash-password.mjs <password>')
  process.exit(1)
}

console.log(createHash('sha256').update(text).digest('hex'))
