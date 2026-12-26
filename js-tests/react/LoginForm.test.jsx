import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import LoginForm from '../../js/react/LoginForm';

function setup() {
    const user = userEvent.setup();
    const onSubmit = jest.fn();
    render(<LoginForm onSubmit={onSubmit} />);
    return {
        user, onSubmit,
        email: screen.getByLabelText('Email'),
        password: screen.getByLabelText('Password'),
        submit: screen.getByRole('button', { name: 'Log in' })
    };
}

describe('LoginForm', () => {
    test('shows an empty email input, a masked password input and a submit button', () => {
        const { email, password, submit } = setup();
        expect(email).toBeVisible();
        expect(email).toHaveAttribute('type', 'email');
        expect(email).toHaveValue('');
        expect(password).toBeVisible();
        expect(password).toHaveAttribute('type', 'password');
        expect(password).toHaveValue('');
        expect(submit).toBeEnabled();
        expect(submit).toHaveAttribute('type', 'submit');
    });

    test('submits the edited credentials once and preserves password spaces', async () => {
        const { user, onSubmit, email, password, submit } = setup();
        await user.type(email, 'old@example.org');
        await user.clear(email);
        await user.type(email, 'sam@example.org');
        await user.type(password, ' pass1234 ');
        expect(email).toHaveValue('sam@example.org');
        expect(password).toHaveValue(' pass1234 ');
        expect(onSubmit).not.toHaveBeenCalled();
        await user.click(submit);
        expect(onSubmit).toHaveBeenCalledTimes(1);
        expect(onSubmit).toHaveBeenCalledWith({ email: 'sam@example.org', password: ' pass1234 ' });
    });

    test.each([['', ''], ['sam@example.org', ''], ['', 'pass1234']])(
        'blocks incomplete credentials (email %p, password %p)', async (address, secret) => {
            const { user, onSubmit, email, password, submit } = setup();
            if (address) await user.type(email, address);
            if (secret) await user.type(password, secret);
            await user.click(submit);
            expect(onSubmit).not.toHaveBeenCalled();
        }
    );
});
