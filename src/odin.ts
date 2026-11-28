/*
Language: Odin
Description: A general-purpose programming language with distinct typing, built for high performance, modern systems and data-oriented programming.
Category: system
Author: Exercism
Website: https://odin-lang.org/
*/

import { type HLJSApi, type Language, type Mode } from "highlight.js";

// The keyword list follows Odin's own tokenizer (core/odin/tokenizer/token.odin).
// `typeid` is a keyword there too, but it reads as a type, so it lives in TYPES.
const KEYWORDS = [
  "asm",
  "auto_cast",
  "bit_field",
  "bit_set",
  "break",
  "case",
  "cast",
  "context",
  "continue",
  "defer",
  "distinct",
  "do",
  "dynamic",
  "else",
  "enum",
  "fallthrough",
  "for",
  "foreign",
  "if",
  "import",
  "in",
  "map",
  "matrix",
  "not_in",
  "or_break",
  "or_continue",
  "or_else",
  "or_return",
  "package",
  "proc",
  "return",
  "struct",
  "switch",
  "transmute",
  "union",
  "using",
  "when",
  "where",
];

const TYPES = [
  "bool", "b8", "b16", "b32", "b64",
  "int", "i8", "i16", "i32", "i64", "i128",
  "uint", "u8", "u16", "u32", "u64", "u128", "uintptr",
  "i16le", "i32le", "i64le", "i128le", "u16le", "u32le", "u64le", "u128le",
  "i16be", "i32be", "i64be", "i128be", "u16be", "u32be", "u64be", "u128be",
  "f16", "f32", "f64", "f16le", "f32le", "f64le", "f16be", "f32be", "f64be",
  "complex32", "complex64", "complex128",
  "quaternion64", "quaternion128", "quaternion256",
  "rune", "byte", "string", "cstring", "string16", "cstring16",
  "rawptr", "typeid", "any", "Maybe",
];

const LITERALS = ["true", "false", "nil"];

// The compiler's built-in procedures, and the most common ones from
// `base:builtin` and `base:runtime`, which every package can call without an import.
const BUILT_INS = [
  "abs", "align_of", "cap", "clamp", "complex", "compress_values", "conj",
  "expand_values", "imag", "jmag", "kmag", "len", "max", "min", "offset_of",
  "offset_of_by_string", "offset_of_member", "offset_of_selector", "quaternion",
  "raw_data", "real", "size_of", "soa_unzip", "soa_zip", "swizzle",
  "type_info_of", "type_of", "typeid_of",
  "append", "append_elem", "append_elems", "append_string", "assert",
  "assign_at", "card", "clear", "container_of", "copy", "delete", "delete_key",
  "ensure", "free", "free_all", "inject_at", "make", "map_entry", "map_insert",
  "map_upsert", "new", "new_clone", "ordered_remove", "panic", "pop",
  "pop_front", "pop_front_safe", "pop_safe", "remove_range", "reserve",
  "resize", "shrink", "unimplemented", "unordered_remove",
];

