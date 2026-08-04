import request from "supertest";
import app from "../src/app.js";
import { User } from "../src/models/user.model.js";

// Mock User model so tests run instantly without needing a live MongoDB connection
jest.mock("../src/models/user.model.js");

describe("User API Endpoints", () => {

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("POST /api/v2/users/register", () => {
    it("should return 400 Bad Request if required fields are missing", async () => {
      const response = await request(app)
        .post("/api/v2/users/register")
        .send({
          username: "testuser",
          // missing Email, password, Fullname
        });

      expect(response.status).toBe(400);
    });

    it("should return 400 Bad Request if avatar file is missing", async () => {
      // Mock findOne to return null (user doesn't exist)
      User.findOne.mockResolvedValue(null);

      const response = await request(app)
        .post("/api/v2/users/register")
        .field("Fullname", "Test User")
        .field("Email", "test@example.com")
        .field("username", "testuser123")
        .field("password", "password123");

      expect(response.status).toBe(400);
    });
  });

  describe("POST /api/v2/users/login", () => {
    it("should return 400 Bad Request if both username and Email are missing", async () => {
      const response = await request(app)
        .post("/api/v2/users/login")
        .send({
          password: "password123"
        });

      expect(response.status).toBe(400);
    });
  });

  describe("GET /api/v2/users/getCurrentUser (Protected Route)", () => {
    it("should return 401 Unauthorized if no JWT token is provided", async () => {
      const response = await request(app)
        .get("/api/v2/users/getCurrentUser");

      expect(response.status).toBe(401);
    });
  });

});
