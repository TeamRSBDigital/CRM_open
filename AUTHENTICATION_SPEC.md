# Commerce Intelligence OS
## Enterprise Authentication & Identity Architecture Specification
### Production-Ready Implementation Reference for Bangladesh & Global Scale SaaS

---

## 1. Executive Metadata & System Overview

*   **System Name:** Commerce Intelligence OS (Enterprise Commerce CRM Suite)
*   **Target Scope:** Single Company Isolation, Multi-Tenant SaaS Organization Control, Plugin Architecture
*   **Design Paradigm:** Defense in Depth, Zero-Trust Architecture, Stateless Edge token validation coupled with Stateful Session revocation.
*   **Operating System Standards:** Linux Container Host / Node.js 22 LTS
*   **Core Architectural SLA Targets:**
    *   **Authentication API Execution:** `< 200 ms`
    *   **Stateless Token Validation:** `< 50 ms`
    *   **Granular Permission & Tenant Scope Resolution:** `< 100 ms`
    *   **Session Restore Time:** `< 300 ms` (Automatic / Invisible to end-user)

---

## 2. Complete Authentication Lifecycle Specification

```
   [ VISITOR ]
        │
        ▼ (POST /api/auth/login)
   [ LOGIN ENGINE ] ──► (Verify Email/Phone/Username + Password)
        │
        ├─► [ MFA ENGINE ] (Email OTP or Authenticator App TOTP verification)
        │
        ▼ (Generate cryptographically isolated key pairs)
   [ SESSION CREATION ] ──► (Store Device Metrics, Session ID in Redis & PostgreSQL)
        │
        ▼ (Set HttpOnly, Secure, SameSite=Strict cookies)
   [ PERSISTENT COOKIES ] (Access Token + Refresh Token via Rotation)
        │
        ▼ (Decode JWT + Resolve CompanyId + Resolve WorkspaceId)
   [ IDENTITY & TENANT RESOLUTION ]
        │
        ▼ (Query Redis Cache for User Perms Matrix)
   [ PERMISSION MATRIX RESOLUTION ]
        │
        ▼ (Validate Feature Flag Configuration)
   [ WORKSPACE DASHBOARD ENTRY ]
        │
        ▼ (Establish Authorization Context with socket headers)
   [ REALTIME SOCKET CONNECTION ] ──► (Socket.IO + Redis Adapter)
        │
        ▼ (POST /api/auth/logout)
   [ LOGOUT / DESTRUCTION ] ──► (Revoke Token, Clear Cookies, Broadcast Redis Revocation)
```

### 2.1 Core Authentication Gateway Endpoints
*   `POST /api/auth/login` - Primary credentials validation.
*   `POST /api/auth/mfa/verify` - Secondary MFA validation with OTP or TOTP tokens.
*   `POST /api/auth/token/refresh` - Refresh token exchange.
*   `POST /api/auth/logout` - Single device active session invalidation.
*   `POST /api/auth/logout/all` - Revokes all sessions across all registered user devices.
*   `POST /api/auth/password/forgot` - Initiates password reset flow.
*   `POST /api/auth/password/reset` - Submits token and new password credentials.
*   `POST /api/auth/email/verify` - Resolves email verification token state.

---

## 3. Login Flows & Multi-Credential Strategies

### 3.1 Supported Login Modes
To support the diverse operations landscape in Bangladesh (which relies heavily on mobile-first workflows and field agent activities) alongside executive SaaS platforms:
1.  **Email + Password:** Standard for executives and dashboard analysts.
2.  **Phone + Password:** Native standard for Bangladesh-based commerce agents, warehouse dispatch staff, and delivery couriers. Must strictly support 11-digit mobile carrier prefixes (e.g., `013`, `014`, `015`, `016`, `017`, `018`, `019`).
3.  **Username + Password:** Internal operations accounts.

### 3.2 Verification Processing Flow
1.  **Input Sanitation:** Trim whitespaces and convert email/username strings to lowercase to mitigate casing manipulation.
2.  **Identity Lookup:** Run indexed queries inside PostgreSQL:
    *   If input matches a phone structure, search the `CustomerUser.phone` column.
    *   If email structure, search `User.email`.
    *   Else, query `User.username`.
