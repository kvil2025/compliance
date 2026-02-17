# 🔐 Security Checklist - Pre-Commit

**MANDATORY**: Review this checklist BEFORE every commit to GitHub

---

## ❌ NEVER Commit

- [ ] API Keys (Firebase, Google Cloud, AWS, etc.)
- [ ] Passwords or secrets
- [ ] Database credentials
- [ ] Private keys (.pem, .key files)
- [ ] OAuth tokens
- [ ] JWT secrets
- [ ] Encryption keys
- [ ] Email/SMTP credentials
- [ ] Third-party service tokens (Stripe, Twilio, etc.)
- [ ] `.env` or `.env.local` files with real values

---

## ✅ ALWAYS Use

- [ ] Placeholders in documentation (e.g., `your_api_key_here`)
- [ ] `.env.example` with fake/placeholder values
- [ ] Environment variables for all secrets
- [ ] `.gitignore` to protect sensitive files
- [ ] References to where to obtain credentials (e.g., "Get from Firebase Console")

---

## 🔍 Pre-Commit Verification

Before running `git commit`, verify:

### 1. Check for Exposed Secrets

```bash
# Search for common patterns
grep -r "AIza" . --exclude-dir={node_modules,.next,.git}
grep -r "sk_live" . --exclude-dir={node_modules,.next,.git}
grep -r "pk_live" . --exclude-dir={node_modules,.next,.git}
```

### 2. Review Staged Files

```bash
git diff --cached
```

### 3. Check .gitignore

```bash
# Ensure these are in .gitignore:
# .env
# .env.local
# .env*.local
# *.pem
# *.key
```

### 4. Verify Documentation

- [ ] No real API keys in README.md
- [ ] No real credentials in DEPLOYMENT.md
- [ ] No secrets in code comments
- [ ] All examples use placeholders

---

## 🚨 If You Find Exposed Secrets

### Immediate Actions

1. **DO NOT COMMIT**
2. Remove the secret from the file
3. Replace with placeholder
4. If already committed:
   - Revoke/regenerate the compromised secret immediately
   - Use `git filter-branch` or BFG Repo-Cleaner to remove from history
   - Force push to remote

### Secret Rotation

1. Generate new secret in the service (Firebase, AWS, etc.)
2. Update in Vercel/hosting platform
3. Update local `.env.local`
4. Redeploy application
5. Verify old secret is revoked

---

## 📝 Safe Documentation Patterns

### ❌ WRONG

```
FIREBASE_API_KEY=AIzaSyCBUM48KFjHCes7TEdhZaz0a9wdqseayWI
```

### ✅ CORRECT

```
FIREBASE_API_KEY=your_firebase_api_key_here

# Obtain from: Firebase Console → Project Settings → General → Web API Key
```

---

## 🛠️ Tools to Help

### GitHub Secret Scanning

- Automatically enabled on public repos
- Alerts you when secrets are detected
- **Always address these alerts immediately**

### Pre-commit Hooks

Consider adding a pre-commit hook to scan for secrets:

```bash
#!/bin/sh
# .git/hooks/pre-commit

# Check for common secret patterns
if git diff --cached | grep -E "(AIza|sk_live|pk_live|-----BEGIN)"; then
    echo "❌ ERROR: Potential secret detected in staged files"
    echo "Please review your changes and remove any secrets"
    exit 1
fi
```

### Git-secrets

Install and configure git-secrets:

```bash
brew install git-secrets
git secrets --install
git secrets --register-aws
```

---

## ✅ Final Checklist

Before `git push`:

- [ ] No API keys in any files
- [ ] No passwords or tokens
- [ ] `.env.local` is in `.gitignore`
- [ ] Documentation uses placeholders only
- [ ] Reviewed `git diff --cached`
- [ ] All secrets are in environment variables
- [ ] `.env.example` has fake values only

---

## 📚 Resources

- [GitHub Secret Scanning](https://docs.github.com/en/code-security/secret-scanning)
- [Git-secrets](https://github.com/awslabs/git-secrets)
- [OWASP Secrets Management](https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html)

---

**Remember**: Once a secret is in Git history, assume it's compromised forever. Always rotate immediately.
