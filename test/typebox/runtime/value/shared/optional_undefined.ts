import { IsOptionalUndefined } from '../../../../../src/value/shared/optional_undefined.ts' // (Internal)
import { Type } from 'typebox'
import { Assert } from 'test'

// ------------------------------------------------------------------
// General Coverage for OptionalUndefined
// ------------------------------------------------------------------
const Test = Assert.Context('Value.Shared.OptionalUndefined')

Test('Should OptionalUndefined 1', () => {
  const T = Type.Optional(Type.String())
  const R = IsOptionalUndefined(T, 'value', { value: undefined })
  Assert.IsEqual(R, true)
})
Test('Should OptionalUndefined 2', () => {
  const T = Type.Optional(Type.String())
  const R = IsOptionalUndefined(T, 'value', { value: 'text' })
  Assert.IsEqual(R, false)
})
Test('Should OptionalUndefined 3', () => {
  const T = Type.String()
  const R = IsOptionalUndefined(T, 'value', { value: undefined })
  Assert.IsEqual(R, false)
})