3.  **Timing Attack Countermeasures:**
    *   Always process password hashing calculations (argon2id or bcrypt) even if the user lookup fails.
    *   A stable mock hash value must be processed in case of missed user lookups to preserve uniform execution latency (`~150ms`).
4.  **SSO / Enterprise Identity Federation Ready (Abstracted Contract):**
    *   The authentication interface delegates authentication providers to an `OAuthProviderService` interface.
    *   Ready placeholders configured for Google OAuth2, Microsoft Azure Active Directory (SAML 2.0 / OIDC), GitHub Enterprise, and Apple Sign-In.

---

## 4. Session Architecture & Stateful Management

The system marries stateless JWT access with deep stateful sessions in Redis and PostgreSQL to allow real-time control (e.g., instant remote force logouts).

```
   +--------------------------------------------------------+
   |                  REDIS ACTIVE STORE                    |
   | Key: sess:usr:{userId}:{sessionId}                     |
   | Value: { tokenVersion, deviceId, lastActivity, status } |
   +---------------------------+----------------------------+
                               | Synchronized
                               ▼
   +--------------------------------------------------------+
   |                POSTGRESQL AUDIT TABLE                  |
   | Model Session: { id, userId, deviceId, ip, active }    |
   +--------------------------------------------------------+
```

### 4.1 Enterprise Session Features
*   **Multiple Sessions:** A user can be logged in concurrently on a desktop computer in the office, a tablet in the warehouse, and a mobile phone in the field.
*   **Active Sessions Directory:** An endpoint (`GET /api/auth/sessions`) returns a list of all active tokens, tracking browser metadata, geolocation, and device signatures.
*   **Trusted Devices:** Device identification is achieved via a combination of a persistent cookie fingerprinted against IP, user agent, screen resolution, and canvas hash values.
*   **Force Session Revocation:** Users can terminate individual foreign sessions via ID. This deletes the session key inside Redis and flags `active = false` inside PostgreSQL.
*   **Global Revocation ("Logout All Devices"):** Increments the `tokenVersion` inside the user's relational profile database. All tokens bearing older versions are instantly rejected on the next incoming API middleware evaluation.
*   **Idle Timeout Enforcement:** Set to **15 minutes** of inactivity. If no requests are verified, the session flag is shifted to inactive, forcing a re-authentication prompt.
*   **Remember Me Feature:** Extends access duration constraints up to **30 days** via dedicated sliding-expiration Refresh Tokens.

---

## 5. Device Identification & Device Management Flow

Every session creation event triggers an automated parser that analyzes HTTP headers and client telemetry data to compile a complete `DeviceProfile` object.

### 5.1 Device Profile Structure
```typescript
interface DeviceProfile {
  id: string;             // SHA-256 string fingerprint
  userId: string;         // Owning user account UUID
  deviceName: string;     // Parsed readable device (e.g., "iPhone 15 Pro", "ThinkPad T14")
  browser: string;        // Browser name & major version (e.g., "Chrome 124.0")
  operatingSystem: string;// OS & build number (e.g., "macOS Sonoma")
  ipAddress: string;      // Current IPv4/IPv6 client IP
  countryCode: string;    // ISO Country (e.g., "BD" resolved via GeoIP lookup)
  timezone: string;       // Client timezone (e.g., "Asia/Dhaka")
  lastActivity: Date;     // Precise UTC timestamp of the last validated API invocation
  loginTime: Date;        // Session instantiation date
  logoutTime: Date | null;// Invalidation timestamp
  status: 'active' | 'expired' | 'revoked';
}
```

### 5.2 Device Registration Lifecycle
1.  **Session Start:** User authenticates. The engine reads `User-Agent` and GeoIP database tables.
2.  **Telemetry Audit:** Compares the incoming country code and IP address with historically approved profiles.
3.  **Threat Trigger:** If the login country shifts abruptly (e.g., "Dhaka, Bangladesh" to "London, UK" in `< 2 hours`), the device is marked suspicious. This locks the transaction and initiates an immediate Security Alert dispatch via SMS and Email.

---

## 6. Enterprise Password Policy

A strict, secure-by-default security policy is hardcoded into the identity management engine to prevent brute-force attacks and lateral compromise.

