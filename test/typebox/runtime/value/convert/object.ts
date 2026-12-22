import { Value } from 'typebox/value'
import { Type } from 'typebox'
import { Assert } from 'test'

const Test = Assert.Context('Value.Convert.Object')

Test('Should Convert 1', () => {
  const T = Type.Object({
    x: Type.Number(),
    y: Type.Boolean(),
    z: Type.Boolean()
  })
  const R = Value.Convert(T, { x: '42', y: 'true', z: 'hello' })
  Assert.IsEqual(R, { x: 42, y: true, z: 'hello' })
})
Test('Should Convert 2', () => {
  const T = Type.Object({
    x: Type.Number(),
    y: Type.Boolean()
  })
  const R = Value.Convert(T, { x: '42', y: 'true', z: 'hello' })
  Assert.IsEqual(R, { x: 42, y: true, z: 'hello' })
})
Test('Should Convert 3', () => {
  const T = Type.Object({ x: Type.Number() })
  const R = Value.Convert(T, {})
  Assert.IsEqual(R, {})
})
Test('Should Convert 4', () => {
  const T = Type.Object({ x: Type.Number() }, {
    additionalProperties: Type.Null()
  })
  const R = Value.Convert(T, { x: '1', y: 0 })
  Assert.IsEqual(R, { x: 1, y: null })
})
// ------------------------------------------------------------------
// IsOptionalUndefined
//
// https://github.com/sinclairzx81/typebox/issues/1336#issuecomment-3312808962
// ------------------------------------------------------------------
Test('Should Convert 5', () => {
  const T = Type.Object({ x: Type.Optional(Type.Number()) })
  const R = Value.Convert(T, { x: 1 })
  Assert.IsEqual(R, { x: 1 })
})
Test('Should Convert 6', () => {
  const T = Type.Object({ x: Type.Optional(Type.Number()) })
  const R = Value.Convert(T, { x: '1' })
  Assert.IsEqual(R, { x: 1 })
})
Test('Should Convert 7', () => {
  const T = Type.Object({ x: Type.Optional(Type.Number()) })
  const R = Value.Convert(T, { x: undefined })
  Assert.IsEqual(R, { x: undefined })
})
// ------------------------------------------------------------------
// Property keys are matched literally (not as regular expressions)
//
// Ref: https://github.com/sinclairzx81/typebox/pull/1740
// ------------------------------------------------------------------
Test('Should Convert 8', () => {
  const T = Type.Object({ 'a.b': Type.Number(), '$c': Type.Number(), 'd(': Type.Number() })
  const R = Value.Convert(T, { 'a.b': '1', 'axb': '2', '$c': '3', 'c': '4', 'd(': '5' })
  Assert.IsEqual(R, { 'a.b': 1, 'axb': '2', '$c': 3, 'c': '4', 'd(': 5 })
})
// ------------------------------------------------------------------
// Unsafe Property Keys
// ------------------------------------------------------------------
Test('Should Convert 9', () => {
  const properties = Object.fromEntries(['__proto__', 'constructor', 'prototype', 'safe'].map((key) => [key, Type.Number()]))
  const T = Type.Object(properties)
  const value = Object.fromEntries([['__proto__', '1'], ['constructor', '2'], ['prototype', '3'], ['safe', '4']])
  const R = Value.Convert(T, value)
  const expected = Object.fromEntries([['__proto__', '1'], ['constructor', '2'], ['prototype', '3'], ['safe', 4]])
  Assert.IsEqual(R, expected)
})
Test('Should Convert 10', () => {
  const T = Type.Object({ known: Type.String() }, { additionalProperties: Type.Number() })
  const value = Object.fromEntries([['known', 'x'], ['__proto__', '1'], ['constructor', '2'], ['prototype', '3'], ['extra', '4']])
  const R = Value.Convert(T, value)
  const expected = Object.fromEntries([['known', 'x'], ['__proto__', '1'], ['constructor', '2'], ['prototype', '3'], ['extra', 4]])
  Assert.IsEqual(R, expected)
})
