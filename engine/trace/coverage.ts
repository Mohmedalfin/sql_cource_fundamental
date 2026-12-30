/** Batas cakupan: apa saja yang hanya ditampilkan hasilnya. */
import type { FuncCall, SelectStmt } from "libpg-query";
import { functionInfo } from "./functions";
import { stringsOf, walk } from "./nodes";
import type { Context } from "./helpers";
import { Unsupported } from "./unsupported";

const notYet = (what: string) => new Unsupported(`${what} belum dianimasikan.`);
const CLOCK = new Set(["now", "statement_timestamp", "transaction_timestamp"]);

export async function checkCoverage(context: Context, statement: SelectStmt): Promise<void> {
  if (statement.op !== "SETOP_NONE") throw notYet("UNION, INTERSECT, dan EXCEPT");
  if (statement.valuesLists) throw notYet("VALUES");
  if (statement.withClause) throw notYet("CTE (WITH)");
  if (statement.distinctClause) throw notYet("DISTINCT");
  if (statement.havingClause && !statement.groupClause) throw notYet("HAVING tanpa GROUP BY");
  if (statement.windowClause) throw notYet("Window function");
  if (statement.intoClause) throw notYet("SELECT INTO");
  if (statement.lockingClause) throw notYet("FOR UPDATE dan sejenisnya");
  if (statement.groupDistinct) throw notYet("GROUP BY DISTINCT");
  if (statement.limitOption === "LIMIT_OPTION_WITH_TIES") throw notYet("FETCH ... WITH TIES");
  if (!statement.fromClause) throw new Unsupported("Query tanpa tabel tidak punya baris untuk digerakkan.");

  const calls: FuncCall[] = [];
  walk(statement, (type, body) => {
    if (type === "SubLink") throw notYet("Subquery");
    if (type === "GroupingSet") throw notYet("GROUPING SETS, ROLLUP, dan CUBE");
    if (type === "SQLValueFunction" && /DATE|TIME/.test(body.op)) throw clockError();
    if (type === "FuncCall") calls.push(body);
  });

  for (const call of calls) {
    if (call.over) throw notYet("Window function");
    if (CLOCK.has(stringsOf(call.funcname).at(-1)!)) throw clockError();
    const info = await functionInfo(context, call);
    if (info?.userDefined) throw new Unsupported("Fungsi buatan sendiri belum dianimasikan.");
    if (info?.volatile) throw new Unsupported("Fungsi acak atau yang berubah tiap dipanggil tidak dianimasikan.");
    if (info?.returnsSet) throw new Unsupported("Fungsi yang menghasilkan banyak baris belum dianimasikan.");
  }
}

const clockError = () => new Unsupported("Fungsi waktu sekarang tidak dianimasikan.");