### 6.1 Policy Rules Matrix
*   **Minimum Length:** 12 characters.
*   **Complexity Rules:** Minimum 1 uppercase character, 1 lowercase character, 1 numeric digit, and 1 special non-alphanumeric character (e.g., `@`, `#`, `$`, `%`, `^`, `&`, `*`).
*   **Password History Limit:** Stores the SHA-256 hashes of the **last 5 passwords** in `PasswordHistory`. Re-using previous passwords triggers a rejection error.
*   **Password Rotation Window:** Passwords must be updated every **90 days**. Upon expiration, accounts are redirected to `/password-update` with a restricted session scope allowing only profile modification requests.
*   **Failed Login Lockout Rule:**
    *   Maximum allowed attempts: **5 failed attempts within 5 minutes**.
    *   Lockout Duration: **15 minutes** for the first block, **24 hours** for subsequent blocks.
    *   Mitigation against timing leaks: Lockout response times match standard verification delays exactly.

---

## 7. Password Reset & Verification Flow

```
   [ User Click "Forgot Password" ]
                  │
                  ▼
   [ Validate Account Exists & Active ]
                  │
                  ├─► (No Timing Leaks: always show "Reset Link Dispatched")
                  ▼
   [ Generate Secure Token (UUID v4 + 256-bit entropy) ]
                  │
                  ▼ (Store in Redis key `pwd-reset:token:{hash}` with 15m TTL)
   [ Email/SMS Dispatched via transactional microservice ]
                  │
                  ▼ (User submits new password + token)
   [ Verify Token Match, Unused state, & Token NOT Expired ]
                  │
                  ▼ (Update PostgreSQL, write previous hash to PasswordHistory)
   [ Revoke All Active Sessions in Redis ]
                  │
                  ▼ (Record in SIEM Audit Logs)
   [ Push Successful Reset Notification to User ]
```

### 7.1 Email Verification Flow
*   Every newly created account is initialized with `emailVerified = false`.
*   A cryptographically signed token is generated with a **24-hour expiration**.
*   Resend triggers are rate-limited to **1 request per 2 minutes** per IP/Email address to prevent SMS/SMTP server depletion.

---

## 8. Two-Factor Authentication (2FA) & Recovery

```
               [ User Credentials Verified ]
                             │
                             ▼
               [ Query User 2FA Configuration ]
                             │
            ┌────────────────┴────────────────┐
            ▼ (Enabled)                       ▼ (Disabled)
   [ Generate Intermediate JWT ]        [ Generate Session Tokens ]
   [ Limit scope: auth:mfa ]                         │
            │                                        ▼
            ▼                                   [ Workspace ]
   [ Prompt MFA Input ]
            ├─────────────────────────────────────────┐
            ▼ (Authenticator TOTP)                     ▼ (Backup Recovery Code)
   [ Validate cryptographically ]             [ Check hash in Backup Codes Table ]
   [ Drift support: ±30 seconds ]             [ Burn code upon use ]
            │                                         │
            └────────────────┬────────────────────────┘
                             ▼
                [ Issue Full Session Tokens ]
```

### 8.1 2FA Execution Safeguards
*   **Backup Code Array:** Generates 8 secure alphanumeric backup codes. Each code is hashed with Argon2id and stored in the database.
*   **Device Remembering Strategy:** Users can flag a device as "trusted". This places a signed token cookie valid for **30 days** on the browser, bypassing MFA requirements *only* when the IP matches the geographic zone of trust.

---

## 9. Token & State Rotation Strategy

The system utilizes an automated JWT exchange mechanism utilizing short-lived access keys and single-use, rolling refresh tokens.

### 9.1 JWT Cryptographic Specifications
```
┌───────────────────────────────────────────────────────────┐
│                    ACCESS TOKEN                           │
│ - Expiration: 15 minutes                                  │
│ - Payload: { userId, companyId, role, perms, session }    │
│ - Signature: HMAC-SHA512                                  │
└───────────────────────────────────────────────────────────┘

┌───────────────────────────────────────────────────────────┐
│                   REFRESH TOKEN                           │
│ - Expiration: 7 days / 30 days ("Remember Me")            │
│ - Payload: { userId, sessionSignature, version }          │
│ - Storage: HttpOnly, Secure, SameSite=Strict Cookie       │
└───────────────────────────────────────────────────────────┘
```

