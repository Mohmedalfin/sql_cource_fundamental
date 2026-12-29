/** Semua pelajaran, berurutan. */
import type { Lesson } from "../schema";
import select from "./03-select/01-select";
import where from "./03-select/02-where";
import combined from "./03-select/03-and-or-not";

export const lessons: Lesson[] = [select, where, combined];
