import { UnionScoreSelect } from '../../../../../src/value/shared/union_score_select.ts' // (Internal)
import { Type } from 'typebox'
import { Assert } from 'test'

// ------------------------------------------------------------------
// General Coverage for UnionScoreSelect
// ------------------------------------------------------------------
const Test = Assert.Context('Value.Shared.UnionScoreSelect')

Test('Should UnionScoreSelect 1', () => {
  const T = Type.Union([
    Type.Object({ kind: Type.Literal('cat') }),
    Type.Object({ kind: Type.Literal('dog') })
  ])
  const R = UnionScoreSelect({}, T, { kind: 'dog' })
  Assert.IsEqual(R, T.anyOf[1])
})
Test('Should UnionScoreSelect 2', () => {
  const A = Type.Object({ left: Type.String() })
  const B = Type.Object({ right: Type.Number(), name: Type.String() })
  const T = Type.Union([A, B])
  const R = UnionScoreSelect({}, T, { right: 1, name: 'value' })
  Assert.IsEqual(R, B)
})
Test('Should UnionScoreSelect 3', () => {
  const A = Type.Object({ left: Type.String() })
  const B = Type.Object({ right: Type.Number() })
  const T = Type.Union([A, B])
  const R = UnionScoreSelect({}, T, {})
  Assert.IsEqual(R, A)
})
