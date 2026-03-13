Review a proposed database schema change for SmartBudget before running `npm run db:push`.

## Change to review
$ARGUMENTS

If no specific change is given, read `shared/schema.ts` and identify the most recent additions (new tables, new columns, or modified types) based on context.

## Review Checklist

### 1. Data Integrity
- [ ] New columns with `.notNull()` have a `.default()` — otherwise existing rows will fail
- [ ] Enum changes are additive (new values only) — removing enum values breaks existing data
- [ ] FK relationships are correct and won't orphan records
- [ ] UUID primary keys use `gen_random_uuid()` default

### 2. Security
- [ ] Every new table that stores user data has a `userId` column
- [ ] No sensitive data (passwords, tokens) stored as plain text
- [ ] Decimal precision is appropriate for financial data: `decimal(10, 2)` for amounts

### 3. Performance
- [ ] Frequently queried columns have indexes (`userId` on every user-data table)
- [ ] Timestamp columns used for date-range queries have indexes
- [ ] Large text fields (jsonb, text[]) won't cause performance issues

### 4. Consistency with existing patterns
- [ ] Naming follows existing conventions (snake_case columns, plural table names)
- [ ] ID columns: `varchar("id").primaryKey().default(sql\`gen_random_uuid()\`)`
- [ ] Timestamps: `timestamp("created_at").notNull().defaultNow()`
- [ ] Boolean-like flags: integer (0/1) or text enum ("true"/"false") — match existing pattern
- [ ] Insert schema exported with `.omit({ id: true, userId: true, createdAt: true })`
- [ ] TypeScript types exported: `Type = typeof table.$inferSelect`

### 5. Storage layer completeness
- [ ] New table has CRUD methods defined in the `IStorage` interface in `server/storage.ts`
- [ ] DrizzleStorage class implements all new interface methods
- [ ] New API routes added in `server/routes.ts` if needed

### 6. Migration safety
- [ ] Is this a breaking change? (removing columns/tables = data loss)
- [ ] Will existing rows in the DB be compatible? (new NOT NULL columns need defaults)
- [ ] Is a data migration needed before the schema migration?

## Output Format

```
## DB Schema Review

### Summary of Changes
[list the tables/columns being added or modified]

### Issues Found

#### BLOCKER — Must fix before pushing
[issue, why it's a problem, how to fix]

#### WARNING — Should fix before pushing
...

#### SUGGESTION — Nice to have
...

### Safe to push?
YES — no blockers found
NO — [N] blocker(s) must be resolved first

### Post-push checklist
- [ ] Verify `storage.ts` methods updated
- [ ] Verify routes added for new endpoints
- [ ] Test with existing data to confirm no regressions
```
