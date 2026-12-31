import { Assert } from 'test'
import Type from 'typebox'

const Test = Assert.Context('Type.Script.Immutable')

Test('Should Immutable 1', () => {
  const T: Type.TImmutable<Type.TArray<Type.TNumber>> = Type.Script('readonly number[]')
  Assert.IsTrue(Type.IsImmutable(T))
  Assert.IsTrue(Type.IsArray(T))
  Assert.IsTrue(Type.IsNumber(T.items))
})
Test('Should Immutable 2', () => {
  const T: Type.TImmutable<Type.TTuple<[Type.TNumber, Type.TString]>> = Type.Script('readonly [number, string]')
  Assert.IsTrue(Type.IsImmutable(T))
  Assert.IsTrue(Type.IsTuple(T))
  Assert.IsTrue(Type.IsNumber(T.items[0]))
  Assert.IsTrue(Type.IsString(T.items[1]))
})
Test('Should Immutable 3', () => {
  const T: Type.TObject<{
    x: Type.TImmutable<Type.TArray<Type.TNumber>>
  }> = Type.Script(`{
    x: readonly number[]  
  }`)
  Assert.IsTrue(Type.IsObject(T))
  Assert.IsTrue(Type.IsImmutable(T.properties.x))
  Assert.IsTrue(Type.IsArray(T.properties.x))
  Assert.IsTrue(Type.IsNumber(T.properties.x.items))
})
Test('Should Immutable 4', () => {
  const T: Type.TObject<{
    x: Type.TImmutable<Type.TTuple<[Type.TString, Type.TNumber]>>
  }> = Type.Script(`{
    x: readonly [string, number]
  }`)
  Assert.IsTrue(Type.IsObject(T))
  Assert.IsTrue(Type.IsImmutable(T.properties.x))
  Assert.IsTrue(Type.IsTuple(T.properties.x))
  Assert.IsTrue(Type.IsString(T.properties.x.items[0]))
  Assert.IsTrue(Type.IsNumber(T.properties.x.items[1]))
})
Test('Should Immutable 5', () => {
  const T: Type.TUnion<[Type.TString, Type.TImmutable<Type.TArray<Type.TNumber>>]> = Type.Script('string | readonly number[]')
  Assert.IsTrue(Type.IsUnion(T))
  Assert.IsTrue(Type.IsString(T.anyOf[0]))
  Assert.IsTrue(Type.IsImmutable(T.anyOf[1]))
  Assert.IsTrue(Type.IsArray(T.anyOf[1]))
  Assert.IsTrue(Type.IsNumber(T.anyOf[1].items))
})
Test('Should Immutable 6', () => {
  const T: Type.TUnion<[Type.TNull, Type.TImmutable<Type.TTuple<[Type.TString, Type.TNumber]>>]> = Type.Script('null | readonly [string, number]')
  Assert.IsTrue(Type.IsUnion(T))
  Assert.IsTrue(Type.IsNull(T.anyOf[0]))
  Assert.IsTrue(Type.IsImmutable(T.anyOf[1]))
  Assert.IsTrue(Type.IsTuple(T.anyOf[1]))
  Assert.IsTrue(Type.IsString(T.anyOf[1].items[0]))
  Assert.IsTrue(Type.IsNumber(T.anyOf[1].items[1]))
})
Test('Should Immutable 7', () => {
  const T: Type.TObject<{
    x: Type.TUnion<[Type.TString, Type.TImmutable<Type.TArray<Type.TString>>]>
  }> = Type.Script(`{
    x: string | readonly string[]
  }`)
  Assert.IsTrue(Type.IsObject(T))
  Assert.IsTrue(Type.IsUnion(T.properties.x))
  Assert.IsTrue(Type.IsString(T.properties.x.anyOf[0]))
  Assert.IsTrue(Type.IsImmutable(T.properties.x.anyOf[1]))
  Assert.IsTrue(Type.IsArray(T.properties.x.anyOf[1]))
})
