import fs from "fs";
import path from "path";
import type { DDay } from "./types";

const DATA_FILE = path.join(process.cwd(), "data", "ddays.json");

function readAll(): DDay[] {
  try {
    if (!fs.existsSync(DATA_FILE)) return [];
    return JSON.parse(fs.readFileSync(DATA_FILE, "utf-8"));
  } catch {
    return [];
  }
}

function writeAll(data: DDay[]) {
  const dir = path.dirname(DATA_FILE);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), "utf-8");
}

export function getAllDDays(): DDay[] {
  return readAll().sort((a, b) => a.targetDate.localeCompare(b.targetDate));
}

export function addDDay(name: string, targetDate: string, color: string): DDay {
  const all = readAll();
  const item: DDay = {
    id: crypto.randomUUID(),
    name,
    targetDate,
    color,
    createdAt: new Date().toISOString(),
  };
  all.push(item);
  writeAll(all);
  return item;
}

export function deleteDDay(id: string): void {
  const all = readAll().filter((d) => d.id !== id);
  writeAll(all);
}
