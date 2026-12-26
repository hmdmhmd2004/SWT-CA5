const { isValidEmail, validateRegistration } = require('../../src/main/resources/static/js/validation.js');

describe('isValidEmail', () => {
    test.each(['user@example.com', '  a+b@sub.example.org  '])('accepts %p', email => {
        expect(isValidEmail(email)).toBe(true);
    });

    test.each(['', '   ', 'user', '@example.org', 'a@b', 'a@b.', 'a@@b.co', 'a b@c.org',
        null, undefined, 42])('rejects %p', email => {
        expect(isValidEmail(email)).toBe(false);
    });
});

describe('validateRegistration', () => {
    const valid = { displayName: 'Sam', email: 'sam@example.org', password: '12345678' };
    const nameError = 'Please enter your name.';
    const emailError = 'Please enter a valid email address.';
    const passwordError = 'Password must contain at least 8 characters.';

    test('accepts exactly eight password characters and trims name and email', () => {
        expect(validateRegistration({ ...valid, displayName: ' Sam ', email: ' sam@example.org ' }))
            .toEqual({ isValid: true, errors: [] });
    });

    test.each([
        [{ displayName: '' }, nameError],
        [{ displayName: '  ' }, nameError],
        [{ email: 'sam@' }, emailError],
        [{ password: '1234567' }, passwordError],
        [{ password: 12345678 }, passwordError]
    ])('reports just the invalid field for %p', (changes, error) => {
        expect(validateRegistration({ ...valid, ...changes })).toEqual({ isValid: false, errors: [error] });
    });

    test('reports both missing fields on an incomplete form', () => {
        expect(validateRegistration({ email: valid.email }))
            .toEqual({ isValid: false, errors: [nameError, passwordError] });
    });

    test.each([{}, null, undefined, { displayName: ' ', email: 'bad', password: 'short' }])(
        'collects all three errors for %p', form => {
            expect(validateRegistration(form)).toEqual({
                isValid: false, errors: [nameError, emailError, passwordError]
            });
        }
    );
});
