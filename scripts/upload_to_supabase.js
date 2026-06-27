#!/usr/bin/env node
/*
  upload_to_supabase.js
  - Reads CSV files from ../data
  - Adds a `company` field from the filename
  - Inserts rows into Supabase table `company_questions` as { company, payload }

  Env vars expected:
  - SUPABASE_URL
  - SUPABASE_KEY
  - DATA_DIR (optional, default ../data)

  Note: create table before running (see README.md)
*/
const fs = require('fs');
const path = require('path');
const { createClient } = require('@supabase/supabase-js');
const { parse } = require('csv-parse/sync');

// Load .env files if present (supports .env, .env.local)
try {
  // eslint-disable-next-line global-require
  require('dotenv').config({ path: require('path').resolve(__dirname, '../.env.local') });
  require('dotenv').config({ path: require('path').resolve(__dirname, '../.env') });
} catch (e) {
  // dotenv may not be installed yet; we'll continue and check env vars below
}

// Support both SUPABASE_* and NEXT_PUBLIC_* variable names from .env
const SUPABASE_URL = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_KEY = process.env.SUPABASE_KEY || process.env.NEXT_PUBLIC_SUPABASE_SERVICE_KEY || process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
// Default DATA_DIR: if your repo layout has `data/` next to `main-project/`,
// use ../../data so the script finds d:/company-wise-questions-project/data
const DATA_DIR = process.env.DATA_DIR || path.resolve(__dirname, '../../data');

if (!SUPABASE_URL || !SUPABASE_KEY) {
  console.error('Missing SUPABASE_URL or SUPABASE_KEY environment variables.');
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

function getCompanyName(filename) {
  return path.basename(filename, path.extname(filename));
}

async function uploadFile(filePath) {
  const filename = path.basename(filePath);
  const company = getCompanyName(filename);
  const content = fs.readFileSync(filePath, 'utf8');
  const records = parse(content, { columns: true, skip_empty_lines: true });

  if (!Array.isArray(records) || records.length === 0) {
    console.log(`No rows found in ${filename}, skipping.`);
    return;
  }

  // Prepare payloads with only the requested columns
  // CSV header expected to include: Difficulty, Title, Link, Topics
  const payloads = records.map((r) => ({
    company,
    difficulty: r['Difficulty'] ?? r.Difficulty,
    title: r['Title'] ?? r.Title,
    link: r['Link'] ?? r.Link,
    topics: r['Topics'] ?? r.Topics,
  }));

  console.log(`Uploading ${payloads.length} rows for company: ${company}`);
  const { data, error } = await supabase.from('company_questions').insert(payloads);
  if (error) {
    console.error(`Failed to upload ${filename}:`, error.message || error);
  } else {
    console.log(`Uploaded ${payloads.length} rows for ${company}.`);
  }
}

async function main() {
  if (!fs.existsSync(DATA_DIR)) {
    console.error('Data directory not found:', DATA_DIR);
    process.exit(1);
  }

  const files = fs.readdirSync(DATA_DIR).filter((f) => f.toLowerCase().endsWith('.csv'));
  if (files.length === 0) {
    console.log('No CSV files found in', DATA_DIR);
    return;
  }

  for (const f of files) {
    const p = path.join(DATA_DIR, f);
    try {
      // eslint-disable-next-line no-await-in-loop
      await uploadFile(p);
    } catch (err) {
      console.error('Error processing', f, err.message || err);
    }
  }
}

main().catch((e) => {
  console.error('Fatal error:', e.message || e);
  process.exit(1);
});
