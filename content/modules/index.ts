/** Semua pelajaran, berurutan. */
import { isTaught, type Lesson } from "../schema";
import select from "./03-select/01-select";
import where from "./03-select/02-where";
import combined from "./03-select/03-and-or-not";
import ranges from "./03-select/04-between-in";
import patterns from "./03-select/05-like";
import nulls from "./03-select/06-null";
import challenge from "./03-select/07-challenge";
import functions from "./05-group/01-functions";
import groups from "./05-group/02-group-by";
import filteredGroups from "./05-group/03-where";
import testedGroups from "./05-group/04-having";
import orderedGroups from "./05-group/05-order";
import report from "./05-group/06-challenge";
import innerJoin from "./06-join/01-inner-join";
import aliases from "./06-join/02-alias";

export const lessons: Lesson[] = [select, where, combined, ranges, patterns, nulls, challenge, functions, groups, filteredGroups, testedGroups, orderedGroups, report, innerJoin, aliases];

/** Yang punya Materi. */
export const taughtLessons = lessons.filter(isTaught);
