import { expect, test, type Page } from '@playwright/test';

const draft = (futureBaseline?: { cropId: string; confirmed: true }) => ({ version: 1, savedAt: '2026-11-12T15:00:00.000Z', data: { location: { latitude: -17.798, longitude: -50.919 }, plantingMonth: 4, history: [{ cropId: 'soybean', startYearMonth: '2023-01', endYearMonth: '2023-06' }, { cropId: 'maize', startYearMonth: '2023-07', endYearMonth: '2023-12' }, { cropId: 'soybean', startYearMonth: '2024-01', endYearMonth: '2024-06' }], futureBaseline, priorities: { water: 1, soil: 1, operations: 1 }, irrigation: 'unknown' } });
async function installDraft(page: Page, futureBaseline?: { cropId: string; confirmed: true }) { await page.addInitScript((saved) => window.localStorage.setItem('field-shift:draft', JSON.stringify(saved)), draft(futureBaseline)); }

const climateOk = { status: 'ok', origin: 'live', climateSummary: { monthly: [{ month: 11, tmeanMedianC: 25, precipMedianMm: 4, validTemperatureDays: 450, validPrecipitationDays: 450 }], plantingMonthPrecipitation: { month: 11, medianTotalMm: 124, validYears: 15, expectedYears: 15, coveragePct: 100 }, historicalPrecipitationByMonth: [{ month: 11, medianTotalMm: 124, validYears: 15, expectedYears: 15, coveragePct: 100 }], waterContext: { month: 11, imergMedianTotalMm: 130, medianRainDays: 12, rootZoneWetnessMedian: 0.64, validImergYears: 15, expectedYears: 15, imergCoveragePct: 100, rootZoneCoveragePct: 100 }, calendarDayContext: { month: 11, day: 14, tmeanMedianC: 25, precipMedianMm: 4, imergPrecipMedianMm: 3.5, rootZoneWetnessMedian: 0.64, validYears: 15, expectedYears: 15 } }, provenance: { sourceUrl: 'https://example.test/nasa', period: { start: '20110101', end: '20251231' }, fetchedAt: '2026-11-12T00:00:00.000Z', coveragePct: { T2M: 100, PRECTOTCORR: 100 }, missingDays: [] }, warnings: [] };

test('opens the Rio Verde example from an empty browser', async ({ page }) => {
  await page.goto('/results?demo=brasil');
  await expect(page.getByText('Demonstração Brasil')).toBeVisible({ timeout: 30_000 });
  await expect(page.getByRole('heading', { name: 'Resumo em três linhas' })).toBeVisible();
});

test('offers one home path: start the farm analysis with João', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'Analisar minha fazenda' }).click();
  await expect(page.getByRole('heading', { name: 'Converse com o João sobre sua fazenda' })).toBeVisible();
  await expect(page.getByText('Sua análise em 5 passos')).toBeVisible();
  await expect(page.getByText('1/5 · Localização')).toBeVisible();
});

test('redirects the retired farm-registration route to João', async ({ page }) => {
  await page.goto('/cadastro');
  await expect(page).toHaveURL(/\/farm/);
  await expect(page.getByRole('heading', { name: 'Converse com o João sobre sua fazenda' })).toBeVisible();
});

test('accepts typed coordinates in the chat without the map or device location', async ({ page }) => {
  await page.goto('/farm');
  await page.getByRole('button', { name: 'Não, prefiro digitar' }).click();
  await page.getByLabel('Sua mensagem').fill('5.6037, -0.187');
  await page.getByRole('button', { name: 'Enviar' }).click();
  await expect(page.getByText('2/5 · Suas culturas')).toBeVisible({ timeout: 15_000 });
});

