describe("Сбер Наставник", () => {
  it("переходит в наставника по центральной кнопке", () => {
    cy.visit("/");
    cy.get('a[aria-label="Запустить наставника"]').first().click();
    cy.location("pathname").should("eq", "/mentor");
  });

  it("открывает меню пользователя и настройки", () => {
    cy.visit("/mentor");
    cy.get('button[aria-label="Открыть меню пользователя"]').click();
    cy.get('[data-testid="user-menu-settings"]').click();
    cy.get('[data-testid="profile-title"]').should("be.visible");
    cy.contains("Голос наставника").should("not.exist");
    cy.contains("Язык").should("not.exist");
  });

  it("переключает тему light/dark", () => {
    cy.visit("/mentor");
    cy.get('button[aria-label="Открыть меню пользователя"]').click();
    cy.get('[data-testid="user-menu-settings"]').click();
    cy.get('[data-testid="profile-title"]').should("be.visible");
    cy.contains("button", "Синяя").click();
    cy.get("html").should("have.attr", "data-theme", "ocean-blue");
    cy.contains("button", "Зелёная").click();
    cy.get("html").should("have.attr", "data-theme", "classic-dark");
  });

  it("отправляет сообщение и получает ответ", () => {
    cy.intercept("POST", "/api/mentor", { success: true, response: "Ок, отвечаю." }).as("mentor");
    cy.visit("/mentor");
    cy.get('input[placeholder="Задай вопрос наставнику..."]').type("Привет{enter}");
    cy.wait("@mentor");
    cy.contains("Ок, отвечаю.").should("exist");
  });

  it("открывает уведомления и помечает прочитанными", () => {
    cy.intercept("POST", "/api/mentor", { success: true, response: "Ок" }).as("mentor");
    cy.visit("/mentor");
    cy.get('input[placeholder="Задай вопрос наставнику..."]').type("Тест{enter}");
    cy.wait("@mentor");
    cy.get('button[aria-label="Открыть уведомления"]').click();
    cy.contains("Уведомления").should("be.visible");
    cy.contains("Прочитано всё").click();
    cy.contains("0 непрочитанных").should("be.visible");
  });
});