### 9.2 Token Rotation Logic (Automatic Invalidation)
1.  **Request Refresh:** The client browser submits the HttpOnly refresh token to `/api/auth/token/refresh`.
2.  **Verification:** The gateway checks if the submitted refresh token has been used previously (each refresh token contains a unique sequence counter).
3.  **Token Reuse Attack Detection:**
    *   If a used token is submitted, the system assumes a **token theft attack** is underway.
    *   **Action:** The system immediately revokes the *entire* session tree for that user ID inside Redis, flags the user account for audit review, and invalidates all current access tokens instantly.
4.  **Successful Rotation:** If valid, the old token is destroyed, and a new Access/Refresh token pair is issued.

---

## 10. Security & Threat Mitigation Suite

| Attack Vector | Engineering Remediation |
| :--- | :--- |
| **CSRF** | SameSite=Strict cookies, anti-CSRF request header tokens, and origin/referrer verification. |
| **XSS** | Content Security Policy (CSP) blocking unsafe-inline scripts, secure input sanitization pipelines via Zod, and disabling access to credentials by storing tokens exclusively in HttpOnly cookies. |
| **SQL Injection** | Strict query parameterization enforced at compile-time by the Prisma ORM. No raw string interpolation allowed in database queries. |
| **Brute Force** | Multi-layer sliding rate-limiting: 60 requests/minute per IP for the API, 5 requests/minute for login/mfa endpoints, and fail-fast Redis counters. |
| **Timing Attacks** | Constant-time password comparison routines and standardized backend execution delays for both valid and invalid lookups. |
| **Session Hijacking** | Device metadata fingerprints are validated against the request context on every API request. A changed user agent or mismatching TLS fingerprint instantly drops the session. |
| **Data Leakage** | Express Helmet integration to hide software engines (`X-Powered-By`), strict CORS whitelist policies, and explicit JSON serializer schemas. |

---

## 11. Authorization & Execution Context Resolution

Every request entering the application must resolve and validate five distinct dimensions of authority before any business code execution occurs:

```
[ Incoming Request ]
        │
        ├──► 1. AUTHENTICATION : Is the token cryptographically valid? (JWT Verify)
        │
        ├──► 2. ROLE MATRIX   : What is the user's role (CEO, Admin, Agent)?
        │
        ├──► 3. TENANCY SCOPE : Does the user belong to Company ID in the payload?
        │
        ├──► 4. WORKSPACE     : Is the user authorized to write in this specific Workspace?
        │
        └──► 5. PERMISSION    : Does the user possess the precise action bit (e.g., `products:create`)?
```

### 11.1 Permission Resolution Sequence
*   Upon login, permissions are resolved into a cached bitwise representation (or packed array) inside Redis:
    ```
    Key: "user:perms:{companyId}:{userId}"
    Value: ["products:create", "products:read", "orders:approve", "crm:mask_bypass"]
    ```
*   The API gateway performs in-memory comparisons. If permissions are missing, the pipeline immediately returns `403 Forbidden` with zero database roundtrips (execution completed in `< 10ms`).

---

## 12. Enterprise Audit Logging (SIEM Integration)

Every authentication and session lifecycle event writes an immutable, structured event log to standard output via the Pino logging framework. These are aggregated by SIEM systems (e.g., Elasticsearch, Google Cloud Logging).

### 12.1 Log Event Payload Specification
```json
{
  "timestamp": "2026-07-18T10:28:32.110Z",
  "level": 30,
  "service": "auth-service",
  "event": "AUTH_LOGIN_SUCCESS",
  "actor": {
    "userId": "c869f7a0-07bf-4e78-9043-43c2c77d4469",
    "email": "agent.hasan@commerce-os.com",
    "role": "Commerce Agent"
  },
  "tenant": {
    "companyId": "fb9f8ee1-d24e-4f0b-bf38-552da104a3bb",
    "companyName": "Dhaka Logistics Ltd"
  },
  "context": {
    "ipAddress": "103.230.104.18",
    "userAgent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36",
    "deviceId": "dev_7f81a0b3",
    "country": "BD",
    "timezone": "Asia/Dhaka"
  },
  "metadata": {
    "sessionId": "sess_811902a1b92044",
    "mfaType": "authenticator_app",
    "durationMs": 42
  }
}
```

