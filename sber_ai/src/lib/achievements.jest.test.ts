import { getAchievementState } from "./achievements";

describe("achievements", () => {
  it("returns default state when storage empty", () => {
    const getSpy = jest.spyOn(window.localStorage.__proto__, "getItem").mockReturnValue(null);
    const state = getAchievementState();
    expect(state.unlocked.first_message).toBe(false);
    expect(state.unlocked.first_course).toBe(false);
    expect(state.unlocked.first_post).toBe(false);
    getSpy.mockRestore();
  });
});
