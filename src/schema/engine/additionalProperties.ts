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

import * as Schema from '../types/index.ts'
import * as Pointer from '../pointer/index.ts'
import * as Stack from './_stack.ts'
import * as Unique from './_unique.ts'
import * as Externals from './_externals.ts'
import { BuildContext, CheckContext, ErrorContext } from './_context.ts'
import { UnicodeRegExp } from './_regexp.ts'
import { EmitGuard as E, Guard as G } from '../../guard/index.ts'
import { BuildSchemaPushStack, CheckSchemaPushStack, ErrorSchemaPushStack } from './schema.ts'

// ------------------------------------------------------------------
// Optimization: IsAdditionalPropertiesIgnored
//
// We can ignore additionalProperties if the schema is true-like and
// we are not in an unevaluated context, noting that additional
// properties are considered tracked, evaluated keys.
// ------------------------------------------------------------------
function IsAdditionalPropertiesIgnored(context: BuildContext, additionalProperties: Schema.XSchema): boolean {
  return !context.UseUnevaluated() &&
    (G.IsEqual(additionalProperties, true) ||
      (G.IsObject(additionalProperties) && G.IsEqual(G.Keys(additionalProperties).length, 0)))
}
// ------------------------------------------------------------------
// KnownProperties
//
// Tests whether a key is covered by `properties` or any pattern in
// `patternProperties`. Each pattern is evaluated independently so
// capturing groups and backreferences (e.g. `\1`) preserve their
// own group numbering.
// ------------------------------------------------------------------
function BuildIsKnownProperty(schema: Schema.XSchemaObject, key: string): string {
  const checks: string[] = []
  if (Schema.IsProperties(schema)) {
    const keys = G.Keys(schema.properties)
    if (!G.IsEqual(keys.length, 0)) {
      const properties = Externals.CreateVariable(new Set(keys))
      checks.push(E.Call(E.Member(properties, 'has'), [key]))
    }
  }
  if (Schema.IsPatternProperties(schema)) {
    for (const pattern of G.Keys(schema.patternProperties)) {
      const regexp = Externals.CreateVariable(UnicodeRegExp(pattern))
      checks.push(E.Call(E.Member(regexp, 'test'), [key]))
    }
  }
  return E.ReduceOr(checks)
}
function CreateIsKnownProperty(schema: Schema.XSchemaObject): (key: string) => boolean {
  const properties = Schema.IsProperties(schema) ? new Set(G.Keys(schema.properties)) : null
  const patterns = Schema.IsPatternProperties(schema) ? G.Keys(schema.patternProperties).map(UnicodeRegExp) : []
  return (key: string) =>
    (!G.IsNull(properties) && properties.has(key)) ||
    G.Some(patterns, (regexp) => regexp.test(key))
}
// ------------------------------------------------------------------
// BuildAdditionalPropertiesFast (AdditionalProperties False)
//
// - AdditionalProperties is explicitly set to false,
// - The schema uses only Properties (no PatternProperties),
// - Required contains exactly the keys in Properties.
//
// ------------------------------------------------------------------
function HasExactRequiredProperties(schema: Schema.XRequired & Schema.XProperties): boolean {
  const keys = G.Keys(schema.properties)
  return G.IsEqual(keys.length, schema.required.length)
    && G.Every(keys, 0, (key) => schema.required.includes(key))
}
function CanAdditionalPropertiesFast(_context: BuildContext, schema: Schema.XAdditionalProperties, _value: string): schema is Schema.XAdditionalProperties & Schema.XRequired {
  return Schema.IsRequired(schema)
    && Schema.IsProperties(schema)
    && !Schema.IsPatternProperties(schema)
    && G.IsEqual(schema.additionalProperties, false)
    && HasExactRequiredProperties(schema)
}
function BuildAdditionalPropertiesFast(_context: BuildContext, schema: Schema.XAdditionalProperties & Schema.XRequired, value: string): string {
  return E.IsEqual(E.Member(E.Call(E.Member('Object', 'getOwnPropertyNames'), [value]), 'length'), E.Constant(schema.required.length))
}
// ------------------------------------------------------------------
// BuildAdditionalPropertiesStandard
// ------------------------------------------------------------------
function BuildAdditionalPropertiesStandard(stack: Stack.XStack, context: BuildContext, schema: Schema.XAdditionalProperties, value: string): string {
  const [key, _index] = [Unique.CreateUnique(), Unique.CreateUnique()]
  const isKey = BuildIsKnownProperty(schema, key)
  const isSchema = BuildSchemaPushStack(stack, context, schema.additionalProperties, `${value}[${key}]`)
  const addKey = context.AddKey(key)
  const check = context.UseUnevaluated() ? E.And(isSchema, addKey) : isSchema
  const guarded = G.IsEqual(isKey, 'false') ? check : E.Or(isKey, check)
  const result = E.Every(E.Keys(value), E.Constant(0), [key, _index], guarded)
  return result
}
// ------------------------------------------------------------------
// Build
// ------------------------------------------------------------------
export function BuildAdditionalProperties(stack: Stack.XStack, context: BuildContext, schema: Schema.XAdditionalProperties, value: string): string {
  if (IsAdditionalPropertiesIgnored(context, schema.additionalProperties)) return E.Constant(true)
  return CanAdditionalPropertiesFast(context, schema, value)
    ? BuildAdditionalPropertiesFast(context, schema, value)
    : BuildAdditionalPropertiesStandard(stack, context, schema, value)
}
// ------------------------------------------------------------------
// Check
// ------------------------------------------------------------------
export function CheckAdditionalProperties(stack: Stack.XStack, context: CheckContext, schema: Schema.XAdditionalProperties, value: Record<PropertyKey, unknown>): boolean {
  const isKnownProperty = CreateIsKnownProperty(schema)
  const isAdditionalProperties = G.Every(G.Keys(value), 0, (key, _index) => {
    return isKnownProperty(key) ||
      (CheckSchemaPushStack(stack, context, schema.additionalProperties, value[key]) && context.AddKey(key))
  })
  return isAdditionalProperties
}
// ------------------------------------------------------------------
// Error
// ------------------------------------------------------------------
export function ErrorAdditionalProperties(stack: Stack.XStack, context: ErrorContext, schemaPath: string, instancePath: string, schema: Schema.XAdditionalProperties, value: Record<PropertyKey, unknown>): boolean {
  const isKnownProperty = CreateIsKnownProperty(schema)
  const additionalProperties: string[] = []
  const isAdditionalProperties = G.EveryAll(G.Keys(value), 0, (key, _index) => {
    const nextSchemaPath = `${schemaPath}/additionalProperties`
    const nextInstancePath = `${instancePath}/${Pointer.EncodeFragment(key)}`
    const isAdditionalProperty = isKnownProperty(key) ||
      (ErrorSchemaPushStack(stack, context, nextSchemaPath, nextInstancePath, schema.additionalProperties, value[key]) && context.AddKey(key))

    if (!isAdditionalProperty) additionalProperties.push(key)
    return isAdditionalProperty
  })
  return isAdditionalProperties ||
    context.AddError('additionalProperties', schemaPath, instancePath, { additionalProperties })
}