### 12.2 Critical Events Tracked
*   `AUTH_LOGIN_SUCCESS` / `AUTH_LOGIN_FAILED` (includes reason code)
*   `AUTH_LOGOUT` / `AUTH_LOGOUT_ALL`
*   `PASSWORD_CHANGE` / `PASSWORD_RESET_REQUEST` / `PASSWORD_RESET_SUCCESS`
*   `MFA_ENABLED` / `MFA_FAILED` / `BACKUP_CODE_USED`
*   `SESSION_EXPIRED` / `SESSION_REVOKED`
*   `USER_ROLE_CHANGED` / `TENANT_SUSPENDED`

---

## 13. System State Matrices & Error Catalogs

### 13.1 Detailed API Error Catalog

| Error Code | HTTP Status | Client-Facing Message (Non-Technical) | SIEM Action Log Severity | Mitigation Logic / Recovery Action |
| :--- | :---: | :--- | :---: | :--- |
| `ERR_INVALID_CREDENTIALS` | `401` | "The email, phone, or password you entered is incorrect." | INFO | Increment brute force cache counter. Prompt recovery link. |
| `ERR_ACCOUNT_LOCKED` | `423` | "This account is temporarily locked due to multiple failed login attempts. Please try again in 15 minutes." | WARNING | Send security alert to user email. Lock login attempts. |
| `ERR_SESSION_EXPIRED` | `401` | "Your session has expired. Please log in again to continue." | INFO | Auto-refresh active credentials using token rotation backend. |
| `ERR_EMAIL_UNVERIFIED` | `403` | "Please verify your email address to access your workspace." | INFO | Block dashboard routing. Present dynamic resend token button. |
| `ERR_INSUFFICIENT_PERMISSIONS` | `403` | "You do not have permission to perform this action." | WARNING | Log permission breach attempt. Block request. |
| `ERR_INVALID_OTP` | `401` | "The verification code you entered is invalid or has expired." | WARNING | Increment OTP retry index. Fail-lock after 3 failed OTPs. |
| `ERR_TENANT_SUSPENDED` | `403` | "Your company account is suspended. Please contact support." | WARNING | Invalidate all active user tokens belonging to tenant. |

---

## 14. Verification & QA Testing Checklist

### 14.1 Unit Tests (State Validation)
*   [ ] Verify password complexity validation logic rejects weak entries.
*   [ ] Verify JWT parsing utility accurately decodes and handles expired sign-off durations.
*   [ ] Verify timing validation on TOTP generation with time-drifts (±30s).
*   [ ] Verify the IP-to-Country lookup utility correctly handles null mappings and private subnets.

### 14.2 Integration Tests (Flow Verification)
*   [ ] Verify token rotation is successful and client receives cookies.
*   [ ] Verify session revoking deletes corresponding Redis indexes.
*   [ ] Verify database entries correspond correctly to User, Company, and Workspace.
*   [ ] Verify account lockout block increments correctly on failed attempts.

### 14.3 API Security & Penetration Tests
*   [ ] Verify SQL parameter validation prevents string injection.
*   [ ] Verify CORS filters reject unauthorized cross-origin requests.
*   [ ] Verify Brute Force rate-limiter triggers `429 Too Many Requests` when limits are breached.
*   [ ] Verify password hash strength is verified using industry benchmarks.

### 14.4 Concurrent & Race Condition Tests
*   [ ] Verify Token Theft scenario: Simultaneous duplicate replay of expired Refresh Token triggers global revocation.
*   [ ] Verify Multi-Device state: Verify independent session tracking across 5 devices simultaneously.
*   [ ] Verify DB Connection dropout resilience: Ensure session verification caches in Redis fallback gracefully when database is unavailable.

---

## 15. Acceptance Criteria Matrix

1.  **Authentication Performance:** Authentication API resolves in under 200 milliseconds under a concurrent load of 1,000 requests per second.
2.  **No Work Loss:** Token silent refresh operates entirely in the background. Client state and forms remain active and fully intact during rotation.
3.  **Cross-Device Isolation:** Terminating Session A from Device B instantly logs out Device A within `< 1 second`.
4.  **Absolute Tenancy:** A user from Company A trying to access routes prefixed with Company B's domain is blocked at the gateway middleware layer and logged as a severity security threat.
5.  **Audit Integrity:** Every critical login, token rotation, failed attempt, and security modification writes a structured log payload to the audit database.

---
*This blueprint forms the foundation of the Commerce Intelligence OS Authentication Module.*
