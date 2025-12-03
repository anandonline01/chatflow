# Repository Cleanup Guide

This document outlines the cleanup steps needed before committing to Git.

## Files Already Removed

The following development documentation files have been removed:
- AI_INTEGRATION_COMPLETE.md
- APPLICATION_READY.md
- APPLICATION_STATUS.md
- COMPLETE_SETUP_GUIDE.md
- FLOW_COMPLETE.md
- HOW_TO_SET_OPENAI_KEY.md
- IMPLEMENTATION_COMPLETE.md
- IMPLEMENTATION_PLAN.md
- IMPLEMENTATION_STATUS.md
- IMPLEMENTATION_SUMMARY.md
- LANGSMITH_SETUP.md
- MEMORY_FIX.md
- MIGRATION_TO_LOCAL_DB.md
- MIGRATION_TO_PINECONE.md
- PINECONE_SETUP.md
- QUICK_FIX.md
- QUICK_SETUP_AI.md
- QUICK_START.md
- README_LOCAL_DB.md
- RUNNING_STATUS.md
- SET_OPENAI_KEY.md
- SETUP_COMPLETE.md
- SETUP_LOCAL_DB.md
- START_APPLICATION.md
- UPDATE_PASSWORD.md
- VALIDATION_REPORT.md
- VECTOR_ISSUES_FIXED.md
- database/schema.sql (legacy Supabase schema)
- database/schema-vector.sql (legacy vector schema)
- src/lib/supabase.ts (legacy Supabase client)

## Files to Remove from Git Tracking

If you've already committed these files, remove them from Git:

```bash
# Remove uploaded PDF files from Git (but keep them locally)
git rm --cached server/uploads/*.pdf

# Remove any accidentally committed .env files
git rm --cached .env
git rm --cached server/.env
git rm --cached .env.*
git rm --cached server/.env.*

# Remove legacy files if they were committed
git rm --cached database/schema.sql
git rm --cached database/schema-vector.sql
git rm --cached src/lib/supabase.ts
```

## Verify .env Files Are Ignored

Before committing, verify that .env files are not tracked:

```bash
# Check if .env files are tracked
git ls-files | grep .env

# If any .env files appear, remove them:
git rm --cached .env
git rm --cached server/.env
```

## Clean Up Uploaded Files (Optional)

The uploaded PDF files in `server/uploads/` are user data and should not be in the repository. They are already in `.gitignore`, but if they were previously committed:

```bash
# Remove from Git tracking (keeps files locally)
git rm --cached server/uploads/*.pdf

# Or remove all files in uploads directory
git rm --cached server/uploads/*
```

## Final Checklist Before Commit

- [ ] All .env files are in .gitignore
- [ ] No .env files are tracked by Git
- [ ] Uploaded files are removed from Git tracking
- [ ] Development documentation files are removed
- [ ] Legacy files (supabase.ts, old schemas) are removed
- [ ] Run `git status` to verify only intended files are staged

## Essential Files to Keep

These documentation files should remain:
- README.md (main documentation)
- DEPLOYMENT.md (deployment guide)
- CONTRIBUTING.md (contribution guidelines)
- CUSTOMER_USER_GUIDE.md (user documentation)
- CLEANUP.md (this file - can be removed after cleanup)

## After Cleanup

Once cleanup is complete, you can remove this file:

```bash
git rm CLEANUP.md
```

