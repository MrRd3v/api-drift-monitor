import * as fs from "fs";
import * as path from "path";

function runAutoFix() {
  const filePath = path.join(process.cwd(), "latest_crash.json");

  if (!fs.existsSync(filePath)) {
    console.log("No latest_crash.json found. No crash detected.");
    return;
  }

  try {
    const rawData = fs.readFileSync(filePath, "utf-8");
    const crashData = JSON.parse(rawData);

    const systemPrompt = `
=========================================
EMERGENCY AUTO-FIX SYSTEM PROMPT
=========================================
You are an autonomous senior software engineer. A fatal crash has been captured by Sentry.
Your mission is to read the codebase, find the bug, fix it, and ensure all tests pass.

CRASH METADATA:
- Error Title: ${crashData.title || "Unknown Error"}
- Error Message: ${crashData.message || "No error message provided"}
- Faulty File: ${crashData.file || "unknown"}
- Faulty Line: ${crashData.line || "unknown"}
- Faulty Function: ${crashData.function || "unknown"}
- Timestamp: ${crashData.timestamp || "unknown"}

STARTING POINT FOR DEBUGGING:
Please start reading the code in "${crashData.file}" around line ${crashData.line}.
Perform a thorough analysis of why this exception was thrown, apply the fix, and run 'npm test' to verify.
=========================================
`;
    console.log(systemPrompt);
  } catch (error: any) {
    console.error(`Failed to read/parse crash data: ${error.message}`);
  }
}

runAutoFix();
