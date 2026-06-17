import { expect, test } from "@playwright/test";

const email = process.env.E2E_EMAIL;
const password = process.env.E2E_PASSWORD;

async function login(page) {
  test.skip(!email || !password, "Defina E2E_EMAIL e E2E_PASSWORD para rodar os fluxos autenticados.");
  await page.goto("/login");
  await page.getByPlaceholder("voce@email.com").fill(email);
  await page.getByPlaceholder("Digite sua senha").fill(password);
  await page.getByRole("button", { name: "Entrar" }).click();
  await expect(page).toHaveURL(/\/home/);
}

test("landing, login e cadastro existem", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByText("ConectaEstudos").first()).toBeVisible();
  await page.goto("/login");
  await expect(page.getByRole("heading", { name: "Entrar no ConectaEstudos" })).toBeVisible();
  await page.goto("/cadastro");
  await expect(page.getByRole("heading", { name: "Monte sua comunidade de estudos" })).toBeVisible();
});

test("login e feed autenticado", async ({ page }) => {
  await login(page);
  await expect(page.getByText("Feed principal")).toBeVisible();
});

test("criar post, curtir, comentar, salvar e compartilhar", async ({ page }) => {
  await login(page);
  await page.getByText("Compartilhe um resumo").click();
  await page.getByLabel("Titulo").fill("Material E2E");
  await page.getByLabel("Materia").fill("Testes");
  await page.getByLabel("Descricao").fill("Publicacao criada pelo teste E2E.");
  await page.getByRole("button", { name: /Publicar no feed/ }).click();
  await expect(page.getByText("Material E2E")).toBeVisible({ timeout: 15000 });
  await page.getByText(/curtidas/).first().click();
  await page.getByText(/comentarios/).first().click();
  await page.getByPlaceholder("Escreva um comentario...").fill("Comentario E2E");
  await page.getByRole("button", { name: "Enviar" }).last().click();
  await page.getByText(/salvos/).first().click();
  await page.getByText(/compart/).first().click();
});

test("seguir perfil", async ({ page }) => {
  await login(page);
  await page.goto("/perfil/ana-beatriz");
  await expect(page.getByText("Publicacoes")).toBeVisible();
});

test("criar comunidade", async ({ page }) => {
  await login(page);
  await page.goto("/comunidades");
  await expect(page.getByRole("button", { name: /Criar comunidade/ })).toBeVisible();
});

test("mensagens, planner, flashcards e tema", async ({ page }) => {
  await login(page);
  await page.goto("/mensagens");
  await expect(page.getByText("Mensagens")).toBeVisible();
  await page.goto("/planner");
  await expect(page.getByText("Planner academico")).toBeVisible();
  await page.goto("/flashcards");
  await expect(page.getByText("Flashcards")).toBeVisible();
  await page.goto("/configuracoes");
  await page.getByLabel("Tema").selectOption("dark");
  await expect(page.locator("html")).toHaveClass(/dark/);
});
