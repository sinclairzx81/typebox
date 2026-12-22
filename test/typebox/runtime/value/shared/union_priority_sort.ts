import { UnionPrioritySort } from '../../../../../src/value/shared/union_priority_sort.ts' // (Internal)
import { Type } from 'typebox'
import { Assert } from 'test'

// ------------------------------------------------------------------
// General coverage for UnionPrioritySort
// ------------------------------------------------------------------
const Test = Assert.Context('Value.Shared.UnionPrioritySort')

Test('Should UnionPrioritySort 1', () => {
  const T = Type.Object({ safe: Type.String() })
  const R = UnionPrioritySort(T)
  Assert.IsEqual(R, T)
})
Test('Should UnionPrioritySort 2', () => {
  const T = Type.Object({ safe: Type.Union([Type.String(), Type.Literal('value')]) })
  const R = UnionPrioritySort(T)
  const expected = Type.Object({ safe: Type.Union([Type.Literal('value'), Type.String()]) })
  Assert.IsEqual(R, expected)
})
// ------------------------------------------------------------------
// Unsafe Property Key
// ------------------------------------------------------------------
Test('Should UnionPrioritySort 3', () => {
  const properties = Object.fromEntries([['__proto__', Type.Number()], ['safe', Type.String()]])
  const T = Type.Object(properties)
  const R = UnionPrioritySort(T) as Record<PropertyKey, unknown>
  const expectedProperties = Object.fromEntries([['safe', T.properties.safe]])
  Assert.IsEqual(R.properties, expectedProperties)
})
