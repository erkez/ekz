import { act, fireEvent, render, screen } from '@testing-library/react';
import type * as React from 'react';

import { useField } from '../fields';
import { useFormWithFields, withForm } from '../form';
import { defineField } from '../references';
import type { Field, FieldRef, FormApi } from '../types';
import { useAsyncFieldValidation, useFieldValidation } from '../validation/fields';

const REQUIRED = 'Required';

function required(value: string): string | null {
    return value === '' ? REQUIRED : null;
}

function never(): Promise<string | null> {
    return new Promise(() => undefined);
}

function Input(props: {
    field: FieldRef<string>;
    onRender(field: Field<string>): void;
}): React.ReactElement {
    const field = useField(props.field);
    props.onRender(field);
    return (
        <input
            data-testid="input"
            value={field.value}
            onChange={(event) => field.setValue(event.target.value)}
            onFocus={field.onFocus}
            onBlur={field.onBlur}
        />
    );
}

type Refs = { name: FieldRef<string>; city: FieldRef<string> };

type State = { form?: FormApi; refs?: Refs; name?: Field<string>; city?: Field<string> };

function renderForm(options: { initialCity?: string; pendingName?: boolean } = {}): State {
    const state: State = {};

    const Form = withForm(function Form() {
        const result = useFormWithFields(
            () => ({ name: defineField(''), city: defineField(options.initialCity ?? '') }),
            []
        );
        useFieldValidation(result.fields.name, required);
        useFieldValidation(result.fields.city, required);
        state.form = result;
        state.refs = result.fields;
        return (
            <>
                <Input field={result.fields.name} onRender={(field) => (state.name = field)} />
                <CityProbe field={result.fields.city} onRender={(field) => (state.city = field)} />
                {options.pendingName === true && <PendingValidation field={result.fields.name} />}
            </>
        );
    });

    render(<Form />);
    return state;
}

function PendingValidation(props: { field: FieldRef<string> }): null {
    useAsyncFieldValidation(props.field, never);
    return null;
}

function CityProbe(props: { field: FieldRef<string>; onRender(field: Field<string>): void }): null {
    props.onRender(useField(props.field));
    return null;
}

describe('touched', () => {
    it('is not set by focus, only by blur', () => {
        const state = renderForm();
        const input = screen.getByTestId('input');

        fireEvent.focus(input);
        expect(state.name!.active).toBe(true);
        expect(state.name!.touched).toBe(false);

        fireEvent.blur(input);
        expect(state.name!.active).toBe(false);
        expect(state.name!.touched).toBe(true);
    });

    it('is not set by setValue', () => {
        const state = renderForm();

        fireEvent.change(screen.getByTestId('input'), { target: { value: 'Alice' } });

        expect(state.name!.value).toBe('Alice');
        expect(state.name!.touched).toBe(false);
    });

    it('is set on every invalid field by submit, without calling onValid', () => {
        const state = renderForm({ initialCity: '' });
        const onValid = jest.fn();

        act(() => state.form!.submit(onValid));

        expect(state.name!.touched).toBe(true);
        expect(state.city!.touched).toBe(true);
        expect(onValid).not.toHaveBeenCalled();
    });

    it('is left alone on valid fields by submit', () => {
        const state = renderForm({ initialCity: '' });
        act(() =>
            state.form!.setFieldState(state.refs!.city, (city) => city.updated({ value: 'Berlin' }))
        );

        act(() => state.form!.submit(jest.fn()));

        expect(state.name!.touched).toBe(true);
        expect(state.city!.touched).toBe(false);
    });

    it('lets submit call onValid once the form is valid', () => {
        const state = renderForm({ initialCity: 'Berlin' });
        fireEvent.change(screen.getByTestId('input'), { target: { value: 'Alice' } });
        const onValid = jest.fn();

        act(() => state.form!.submit(onValid));

        expect(onValid).toHaveBeenCalledTimes(1);
        expect(state.city!.touched).toBe(false);
    });

    it('lets submit hold onValid while a validation is pending', () => {
        const state = renderForm({ initialCity: 'Berlin', pendingName: true });
        fireEvent.change(screen.getByTestId('input'), { target: { value: 'Alice' } });
        const onValid = jest.fn();

        act(() => state.form!.submit(onValid));

        expect(state.form!.pending).toBe(true);
        expect(state.form!.hasErrors).toBe(false);
        expect(onValid).not.toHaveBeenCalled();
    });
});
