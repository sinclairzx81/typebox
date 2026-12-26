import Guard from 'typebox/guard'
import System from 'typebox/system'
import Schema from 'typebox/schema'
import { Assert } from 'test'

const Test = Assert.Context('Schema.Compile')

// ------------------------------------------------------------------
// Schema
// ------------------------------------------------------------------
Test('Should Schema 1', () => {
  const validator = Schema.Compile({ type: 'string' })
  Assert.IsEqual(validator.Schema(), { type: 'string' })
})
// ------------------------------------------------------------------
// IsAccelerated
// ------------------------------------------------------------------
Test('Should IsAccelerated 1', () => {
  const validator = Schema.Compile({ type: 'string' })
  Assert.IsTrue(validator.IsAccelerated())
})
Test('Should IsAccelerated 2', () => {
  System.Settings.Set({ useAcceleration: false })
  const validator = Schema.Compile({ type: 'string' })
  Assert.IsFalse(validator.IsAccelerated())
  System.Settings.Reset()
})
// ------------------------------------------------------------------
// Without Context
// ------------------------------------------------------------------
Test('Should Compile 1', () => {
  const validator = Schema.Compile({ type: 'string' })
  const [result, errors] = validator.Errors(1)
  Assert.IsFalse(result)
  Assert.IsTrue(errors.length > 0)
})
Test('Should Compile 2', () => {
  const validator = Schema.Compile({ type: 'string' })
  Assert.IsTrue(validator.Check('hello'))
})
Test('Should Compile 3', () => {
  const validator = Schema.Compile({ type: 'string' })
  Assert.IsEqual(validator.Parse('hello'), 'hello')
})
Test('Should Compile 4', () => {
  const validator = Schema.Compile({ type: 'string' })
  Assert.Throws(() => validator.Parse(1))
})
// ------------------------------------------------------------------
// With Context
// ------------------------------------------------------------------
Test('Should Compile 5', () => {
  const validator = Schema.Compile({ A: { type: 'string' } }, { $ref: 'A' })
  const [result, errors] = validator.Errors(1)
  Assert.IsFalse(result)
  Assert.IsTrue(errors.length > 0)
})
Test('Should Compile 6', () => {
  const validator = Schema.Compile({ A: { type: 'string' } }, { $ref: 'A' })
  Assert.IsTrue(validator.Check('hello'))
})
Test('Should Compile 7', () => {
  const validator = Schema.Compile({ A: { type: 'string' } }, { $ref: 'A' })
  Assert.IsEqual(validator.Parse('hello'), 'hello')
})
Test('Should Compile 8', () => {
  const validator = Schema.Compile({ A: { type: 'string' } }, { $ref: 'A' })
  Assert.Throws(() => validator.Parse(1))
})
// ------------------------------------------------------------------
// MaxParseErrors
// ------------------------------------------------------------------
Test('Should Compile 9', () => {
  try {
    Schema.Compile({
      type: 'object',
      required: ['x', 'y'],
      properties: {
        x: { type: 'number' },
        y: { type: 'number' }
      }
    }).Parse({ x: null, y: null })
  } catch (error: any) {
    Assert.IsTrue(Guard.IsArray(error.errors))
    Assert.IsEqual(error.errors.length, 1)
  }
})
Test('Should Compile 10', () => {
  System.Settings.Set({ maxParseErrors: 2 })
  try {
    Schema.Compile({
      type: 'object',
      required: ['x', 'y'],
      properties: {
        x: { type: 'number' },
        y: { type: 'number' }
      }
    }).Parse({ x: null, y: null })
  } catch (error: any) {
    Assert.IsTrue(Guard.IsArray(error.errors))
    Assert.IsEqual(error.errors.length, 2)
  } finally {
    System.Settings.Reset()
  }
})

// ------------------------------------------------------------------
// Reference resolution during compilation
// ------------------------------------------------------------------
Test('Should avoid additional resource scans for repeated references to the same anchor', () => {
  function CountSearches(count: number) {
    let visits = 0
    const schema = {
      $id: 'https://example.com/fields',
      $defs: { value: { $anchor: 'value', type: 'integer' } },
      'x-observed': new Proxy({}, {
        ownKeys(target) {
          visits++
          return Reflect.ownKeys(target)
        }
      }),
      type: 'object',
      properties: Object.fromEntries(Array.from({ length: count }, (_, i) => [String(i), { $ref: '#value' }]))
    }
    const validator = Schema.Compile(schema)
    const searches = visits
    Assert.IsTrue(validator.Check({ [count - 1]: 1 }))
    Assert.IsFalse(validator.Check({ [count - 1]: '1' }))
    return searches
  }
  Assert.IsEqual(CountSearches(1), CountSearches(48))
})
Test('Should resolve the same anchor name separately in different resources', () => {
  const A = { $id: 'https://example.com/a', $defs: { value: { $anchor: 'value', type: 'integer' } }, $ref: '#value' }
  const B = { $id: 'https://example.com/b', $defs: { value: { $anchor: 'value', type: 'string' } }, $ref: '#value' }
  const validator = Schema.Compile({ type: 'object', properties: { a: A, b: B } })
  Assert.IsTrue(validator.Check({ a: 1, b: '1' }))
  Assert.IsFalse(validator.Check({ a: 1, b: 1 }))
  Assert.IsFalse(validator.Check({ a: '1', b: '1' }))
})
Test('Should find a remote anchor added after a previous compilation missed it', () => {
  const remote = { $id: 'https://example.com/remote', $defs: {} }
  const context = { [remote.$id]: remote }
  const schema = { $ref: remote.$id + '#value' }
  Assert.IsFalse(Schema.Compile(context, schema).Check(1))
  Object.assign(remote.$defs, { value: { $anchor: 'value', type: 'integer' } })
  const validator = Schema.Compile(context, schema)
  Assert.IsTrue(validator.Check(1))
  Assert.IsFalse(validator.Check('1'))
})
