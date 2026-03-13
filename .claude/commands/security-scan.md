Perform a targeted security scan of recent SmartBudget code changes.

## Scope
$ARGUMENTS

If no scope is specified, scan the most security-sensitive files:
- `server/auth.ts`
- `server/routes.ts` (all API endpoints)
- `shared/schema.ts` (data model)
- `server/objectStorage.ts` (file uploads)

## What to check

### 1. Authentication & Authorization
Search for every API route handler and verify:
- `if (!req.user)` check exists before any data access
- Resource ownership verified: DB queries scoped to `req.user.id`
- No route returns another user's data (IDOR vulnerability)

### 2. Input Validation
- All `req.body` usage validated with a Zod schema
- No direct use of `req.params.id` in DB queries without validation
- No eval(), Function(), or dynamic code execution

### 3. Session & Auth Security
- Session secret comes from environment variable (not hardcoded)
- Password hashing uses bcrypt (not MD5, SHA1, or plain text)
- Password reset tokens have expiry and are single-use
- Rate limiting on auth endpoints

### 4. Stripe Security
- Webhook handlers use `stripe.webhooks.constructEvent()` with secret
- No subscription upgrades processed without webhook verification

### 5. Sensitive Data Exposure
- No passwords, tokens, or secrets in API responses
- `publicUserSchema` used (not raw user object) in API responses
- No secrets hardcoded in source files
- No sensitive data in `console.log` statements

### 6. File Upload Security
- File type validation before GCS upload
- File size limits enforced
- User-scoped storage paths (no path traversal)

### 7. SQL/Injection
- All DB queries use Drizzle ORM parameterization
- No string interpolation in database queries
- No raw SQL unless using parameterized `sql` tagged template

## Output Format

```
## Security Scan Report
**Files scanned**: [list]
**Date**: [current date]

### CRITICAL Findings
None | [finding with file:line, description, fix]

### HIGH Findings
...

### MEDIUM Findings
...

### LOW / Informational
...

### Clean Checks (passed)
- [x] Auth checks present on all routes scanned
- [x] ...

### Verdict
PASS — no critical or high severity findings
FAIL — [N] critical, [N] high findings require immediate attention
```
