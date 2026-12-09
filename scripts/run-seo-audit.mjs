import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { SEED_BLOG_POSTS } from '../shared/seedData.js'
import { auditSeoPost } from '../shared/blogSeo.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const tmpFile = path.resolve(__dirname, '../.tmp-seed-posts.json')
fs.writeFileSync(tmpFile, JSON.stringify(SEED_BLOG_POSTS, null, 2), 'utf8')

let failCount = 0
for (const post of SEED_BLOG_POSTS) {
  const res = auditSeoPost(post)
  const ok = res.score === 100 && res.passed
  if (!ok) failCount += 1
  console.log(
    `[${ok ? 'PASS' : 'FAIL'}] ${post.ID} | Score=${res.score}/100 | Words=${res.wordCount} | H2=${res.h2Count} | LongP=${res.longParagraphCount} | Int=${res.internalLinks} | Out=${res.outboundLinks} | FAQ=${res.faqCount} | Refs=${res.refCount} | KW%=${res.kwDensity}% | ${post.Slug}`,
  )
  for (const iss of res.issues) {
    console.log(`   - ${iss}`)
  }
}

console.log(`\nSUMMARY: ${SEED_BLOG_POSTS.length - failCount}/${SEED_BLOG_POSTS.length} PASSED`)
if (failCount > 0) process.exit(1)
