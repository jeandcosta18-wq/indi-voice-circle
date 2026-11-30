import { describe, expect, it } from "vitest";
import { respond } from "@/lib/assistant";
import type { FamilyMember } from "@/lib/store";

const family: FamilyMember[] = [
  { id: "1", name: "Priya Naik", phone: "9800000002", relation: "daughter", emergency: true },
  { id: "2", name: "Rohan Naik", phone: "9800000003", relation: "son", emergency: true },
];

describe("assistant commands", () => {
  it("opens doctor appointments for booking requests", () => {
    expect(respond("Book a doctor appointment", family).navigate).toBe("/appointments");
    expect(respond("डॉक्टर की अपॉइंटमेंट", family).navigate).toBe("/appointments");
    expect(respond("दोतोराची भेट", family).navigate).toBe("/appointments");
  });
  it("opens spending for budget requests", () => {
    expect(respond("How much have I spent?", family).navigate).toBe("/budget");
    expect(respond("मेरा खर्च", family).navigate).toBe("/budget");
    expect(respond("म्हजें बजेट", family).navigate).toBe("/budget");
  });
  it("answers the time in English and Hindi", () => {
    expect(respond("What is the time?", family).intent).toBe("time");
    expect(respond("अभी कितने बजे हैं?", family).intent).toBe("time");
  });
  it("routes help requests to emergency", () => {
    expect(respond("I need help", family).navigate).toBe("/emergency");
    expect(respond("मुझे मदद चाहिए", family).navigate).toBe("/emergency");
    expect(respond("म्हाका मदत जाय", family).navigate).toBe("/emergency");
  });
  it("calls the right family member by relation", () => {
    expect(respond("Call my daughter", family).call?.phone).toBe("9800000002");
    expect(respond("Call my son", family).call?.phone).toBe("9800000003");
  });
  it("opens medicine reminders for a general request", () => {
    expect(respond("Remind me to take my medicine", family).navigate).toBe("/medicines");
    expect(respond("मुझे दवाई लेने की याद दिलाना", family).navigate).toBe("/medicines");
  });
  it("creates a reminder from 'take X at 8 pm'", () => {
    expect(respond("Remind me to take aspirin at 8 pm", family).addMedicine).toEqual({ name: "Aspirin", time: "20:00" });
  });
});
