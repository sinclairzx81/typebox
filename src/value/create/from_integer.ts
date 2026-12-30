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
import type { TProperties, TInteger } from '../../type/index.ts'
import { IsExclusiveMaximum, IsExclusiveMinimum, IsMaximum, IsMinimum } from '../../schema/types/index.ts'

export function FromInteger(_context: TProperties, type: TInteger): unknown {
  const value = (
    (IsExclusiveMinimum(type) && Guard.IsNumber(type.exclusiveMinimum)) ? type.exclusiveMinimum + 1 :
    IsMinimum(type) ? type.minimum :
    0
  )
  return (
    (IsMaximum(type) && Guard.IsNumber(type.maximum)) && value > type.maximum ? Math.floor(type.maximum) :
    (IsExclusiveMaximum(type) && Guard.IsNumber(type.exclusiveMaximum)) && value >= type.exclusiveMaximum ? Math.ceil(type.exclusiveMaximum) - 1 :
    value
  )
}
