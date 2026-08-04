# API Testing Guide (Jest + Supertest)

Welcome to your API Testing Guide! This document explains how automated testing works for your Express API endpoints using **Jest** and **Supertest**.

---

## 🧠 Part 1: Why Automated API Testing?

In backend development, testing endpoints manually with Postman for every single change takes a lot of time and can lead to missed bugs. 

Automated API testing allows you to:
1. **Catch Bugs Automatically:** Test all endpoints in 2 seconds every time you make a change.
2. **Prevent Regression:** Ensure new features don't break existing login, upload, or subscription features.
3. **Verify Security:** Ensure protected routes properly reject unauthorized requests (`401 Unauthorized`).

---

## 🛠️ Part 2: Installed Tools

* **Jest**: The test framework that runs test suites, provides assertion functions (`expect(a).toBe(b)`), and formats output reports.
* **Supertest**: An HTTP assertion library that simulates client requests to your Express `app` without needing an active network listener.

---

## 💻 Part 3: Test Files & How They Work

### 1. User API Tests (`tests/user.test.js`)
Tests validation and authorization rules for user registration, login, and profile fetching.

```javascript
import request from "supertest";
import app from "../src/app.js";

describe("User API Endpoints", () => {

  // Test registration validation
  it("should return 400 Bad Request if avatar file is missing", async () => {
    const response = await request(app)
      .post("/api/v2/users/register")
      .field("Fullname", "Test User")
      .field("Email", "test@example.com")
      .field("username", "testuser123")
      .field("password", "password123");

    expect(response.status).toBe(400);
  });

  // Test route security
  it("should return 401 Unauthorized if no JWT token is provided", async () => {
    const response = await request(app)
      .get("/api/v2/users/getCurrentUser");

    expect(response.status).toBe(401);
  });

});
```

### 2. Video API Tests (`tests/video.test.js`)
Tests video uploading endpoints for proper JWT authentication middleware enforcement.

---

## 🚀 Part 4: How to Run Tests

In your VS Code terminal, run:

```bash
npm test
```

### Useful Options:
* **Run a single test file:**
  ```bash
  npx jest tests/user.test.js
  ```
* **Watch mode (re-runs tests automatically on file save):**
  ```bash
  npx jest --watch
  ```