test('shows the NASA soil-moisture layer with its date on the farm panel', async ({ page }) => {
  await page.route('**/api/climate*', (route) => route.fulfill({ contentType: 'application/json', body: JSON.stringify(climateOk) }));
  await page.addInitScript((farm) => window.localStorage.setItem('field-shift:farm', JSON.stringify(farm)), { id: 0, name: 'Fazenda em Rio Verde', placeLabel: 'Rio Verde (GO)', input: draft().data, createdAt: '', updatedAt: '' });
  await page.goto('/farm');
  await expect(page.getByRole('heading', { name: 'Fazenda em Rio Verde', level: 1 })).toBeVisible({ timeout: 30_000 });
  await expect(page.getByRole('heading', { name: 'Agora e próximos dias' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Histórico e contexto do lugar' })).toBeVisible();
  const soilLayer = page.getByRole('button', { name: 'Umidade do solo', exact: true });
  await soilLayer.click();
  await expect(soilLayer).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByText(/Umidade do solo \(zona radicular\) em .* · NASA SMAP/).first()).toBeVisible();
});

test('opens and closes a consistent mobile menu', async ({ page }) => {
  test.setTimeout(60_000);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const menu = page.getByRole('button', { name: 'Menu', exact: true });
  await expect(menu).toBeVisible({ timeout: 30_000 });
  const mobileMenu = page.locator('#mobile-menu');
  await expect(async () => {
    await menu.click();
    await expect(mobileMenu.getByRole('link', { name: 'Minha fazenda', exact: true })).toBeVisible({ timeout: 1_000 });
  }).toPass({ timeout: 30_000 });
  // The adjust-plan step lives inside Compare; settings are reachable from the menu.
  await expect(mobileMenu.getByRole('link', { name: 'Laboratório' })).toHaveCount(0);
  await expect(mobileMenu.getByRole('link', { name: 'Ajustes', exact: true })).toHaveAttribute('href', '/settings');
  await menu.click();
  await expect(mobileMenu).toHaveCount(0);
});

test('persists a real English language selection for landing and methodology', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'English' }).click();
  await expect(page.getByRole('link', { name: 'Analyze my farm' })).toBeVisible();
  await page.getByRole('link', { name: 'Methodology' }).click();
  await expect(page.getByRole('heading', { name: 'Method and limits' })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Method and limits' })).toBeVisible();
});

test('switches the guided demo between Brazil, Ghana, and India locations', async ({ page }) => {
  const bodies: Array<{ input: { location: { latitude: number } } }> = [];
  await page.route('**/api/analyze', (route) => { bodies.push(route.request().postDataJSON()); return route.fulfill({ status: 503, contentType: 'application/json', body: JSON.stringify({ status: 'error', message: 'indisponível' }) }); });
  await page.goto('/demo');
  await expect.poll(() => bodies.at(-1)?.input.location.latitude).toBe(-17.798);
  await page.getByRole('radio', { name: 'Gana · Acra' }).click();
  await expect.poll(() => bodies.at(-1)?.input.location.latitude).toBe(5.6037);
  await page.getByRole('radio', { name: 'Índia · Nova Délhi' }).click();
  await expect.poll(() => bodies.at(-1)?.input.location.latitude).toBe(28.6139);
});

test('shows a retryable analysis failure in the guided demo without a fabricated metric', async ({ page }) => {
  let requests = 0;
  await page.route('**/api/analyze', (route) => { requests += 1; return route.fulfill({ status: 503, contentType: 'application/json', body: JSON.stringify({ status: 'error', message: 'NASA indisponível.' }) }); });
  await page.goto('/demo');
  const alert = page.getByRole('alert').filter({ hasText: 'Não foi possível carregar a análise' });
  await expect(alert).toBeVisible({ timeout: 30_000 });
  await expect(page.getByText(/°C|mm/)).toHaveCount(0);
  const before = requests;
  await alert.getByRole('button', { name: 'Tentar novamente' }).click();
  await expect.poll(() => requests).toBeGreaterThan(before);
});

