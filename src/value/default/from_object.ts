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
// deno-lint-ignore-file

import { type TProperties, type TObject, IsOptional } from '../../type/index.ts'
import { Guard } from '../../guard/index.ts'
import { FromType } from './from_type.ts'

import { IsAdditionalProperties } from '../../schema/types/index.ts'

export function FromObject(context: TProperties, type: TObject, value: unknown): unknown {
  if (!Guard.IsObjectNotArray(value)) return value
  const propertyKeys = Guard.Keys(type.properties)
  // Properties
  for (const propertyKey of propertyKeys) {
    if (Guard.IsUnsafePropertyKey(propertyKey)) continue
    // Resolve Value for Property
    const propertyValue = FromType(context, type.properties[propertyKey], value[propertyKey])
    // Ambiguious Undefined: If the value is undefined, the type is optional there's no default. ignore.
    const isUnassignableUndefined = Guard.IsUndefined(propertyValue) && (IsOptional(type.properties[propertyKey]) || !Guard.HasPropertyKey(type.properties[propertyKey], 'default') )
    if (isUnassignableUndefined) continue
    // Assign
    value[propertyKey] = propertyValue
  }
  // Return if not additional properties
  if (!IsAdditionalProperties(type) || Guard.IsBoolean(type.additionalProperties)) return value
  // AdditionalProperties
  for (const valueKey of Guard.Keys(value)) {
    if (Guard.IsUnsafePropertyKey(valueKey)) continue
    if (propertyKeys.includes(valueKey)) continue
    value[valueKey] = FromType(context, type.additionalProperties, value[valueKey])
  }
  return value
}