import request from "supertest";
import app from "../src/app.js";
import { video } from "../src/models/video.model.js";

jest.mock("../src/models/video.model.js");

describe("Video Feed & Details API Endpoints", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("GET /api/v2/video", () => {
    it("should return list of videos with 200 OK", async () => {
      const mockVideos = [
        { _id: "v1", title: "Test Video 1", isPublished: true },
        { _id: "v2", title: "Test Video 2", isPublished: true }
      ];

      video.find.mockReturnValue({
        populate: jest.fn().mockReturnValue({
          sort: jest.fn().mockReturnValue({
            skip: jest.fn().mockReturnValue({
              limit: jest.fn().mockResolvedValue(mockVideos)
            })
          })
        })
      });

      video.countDocuments.mockResolvedValue(2);

      const response = await request(app).get("/api/v2/video");

      expect(response.status).toBe(200);
      expect(response.body.data.videos).toHaveLength(2);
    });
  });

  describe("GET /api/v2/video/v/:videoId", () => {
    it("should return 404 Not Found if video does not exist", async () => {
      video.findByIdAndUpdate.mockReturnValue({
        populate: jest.fn().mockResolvedValue(null)
      });

      const response = await request(app).get("/api/v2/video/v/invalidId123");

      expect(response.status).toBe(404);
    });
  });
});
