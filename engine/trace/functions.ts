/** Sifat fungsi dibaca dari katalog PostgreSQL, bukan dari daftar nama buatan sendiri. */
import type { FuncCall } from "libpg-query";
import { stringsOf } from "./nodes";
import type { Context } from "./helpers";

export type FunctionInfo = {
  aggregate: boolean;
  volatile: boolean;
  userDefined: boolean;
  returnsSet: boolean;
};

export async function functionInfo(context: Context, call: FuncCall): Promise<FunctionInfo | null> {
  const name = stringsOf(call.funcname).at(-1)!;
  const { rows } = await context.db.query(
    `SELECT bool_or(prokind = 'a'),
            bool_or(provolatile = 'v'),
            bool_or(pronamespace <> 'pg_catalog'::pg_catalog.regnamespace),
            bool_or(proretset)
       FROM pg_catalog.pg_proc
      WHERE proname = $1`,
    [name],
  );
  const [aggregate, volatile, userDefined, returnsSet] = rows[0]!.map((value) => value === "t");
  // Nama yang tidak dikenal dibiarkan: query asli akan melaporkan errornya.
  return rows[0]![0] === null
    ? null
    : { aggregate: aggregate!, volatile: volatile!, userDefined: userDefined!, returnsSet: returnsSet! };
}
