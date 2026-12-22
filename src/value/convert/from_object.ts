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

import { type TObject, type TProperties } from '../../type/index.ts'
import { Guard } from '../../guard/index.ts'
import { FromType } from './from_type.ts'

import { IsOptionalUndefined } from '../shared/optional_undefined.ts'

// ------------------------------------------------------------------
// FromProperties
// ------------------------------------------------------------------
function FromProperties(context: TProperties, type: TObject, value: Record<PropertyKey, unknown>): unknown {
  const valueKeys = Guard.Keys(value), propertyKeys = Guard.Keys(type.properties)
  for (const propertyKey of propertyKeys) {
    if (Guard.IsUnsafePropertyKey(propertyKey)) continue
    const property = type.properties[propertyKey]
    // Ignore for non-present or optional-undefined
    if (!valueKeys.includes(propertyKey) || IsOptionalUndefined(property, propertyKey, value)) continue
    value[propertyKey] = FromType(context, property, value[propertyKey])
  }
  if (Guard.HasPropertyKey(type, 'additionalProperties') && Guard.IsObjectNotArray(type.additionalProperties)) {
    const known = new Set(propertyKeys)
    for (const valueKey of valueKeys) {
      if (Guard.IsUnsafePropertyKey(valueKey)) continue
      if (known.has(valueKey)) continue
      value[valueKey] = FromType(context, type.additionalProperties, value[valueKey])
    }
  }
  return value
}
export function FromObject(context: TProperties, type: TObject, value: unknown): unknown {
  return Guard.IsObjectNotArray(value) ? FromProperties(context, type, value) : value
}