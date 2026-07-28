// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2025  Philipp Emanuel Weidmann <pew@worldwidemann.com>

import { getState } from "./state";
import * as schemas from "./schemas";

export interface SessionMetadata {
  exportedAt: string;
  version: string;
}

export type ExportedSession = SessionMetadata & ReturnType<typeof exportState>;

export function exportState(): Record<string, unknown> {
  const state = getState();

  // Clone the persisted portion of the state (same logic as zustand persist middleware)
  const exported: Record<string, unknown> = { ...state };

  // Remove non-serializable functions and sensitive data
  delete exported.set;
  delete exported.setAsync;
  delete exported.backends;
  exported.apiKey = "";

  // Remove plugin instances (keep metadata/settings)
  if (exported.plugins && Array.isArray(exported.plugins)) {
    exported.plugins = exported.plugins.map((plugin: Record<string, unknown>) => {
      const persistedPlugin: Record<string, unknown> = { ...plugin };
      delete persistedPlugin.plugin;
      return persistedPlugin;
    });
  }

  return exported;
}

export function downloadSession(sessionData: Record<string, unknown>, filename?: string): void {
  const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
  const fileName = `${filename || "waidrin-session"}-${timestamp}.json`;
  
  const blob = new Blob([JSON.stringify(sessionData, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function importSession(file: File): Promise<Record<string, unknown>> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    
    reader.onload = (event) => {
      if (!event.target?.result) {
        reject(new Error("Failed to read file"));
        return;
      }

      try {
        const data = JSON.parse(event.target.result as string);
        
        // Validate basic structure
        if (!data || typeof data !== "object") {
          throw new Error("Invalid session format: root must be an object");
        }

        // Validate against the full State schema to ensure integrity
        try {
          schemas.State.parse(data);
        } catch (validationError) {
          if (validationError instanceof Error) {
            reject(new Error(`Invalid session data: ${validationError.message}`));
          } else {
            reject(new Error("Invalid session data"));
          }
          return;
        }

        resolve(data);
      } catch (error) {
        if (error instanceof SyntaxError) {
          reject(new Error("Invalid JSON in file"));
        } else {
          reject(error);
        }
      }
    };

    reader.onerror = () => {
      reject(new Error("Failed to read file"));
    };

    reader.readAsText(file);
  });
}