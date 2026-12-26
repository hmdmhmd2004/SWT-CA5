// Tomcat may append a session ID to a redirect before it sees the session cookie.
function expectPage(path) {
    cy.location('pathname').should(actual => {
        expect(actual.replace(/;jsessionid=[^/;]+$/, '')).to.equal(path);
    });
}

const byCy = name => cy.get(`[data-cy="${name}"]`);
const arrivalCard = () => byCy('movie-card').filter('[data-title-id="arrival"]');
const arrivalStatus = () => byCy('watchlist-item').filter('[data-title-id="arrival"]')
    .find('[data-cy="status-select"]');

describe('ScreenLog main user journey', () => {
    it('registers, logs in, searches, views details, and updates a watchlist item', () => {
        const email = `viewer-${crypto.randomUUID()}@example.org`;
        const password = 'ScreenLog123!';
        cy.visit('/register');
        byCy('name-input').type('Sam');
        byCy('email-input').type(email);
        byCy('password-input').type(password, { log: false });
        byCy('register-submit').click();
        expectPage('/catalog');
        cy.contains('[role="status"]', 'Your account is ready').should('be.visible');

        byCy('logout-button').click();
        expectPage('/login');
        cy.visit('/watchlist');
        expectPage('/login');
        byCy('email-input').type(email);
        byCy('password-input').type(password, { log: false });
        byCy('login-submit').click();
        expectPage('/catalog');
        cy.contains('Hi, Sam').should('be.visible');

        byCy('search-input').type('Arrival');
        byCy('search-submit').click();
        cy.location('search').should('include', 'q=Arrival');
        byCy('movie-card').should('have.length', 1);
        arrivalCard().should('contain.text', 'Arrival');

        // Observe the real request and compare the rendered details with its response.
        cy.intercept('GET', '/api/titles/arrival').as('details');
        arrivalCard().find('[data-cy="details-button"]').click();
        cy.wait('@details').then(({ response }) => {
            expect(response.statusCode).to.equal(200);
            const title = response.body;
            expect(title).to.include({ id: 'arrival', title: 'Arrival', releaseYear: 2016 });
            byCy('dialog-title').should('be.visible').and('have.text', title.title);
            cy.get('#dialog-meta').should('contain.text', title.genre)
                .and('contain.text', String(title.releaseYear))
                .and('contain.text', title.runtimeMinutes + ' min')
                .and('contain.text', String(title.rating));
            cy.get('#dialog-synopsis').should('be.visible').and('have.text', title.synopsis);
            cy.get('#dialog-director').should('be.visible').and('contain.text', title.creator);
        });
        byCy('dialog-close').click();
        byCy('dialog-title').should('not.be.visible');

        arrivalCard().find('[data-cy="add-watchlist-button"]').click();
        cy.contains('[role="status"]', 'Added to your watchlist.').should('be.visible');
        arrivalCard().find('[data-cy="add-watchlist-button"]').should('be.disabled');
        byCy('watchlist-link').click();
        expectPage('/watchlist');
        byCy('watchlist-item').should('have.length', 1).and('contain.text', 'Arrival');
        arrivalStatus().should('have.value', 'PLAN_TO_WATCH');
        arrivalStatus().select('COMPLETED');
        byCy('save-status-button').click();
        cy.contains('[role="status"]', 'Watch status updated.').should('be.visible');
        cy.reload();
        arrivalStatus().should('have.value', 'COMPLETED');
        arrivalStatus().find('option:selected').should('have.text', 'Completed');
    });
});
