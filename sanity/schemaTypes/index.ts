import article from "./article";
import { type SchemaTypeDefinition } from "sanity";
import radioConfig from "./radioConfig";

// 🟢 REGISTRASI TERPUSAT: Menampung seluruh daftar skema Studio Sanity antum
export const schemaTypes: SchemaTypeDefinition[] = [radioConfig, article];
