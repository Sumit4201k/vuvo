import request from "supertest";
import app from "../src/app.js";

describe("Video API Endpoints", () => {

  describe("POST /api/v2/video/videoUpload/publish", () => {
    it("should return 401 Unauthorized if user is not logged in", async () => {
      const response = await request(app)
        .post("/api/v2/video/videoUpload/publish")
        .field("title", "My Test Video")
        .field("description", "A great test video description");

      // Verify that unauthenticated requests are blocked by verifyJwt middleware
      expect(response.status).toBe(401);
    });
  });

});
