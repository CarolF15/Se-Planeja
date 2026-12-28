import os
from pathlib import Path
from playwright.sync_api import sync_playwright

BASE_URL = os.getenv("SE_PLANEJA_URL", "https://143.95.4.115")
EMAIL = os.getenv("SE_PLANEJA_EMAIL")
PASSWORD = os.getenv("SE_PLANEJA_PASSWORD")
OUTPUT = Path(__file__).resolve().parents[1] / "Frontend" / "Frontend" / "public" / "manual"

PAGES = [
    ("painel", "Visão geral"),
    ("materias", "Jornadas de aprendizagem"),
    ("atividades", "Plano de estudos"),
    ("estudos", "Meu espaço de estudos"),
    ("cronograma", "Agenda de estudos"),
    ("exercicios", "Práticas"),
    ("progresso", "Minha evolução"),
]

if not EMAIL or not PASSWORD:
    raise SystemExit(
        "Defina SE_PLANEJA_EMAIL e SE_PLANEJA_PASSWORD com os dados da conta de demonstração."
    )

OUTPUT.mkdir(parents=True, exist_ok=True)

with sync_playwright() as playwright:
    browser = playwright.chromium.launch(headless=True)
    page = browser.new_page(
        viewport={"width": 1440, "height": 1000},
        device_scale_factor=1,
        ignore_https_errors=True,
    )
    page.goto(BASE_URL, wait_until="networkidle")
    page.get_by_role("button", name="Entrar", exact=True).first.click()
    page.locator("#email-login").fill(EMAIL)
    page.locator("#senha-login").fill(PASSWORD)
    page.locator("#senha-login").press("Enter")
    page.locator(".menu-navegacao").wait_for(state="visible", timeout=30000)
    page.wait_for_timeout(1200)

    for slug, label in PAGES:
        if slug != "painel":
            # O nome acessível do botão inclui o ícone decorativo; data-tour identifica a página sem ambiguidade.
            page.locator(f'.menu-navegacao [data-tour="{slug}"]').click()
            page.wait_for_timeout(900)
        page.evaluate("window.scrollTo(0, 0)")
        page.wait_for_timeout(250)
        destination = OUTPUT / f"{slug}.png"
        page.screenshot(path=str(destination), full_page=True)
        print(f"Captura criada: {destination}")

    browser.close()

print("\nCapturas concluídas. Revise as imagens antes de adicioná-las ao GitHub.")
