import { createClient } from "@supabase/supabase-js";
import { readFileSync } from "node:fs";

const env = Object.fromEntries(
  readFileSync(new URL("../.env.local", import.meta.url), "utf8")
    .split("\n")
    .filter((line) => line.includes("=") && !line.startsWith("#"))
    .map((line) => {
      const idx = line.indexOf("=");
      return [line.slice(0, idx), line.slice(idx + 1)];
    }),
);

const admin = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const idsToDelete = [
  "4a064634-a8ba-4d6e-a607-19a1d5ce7b4e", // test.supervisor@keyworker.test
  "dd31c82a-ad62-49a9-a05b-f19e120658ae", // alden.m.quizon+kwrtest2@gmail.com
];

for (const id of idsToDelete) {
  const { error } = await admin.auth.admin.deleteUser(id);
  if (error) {
    console.error(`Failed to delete ${id}:`, error.message);
  } else {
    console.log(`Deleted ${id}`);
  }
}
