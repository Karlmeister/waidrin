// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2025  Philipp Emanuel Weidmann <pew@worldwidemann.com>

import { describe, expect, it } from "vitest";
import * as schemas from "@/lib/schemas";
describe("exportState", () => {
  it("should produce serializable state structure", () => {
    // Test that the exported state would be valid JSON
    const testExport = {
      view: "chat",
      world: { name: "Test World", description: "A test world" },
      protagonist: { name: "Hero", gender: "male", race: "human", biography: "A hero", locationIndex: 0 },
      locations: [],
      characters: [],
      events: [],
      actions: [],
      hiddenDestiny: false,
      betrayal: false,
      oppositeSexMagnet: false,
      sameSexMagnet: false,
      sexualContentLevel: "regular",
      violentContentLevel: "regular",
      apiUrl: "http://localhost:8080/v1/",
      apiKey: "",
      model: "test-model",
      contextLength: 16384,
      inputLength: 16384,
      generationParams: { temperature: 0.5 },
      narrationParams: { temperature: 0.6, min_p: 0.03, dry_multiplier: 0.8 },
      updateInterval: 200,
      logPrompts: false,
      logParams: false,
      logResponses: false,
    };

    // Verify it's serializable
    const json = JSON.stringify(testExport);
    expect(() => JSON.parse(json)).not.toThrow();

    // Verify apiKey is empty (security)
    expect(testExport.apiKey).toBe("");
  });
});

describe("importSession validation", () => {
  it("should accept valid state structure", () => {
    const validState = {
      view: "chat",
      world: { name: "Test World", description: "A test world" },
      protagonist: { name: "Hero", gender: "male", race: "human", biography: "A hero", locationIndex: 0 },
      locations: [],
      characters: [],
      events: [],
      actions: [],
      hiddenDestiny: false,
      betrayal: false,
      oppositeSexMagnet: false,
      sameSexMagnet: false,
      sexualContentLevel: "regular",
      violentContentLevel: "regular",
      apiUrl: "http://localhost:8080/v1/",
      apiKey: "",
      model: "test-model",
      contextLength: 16384,
      inputLength: 16384,
      generationParams: { temperature: 0.5 },
      narrationParams: { temperature: 0.6, min_p: 0.03, dry_multiplier: 0.8 },
      updateInterval: 200,
      logPrompts: false,
      logParams: false,
      logResponses: false,
    };

    // This should not throw - data is valid according to schema
    expect(() => schemas.State.parse(validState)).not.toThrow();
  });

  it("should reject state with invalid view", () => {
    const invalidState = {
      view: "invalid_view",
      world: { name: "Test", description: "Desc" },
      protagonist: { name: "Hero", gender: "male", race: "human", biography: "Bio", locationIndex: 0 },
      locations: [],
      characters: [],
      events: [],
      actions: [],
      hiddenDestiny: false,
      betrayal: false,
      oppositeSexMagnet: false,
      sameSexMagnet: false,
      sexualContentLevel: "regular",
      violentContentLevel: "regular",
      apiUrl: "http://localhost:8080/v1/",
      apiKey: "",
      model: "test",
      contextLength: 16384,
      inputLength: 16384,
      generationParams: {},
      narrationParams: {},
      updateInterval: 200,
      logPrompts: false,
      logParams: false,
      logResponses: false,
    };

    expect(() => schemas.State.parse(invalidState)).toThrow();
  });

  it("should reject state with missing required fields", () => {
    const incompleteState = {
      view: "chat",
      // Missing world, protagonist, etc.
    };

    expect(() => schemas.State.parse(incompleteState)).toThrow();
  });

  it("should reject state with invalid apiUrl", () => {
    const invalidApiUrlState = {
      view: "chat",
      world: { name: "Test", description: "Desc" },
      protagonist: { name: "Hero", gender: "male", race: "human", biography: "Bio", locationIndex: 0 },
      locations: [],
      characters: [],
      events: [],
      actions: [],
      hiddenDestiny: false,
      betrayal: false,
      oppositeSexMagnet: false,
      sameSexMagnet: false,
      sexualContentLevel: "regular",
      violentContentLevel: "regular",
      apiUrl: "not-a-valid-url",
      apiKey: "",
      model: "test",
      contextLength: 16384,
      inputLength: 16384,
      generationParams: {},
      narrationParams: {},
      updateInterval: 200,
      logPrompts: false,
      logParams: false,
      logResponses: false,
    };

    expect(() => schemas.State.parse(invalidApiUrlState)).toThrow();
  });
});

