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

import * as Type from '../../type/index.ts'

// ------------------------------------------------------------------
// Insert
// ------------------------------------------------------------------
export type TInsert = Type.Static<typeof Insert>
export const Insert: Type.TObject<{
  type: Type.TLiteral<'insert'>
  path: Type.TString
  value: Type.TUnknown
}> = Type.Object({
  type: Type.Literal('insert'),
  path: Type.String(),
  value: Type.Unknown(),
})
// ------------------------------------------------------------------
// Update
// ------------------------------------------------------------------
export type TUpdate = Type.Static<typeof Update>
export const Update: Type.TObject<{
  type: Type.TLiteral<'update'>
  path: Type.TString
  value: Type.TUnknown
}> = Type.Object({
  type: Type.Literal('update'),
  path: Type.String(),
  value: Type.Unknown(),
})
// ------------------------------------------------------------------
// Delete
// ------------------------------------------------------------------
export type TDelete = Type.Static<typeof Delete>
export const Delete: Type.TObject<{
  type: Type.TLiteral<'delete'>
  path: Type.TString
}> = Type.Object({
  type: Type.Literal('delete'),
  path: Type.String(),
})
// ------------------------------------------------------------------
// Edit
// ------------------------------------------------------------------
export type TEdit = Type.Static<typeof Edit>
export const Edit: Type.TUnion<[
  typeof Insert, 
  typeof Update, 
  typeof Delete
]> = Type.Union([Insert, Update, Delete])

