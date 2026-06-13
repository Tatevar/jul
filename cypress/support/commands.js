Cypress.Commands.add('addTodo', (text) => {
  cy.get('[data-cy="todo-input"]').clear().type(text);
  cy.get('[data-cy="add-todo"]').click();
});
