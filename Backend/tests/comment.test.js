import request from "supertest";
import app from "../src/app.js";
import { Comment } from "../src/models/comments.model.js";

jest.mock("../src/models/comments.model.js");

describe("Comment API Endpoints", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("GET /api/v2/comments/v/:videoId", () => {
    it("should return comments list for a video", async () => {
      const mockComments = [
        { _id: "c1", content: "Great video!", video: "v1" }
      ];

      Comment.find.mockReturnValue({
        populate: jest.fn().mockReturnValue({
          sort: jest.fn().mockReturnValue({
            skip: jest.fn().mockReturnValue({
              limit: jest.fn().mockResolvedValue(mockComments)
            })
          })
        })
      });

      Comment.countDocuments.mockResolvedValue(1);

      const response = await request(app).get("/api/v2/comments/v/video123");

      expect(response.status).toBe(200);
      expect(response.body.data.comments).toHaveLength(1);
    });
  });

  describe("POST /api/v2/comments/v/:videoId", () => {
    it("should return 401 Unauthorized if user is not logged in", async () => {
      const response = await request(app)
        .post("/api/v2/comments/v/video123")
        .send({ content: "Awesome!" });

      expect(response.status).toBe(401);
    });
  });
});
