export interface TypeChange {
  path: string;
  oldType: string;
  newType: string;
}

export interface SchemaDiff {
  hasChanges: boolean;
  addedFields: string[];
  removedFields: string[];
  typeChanges: TypeChange[];
}

function getType(val: any): string {
  if (val === null) return "null";
  if (Array.isArray(val)) return "array";
  return typeof val;
}

export function flattenSchema(obj: any, prefix = ""): Record<string, string> {
  const result: Record<string, string> = {};

  if (obj === null || typeof obj !== "object") {
    if (prefix) {
      result[prefix] = getType(obj);
    }
    return result;
  }

  if (Array.isArray(obj)) {
    if (prefix) {
      result[prefix] = "array";
    }
    if (obj.length > 0) {
      const itemPrefix = prefix ? `${prefix}[]` : "[]";
      const firstItem = obj[0];
      const itemType = getType(firstItem);
      if (itemType === "object" && firstItem !== null) {
        result[itemPrefix] = "object";
        Object.assign(result, flattenSchema(firstItem, itemPrefix));
      } else {
        result[itemPrefix] = itemType;
      }
    }
    return result;
  }

  if (prefix) {
    result[prefix] = "object";
  }

  for (const key of Object.keys(obj)) {
    const nextPrefix = prefix ? `${prefix}.${key}` : key;
    const val = obj[key];
    const valType = getType(val);

    if (valType === "object" && val !== null) {
      result[nextPrefix] = "object";
      Object.assign(result, flattenSchema(val, nextPrefix));
    } else if (valType === "array") {
      result[nextPrefix] = "array";
      if (val.length > 0) {
        const itemPrefix = `${nextPrefix}[]`;
        const firstItem = val[0];
        const firstItemType = getType(firstItem);
        if (firstItemType === "object" && firstItem !== null) {
          result[itemPrefix] = "object";
          Object.assign(result, flattenSchema(firstItem, itemPrefix));
        } else {
          result[itemPrefix] = firstItemType;
        }
      }
    } else {
      result[nextPrefix] = valType;
    }
  }

  return result;
}

/**
 * Pure function to compare two JSON schema structures (represented as JSON objects).
 * Returns added fields, removed fields, and fields with type changes.
 */
export function compareSchemas(oldSchema: any, newSchema: any): SchemaDiff {
  const oldFlat = flattenSchema(oldSchema);
  const newFlat = flattenSchema(newSchema);

  const addedFields: string[] = [];
  const removedFields: string[] = [];
  const typeChanges: TypeChange[] = [];

  // Identify removed fields and type changes
  for (const key of Object.keys(oldFlat)) {
    if (!(key in newFlat)) {
      removedFields.push(key);
    } else {
      const oldType = oldFlat[key]!;
      const newType = newFlat[key]!;
      if (oldType !== newType) {
        typeChanges.push({
          path: key,
          oldType,
          newType,
        });
      }
    }
  }

  // Identify added fields
  for (const key of Object.keys(newFlat)) {
    if (!(key in oldFlat)) {
      addedFields.push(key);
    }
  }

  // Sort lists for stable outputs
  addedFields.sort();
  removedFields.sort();
  typeChanges.sort((a, b) => a.path.localeCompare(b.path));

  const hasChanges = addedFields.length > 0 || removedFields.length > 0 || typeChanges.length > 0;

  return {
    hasChanges,
    addedFields,
    removedFields,
    typeChanges,
  };
}