export default function (hljs: HLJSApi): Language {
  const regex = hljs.regex;
  const IDENT = /[A-Za-z_][A-Za-z0-9_]*/;

  const ESCAPE: Mode = {
    scope: "char.escape",
    match: /\\(?:x[0-9A-Fa-f]{2}|u[0-9A-Fa-f]{4}|U[0-9A-Fa-f]{8}|[0-7]{1,3}|.)/,
    relevance: 0,
  };

  const STRING: Mode = {
    scope: "string",
    relevance: 0,
    variants: [
      { begin: /"/, end: /"/, illegal: /\n/, contains: [ESCAPE] },
      { begin: /'/, end: /'/, illegal: /\n/, contains: [ESCAPE] },
      // Raw strings have no escapes and can span lines.
      { begin: /`/, end: /`/ },
    ],
  };

  const NUMBER: Mode = {
    scope: "number",
    relevance: 0,
    variants: [
      { match: /\b0b[01_]+\b/ },
      { match: /\b0o[0-7_]+\b/ },
      { match: /\b0d[0-9_]+\b/ },
      { match: /\b0z[0-9AaBb_]+\b/ },
      { match: /\b0[xh][0-9A-Fa-f_]+\b/ },
      // The fraction needs a digit after the dot, so `0..<10` stays a range.
      { match: /\b\d[\d_]*(?:\.\d[\d_]*)?(?:[eE][+-]?\d[\d_]*)?[ijk]?\b/ },
    ],
  };

  // Odin's block comments nest: `/* a /* b */ c */` is one comment.
  const BLOCK_COMMENT = hljs.COMMENT(/\/\*/, /\*\//, { contains: ["self"] });

  // Build tags such as `#+build linux` sit on their own line at the top of a file.
  const BUILD_TAG: Mode = {
    scope: "meta",
    begin: /^[ \t]*#\+/,
    end: /$/,
  };

  // `@(test)`, `@(private = "file")` and `@private`.
  const ATTRIBUTE: Mode = {
    scope: "meta",
    variants: [
      { begin: /@\s*\(/, end: /\)/, contains: [STRING, NUMBER] },
      { match: regex.concat(/@/, IDENT) },
    ],
  };

  // `#partial switch`, `#no_bounds_check`, `#load("file")` and so on.
  const DIRECTIVE: Mode = {
    scope: "meta",
    match: regex.concat(/#/, IDENT),
  };

  // Polymorphic parameters, as in `proc(x: $T)` or `proc($N: int)`.
  const POLYMORPHIC: Mode = {
    scope: "type",
    match: regex.concat(/\$/, IDENT),
    relevance: 0,
  };

  // `x: int = ---` leaves a variable uninitialised.
  const UNINITIALISED: Mode = {
    scope: "literal",
    match: /---/,
    relevance: 0,
  };

  const BUILT_IN_CONSTANT: Mode = {
    scope: "built_in",
    match: /\bODIN_[A-Z0-9_]+\b/,
  };

  // `Account :: struct {`, `Colour :: enum u8 {` and `Handler :: #type proc(...)`.
  const TYPE_DECLARATION: Mode = {
    match: [
      regex.concat(/\b/, IDENT),
      /\s*::(?=\s*(?:struct|enum|union|bit_set|bit_field|distinct|#type)\b)/,
    ],
    scope: { 1: "title.class" },
    relevance: 2,
  };

  // `open :: proc(self: ^Account)`, `fast :: #force_inline proc()` and
  // overload groups such as `add :: proc{add_int, add_float}`.
  const PROC_DECLARATION: Mode = {
    match: [
      regex.concat(/\b/, IDENT),
      /\s*::(?=\s*(?:#[A-Za-z_]+\s+)?proc\b)/,
    ],
    scope: { 1: "title.function" },
    relevance: 10,
  };

  // A call such as `count_words(text)`. Keywords, types and built-ins are left
  // out, so `cast(int)`, `int(x)` and `len(s)` keep their own colours.
  const NOT_A_CALL = [...KEYWORDS, ...TYPES, ...LITERALS, ...BUILT_INS];
  const FUNCTION_CALL: Mode = {
    scope: "title.function.invoke",
    match: new RegExp(
      `\\b(?!(?:${NOT_A_CALL.join("|")})\\b)${IDENT.source}(?=\\s*\\()`,
    ),
    relevance: 0,
  };

  return {
    name: "Odin",
    aliases: ["odin-lang", "odinlang"],
    case_insensitive: false,
    keywords: {
      keyword: KEYWORDS,
      type: TYPES,
      literal: LITERALS,
      built_in: BUILT_INS,
    },
    illegal: /<\//,
    contains: [
      hljs.C_LINE_COMMENT_MODE,
      BLOCK_COMMENT,
      BUILD_TAG,
      STRING,
      NUMBER,
      ATTRIBUTE,
      DIRECTIVE,
      POLYMORPHIC,
      UNINITIALISED,
      BUILT_IN_CONSTANT,
      TYPE_DECLARATION,
      PROC_DECLARATION,
      FUNCTION_CALL,
    ],
  };
}
