import request from "supertest";
import { createApp } from "../src/app";

export const app = createApp();
export const api = () => request(app);

export async function login(email: string, password: string) {
  const res = await api().post("/api/auth/login").send({ email, password });
  if (res.status !== 200) throw new Error(`login failed for ${email}: ${res.status}`);
  return res.body.token as string;
}

export const as = (token: string) => ({ Authorization: `Bearer ${token}` });

export const demo = {
  admin: () => login("admin@addiscompass.et", "admin123"),
  business: () => login("business@addiscompass.et", "business123"),
  organizer: () => login("organizer@addiscompass.et", "organizer123"),
  scout: () => login("scout@addiscompass.et", "scout123"),
  customer: () => login("customer@addiscompass.et", "customer123"),
};
