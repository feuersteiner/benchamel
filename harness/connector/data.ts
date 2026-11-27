// Reads the org data behind the connectors, which is never written. A connector's data directory
// holds collections (sub-folders) of records (`<id>.json` files).
import type { Dirent } from "node:fs";
import { readdir, readFile, stat } from "node:fs/promises";
import path from "node:path";
import type { Connector } from "../types.ts";
import { isSafe } from "./route.ts";

const isDirectory = async (dir: string): Promise<boolean> => {
  try {
    const stats = await stat(dir);
    return stats.isDirectory();
  } catch {
    return false;
  }
};

/**
 * Each connector's name mapped to its absolute data directory.
 * Throws on an unsafe or duplicate name, or a data directory that does not exist.
 */
export const resolveDataDirs = async (
  evalDir: string,
  connectors: Connector[],
): Promise<Map<string, string>> => {
  const dataDirs = new Map<string, string>();
  for (const { name, data } of connectors) {
    if (!isSafe(name)) throw new Error(`unsafe connector name: ${name}`);
    if (dataDirs.has(name)) throw new Error(`duplicate connector: ${name}`);
    const dir = path.resolve(evalDir, data);
    if (!(await isDirectory(dir))) {
      throw new Error(`connector ${name}: no data directory ${dir}`);
    }
    dataDirs.set(name, dir);
  }
  return dataDirs;
};

// `collection` and `id` below are safe segments from `parseRoute`.

/** The collection's records ordered by id; undefined if the collection cannot be read. */
export const listCollection = async (
  dataDir: string,
  collection: string,
): Promise<unknown[] | undefined> => {
  const dir = path.join(dataDir, collection);
  let entries: Dirent[];
  try {
    entries = await readdir(dir, { withFileTypes: true });
  } catch {
    return undefined;
  }

  // A record's id is its filename without `.json`; other entries are ignored.
  const ids = entries
    .filter((entry) => entry.isFile() && entry.name.endsWith(".json"))
    .map((entry) => entry.name.slice(0, -".json".length))
    .sort();
  const texts = await Promise.all(
    ids.map((id) => readFile(path.join(dir, `${id}.json`), "utf8")),
  );
  return texts.map((text) => JSON.parse(text));
};

/** The record's parsed content; undefined if the record cannot be read. */
export const readRecord = async (
  dataDir: string,
  collection: string,
  id: string,
): Promise<unknown> => {
  let text: string;
  try {
    text = await readFile(path.join(dataDir, collection, `${id}.json`), "utf8");
  } catch {
    return undefined;
  }
  return JSON.parse(text);
};
