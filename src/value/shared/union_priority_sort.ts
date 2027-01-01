/*--------------------------------------------------------------------------

TypeBox

The MIT License (MIT)

Copyright (c) 2017-2026 Haydn Paterson

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
THE SOFTWARE.

---------------------------------------------------------------------------*/

// deno-fmt-ignore-file

import { Guard } from '../../guard/index.ts'
import { Memory } from '../../system/memory/index.ts'
import { type TSchema } from '../../type/index.ts'
import { type TProperties } from '../../type/index.ts'
import { Array as _Array_, ArrayOptions, IsArray } from '../../type/index.ts'
import { Cyclic, IsCyclic } from '../../type/index.ts'
import { Intersect, IsIntersect } from '../../type/index.ts'
import { IsObject, Object as _Object_ } from '../../type/index.ts'
import { type TSchemaOptions } from '../../type/index.ts'
import { IsRecord, Record, RecordPattern, RecordValue, type TRecord } from '../../type/index.ts'
import { String, type TString } from '../../type/index.ts'
import { IsTuple, Tuple } from '../../type/index.ts'
import { IsUnion, Union } from '../../type/index.ts'

import { Priority } from '../../type/index.ts'
import { IsAdditionalProperties } from '../../schema/types/index.ts'

// ------------------------------------------------------------------
// Modifiers (Mutable)
//
// Prioritized types lose `~modifier` properties and additional constraints
// (e.g. additionalProperties) during the mapping phase and need to be
// reassigned afterward. We previously used a mutable assignment on this
// function, however `immutableTypes: true` caused errors. We use the 
// Memory.Assign to ensure modifiers are retained and we preserve type
// configurations (review)
//
// ------------------------------------------------------------------
function Modifiers(type: TSchema, next: TSchema): TSchema {
   return Memory.Assign(type, next)
}
// ------------------------------------------------------------------
// Properties
// ------------------------------------------------------------------
function FromProperties(properties: TProperties): TProperties {
  const result = {} as TProperties
  for (const key of Guard.Keys(properties)) {
    if (Guard.IsUnsafePropertyKey(key)) continue
    result[key] = FromType(properties[key])
  }
  return result
}
// ------------------------------------------------------------------
// AdditionalProperties
// ------------------------------------------------------------------
function FromAdditionalProperties(type: TSchema): TSchemaOptions {
  return IsAdditionalProperties(type) && Guard.IsObject(type.additionalProperties)
    ? { additionalProperties: FromType(type.additionalProperties) }
    : {}
}
// ------------------------------------------------------------------
// FromRecordKey
//
// This is required because RecordKey(...) returns a canonical
// decoded type derived from the pattern. When the pattern is an
// unrecognized user-defined one, the result falls through to
// TString (^.*$) and the user-defined pattern is lost. This
// function ensures the exact pattern is retained.
// ------------------------------------------------------------------
function FromRecordKey(type: TRecord): TString {
  return String({ pattern: RecordPattern(type) })
}
// ------------------------------------------------------------------
// PriorityTypes
// ------------------------------------------------------------------
function FromPriorityTypes(types: TSchema[]): TSchema[] {
  return FromTypes(Priority(types))
}
// ------------------------------------------------------------------
// Types
// ------------------------------------------------------------------
function FromTypes(types: TSchema[]): TSchema[] {
  return types.map((type) => FromType(type))
}
// ------------------------------------------------------------------
// Type
// ------------------------------------------------------------------
function FromType(type: TSchema): TSchema {
  const next = (
    IsArray(type) ? _Array_(FromType(type.items), ArrayOptions(type)) :
    IsCyclic(type) ? Cyclic(FromProperties(type.$defs), type.$ref) :
    IsIntersect(type) ? Intersect(FromTypes(type.allOf)) :
    IsUnion(type) ? Union(FromPriorityTypes(type.anyOf)) :
    IsObject(type) ? _Object_(FromProperties(type.properties), FromAdditionalProperties(type)) :
    IsRecord(type) ? Record(FromRecordKey(type), FromType(RecordValue(type)), FromAdditionalProperties(type)) :
    IsTuple(type) ? Tuple(FromTypes(type.items)) :
    type
  )
  return Modifiers(type, next)
}
// ------------------------------------------------------------------
// UnionPrioritySort
// ------------------------------------------------------------------
/**
 * (Type-Preprocessor) Recursively reorders Union variants from narrowest to broadest, ensuring
 * more specific types (e.g. Literal) are evaluated before broader types (e.g. String). Used
 * prior to Clean, Decode, and Encode operations.
 */
export function UnionPrioritySort(type: TSchema): TSchema {
  const result = FromType(type)
  return result as never
}
