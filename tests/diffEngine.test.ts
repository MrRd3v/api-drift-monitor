import { describe, it, expect } from "vitest";
import { compareSchemas } from "../src/services/diffEngine";

describe("diffEngine - compareSchemas", () => {
  it("should return no changes for two identical JSON schemas", () => {
    const oldSchema = {
      id: 1,
      name: "John Doe",
      isActive: true,
      address: {
        city: "Madrid",
        zip: 28001
      },
      tags: ["admin", "user"]
    };

    const newSchema = {
      id: 2, // Different values, but same types/schema structure
      name: "Jane Doe",
      isActive: false,
      address: {
        city: "Barcelona",
        zip: 28002
      },
      tags: ["guest"]
    };

    const result = compareSchemas(oldSchema, newSchema);

    expect(result).toEqual({
      hasChanges: false,
      addedFields: [],
      removedFields: [],
      typeChanges: []
    });
  });

  it("should detect removed fields (Breaking Change)", () => {
    const oldSchema = {
      id: 1,
      name: "John Doe",
      address: {
        city: "Madrid",
        zip: 28001
      }
    };

    const newSchema = {
      id: 1,
      address: {
        city: "Madrid"
      }
    };

    const result = compareSchemas(oldSchema, newSchema);

    expect(result.hasChanges).toBe(true);
    expect(result.removedFields).toContain("address.zip");
    expect(result.addedFields).toEqual([]);
    expect(result.typeChanges).toEqual([]);
  });

  it("should detect type changes (Breaking Change)", () => {
    const oldSchema = {
      id: 1,
      name: "John Doe",
      age: 30
    };

    const newSchema = {
      id: 1,
      name: "John Doe",
      age: "30" // Changed from number to string
    };

    const result = compareSchemas(oldSchema, newSchema);

    expect(result.hasChanges).toBe(true);
    expect(result.typeChanges).toEqual([
      {
        path: "age",
        oldType: "number",
        newType: "string"
      }
    ]);
    expect(result.addedFields).toEqual([]);
    expect(result.removedFields).toEqual([]);
  });

  it("should detect added fields", () => {
    const oldSchema = {
      id: 1,
      name: "John Doe"
    };

    const newSchema = {
      id: 1,
      name: "John Doe",
      role: "admin" // Added field
    };

    const result = compareSchemas(oldSchema, newSchema);

    expect(result.hasChanges).toBe(true);
    expect(result.addedFields).toEqual(["role"]);
    expect(result.removedFields).toEqual([]);
    expect(result.typeChanges).toEqual([]);
  });
});
