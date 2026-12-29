/** Semua pelajaran, berurutan. */
import type { Lesson } from "../schema";
import select from "./03-select/01-select";
import where from "./03-select/02-where";
import combined from "./03-select/03-and-or-not";
import ranges from "./03-select/04-between-in";
import patterns from "./03-select/05-like";

export const lessons: Lesson[] = [select, where, combined, ranges, patterns];
