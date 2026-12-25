import { type TEdit, Value } from 'typebox/value'
import { Assert } from 'test'

const Test = Assert.Context('Value.Diff')

// -----------------------------------------------------------------
// Diff Factory
// -----------------------------------------------------------------
function Update(path: string, value: unknown): TEdit {
  return { type: 'update', path, value } as any
}
function Insert(path: string, value: unknown): TEdit {
  return { type: 'insert', path, value } as any
}
function Delete(path: string): TEdit {
  return { type: 'delete', path } as any
}

// ----------------------------------------------------
// Null
// ----------------------------------------------------
Test('Should diff NULL null to null', () => {
  const A = null
  const B = null
  const D = Value.Diff(A, B)
  const E = [] as TEdit[]
  Assert.IsEqual(D, E)
})
Test('Should diff NULL undefined to undefined', () => {
  const A = undefined
  const B = undefined
  const D = Value.Diff(A, B)
  const E = [] as TEdit[]
  Assert.IsEqual(D, E)
})
Test('Should diff NULL string to string', () => {
  const A = 'hello'
  const B = 'hello'
  const D = Value.Diff(A, B)
  const E = [] as TEdit[]
  Assert.IsEqual(D, E)
})
Test('Should diff NULL number to number', () => {
  const A = 1
  const B = 1
  const D = Value.Diff(A, B)
  const E = [] as TEdit[]
  Assert.IsEqual(D, E)
})
Test('Should diff NULL boolean to boolean', () => {
  const A = true
  const B = true
  const D = Value.Diff(A, B)
  const E = [] as TEdit[]
  Assert.IsEqual(D, E)
})
Test('Should diff NULL symbol to symbol', () => {
  const S = Symbol('A')
  const A = S
  const B = S
  const D = Value.Diff(A, B)
  const E = [] as TEdit[]
  Assert.IsEqual(D, E)
})
Test('Should diff NULL object to object', () => {
  const A = { x: 1, y: 2, z: 3 }
  const B = { x: 1, y: 2, z: 3 }
  const D = Value.Diff(A, B)
  const E = [] as TEdit[]
  Assert.IsEqual(D, E)
})
Test('Should diff NULL array to array', () => {
  const A = [1, 2, 3]
  const B = [1, 2, 3]
  const D = Value.Diff(A, B)
  const E = [] as TEdit[]
  Assert.IsEqual(D, E)
})
// ----------------------------------------------------
// Type Change Root
// ----------------------------------------------------
Test('Should diff TYPE change number to null', () => {
  const A = 1
  const B = null
  const D = Value.Diff(A, B)
  const E = [Update('', B)]
  Assert.IsEqual(D, E)
})
Test('Should diff TYPE change null to undefined', () => {
  const A = null
  const B = undefined
  const D = Value.Diff(A, B)
  const E = [Update('', B)]
  Assert.IsEqual(D, E)
})
Test('Should diff TYPE change null to number', () => {
  const A = null
  const B = 1
  const D = Value.Diff(A, B)
  const E = [Update('', B)]
  Assert.IsEqual(D, E)
})
Test('Should diff TYPE change null to boolean', () => {
  const A = null
  const B = true
  const D = Value.Diff(A, B)
  const E = [Update('', B)]
  Assert.IsEqual(D, E)
})
Test('Should diff TYPE change null to string', () => {
  const A = null
  const B = 'hello'
  const D = Value.Diff(A, B)
  const E = [Update('', B)]
  Assert.IsEqual(D, E)
})
Test('Should diff TYPE change null to symbol', () => {
  const A = null
  const B = Symbol('A')
  const D = Value.Diff(A, B)
  const E = [Update('', B)]
  Assert.IsEqual(D, E)
})
Test('Should diff TYPE change null to object', () => {
  const A = null
  const B = { x: 1, y: 1, z: 1 }
  const D = Value.Diff(A, B)
  const E = [Update('', B)]
  Assert.IsEqual(D, E)
})
Test('Should diff TYPE change null to array', () => {
  const A = null
  const B = [1, 2, 3]
  const D = Value.Diff(A, B)
  const E = [Update('', B)]
  Assert.IsEqual(D, E)
})
// ----------------------------------------------------
// Value Change Root
// ----------------------------------------------------
Test('Should diff VALUE change number', () => {
  const A = 1
  const B = 2
  const D = Value.Diff(A, B)
  const E = [Update('', B)]
  Assert.IsEqual(D, E)
})
Test('Should diff VALUE change boolean', () => {
  const A = false
  const B = true
  const D = Value.Diff(A, B)
  const E = [Update('', B)]
  Assert.IsEqual(D, E)
})
Test('Should diff VALUE change string', () => {
  const A = 'hello'
  const B = 'world'
  const D = Value.Diff(A, B)
  const E = [Update('', B)]
  Assert.IsEqual(D, E)
})
Test('Should diff VALUE change symbol', () => {
  const A = Symbol('A')
  const B = Symbol('B')
  const D = Value.Diff(A, B)
  const E = [Update('', B)]
  Assert.IsEqual(D, E)
})
// ----------------------------------------------------
// Array
// ----------------------------------------------------
Test('Should diff ELEMENT update', () => {
  const A = [1, 2, 3, 4]
  const B = [1, 2, 3, 9]
  const D = Value.Diff(A, B)
  const E = [Update('/3', 9)]
  Assert.IsEqual(D, E)
})
Test('Should diff ELEMENT push', () => {
  const A = [1, 2, 3, 4]
  const B = [1, 2, 3, 4, 5]
  const D = Value.Diff(A, B)
  const E = [Insert('/4', 5)]
  Assert.IsEqual(D, E)
})
Test('Should diff ELEMENT push twice', () => {
  const A = [1, 2, 3, 4]
  const B = [1, 2, 3, 4, 5, 6]
  const D = Value.Diff(A, B)
  const E = [Insert('/4', 5), Insert('/5', 6)]
  Assert.IsEqual(D, E)
})
Test('Should diff ELEMENT pop', () => {
  const A = [1, 2, 3, 4]
  const B = [1, 2, 3]
  const D = Value.Diff(A, B)
  const E = [Delete('/3')]
  Assert.IsEqual(D, E)
})
Test('Should diff ELEMENT pop twice', () => {
  const A = [1, 2, 3, 4]
  const B = [1, 2]
  const D = Value.Diff(A, B)
  const E = [Delete('/3'), Delete('/2')]
  Assert.IsEqual(D, E)
})
Test('Should diff ELEMENT unshift', () => {
  const A = [1, 2, 3, 4]
  const B = [2, 3, 4]
  const D = Value.Diff(A, B)
  const E = [Update('/0', 2), Update('/1', 3), Update('/2', 4), Delete('/3')]
  Assert.IsEqual(D, E)
})
Test('Should diff ELEMENT unshift twice', () => {
  const A = [1, 2, 3, 4]
  const B = [3, 4]
  const D = Value.Diff(A, B)
  const E = [Update('/0', 3), Update('/1', 4), Delete('/3'), Delete('/2')]
  Assert.IsEqual(D, E)
})
// ----------------------------------------------------
// Object
// ----------------------------------------------------
Test('Should diff PROPERTY insert', () => {
  const A = { x: 1, y: 1 }
  const B = { x: 1, y: 1, z: 1 }
  const D = Value.Diff(A, B)
  const E = [Insert('/z', 1)]
  Assert.IsEqual(D, E)
})
Test('Should diff PROPERTY delete', () => {
  const A = { x: 1, y: 1, z: 1 }
  const B = { x: 1, y: 1 }
  const D = Value.Diff(A, B)
  const E = [Delete('/z')]
  Assert.IsEqual(D, E)
})
Test('Should diff PROPERTY update', () => {
  const A = { x: 1, y: 1, z: 1 }
  const B = { x: 1, y: 1, z: 2 }
  const D = Value.Diff(A, B)
  const E = [Update('/z', 2)]
  Assert.IsEqual(D, E)
})
Test('Should diff PROPERTY all values', () => {
  const A = { x: 1, y: 1, z: 1 }
  const B = { x: 2, y: 2, z: 2 }
  const D = Value.Diff(A, B)
  const E = [Update('/x', 2), Update('/y', 2), Update('/z', 2)]
  Assert.IsEqual(D, E)
})
Test('Should diff PROPERTY all delete, all insert', () => {
  const A = { x: 1, y: 1, z: 1 }
  const B = { a: 2, b: 2, c: 2 }
  const D = Value.Diff(A, B)
  const E = [Insert('/a', 2), Insert('/b', 2), Insert('/c', 2), Delete('/x'), Delete('/y'), Delete('/z')]
  Assert.IsEqual(D, E)
})
Test('Should diff PROPERTY insert, update, and delete order preserved', () => {
  const A = { x: 1, y: 1, z: 1, w: 1 }
  const B = { a: 2, b: 2, c: 2, w: 2 }
  const D = Value.Diff(A, B)
  const E = [Insert('/a', 2), Insert('/b', 2), Insert('/c', 2), Update('/w', 2), Delete('/x'), Delete('/y'), Delete('/z')]
  Assert.IsEqual(D, E)
})
// ----------------------------------------------------
// Object Nested
// ----------------------------------------------------
Test('Should diff NESTED OBJECT diff type change update', () => {
  const A = { v: 1 }
  const B = { v: { x: 1, y: 1, z: 1 } }
  const D = Value.Diff(A, B)
  const E = [Update('/v', B.v)]
  Assert.IsEqual(D, E)
})
Test('Should diff NESTED OBJECT diff value change update', () => {
  const A = { v: 1 }
  const B = { v: 2 }
  const D = Value.Diff(A, B)
  const E = [Update('/v', B.v)]
  Assert.IsEqual(D, E)
})
Test('Should diff NESTED OBJECT diff partial property update', () => {
  const A = { v: { x: 1, y: 1, z: 1 } }
  const B = { v: { x: 2, y: 2, z: 2 } }
  const D = Value.Diff(A, B)
  const E = [Update('/v/x', B.v.x), Update('/v/y', B.v.y), Update('/v/z', B.v.z)]
  Assert.IsEqual(D, E)
})
Test('Should diff NESTED OBJECT diff partial property insert', () => {
  const A = { v: { x: 1, y: 1, z: 1 } }
  const B = { v: { x: 1, y: 1, z: 1, w: 1 } }
  const D = Value.Diff(A, B)
  const E = [Insert('/v/w', B.v.w)]
  Assert.IsEqual(D, E)
})
Test('Should diff NESTED OBJECT diff partial property delete', () => {
  const A = { v: { x: 1, y: 1, z: 1 } }
  const B = { v: { x: 1, y: 1 } }
  const D = Value.Diff(A, B)
  const E = [Delete('/v/z')]
  Assert.IsEqual(D, E)
})
Test('Should diff NESTED OBJECT ordered diff - update, insert and delete', () => {
  const A = { v: { x: 1, y: 1 } }
  const B = { v: { x: 2, w: 2 } }
  const D = Value.Diff(A, B)
  const E = [Insert('/v/w', B.v.w), Update('/v/x', B.v.x), Delete('/v/y')]
  Assert.IsEqual(D, E)
})
// ----------------------------------------------------
// Array Nested
// ----------------------------------------------------
Test('Should diff NESTED ARRAY object diff type change update', () => {
  const A = [{ v: 1 }]
  const B = [{ v: { x: 1, y: 1, z: 1 } }]
  const D = Value.Diff(A, B)
  const E = [Update('/0/v', B[0].v)]
  Assert.IsEqual(D, E)
})
Test('Should diff NESTED ARRAY object diff value change update', () => {
  const A = [{ v: 1 }]
  const B = [{ v: 2 }]
  const D = Value.Diff(A, B)
  const E = [Update('/0/v', B[0].v)]
  Assert.IsEqual(D, E)
})
Test('Should diff NESTED ARRAY object diff partial property update', () => {
  const A = [{ v: { x: 1, y: 1, z: 1 } }]
  const B = [{ v: { x: 2, y: 2, z: 2 } }]
  const D = Value.Diff(A, B)
  const E = [Update('/0/v/x', B[0].v.x), Update('/0/v/y', B[0].v.y), Update('/0/v/z', B[0].v.z)]
  Assert.IsEqual(D, E)
})
Test('Should diff NESTED ARRAY object diff partial property insert', () => {
  const A = [{ v: { x: 1, y: 1, z: 1 } }]
  const B = [{ v: { x: 1, y: 1, z: 1, w: 1 } }]
  const D = Value.Diff(A, B)
  const E = [Insert('/0/v/w', B[0].v.w)]
  Assert.IsEqual(D, E)
})
Test('Should diff NESTED ARRAY object diff partial property delete', () => {
  const A = [{ v: { x: 1, y: 1, z: 1 } }]
  const B = [{ v: { x: 1, y: 1 } }]
  const D = Value.Diff(A, B)
  const E = [Delete('/0/v/z')]
  Assert.IsEqual(D, E)
})
Test('Should diff NESTED ARRAY insert update and delete order preserved', () => {
  const A = [{ v: { x: 1, y: 1 } }]
  const B = [{ v: { x: 2, w: 2 } }]
  const D = Value.Diff(A, B)
  const E = [Insert('/0/v/w', B[0].v.w), Update('/0/v/x', B[0].v.x), Delete('/0/v/y')]
  Assert.IsEqual(D, E)
})
Test('Should throw if attempting to diff a current value with symbol key', () => {
  const A = [{ [Symbol('A')]: 1, v: { x: 1, y: 1 } }]
  const B = [{ v: { x: 2, w: 2 } }]
  Assert.Throws(() => Value.Diff(A, B))
})
Test('Should throw if attempting to diff a next value with symbol key', () => {
  const A = [{ v: { x: 1, y: 1 } }]
  const B = [{ [Symbol('A')]: 1, v: { x: 2, w: 2 } }]
  Assert.Throws(() => Value.Diff(A, B))
})
Test('Should diff a Uint8Array (same size)', () => {
  const A = new Uint8Array([0, 1, 2, 3])
  const B = new Uint8Array([0, 9, 2, 9])
  const D = Value.Diff(A, B)
  const E = [Update('/1', 9), Update('/3', 9)]
  Assert.IsEqual(D, E)
})
Test('Should diff a Uint8Array (less than requires full update)', () => {
  const A = new Uint8Array([0, 1, 2, 3])
  const B = new Uint8Array([0, 9, 2])
  const D = Value.Diff(A, B)
  const E = [Update('', new Uint8Array([0, 9, 2]))]
  Assert.IsEqual(D, E)
})
Test('Should diff a Uint8Array (greater than requires full update)', () => {
  const A = new Uint8Array([0, 1, 2, 3])
  const B = new Uint8Array([0, 9, 2, 3, 4])
  const D = Value.Diff(A, B)
  const E = [Update('', new Uint8Array([0, 9, 2, 3, 4]))]
  Assert.IsEqual(D, E)
})
// ----------------------------------------------------------------
// https://github.com/sinclairzx81/typebox/issues/937
// ----------------------------------------------------------------
Test('Should generate no diff for undefined properties of current and next', () => {
  const A = { a: undefined }
  const B = { a: undefined }
  const D = Value.Diff(A, B)
  const E = [] as any
  Assert.IsEqual(D, E)
})
// ----------------------------------------------------------------
// Pollution Guards: Ensure Unsafe Properties produce no Edits
//
// https://github.com/sinclairzx81/typebox/pull/1593
// ----------------------------------------------------------------
Test('Should not generate edits for unsafe properties on INSERT', () => {
  const A = {}
  const B = {
    value: 1,
    '__proto__': 1,
    'constructor': 1,
    'prototype': 1
  }
  const C = Value.Diff(A, B)
  Assert.IsEqual(C, [{ type: 'insert', path: '/value', value: 1 }])
})
Test('Should not generate edits for unsafe properties on UPDATE', () => {
  const A = {
    value: 1,
    '__proto__': 1,
    'constructor': 1,
    'prototype': 1
  }
  const B = {
    value: 2,
    '__proto__': 2,
    'constructor': 2,
    'prototype': 2
  }
  const C = Value.Diff(A, B)
  Assert.IsEqual(C, [{ type: 'update', path: '/value', value: 2 }])
})
Test('Should not generate edits for nested unsafe properties on DELETE', () => {
  const A = {
    outer: {
      value: 1,
      '__proto__': 1,
      'constructor': 1,
      'prototype': 1
    }
  }
  const B = { outer: {} }
  const C = Value.Diff(A, B)
  Assert.IsEqual(C, [{ type: 'delete', path: '/outer/value' }])
})
Test('Should not generate edits for nested unsafe properties on INSERT', () => {
  const A = { outer: {} }
  const B = {
    outer: {
      value: 1,
      '__proto__': 1,
      'constructor': 1,
      'prototype': 1
    }
  }
  const C = Value.Diff(A, B)
  Assert.IsEqual(C, [{ type: 'insert', path: '/outer/value', value: 1 }])
})
// ----------------------------------------------------------------
// Ref: https://github.com/sinclairzx81/typebox/pull/1727
// ----------------------------------------------------------------
Test('Should diff Uint8Array with null', () => {
  const A = new Uint8Array([1, 2])
  const B = null
  Assert.IsEqual(Value.Diff(A, B), [Update('', B)])
  Assert.IsEqual(Value.Diff({ value: A }, { value: B }), [Update('/value', B)])
})
Test('Should diff Uint8Array with undefined', () => {
  const A = new Uint8Array([1, 2])
  const B = undefined
  Assert.IsEqual(Value.Diff(A, B), [Update('', B)])
  Assert.IsEqual(Value.Diff({ value: A }, { value: B }), [Update('/value', B)])
})
Test('Should diff Uint8Array with null-prototype objects', () => {
  const A = new Uint8Array([1, 2])
  const B = Object.create(null)
  Assert.IsEqual(Value.Diff(A, B), [Update('', B)])
  Assert.IsEqual(Value.Diff({ value: A }, { value: B }), [Update('/value', B)])
})
// ------------------------------------------------------------------
// Ref: https://github.com/sinclairzx81/typebox/pull/1728
// ------------------------------------------------------------------
function AssertRoundTrip(A: unknown, B: unknown) {
  Assert.IsEqual(Value.Patch(A, Value.Diff(A, B)), B)
  const nestedA = { outer: [A] }
  const nestedB = { outer: [B] }
  Assert.IsEqual(Value.Patch(nestedA, Value.Diff(nestedA, nestedB)), nestedB)
}
Test('Should round trip property key with slash', () => {
  AssertRoundTrip({}, { 'a/b': 1 })
  AssertRoundTrip({ 'a/b': 1 }, { 'a/b': 2 })
  AssertRoundTrip({ 'a/b': 1 }, {})
})
Test('Should round trip property key with tilde', () => {
  AssertRoundTrip({}, { 'a~b': 1 })
  AssertRoundTrip({ 'a~b': 1 }, { 'a~b': 2 })
  AssertRoundTrip({ 'a~b': 1 }, {})
})
Test('Should round trip property key with escaped slash sequence', () => {
  AssertRoundTrip({}, { 'a~1b': 1 })
  AssertRoundTrip({ 'a~1b': 1 }, { 'a~1b': 2 })
  AssertRoundTrip({ 'a~1b': 1 }, {})
})
Test('Should round trip property key with tilde and slash', () => {
  AssertRoundTrip({}, { '~/': 1 })
  AssertRoundTrip({ '~/': 1 }, { '~/': 2 })
  AssertRoundTrip({ '~/': 1 }, {})
})
Test('Should diff nested objects with distinct undefined keys and array-like objects', () => {
  const diffUndefined = Value.Diff({ x: { a: undefined } }, { x: { b: undefined } })
  Assert.IsEqual(diffUndefined.length > 0, true)
  const patchedUndefined = Value.Patch({ x: { a: undefined } }, diffUndefined) as { x: Record<string, unknown> }
  Assert.IsEqual(Object.prototype.hasOwnProperty.call(patchedUndefined.x, 'b'), true)
  Assert.IsEqual(Object.prototype.hasOwnProperty.call(patchedUndefined.x, 'a'), false)
  const diffArray = Value.Diff({ x: { length: 0 } }, { x: [] })
  Assert.IsEqual(diffArray, [Update('/x', [])])
})
