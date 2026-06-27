Upload CSVs to Supabase

1) Install dependencies

```bash
cd main-project
npm install @supabase/supabase-js csv-parse
```

2) Create the target table in Supabase (run in SQL editor)

```sql
create table if not exists company_questions (
  id bigserial primary key,
  company text,
  payload jsonb,
  inserted_at timestamptz default now()
);
```


3) Table schema

```sql
create table if not exists company_questions (
  id bigserial primary key,
  company text,
  payload jsonb,
  inserted_at timestamptz default now()
);
```

If you prefer the script to insert structured columns (recommended), use this schema instead:

```sql
create table if not exists company_questions (
  id bigserial primary key,
  company text,
  difficulty text,
  title text,
  link text,
  topics text,
  inserted_at timestamptz default now()
);
```

4) Set env vars and run

On Windows PowerShell:

```powershell
$env:SUPABASE_URL = "https://your-project.supabase.co"
$env:SUPABASE_KEY = "your-anon-or-service-key"
npm run upload-data
```

You can set `DATA_DIR` env var to point to the CSV folder (default: `../data` relative to `main-project`).

Notes:
- The script uses the CSV filename (without extension) as the `company` value and stores each CSV row as JSON in the `payload` column.
- Ensure the CSVs have headers so rows are parsed into objects.
