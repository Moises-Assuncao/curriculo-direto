import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ToastProvider } from "@/components/ui/Toast";
import { AuthProvider } from "@/data/auth";
import { createLocalRepository } from "@/data/localRepository";
import { newResume } from "@/domain/defaults";
import App from "./App";

// O desenho do PDF usa canvas (não existe no jsdom); o motor de PDF é testado à parte.
vi.mock("@/components/PdfPreview", () => ({ PdfPreview: () => <div data-testid="preview" /> }));

const mount = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <AuthProvider><ToastProvider><App /></ToastProvider></AuthProvider>
    </MemoryRouter>,
  );

const login = () => localStorage.setItem("curriculo-direto:v2:local-user", "1");

beforeEach(() => localStorage.clear());

describe("páginas públicas", () => {
  it("home mostra a chamada principal e leva ao login", async () => {
    mount("/");
    expect(await screen.findByRole("heading", { level: 1, name: /Seu currículo/ })).toBeTruthy();
    const ctas = screen.getAllByRole("link", { name: /Começar grátis/ });
    expect(ctas.length).toBeGreaterThanOrEqual(1);
    for (const cta of ctas) expect(cta.getAttribute("href")).toContain("/login");
  });

  it("área logada redireciona para o login quando não há sessão", async () => {
    mount("/curriculos");
    expect(await screen.findByRole("heading", { name: "Entrar" })).toBeTruthy();
    expect(screen.getByRole("button", { name: /Continuar com Google/ })).toBeTruthy();
  });

  it("login por e-mail valida os campos", async () => {
    mount("/login");
    fireEvent.click(await screen.findByRole("button", { name: /Entrar com e-mail/ }));
    fireEvent.click(await screen.findByRole("button", { name: "Entrar" }));
    expect(await screen.findByText(/Informe seu e-mail/)).toBeTruthy();
  });
});

describe("fluxo logado (modo local)", () => {
  it("lista os currículos salvos", async () => {
    login();
    const repo = createLocalRepository();
    await repo.create("local", newResume("classic", "Vaga de analista"));
    await repo.create("local", newResume("sidebar", "Vaga de design"));
    mount("/curriculos");
    expect(await screen.findByText("Vaga de analista")).toBeTruthy();
    expect(screen.getByText("Vaga de design")).toBeTruthy();
  });

  it("cria um currículo pela galeria, renomeia e salva automaticamente", async () => {
    login();
    mount("/curriculos/novo");
    fireEvent.click(await screen.findByRole("button", { name: /Usar este modelo: Clássico/ }));

    const nameInput = (await screen.findByLabelText("Nome do currículo")) as HTMLInputElement;
    expect(nameInput.value).toBe("Meu currículo");
    expect(screen.getByTestId("preview")).toBeTruthy();

    fireEvent.change(nameInput, { target: { value: "Currículo para a vaga X" } });
    await waitFor(async () => {
      const list = await createLocalRepository().list("local");
      expect(list.map((r) => r.name)).toContain("Currículo para a vaga X");
    }, { timeout: 4000 });
  });

  it("troca de modelo e de cor no editor", async () => {
    login();
    const repo = createLocalRepository();
    const created = await repo.create("local", newResume("classic", "Teste"));
    mount(`/editor?id=${created.id}`);
    fireEvent.click(await screen.findByRole("radio", { name: /Barra lateral/ }));
    fireEvent.click(screen.getByRole("button", { name: "Vinho" }));
    await waitFor(async () => {
      const saved = await repo.get("local", created.id);
      expect(saved?.templateId).toBe("sidebar");
      expect(saved?.settings.accent).toBe("#8E2C42");
    }, { timeout: 4000 });
  });

  it("avisa quando o currículo não existe", async () => {
    login();
    mount("/editor?id=nao-existe");
    expect(await screen.findByText("Currículo não encontrado.")).toBeTruthy();
  });
});
