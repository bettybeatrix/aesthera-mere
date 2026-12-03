"use client";

import { useCallback, useEffect, useState, type Dispatch, type SetStateAction } from "react";

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === "string");
}

export function readAdminValue<T>(
  key: string,
  isValid: (value: unknown) => value is T,
): T | null {
  const raw = window.localStorage.getItem(key);
  if (raw === null) return null;

  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    throw new Error("Saved data is not valid JSON.");
  }

  if (!isValid(value)) {
    throw new Error("Saved data has an unexpected format.");
  }

  return value;
}

export function writeAdminValue<T>(key: string, value: T) {
  window.localStorage.setItem(key, JSON.stringify(value));
}

export function useAdminLocalStorage<T>(
  key: string,
  initialValue: T,
  label: string,
  isValid: (value: unknown) => value is T,
): [T, Dispatch<SetStateAction<T>>, boolean, string] {
  const [value, setValueState] = useState(initialValue);
  const [ready, setReady] = useState(false);
  const [canPersist, setCanPersist] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    queueMicrotask(() => {
      let allowPersistence = true;
      try {
        const saved = readAdminValue(key, isValid);
        if (saved !== null) setValueState(saved);
      } catch (loadError) {
        allowPersistence = false;
        const detail = loadError instanceof Error ? loadError.message : "unknown storage error";
        setError(`${label} could not be loaded: ${detail}`);
      }
      setCanPersist(allowPersistence);
      setReady(true);
    });
  }, [initialValue, isValid, key, label]);

  useEffect(() => {
    if (!ready || !canPersist) return;
    try {
      writeAdminValue(key, value);
    } catch (saveError) {
      const detail = saveError instanceof Error ? saveError.message : "unknown storage error";
      queueMicrotask(() => {
        setError(`${label} could not be saved in this browser: ${detail}`);
      });
    }
  }, [canPersist, key, label, ready, value]);

  const setValue: Dispatch<SetStateAction<T>> = useCallback((nextValue) => {
    setCanPersist(true);
    setError("");
    setValueState(nextValue);
  }, []);

  return [value, setValue, ready, error];
}
