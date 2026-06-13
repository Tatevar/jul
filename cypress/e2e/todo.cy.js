describe('todo app', () => {
  beforeEach(() => {
    cy.clearLocalStorage();
    cy.visit('/');
  });

  it('shows the seeded todos', () => {
    cy.get('[data-cy="todo-item"]').should('have.length', 2);
    cy.contains('[data-cy="todo-title"]', 'Read Cypress docs').should('be.visible');
    cy.contains('[data-cy="todo-title"]', 'Write a happy path test').should('be.visible');
    cy.get('[data-cy="todo-counter"]').should('contain', '1 item left');
  });

  it('adds a todo and keeps it after reload', () => {
    cy.fixture('todos').then(({ newTodo }) => {
      cy.addTodo(newTodo);
      cy.contains('[data-cy="todo-title"]', newTodo).should('be.visible');
      cy.get('[data-cy="todo-counter"]').should('contain', '2 items left');

      cy.reload();
      cy.contains('[data-cy="todo-title"]', newTodo).should('be.visible');
    });
  });

  it('completes, filters, and clears todos', () => {
    cy.addTodo('Review the Cypress run');
    cy.contains('[data-cy="todo-item"]', 'Review the Cypress run')
      .find('[data-cy="todo-toggle"]')
      .check();

    cy.get('[data-cy="filter-active"]').click();
    cy.contains('[data-cy="todo-title"]', 'Review the Cypress run').should('not.exist');

    cy.get('[data-cy="filter-completed"]').click();
    cy.contains('[data-cy="todo-title"]', 'Review the Cypress run').should('be.visible');

    cy.get('[data-cy="clear-completed"]').click();
    cy.contains('[data-cy="todo-title"]', 'Review the Cypress run').should('not.exist');
  });

  it('validates empty todos', () => {
    cy.get('[data-cy="todo-input"]').type('   ');
    cy.get('[data-cy="add-todo"]').click();
    cy.get('[data-cy="todo-error"]')
      .should('be.visible')
      .and('contain', 'Enter a todo before adding it.');
    cy.get('[data-cy="todo-item"]').should('have.length', 2);
  });
});
