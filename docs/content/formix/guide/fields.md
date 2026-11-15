---
sidebar_position: 2
title: Fields
---

# Fields

Formix models form state as **field references** created with `defineField` and `defineArrayField`.

## Scalar fields

```tsx
import { defineField } from '@ekz/formix';

const refs = {
    email: defineField(''),
    age: defineField(0),
};
```

Pass initial values when editing existing entities:

```tsx
defineField(entity?.email ?? '');
```

## Binding with useField

```tsx
const { value, setValue, error, touched, onFocus, onBlur } = useField(field);

<input
    value={value}
    onChange={(e) => setValue(e.target.value)}
    onFocus={onFocus}
    onBlur={onBlur}
/>;
{touched && error != null ? <p role="alert">{error}</p> : null}
```

`error` holds the validator's message whether or not the field is `touched`; formix does not gate it.
Gate the display yourself, as above.

`touched` becomes `true` when the field is blurred (`onBlur`) or when `submit` runs while the field has
an error. Focusing a field and calling `setValue` leave it unchanged, so an autofocused field opens
without an error. A field nothing focuses, such as an array field, is touched only by `submit`.

## Array fields

Dynamic lists use `defineArrayField` and `useArrayField`:

```tsx
import { defineArrayField, defineField } from '@ekz/formix';
import { List } from 'immutable';

function defineItemField(item?: Item) {
    return {
        label: defineField(item?.label ?? ''),
    };
}

const items = defineArrayField(List<ItemFieldRefs>(), defineItemField);
```

```tsx
const { items, push, remove, move } = useArrayField(field);

items.map((itemRef, index) => (
    <ItemRow key={itemRef.id} field={itemRef} onRemove={() => remove(index)} />
));
```

## Immutable collections

Formix works well with [immutable.js](https://immutable-js.github.io/immutable-js/) `Set`, `List`, and `Map` as field values — especially for tags, ordered lists, and deduplication.

## Field metadata

Field refs carry stable identities across renders. Use the same ref object for `useField`, `useFieldValidation`, and `getValues`.

## Groups and optional sub-forms

A field's value is opaque to formix: refs stored *inside* a field's value are not traversed by
`getValues`, `getStates` or `isFieldValid`. Group refs in a plain object instead, and model an optional
sub-form as an array field holding zero or one item:

```tsx
function defineAddress(address?: Address) {
    return {
        street: defineField(address?.street ?? ''),
        city: defineField(address?.city ?? ''),
    };
}

const refs = {
    shipping: defineAddress(order.shipping),
    billing: defineArrayField(order.billing != null ? [order.billing] : [], defineAddress), // optional
};
```

## Anti-patterns

- **Raw `useState` per input** — loses shared `valid` / `modified` and cross-field validation
- **String keys** — `values.email` breaks ref safety; use `FieldRef` instead
- **Validation in save handlers** — use `useFieldValidation` so submit stays disabled until fixed
