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
import * as Stack from './_stack.ts'
import { BuildContext, CheckContext, ErrorContext } from './_context.ts'
import { BuildSchema, CheckSchema, ErrorSchema } from './schema.ts'
import { EmitGuard as E } from '../../guard/index.ts'

// ------------------------------------------------------------------
// BuildIfStandard
// ------------------------------------------------------------------
function BuildIfStandard(stack: Stack.XStack, context: BuildContext, schema: Schema.XIf, value: string): string {
  const thenSchema = Schema.IsThen(schema) ? schema.then : true
  const elseSchema = Schema.IsElse(schema) ? schema.else : true
  const isIf = E.Call(E.ArrowFunction(['context'], BuildSchema(stack, context, schema.if, value)), ['ifContext'])
  const isThen = E.Call(E.ArrowFunction(['context'], BuildSchema(stack, context, thenSchema, value)), ['thenContext'])
  const isElse = E.Call(E.ArrowFunction(['context'], BuildSchema(stack, context, elseSchema, value)), ['elseContext'])
  return E.Call(E.ArrowFunction(['context'], E.Statements([
    E.ConstDeclaration('ifContext', E.New('CheckContext', [])),
    E.ConstDeclaration('thenContext', E.New('CheckContext', [])),
    E.ConstDeclaration('elseContext', E.New('CheckContext', [])),
    E.ConstDeclaration('isIf', isIf),
    E.Return(E.Ternary('isIf',
      E.And(isThen, context.Merge(E.ArrayLiteral(['ifContext', 'thenContext']))),
      E.And(isElse, context.Merge(E.ArrayLiteral(['elseContext'])))))
  ])), ['context'])
}
// ------------------------------------------------------------------
// BuildIfFast
// ------------------------------------------------------------------
function BuildIfFast(stack: Stack.XStack, context: BuildContext, schema: Schema.XIf, value: string): string {
  const thenSchema = Schema.IsThen(schema) ? schema.then : true
  const elseSchema = Schema.IsElse(schema) ? schema.else : true
  return E.Ternary(
    BuildSchema(stack, context, schema.if, value),
    BuildSchema(stack, context, thenSchema, value),
    BuildSchema(stack, context, elseSchema, value)
  )
}
// ------------------------------------------------------------------
// Build
// ------------------------------------------------------------------
export function BuildIf(stack: Stack.XStack, context: BuildContext, schema: Schema.XIf, value: string): string {
  return context.UseUnevaluated()
    ? BuildIfStandard(stack, context, schema, value)
    : BuildIfFast(stack, context, schema, value)
}
// ------------------------------------------------------------------
// Check
// ------------------------------------------------------------------
export function CheckIf(stack: Stack.XStack, context: CheckContext, schema: Schema.XIf, value: unknown): boolean {
  const thenSchema = Schema.IsThen(schema) ? schema.then : true
  const elseSchema = Schema.IsElse(schema) ? schema.else : true
  const ifContext = new CheckContext()
  const thenContext = new CheckContext()
  const elseContext = new CheckContext()
  return CheckSchema(stack, ifContext, schema.if, value)
    ? CheckSchema(stack, thenContext, thenSchema, value) && context.Merge([ifContext, thenContext])
    : CheckSchema(stack, elseContext, elseSchema, value) && context.Merge([elseContext])
}
// ------------------------------------------------------------------
// Error
// ------------------------------------------------------------------
export function ErrorIf(stack: Stack.XStack, context: ErrorContext, schemaPath: string, instancePath: string, schema: Schema.XIf, value: unknown): boolean {
  const thenSchema = Schema.IsThen(schema) ? schema.then : true
  const elseSchema = Schema.IsElse(schema) ? schema.else : true
  const ifContext = new ErrorContext()
  const thenContext = new ErrorContext()
  const elseContext = new ErrorContext()
  const isIf = ErrorSchema(stack, ifContext, `${schemaPath}/if`, instancePath, schema.if, value)
  return isIf
    ? (ErrorSchema(stack, thenContext, `${schemaPath}/then`, instancePath, thenSchema, value) &&
      context.Merge([ifContext, thenContext])) ||
      context.AddError('if', schemaPath, instancePath, { failingKeyword: 'then' })
    : ErrorSchema(stack, elseContext, `${schemaPath}/else`, instancePath, elseSchema, value)
      ? context.Merge([elseContext])
      : context.AddErrors(elseContext.GetErrors()) ||
        context.AddError('if', schemaPath, instancePath, { failingKeyword: 'else' })
} 