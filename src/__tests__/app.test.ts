import request from "supertest";
import app from "../index";

describe("imob-finance-api", () => {
  it("GET /health returns ok", async () => {
    const res = await request(app).get("/health");
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: "ok" });
  });

  it("GET /api/entradas without auth returns 401", async () => {
    const res = await request(app).get("/api/entradas");
    expect(res.status).toBe(401);
  });

  it("GET /api/saidas without auth returns 401", async () => {
    const res = await request(app).get("/api/saidas");
    expect(res.status).toBe(401);
  });
});
