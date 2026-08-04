import request from "supertest";
import app from "../src/app.js";
import { Like } from "../src/models/like.model.js";

jest.mock("../src/models/like.model.js");

describe("Like API Endpoints", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("GET /api/v2/likes/v/:videoId", () => {
    it("should return total likes for a video", async () => {
      Like.countDocuments.mockResolvedValue(5);

      const response = await request(app).get("/api/v2/likes/v/video123");

      expect(response.status).toBe(200);
      expect(response.body.data.totalLikes).toBe(5);
    });
  });

  describe("POST /api/v2/likes/toggle/v/:videoId", () => {
    it("should return 401 Unauthorized if user is not logged in", async () => {
      const response = await request(app).post("/api/v2/likes/toggle/v/video123");

      expect(response.status).toBe(401);
    });
  });
});
