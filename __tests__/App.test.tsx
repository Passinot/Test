test('app module exports a component', () => {
  const App = require('../App').default;
  expect(typeof App).toBe('function');
});