test('renders the rotation timeline with evidence bands, month cursor, glossary and non-monthly tabs', async ({ page }) => {
  test.setTimeout(30_000);
  await installDraft(page);
  await page.goto('/results?mode=advanced');
  await expect(page.getByRole('heading', { name: 'Rotação dos próximos 2 anos, mês a mês' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Alterar dados da fazenda' })).toHaveAttribute('href', '/farm/historico');
  await expect(page.getByText('Você cultivou:')).toBeVisible();
  // Three lanes with crop bars positioned from the real slot windows.
  const timeline = page.getByRole('group', { name: /Linha do tempo: use as setas/ });
  await expect(timeline).toBeVisible();
  for (const id of ['A', 'B', 'C']) await expect(page.getByRole('button', { name: new RegExp(`^Cenário ${id}: .*Abrir o cartão do cenário`) }).first()).toBeVisible();
  // Evidence bands share the ruler and collapse/expand all at once; missing series say N/D.
  for (const id of ['rain', 'balance', 'temp', 'zarc', 'erosivity', 'wetness', 'ndvi']) await expect(page.locator(`button[aria-controls="rt-band-${id}"]`)).toHaveAttribute('aria-expanded', 'true');
  await page.getByRole('button', { name: 'Recolher faixas' }).click();
  await expect(page.locator('#rt-band-rain')).toHaveCount(0);
  await page.getByRole('button', { name: 'Expandir faixas' }).click();
  await expect(page.locator('#rt-band-rain').getByRole('img')).toBeVisible();
  // Keyboard month cursor (the draft plants in April) drives the side panel.
  await expect(page.getByRole('heading', { name: /^Abril/ })).toBeVisible();
  await timeline.focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('heading', { name: /^Maio/ })).toBeVisible();
  // Glossary term is focusable and exposes a tooltip.
  await page.getByRole('button', { name: 'ET₀', exact: true }).first().focus();
  await expect(page.getByRole('tooltip')).toContainText('evapotranspiração de referência');
  await page.keyboard.press('Escape');
  await expect(page.getByRole('tooltip')).toHaveCount(0);
  // Hypothetical what-if is labelled and resettable.
  await page.getByLabel(/Simulador: Chuva/).focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByText('hipotético: não é previsão; ET₀ não é recalculada')).toBeVisible();
  await page.getByRole('button', { name: 'Zerar simulador' }).click();
  await expect(page.getByRole('button', { name: 'Zerar simulador' })).toBeDisabled();
  // Clicking a bar opens the scenario card with a link to the laboratory.
  await page.getByRole('button', { name: /^Cenário B: .*Abrir o cartão do cenário/ }).first().click();
  await expect(page.getByRole('tab', { name: 'Cenário', exact: true })).toHaveAttribute('aria-selected', 'true');
  await expect(page.getByRole('link', { name: 'Trocar cultura' })).toHaveAttribute('href', '/results?mode=advanced&plano=ajustar');
  await expect(page.getByText('Ganha', { exact: true })).toBeVisible();
  await expect(page.getByText('Não sabemos', { exact: true })).toBeVisible();
  // Non-monthly tabs.
  await expect(page.getByRole('tab', { name: 'Solo e relevo' })).toHaveAttribute('aria-selected', 'true');
  await expect(page.getByRole('heading', { name: 'Contexto potencial de saúde do solo' })).toBeVisible();
  await page.getByRole('tab', { name: 'Fontes e qualidade' }).click();
  await expect(page.getByRole('heading', { name: 'Estado das fontes' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Status e derivações dos dados' })).toBeVisible();
  await page.getByRole('tab', { name: 'Leve ao técnico' }).click();
  await expect(page.getByRole('heading', { name: 'O que sabemos' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Metodologia e limites' })).toHaveAttribute('href', '/methodology');
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Exportar resumo técnico' }).click();
  expect((await download).suggestedFilename()).toMatch(/^field-shift-.*\.md$/);
  await expect(page.getByText('Mapa de dados')).toHaveCount(0);
});

test('opens results in simple mode and preserves the result while switching to advanced mode', async ({ page }) => {
  await installDraft(page);
  let analyses = 0;
  await page.route('**/api/analyze', async (route) => { analyses += 1; await route.continue(); });
  await page.goto('/results');
  await expect(page.getByRole('tab', { name: '🌱 Comparação simples' })).toHaveAttribute('aria-selected', 'true');
  await expect(page.getByRole('heading', { name: 'Explore suas possibilidades' })).toBeVisible();
  await expect(page.getByTestId('farm-scene')).toBeVisible();
  await page.getByRole('tab', { name: '📊 Comparação avançada' }).click();
  await expect(page).toHaveURL(/mode=advanced/);
  await expect(page.getByRole('heading', { name: 'Rotação dos próximos 2 anos, mês a mês' })).toBeVisible();
  await expect(analyses).toBe(1);
});

test('edits confirmed baseline through the scenario card link using the keyboard', async ({ page }) => {
  test.setTimeout(25_000);
  await installDraft(page, { cropId: 'maize', confirmed: true });
  await page.goto('/results?mode=advanced');
  await page.getByRole('button', { name: /^Cenário A: .*Abrir o cartão do cenário/ }).first().click();
  const edit = page.getByRole('link', { name: 'Editar linha de base' });
  await edit.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { name: 'Linha do tempo da fazenda' })).toBeVisible();
  await expect(page.getByLabel('Cultura planejada')).toHaveValue('maize');
  await page.getByLabel('Cultura planejada').selectOption('sunflower');
  await page.getByRole('button', { name: 'Salvar e ver a comparação' }).click();
  await expect(page.getByRole('heading', { name: 'Comparação de estratégias', level: 1 })).toBeVisible();
  await expect(page.getByRole('main')).toContainText('girassol');
  await expect(page.getByTestId('farm-scene')).toBeVisible();
});

test('migrates a V1 draft on the farm timeline and preserves its data at 375px', async ({ page }) => {
  await installDraft(page);
  await page.setViewportSize({ width: 375, height: 844 });
  await page.goto('/farm/historico');
  await expect(page.getByRole('heading', { name: 'Linha do tempo da fazenda' })).toBeVisible();
  await expect(page.getByLabel('Início (mês/ano) do evento 1')).toHaveValue('2023-01');
  await page.getByRole('button', { name: 'Salvar e ver a comparação' }).click();
  await expect(page).toHaveURL(/\/results/);
  const version = await page.evaluate(() => JSON.parse(window.localStorage.getItem('field-shift:draft') ?? '{}').version);
  expect(version).toBe(2);
});

test('edits a laboratory slot by keyboard without inventing a calendar', async ({ page }) => {
  await installDraft(page);
  await page.goto('/lab');
  await expect(page).toHaveURL(/\/results\?plano=ajustar/);
  const drawer = page.getByRole('dialog', { name: 'Ajustar plano' });
  await expect(drawer.getByRole('heading', { name: 'Ajustar plano', level: 2 })).toBeVisible({ timeout: 30_000 });
  await expect(drawer.getByRole('button', { name: 'Fechar ajuste do plano' })).toBeVisible();
  await expect(page.getByRole('button', { name: /Evidências ·/ })).toBeVisible();
  await page.getByText('Editar as 4 safras').first().click();
  const choose = page.getByRole('button', { name: 'Trocar cultura' }).nth(1);
  await choose.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('dialog', { name: 'Escolher cultura para esta safra' })).toBeVisible();
  await page.getByRole('button', { name: /feijão-caupi/i }).click();
  await expect(page.locator('.field-slot-updated')).toContainText('feijão-caupi');
  await expect(page.getByRole('status', { name: 'Efeito da alteração na safra' })).toContainText(/Mudou|permaneceram iguais/);
  await page.getByRole('button', { name: 'Ver evidências' }).click();
  const evidence = page.getByRole('dialog', { name: 'Centro de Evidências' });
  await expect(evidence).toBeVisible();
  await expect(evidence.getByText(/cenário A, slot 2/i).first()).toBeVisible();
  await page.getByRole('button', { name: 'Fechar evidências' }).click();
  await page.getByRole('button', { name: 'Desfazer' }).click();
  await expect(page.getByRole('status').filter({ hasText: 'Última alteração desfeita.' })).toBeVisible();
  await expect(page.locator('.field-slot-updated')).toHaveCount(0);
  await expect(page.getByLabel('Três cenários para ajustar').getByRole('tabpanel')).toHaveCount(3);
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog', { name: 'Ajustar plano' })).toHaveCount(0);
  await expect(page).not.toHaveURL(/plano=ajustar/);
  await expect(page.getByRole('heading', { name: 'Comparação de estratégias', level: 1 })).toBeVisible();
});

test('blocks overlapping timeline dates and allows another crop entry', async ({ page }) => {
  await installDraft(page);
  await page.goto('/farm/historico');
  await page.getByRole('button', { name: /2\. milho/ }).click();
  await page.getByText('Outra cultura', { exact: true }).click();
  await page.getByLabel('Outra cultura do evento 2').fill('mandioca');
  await page.getByLabel('Início (mês/ano) do evento 2').fill('2023-05');
  await page.getByRole('button', { name: 'Salvar rascunho' }).click();
  await expect(page.getByText('Os eventos devem ser cronológicos e sem sobreposição.')).toBeVisible();
  await expect(page.getByLabel('Início (mês/ano) do evento 2')).toHaveAttribute('aria-invalid', 'true');
});

test('explains invalid month fields and confirms a save without navigating away', async ({ page }) => {
  await installDraft(page);
  await page.goto('/farm/historico');
  await page.getByRole('button', { name: /2\. milho/ }).click();
  const start = page.getByLabel('Início (mês/ano) do evento 2');
  await start.fill('');
  await page.getByRole('button', { name: 'Salvar rascunho' }).click();
  await expect(start).toHaveAttribute('aria-invalid', 'true');
  await expect(page.getByText('Informe mês e ano, por exemplo 2024-06.').first()).toBeVisible();
  await start.fill('2023-07');
  await page.getByRole('button', { name: 'Salvar rascunho' }).click();
  await expect(page.getByRole('status')).toContainText('Rascunho salvo neste dispositivo às');
  await expect(page).toHaveURL(/\/farm\/historico$/);
});

test('starts with one history event and lets the producer add or remove optional events', async ({ page }) => {
  const oneEvent = draft();
  oneEvent.data.history = [oneEvent.data.history[0]];
  await page.addInitScript((saved) => window.localStorage.setItem('field-shift:draft', JSON.stringify(saved)), oneEvent);
  await page.goto('/farm/historico');
  await expect(page.getByRole('heading', { name: 'Histórico recente de cultivos' })).toBeVisible();
  await expect(page.getByRole('button', { name: /1\. soja/ })).toBeVisible();
  await expect(page.getByRole('button', { name: /2\./ })).toHaveCount(0);
  await page.getByRole('button', { name: 'Adicionar evento' }).click();
  await expect(page.getByRole('button', { name: 'Remover evento 2' })).toBeVisible();
  await page.getByRole('button', { name: 'Remover evento 2' }).click();
  await expect(page.getByRole('button', { name: 'Remover evento 2' })).toHaveCount(0);
  await page.getByRole('button', { name: 'Salvar rascunho' }).click();
  await expect(page.getByRole('status')).toContainText('Rascunho salvo neste dispositivo');
});

test('keeps the core farm, laboratory, and results flow in English', async ({ page }) => {
  await installDraft(page);
  await page.addInitScript(() => window.localStorage.setItem('field-shift:locale', 'en'));
  await page.goto('/farm/historico');
  await expect(page.getByRole('heading', { name: 'Farm timeline' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Recent crop history' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Save and see the comparison' })).toBeVisible();
  await page.goto('/lab');
  await expect(page.getByRole('heading', { name: 'Adjust plan', level: 2 })).toBeVisible();
  await expect(page.getByText('Crops accepted for alternatives')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Save and return to the comparison' })).toBeVisible();
  await page.goto('/results?mode=advanced');
  await expect(page.getByRole('heading', { name: 'Strategy comparison' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Rotation over the next 2 years, month by month' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Edit farm data' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Collapse bands' })).toBeVisible();
  await page.getByRole('tab', { name: 'Take to a technician' }).click();
  await expect(page.getByRole('heading', { name: 'What we know' })).toBeVisible();
  await expect(page.getByText('Prioridades em destaque:')).toHaveCount(0);
});

test('shows N/D bands and the three lanes without fabricated data after NASA failure', async ({ page }) => {
  await installDraft(page);
  await page.route('**/api/analyze', async (route) => route.fulfill({ contentType: 'application/json', body: JSON.stringify({ input: draft().data, climate: { status: 'unavailable', origin: 'unavailable', monthly: [], plantingMonthPrecipitation: null, provenance: null, gaps: ['NASA indisponível para esta coordenada.'] }, regionalContext: { country: null, municipality: null, municipalitySource: null, zarc: null, gaps: ['Fora do Brasil.'] }, warnings: ['NASA indisponível para esta coordenada.'], regionalContextAvailable: false, disclaimer: 'Cenários exploratórios; não são recomendação agronômica, validação local, previsão ou prescrição.', priorityHighlights: ['historical_precipitation', 'cover_potential', 'functional_diversity'], nasaInsight: { status: 'unknown', month: 4, metric: 'unavailable', observedValue: null, unit: null, period: null, coveragePct: null, changesComparison: false, effects: [], attentionDecision: null, limitations: ['NASA indisponível para esta coordenada.'], sourceUrl: null }, nasaInsightByMonth: [], boundaryAnalysis: { status: 'not_provided', vertexCount: 0, areaHa: null, centroid: null, smapHistorical: { product: 'SPL4SMGP', version: 8, temporalCoverage: '2015-03-31/present', temporalResolution: '3 hours', nominalResolutionKm: 9, numericStatus: 'requires_earthdata_preprocessing', spatialInterpretation: 'no_boundary', sourceUrl: 'https://example.test/smap' } }, strategies: ['A', 'B', 'C'].map((id) => ({ id, title: `Cenário ${id}`, baseline: id === 'A', baselineAssumed: id === 'A', horizonMonths: 24, proposedCrop: null, validationLevel: 'climate_exploration', regionalContextAvailable: false, indicators: [], explanations: [], missingData: ['historical_climate'], unavailable: true })) }) }));
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/results?mode=advanced');
  await expect(page.getByRole('heading', { name: 'Rotação dos próximos 2 anos, mês a mês' })).toBeVisible();
  await expect(page.getByRole('status').filter({ hasText: 'P−ET₀ histórico está N/D' })).toBeVisible();
  for (const id of ['rain', 'balance', 'temp', 'zarc', 'erosivity', 'wetness', 'ndvi']) await expect(page.locator(`#rt-band-${id}`).getByText(/^N\/D — dado não disponível/)).toBeVisible();
  await expect(page.locator('#rt-band-rain svg')).toHaveCount(0);
  await expect(page.getByText(/N\/D — nenhum slot de cultura configurado neste cenário/)).toHaveCount(3);
  await expect(page.getByRole('button', { name: /Abrir o cartão do cenário/ })).toHaveCount(0);
});
test('keeps the timeline inside its card and opens the scenario sheet on a 375px viewport', async ({ page }) => {
  await installDraft(page);
  await page.setViewportSize({ width: 375, height: 844 });
  await page.goto('/results?mode=advanced');
  await expect(page.getByRole('heading', { name: 'Rotação dos próximos 2 anos, mês a mês' })).toBeVisible();
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
  const sheetGrip = page.getByRole('button', { name: /toque para abrir/ });
  await expect(sheetGrip).toHaveAttribute('aria-expanded', 'false');
  await page.getByRole('button', { name: /^Cenário B: .*Abrir o cartão do cenário/ }).first().click();
  await expect(page.getByRole('button', { name: /toque para fechar/ })).toHaveAttribute('aria-expanded', 'true');
  await expect(page.getByRole('link', { name: 'Trocar cultura' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Alterar dados da fazenda' })).toBeVisible();
});

test('builds a 2–3 crop system with drag, validates chronology, and persists it', async ({ page }) => {
  await installDraft(page);
  await page.goto('/farm/historico');
  const systems = page.locator('section').filter({ has: page.getByRole('heading', { name: 'Sistemas de cultivo (opcional)' }) });
  await expect(systems.locator('img[alt*="mandioca" i]').first()).toHaveAttribute('src', /cassava\.png/);
  await systems.getByRole('button', { name: 'Adicionar sistema composto' }).click();
  const card = systems.getByRole('button', { name: /mandioca.*Arraste para um sistema/i });
  const system = systems.locator('article').first();
  const transfer = await page.evaluateHandle(() => new DataTransfer());
  await card.dispatchEvent('dragstart', { dataTransfer: transfer });
  await system.dispatchEvent('dragover', { dataTransfer: transfer });
  await system.dispatchEvent('drop', { dataTransfer: transfer });
  await expect(system.getByLabel('Cultura')).toHaveCount(3);
  await system.getByLabel('Tipo de sistema').selectOption('succession');
  const starts = system.getByLabel('Início');
  const ends = system.getByLabel('Fim');
  await starts.nth(0).fill('2026-01'); await ends.nth(0).fill('2026-04');
  await starts.nth(1).fill('2026-03'); await ends.nth(1).fill('2026-06');
  await starts.nth(2).fill('2026-07'); await ends.nth(2).fill('2027-06');
  await page.getByRole('button', { name: 'Salvar rascunho' }).click();
  await expect(page.getByText('Os eventos devem ser cronológicos e sem sobreposição.')).toBeVisible();
  await starts.nth(1).fill('2026-05');
  await page.getByRole('button', { name: 'Salvar rascunho' }).click();
  await expect(page.getByRole('status')).toContainText('Rascunho salvo neste dispositivo');
  const stored = await page.evaluate(() => JSON.parse(window.localStorage.getItem('field-shift:draft') ?? '{}').data.croppingSystems[0]);
  expect(stored).toMatchObject({ type: 'succession', events: [{ startYearMonth: '2026-01' }, { startYearMonth: '2026-05' }, { cropId: 'cassava' }] });
});
