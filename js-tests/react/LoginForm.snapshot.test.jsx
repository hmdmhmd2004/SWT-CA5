import React from 'react';
import renderer from 'react-test-renderer';
import LoginForm from '../../js/react/LoginForm';

test('matches the approved LoginForm snapshot', () => {
    const form = renderer.create(<LoginForm onSubmit={jest.fn()} />);
    expect(form.toJSON()).toMatchSnapshot();
    form.unmount();
});
