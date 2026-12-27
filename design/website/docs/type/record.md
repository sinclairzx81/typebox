# Type.Record

Creates a Record type.

## Example

The following example shows how to create a Record type.

```typescript
const T = Type.Record(Type.String(), Type.Number()) // const T = {
                                                    //   type: 'object',
                                                    //   patternProperties: {
                                                    //     '^[\\s\\S]*$': {
                                                    //        type: 'number'
                                                    //     }
                                                    //   }
                                                    // }

type T = Static<typeof T>                           // type T = {
                                                    //   [x: string]: number
                                                    // }
```

## Guard

Use the IsRecord function to guard values of this type.

```typescript
Type.IsRecord(value)                                // value is TRecord<string, TSchema>
```

## Excess Properties

Records are open by default. A property whose key does not match the Record's key pattern is an additional property, and non-matching keys are accepted unless stated otherwise. Object types work the same way for properties beyond those they specify. TypeBox follows JSON Schema semantics primarily to enable Object and Record extension via logical intersection. For more information about this concept, see the following link.

[JSON Schema: Extending Closed Schemas](https://json-schema.org/understanding-json-schema/reference/object#extending)

These semantics are rarely noticeable for Records with String keys, but become apparent with narrower key types. In the following example, the key `not-a-number` is outside the set of numeric keys, so it is accepted as an additional property.

```typescript
const T = Type.Record(Type.Number(), Type.String())

Schema.Check(T, { 'not-a-number': 'hello' })  // true ???
```

To accept only keys that match the key pattern, set the `additionalProperties: false`.

```typescript
const T = Type.Record(Type.Number(), Type.String(), {
  additionalProperties: false // disallow non-numeric keys!!
})

Schema.Check(T, { 'not-a-number': 'hello' })  // false
```

Using `additionalProperties: false` is recommended for any key type narrower than String.