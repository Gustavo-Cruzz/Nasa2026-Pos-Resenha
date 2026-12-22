# Planejamento central do Plantaê

Este é o documento central de planejamento, contrato do produto e histórico de execução. Atualize-o ao concluir cada sprint. As regras atuais de `AGENTS.md` e decisões mais recentes prevalecem sobre textos históricos. Datas e estados nos registros abaixo descrevem o momento em que foram escritos.

## Situação atual e próximo trabalho

- F29: inventário básico reproduzível implementado; o rastreamento em execução de todas as ocorrências de N/D e os demais critérios de fechamento continuam pendentes.
- F30: confirmação de contexto e janelas exploratórias implementadas; falta validação completa dos critérios para consórcios, perenes e fluxo visual.
- F31: lote 1 de FBN e palhada integrado como pesquisa pendente de revisão; 24 valores com fonte, 32 sem valor e 23 divergências de tipo no arquivo. Lote 2 integrado com 56 referências de temperatura e pH e lote 3 integrado com 28 descrições de raízes e lote 4 integrado com 56 registros de Kc e fases; revisão agronômica independente pendente.
- Fontes dos lotes 1, 2, 3 e 4: usuário informou conferência no ChatGPT web; essa informação não equivale a revisão agronômica independente nem altera o estado original dos registros.
- F32–F35: seguir o plano de N/D abaixo, um sprint por vez.
- A versão de ciclos 2.2 é exploratória, depende de confirmação por slot e não autoriza usar estimativas para recomendações ou ZARC.
- UX1 (2026-12-03): fluxo e usabilidade P0–P2 implementados; ver registro no Sprint log.
- Última verificação registrada: lint, typecheck, build, 553 testes unitários e 27/27 E2E passaram em 2026-12-03.

## Plano para eliminar N/D — F29 a F35

# Plano para eliminar N/D evitável

Data: 2026-11-17. Este documento planeja **preencher dados reais e verificáveis**, não apenas trocar rótulos. Meta operacional: zero N/D sem causa; zero N/D corrigível nos casos suportados. Um N/D sem fonte aplicável, sem entrada opcional do produtor ou sem registro oficial continua desconhecido — nunca vira zero, “inapto” ou valor estimado sem proveniência.

## Linha de base e medição

- Catálogo: 28 culturas × 8 campos centrais (`cycleDaysRange`, `idealTempC`, `viableTempC`, `soilPhRange`, `kcStages`, `residuePotential`, `nitrogenFixationPotential`, `rootingClass`) = 224 combinações. Na linha de base de 2026-11-17, 63 combinações tinham registro verificado, não nulo e ativo: respectivamente 11, 6, 12, 12, 9, 8, 5 e 0 culturas. O inventário reproduzível atual registra 72 combinações com registro de fonte, respectivamente 20, 6, 12, 12, 9, 8, 5 e 0; inclui uma faixa de ciclo condicionada à hipótese de colheita. Os lotes F31 pendentes de revisão são apresentados separadamente e não integram essa contagem. **Isto mede presença de fonte, não aplicabilidade universal da fonte nem disponibilidade de um parâmetro projetado no motor.**
- NDVI: `data/ndvi-brazil/report.json` registra 5.556 disponíveis, 10 com cobertura insuficiente e 5 indisponíveis entre 5.571 municípios processados. Série municipal não representa cada fazenda.
- Registrar para cada N/D: tela, indicador, local, cultura, safra, motivo estável, dado necessário, fonte candidata, responsável, estado da aquisição, resultado da validação e decisão final. Gerar relatório reproduzível a partir dos artefatos; acompanhar também quantos casos são falta de entrada, fonte, processamento, incompatibilidade de escopo ou não aplicáveis.

## Ordem de execução: um sprint por vez

### F29 — Inventário completo e regras de fechamento

**Estado:** inventário básico implementado; critérios de rastreamento integral e fechamento ainda pendentes.

1. Gerar matriz executável cultura × campo × contexto/cultivar × fonte/URL × verificação × valor projetado. Auditar cada rota que pode produzir N/D: catálogo, comparação A/B/C, laboratório, série climática, solo, relevo, NDVI, ZARC e exportação.
2. Para cada campo, definir unidade, espécie/cultivar, sistema de cultivo, região, época, tipo de evidência, validade temporal e regra de seleção entre fontes conflitantes. Proibir a promoção automática de um estudo específico a regra nacional.
3. Publicar painel de cobertura e conjunto de casos de referência (município com todos os dados, município sem ZARC da cultura, um dos 15 NDVI, ponto externo ao Brasil, sequência de slots incompleta).

**Aceite:** toda ocorrência de N/D rastreada a um motivo e a uma decisão; matriz e relatório gerados por comando, com testes de consistência.

### F30 — Entradas e janelas da rotação

1. Auditar os quatro slots, meses de início e duração usados para os 24 meses. Quando faltarem, pedir a informação ao produtor e indicar exatamente qual slot/mês falta.
2. Buscar ciclos documentados para as 28 culturas, separando cultivar, finalidade, ambiente e faixa de duração. Manter a janela presumida rotulada; jamais apresentar duração padrão como ciclo medido.
3. Recalcular período potencialmente descoberto somente depois de janelas completas. Testar sobreposições, consórcios, plantas perenes e ausência de mês de safrinha.

**Aceite:** casos com entradas e janelas válidas produzem ocupação; casos incompletos mostram o campo a completar, sem contagem falsa de solo descoberto.

### F31 — Evidência agronômica das 28 culturas

1. Pesquisar espécie por espécie em publicações primárias e institucionais, começando pelos campos que afetam as telas: fixação de N, potencial de palhada, ciclo, temperatura, pH, Kc apenas como referência e classe radicular. Priorizar Embrapa e literatura científica rastreável; FAO-56 é referência metodológica para Kc, mas seus valores típicos exigem checagem de clima, manejo e fase antes de uso local.
2. Para cada valor, guardar trecho/página, URL, data de acesso, unidade, espécie, cultivar, local, sistema e status de verificação. Revisão agronômica independente aprova a aplicação no produto. Sem fonte comparável, classificar “não avaliado” ou “não aplicável”, explicitando por quê; não usar família botânica para presumir fixação.
3. Projetar somente registros aprovados no catálogo e no motor. Separar **potencial qualitativo de FBN** de fixação observada no talhão; não calcular kg de N nem ganho de produtividade.

**Aceite:** cada campo exposto tem fonte aplicável ou decisão formal de não exposição; nenhuma cultura mostra “dados em levantamento” se já há evidência válida para aquele campo. Cobertura e conflitos auditáveis por cultura.

### F32 — ZARC nacional por safra e cultura

1. Atualizar o importador da Tábua de Risco MAPA para a safra vigente e a base “Perene, Olerícola e Sem Safra”; validar schema, códigos IBGE, nomes/sinônimos, decêndios, manejo, tipo de solo/AD e grupo de ciclo. Comparar totais por UF/cultura com o arquivo oficial.
2. Distinguir ausência de município, ausência de cultura na safra, ausência de tabela por manejo, incompatibilidade de solo/ciclo e mês não indicado. Sem registro permanece “sem registro oficial”, nunca “inapto”.
3. Versionar fonte, data, checksum e diff de atualização; testar municípios de todas as UFs e culturas novas antes de publicar.

**Aceite:** todo registro oficial compatível do conjunto importado é consultável; para cada N/D restante há motivo ligado à tabela/safra exata.

### F33 — NDVI municipal

1. Reprocessar os 15 municípios sem série útil com um **novo ponto terrestre dentro da malha IBGE**, máscara de água/qualidade do MOD13Q1.061 e validação de inclusão geométrica. Registrar método, ponto, fonte, contagem de compósitos, cobertura, QA e checksum.
2. Comparar amostras com o produto NASA original e repetir a validação nacional. Se um município continuar sem pixel confiável, conservar N/D documentado; não copiar valor de município vizinho nem de um ponto de água.
3. Manter o resultado como contexto municipal histórico, sem inferir vigor, produtividade ou condição da fazenda.

**Aceite:** 5.571 municípios com resultado `available` **ou** motivo final verificável; meta de recuperar os 15, condicionada a observações válidas. Nenhum uso em decisão agronômica de talhão.

### F34 — Clima, solo e relevo

1. Para NASA POWER, medir cobertura por variável/mês, falha de serviço, sentinelas, período e compatibilidade da fixture; tentar novamente e manter cache verificado apenas para coordenada/período exatos. Persistir motivo específico para P, temperatura, ET₀ e balanço P−ET₀. Não produzir ETc, consumo ou necessidade de irrigação.
2. Para solo regional, auditar cobertura e proveniência do artefato SoilGrids; adquirir recortes via WCS ou outro canal oficial suportado, com profundidade, unidade e incerteza explícitas. Medição do produtor continua separada da estimativa regional.
3. Para relevo, auditar falhas de SRTM/OpenTopoData e preparar artefato nacional versionado quando a fonte permitir. Calcular apenas declividade/contexto; proteção efetiva e perda de solo exigem observações de manejo e outros fatores que o produto não possui.

**Aceite:** N/D de infraestrutura corrigível tem repetição/artefato verificável; falhas persistentes mostram variável e origem. Nenhum valor de grade é rotulado como medição do talhão.

### F35 — Fechamento, experiência e validação

1. Em cada cartão, trocar N/D genérico por estado preciso: aguardando entrada, fonte ausente, sem registro oficial, fonte insuficiente, não aplicável ou serviço indisponível. Mostrar ação possível sem sugerir que o produtor pode preencher um dado científico.
2. Rodar matriz de testes por cultura, município, safra e cenário; revisão agronômica dos registros novos; testes de contrato, proveniência, acessibilidade, mobile, lint, typecheck, unitários, E2E e build.
3. Publicar relatório final: cobertura por campo/cultura/UF, quantos N/D corrigidos, quantos irredutíveis e justificativa individual. Repetir na atualização de safra e dos artefatos NASA.

**Aceite final:** nenhum N/D sem explicação; nenhum dado inferido como medição; toda combinação suportada com fonte válida exibida corretamente; lacunas irredutíveis explicitadas e revisadas.

## Fontes oficiais verificadas para iniciar

- [MAPA, Tábua de Risco ZARC e CSV da safra 2026/27](https://dados.agricultura.gov.br/dataset/tabua-de-risco-zoneamento-agricola-de-risco-climatico) e [dicionário da Tábua](https://dados.agricultura.gov.br/dataset/6d3d141c-885e-41a4-ab7f-dc8ff323b96f/resource/bebb0ebb-bc75-460c-b900-a7a1ebd87bee/download/dicionario-de-dados-tabua-de-risco-04_24.pdf).
- [NASA POWER Daily API](https://power.larc.nasa.gov/docs/services/api/temporal/daily/); [NASA Earthdata MOD13Q1.061](https://doi.org/10.5067/MODIS/MOD13Q1.061); [guia de qualidade MOD13 v6.1](https://lpdaac.usgs.gov/documents/621/MOD13_User_Guide_V61.pdf).
- [ISRIC SoilGrids e canais de acesso](https://docs.isric.org/globaldata/soilgrids/index.html); a documentação informa que a API REST está pausada e aponta WCS para recortes.
- [Embrapa: fixação biológica de N](https://www.embrapa.br/pt/tema-fixacao-biologica-de-nitrogenio/perguntas-e-respostas); [FAO-56, coeficientes de cultura](https://www.fao.org/4/x0490e/x0490e0b.htm); [Embrapa: fatores da erosão hídrica](https://www.infoteca.cnptia.embrapa.br/infoteca/bitstream/doc/567796/1/bolpd63.pdf).


## Contrato histórico do produto

# FIELD SHIFT — Especificação de projeto para GPT Codex

> Versão 1.0 · 12/11/2026 · NASA Space Apps Challenge 2026 · MVP de 48 horas
> Status: especificação de implementação, **não** validação agronômica.

## 0. Produto e decisões inegociáveis

**Problema:** agricultores precisam comparar estratégias de rotação sob variações climáticas, limitações do solo e prioridades individuais.

**Produto:** web app gamificado, responsivo e bilíngue (pt-BR/en) para produtores no Brasil que recebe localização, de um a três cultivos recentes e dados opcionais do solo, consulta/sumariza dados históricos reais da NASA e compara **três estratégias de rotação** para os próximos 24 meses (incluindo linha de base), exibindo benefícios potenciais, limitações e evidências.

**Proposta de valor:** “Built for the world. Contextualized with Brazilian sources. Powered by NASA.”

**Regra geográfica (Brasil nacional):** toda coordenada brasileira é associada à malha municipal versionada do IBGE e cruzada com a Tábua de Risco ZARC da safra carregada. Somente uma cultura com registro no município identificado pode receber `regionally_contextualized`; ausência de registro permanece lacuna, nunca inadequação. `locally_validated` continua reservado a futura validação humana/campo rastreável. A coordenada não confirma propriedade, talhão nem uso agrícola do solo. A consulta climática global pode permanecer como diagnóstico técnico, mas não integra a promessa agronômica do produto.

**O que a aplicação NÃO faz:** previsão meteorológica, previsão precisa de produtividade, cálculo quantitativo de variação de NPK/SOC, prescrição agronômica, recomendação fitossanitária universal, previsão de preço, identificação da condição real de cada talhão por uma grade climática regional.

**Princípios:** dados NASA reais e rastreáveis; regras explícitas e testáveis; não inventar dados agronômicos; nenhuma variável ausente convertida em zero; incertezas visíveis; ranking comparativo ≠ probabilidade de sucesso; camadas climática e agronômica desacopladas.

## 1. Stack, arquitetura e configuração

- **Next.js App Router + TypeScript strict + React**; Tailwind CSS, shadcn/ui, Lucide, Recharts; Zod para entradas; Vitest para lógica e Playwright para fluxo E2E.
- **Sem banco de dados, login ou serviços com API key** no MVP. Persistir somente rascunho da sessão do navegador via `localStorage` com versionamento e botão “Limpar dados”. Não armazenar coordenadas em logs.
- **Backend mínimo** em `app/api/*` como proxy e orquestrador para NASA POWER; motor de recomendação como funções TypeScript puras (`lib/engine/*`) e serializáveis.
- **Deployment:** Vercel; URL pública HTTPS. Não depender de persistência em disco no servidor. Fixtures validadas no repositório e cache HTTP/Next para evitar chamadas repetidas; eventuais caches devem respeitar a infraestrutura do hosting.
- A primeira execução deve passar `npm run lint`, `npm run typecheck`, `npm run test`, `npm run build`. Incluir `.env.example` se necessário; preferir zero secrets.
- Não criar microserviços, workers, IA generativa, banco vetorial, autenticação, mapas GIS pesados nem arquitetura de plugins abstratos.

### Estrutura sugerida

```text
app/
  page.tsx                         # landing + CTA
  explore/page.tsx                 # wizard 5 passos
  results/page.tsx                 # comparação de rotações
  methodology/page.tsx             # ciência e limitações
  api/climate/route.ts             # NASA POWER ou fixture autenticada
  api/analyze/route.ts             # análise validada (opcional; pode ser client-side)
components/
  wizard/LocationStep.tsx
  wizard/HistoryStep.tsx
  wizard/SoilStep.tsx
  wizard/PrioritiesStep.tsx
  crops/CropCard.tsx
  crops/CropDetailsDialog.tsx
  results/RotationComparison.tsx
  results/RotationTimeline.tsx
  results/EvidenceList.tsx
lib/
  schema.ts                        # Zod + tipos
  catalog.ts                       # carregamento e validação de datasets
  climate/nasa-power.ts            # URL, fetch, parsing, checagem de lacunas
  climate/indicators.ts            # séries => indicadores climáticos
  engine/constraints.ts            # inviabilidade e desconhecido
  engine/candidates.ts             # estratégias candidatas regionais
  engine/score.ts                  # avaliação multicritério
  engine/explain.ts                # explicações vinculadas a regras
  i18n.ts
  provenance.ts
  region.ts                        # registro de pilotos
  storage.ts                       # rascunho versionado
  fixtures/*.test.ts
 data/
  crops.json                       # 10 culturas, campos desconhecidos = null
  regional-rules-rio-verde.json    # restrições regionais com citações
  nasa-power-rio-verde.json        # fixture NASA real, somente se coletada
  nasa-power-rio-verde.meta.json   # URL, período, data, unidades, SHA256
  soil-rio-verde.json              # opcional, somente se licitamente obtido
 docs/
  METHOD.md
  SOURCES.md
  VALIDATION.md
  DEMO_SCRIPT.md
  SPRINT_LOG.md
 tests/
  unit/
  e2e/
 public/sprites/                      # artes licenciadas/originais
 AGENTS.md
 README.md
```

## 2. Cadastro e interface

### Jornada principal

1. **Selecionar localização:** atalho “Exemplo: Rio Verde (GO)”, além de formulário de latitude/longitude para qualquer ponto brasileiro. Não usar geolocalização obrigatória; coordenadas válidas: lat [-90, 90], lon [-180, 180]. Coordenadas externas podem consultar clima como diagnóstico técnico, mas não iniciam a jornada regional brasileira.
2. **Histórico:** de 1 a 3 eventos anteriores `{cropId, startYearMonth, endYearMonth}` em ordem cronológica; ano/mês obrigatórios. O primeiro evento é obrigatório; eventos adicionais são opcionais e explícitos. Aceitar cultura não catalogada com `otherLabel`, mas marcar compatibilidade histórica como incompleta. Não confundir eventos com anos.
3. **Solo (opcional):** pH (0–14), areia/silte/argila (% somando ≈100, apenas quando todas informadas), carbono orgânico (g/kg), profundidade de amostragem e data. Origem `farmer_lab | regional_estimate | unknown`. Nenhum SOC/pH estimado deve ser rotulado como medição local. Entradas parciais são permitidas.
4. **Prioridades:** conservação de água, saúde do solo e adequação comercial/operacional. Usar pesos normalizados com presets “equilibrado”, “água”, “solo”, “operacional”; irrigação `rainfed | irrigated | unknown`; permitir restrição de culturas sem mercado local.
5. **Resultado:** 3 cenários exploratórios para horizonte de 24 meses: `A` continuidade, `B` foco em cobertura/solo, `C` contexto hídrico. C compara a mesma exposição NASA e não promete tolerância à seca, menor consumo ou melhor desempenho. Um único mês de plantio (1–12) é a janela climática comum. Sem ciclo verificável, exibir mês e duração desconhecida, sem inventar datas. Para cada cenário: indicadores qualitativos, justificativa, alertas, fontes, nível de evidência e lacunas.

   Quando houver perfil Kc verificado para a cultura, C e a comparação podem mostrar o pico Kc/fase ao lado da exposição NASA. Essa justaposição não calcula ETc, consumo ou irrigação, não torna estudos distintos numericamente comparáveis e não altera seleção de culturas.

### Baseline obrigatório

A linha de base é a **intenção de rotação atual do agricultor**. Se não informada, criar uma **hipótese editável** de continuação com base na sequência recente; rotular “Continuação presumida — confirmar”. Nunca apresentar as três safras passadas como se fossem automaticamente o plano futuro. Comparar alternativas sempre contra a mesma janela temporal de 24 meses.

### Design

- Estética pixel art **somente na camada visual**: sprites estáticos SVG/PNG originais/licenciados, cartões acessíveis e barras de status calculadas dinamicamente.
- Cartão resumido: sprite, nome, família, finalidade, consumo relativo de água **no cenário**, função na rotação, nível de evidência.
- Modal detalhado: parâmetros, fonte, unidade, janelas, compatibilidade local e `unknown` quando não houver dado.
- Comparação: três colunas (desktop), cartões empilhados (mobile), timeline dos dois anos, barras individuais (sem esconder trade-offs em nota única), botão “Por que?”.
- NASA Insight: ligar uma observação histórica mensal a regras térmicas documentadas e aos estados A/B/C. Quando o sinal sair da faixa documentada, declarar concretamente qual mês e hipótese ficam sob atenção, com valor, faixa, regra e fontes. Se não houver contraste ou evidência suficiente, declarar isso explicitamente. A exploração de outro mês nunca troca culturas, prioridades ou dados salvos; precipitação histórica nunca vira demanda hídrica.
- Atlas NASA: permitir limite exploratório desenhado pelo usuário, sem tratá-lo como propriedade/talhão verificado, e camada visual SMAP L4 via NASA EOSDIS GIBS com data, resolução, legenda e metadados explícitos. O polígono integra o contrato de análise como contexto espacial, área aproximada e interpretação frente à célula nominal SMAP de 9 km. O raster visual não gera números; série histórica zonal SMAP só pode ser utilizada após pré-processamento autenticado Earthdata com proveniência.
- Laboratório: avaliar cada slot com as mesmas regras puras do resultado, comparar família somente com o predecessor imediato e manter lacunas como `unknown`. Toda edição mostra delta antes/depois, lacunas persistentes, ação de desfazer e acesso à evidência filtrada; não classificar mudanças como melhora/piora.
- Centro de Evidências: um manifesto estruturado e compacto reúne camadas NASA, produtor, catálogo e contexto regional, claims rastreáveis, lacunas e limites. Evitar badges repetidos; contagens de fontes/lacunas não são notas de confiança.
- Legendas que separem claramente **observação NASA**, **estimativa de solo** e **inferência baseada em regras**.
- `pt-BR` padrão, troca para `en`, sem textos hardcoded fora do dicionário; WCAG básico, navegação teclado, loading/empty/error states, reduced motion.

## 3. Catálogo agronômico e fontes

**12 espécies catalogadas; 8 P0 no gerador Brasil 2:**

| ID | Espécie | Nome comum | Prioridade |
|---|---|---|---|
| `soybean` | Glycine max | soja | P0 |
| `maize` | Zea mays | milho | P0 |
| `sorghum` | Sorghum bicolor | sorgo granífero | P0 |
| `sunflower` | Helianthus annuus | girassol | P0 |
| `cowpea` | Vigna unguiculata | feijão-caupi | P0 |
| `common_bean` | Phaseolus vulgaris | feijão-comum | P0 |
| `upland_rice` | Oryza sativa | arroz de terras altas | P0 |
| `pearl_millet` | Cenchrus americanus (sin. Pennisetum glaucum) | milheto | deferred |
| `ruziziensis` | Urochloa ruziziensis | braquiária-ruziziensis | P0 |
| `sunn_hemp` | Crotalaria juncea | crotalária-júncea | deferred |
| `cotton` | Gossypium hirsutum | algodão | P1 |
| `pigeon_pea` | Cajanus cajan | feijão-guandu | P1 |

**Cada registro:** `id`, `commonNames`, `scientificName`, `family`, `purposes[]`, `commercial`, `cycleDaysRange`, `idealTempC`, `viableTempC`, `soilPhRange`, `kcStages`, `residuePotential`, `nitrogenFixationPotential`, `rootingClass`, `regionalWindows[]`, `knownRisks[]`, `sourceRefs[]`, `parameterStatus` (`verified | provisional | missing`). Propriedades agronômicas com valores não disponíveis devem ficar `null` e ter fonte ausente, não defaults de conveniência. Não atribuir `Kc`, tolerância ou calendário por dedução de LLM sem documento científico verificável. Resolver sinônimos científicos via nomes estáveis.

**Para P0:** oito culturas: soja, milho, sorgo granífero, girassol, feijão-caupi, feijão-comum, arroz de terras altas e *Urochloa ruziziensis*. Arroz de terras altas não representa arroz irrigado. PAM é somente observação estatística municipal; seus agregados “arroz em casca” e “feijão em grão” não distinguem sistemas ou espécies e nunca alteram seleção, compatibilidade ou nível de evidência. Milheto e crotalária-júncea permanecem fora do gerador. **Para P1:** algodão e guandu permanecem informativos.

**Solo:** `SoilProfile` com pH, areia/silte/argila e SOC opcionais + `origin`, `depthCm`, `observedAt`, `sourceRef`. A API REST SoilGrids está pausada; dados regionais são arquivos pré-processados **somente quando realmente obtidos**, com licença CC BY 4.0 e metadados; se não, usar apenas preenchimento manual e `unknown`. Nunca inventar dados regionais.

## 4. Dados da NASA — contrato técnico

Documentação: https://power.larc.nasa.gov/docs/services/api/temporal/daily/

**Endpoint:** `https://power.larc.nasa.gov/api/temporal/daily/point`

**Consulta padrão (servidor):** `community=AG`, `format=JSON`, `time-standard=UTC`, `start=20110101`, `end=20251231`, `latitude`, `longitude`, `parameters=T2M,T2M_MAX,T2M_MIN,PRECTOTCORR,RH2M,WS2M,ALLSKY_SFC_SW_DWN,IMERG_PRECTOT,GWETROOT`. Os dois últimos acrescentam distribuição histórica da chuva GPM IMERG e contexto relativo modelado da zona radicular; ausência degrada somente esses indicadores para `unknown`. Escolha de período: 15 anos completos, nunca misturar 2026 incompleto com anos completos.

**Resposta normalizada:** lista diária `{date, tmeanC, tmaxC, tminC, precipMm, rhPct, windMps, solarMjM2Day, imergPrecipMm, rootZoneWetness}` com nulos explícitos; `{source:'NASA_POWER', requestedCoordinates, period, fetchedAt, rawParameterNames, sourceUrl, timezone:'UTC', coveragePct, missingDays}`. `rootZoneWetness` é índice relativo de grade modelada, não umidade volumétrica nem medição do talhão. Converter unidade de radiação **somente após verificar metadados da resposta**.

**Normalização e qualidade:** rejeitar lat/lon inválidas, rejeitar `-999`/sentinelas/nulos, valores fora de faixa física plausível e cobertura insuficiente; preservar dias ausentes como `null`; gerar percentis somente sobre períodos comparáveis. Cobertura mínima sugerida como regra de engenharia: pelo menos **80% dos dias válidos da variável na janela analisada**; rotular esse limiar como convenção de MVP, não padrão NASA.

**Indicadores:** climatologia mensal por mediana e faixas históricas; chuva acumulada por janela; frequência de períodos secos sob limiar documentado; dias acima de temperatura crítica por cultura/fase quando existir referência; distribuição histórica em anos equivalentes (sem previsão). Não declarar que o valor de grade é dado de talhão.

**Cache/fallback:** endpoint ao vivo com timeout e mensagens claras; cache de chamadas idênticas; script `scripts/fetch-nasa-fixture.ts` para baixar **dados reais** antecipadamente para o piloto, gerar JSON e sidecar com URL, timestamp e SHA-256. Se NASA estiver indisponível: usar fixture **somente na coordenada/período compatíveis** e exibir “Dados NASA históricos em cache (capturados em DATA)”; sem fixture verificada => erro recuperável e **nunca** usar séries simuladas como NASA. Não usar fixtures do piloto para outra coordenada.

## 5. Motor agronômico — regras e rastreabilidade

### Estrutura de cada decisão

1. **`validateInputs`** via Zod.
2. **`evaluateConstraints`**: calendário regional, duração do ciclo, compatibilidade térmica, incompatibilidade grave de pH quando comprovada, água/irrigação, equipamento/mercado e proibições documentadas. Estados `pass | warn | fail | unknown`. `unknown` reduz certeza e pode bloquear recomendação se afetar regra crítica; nunca transformar desconhecido em `pass`.
3. **`generateCandidates`**: templates regionais (incluindo consórcios predefinidos quando validados) para 24 meses; **não** combinar culturas livremente. Respeitar ordem e início/fim dos eventos, impedir sobreposições não declaradas, diferenciar consórcio e sucessão; incluir baseline confirmado/presumido.
4. **`computeMetrics`**: adequação térmica, risco hídrico histórico, cobertura potencial, diversificação funcional, possíveis alertas de nutrientes/fitossanidade e adequação operacional. Sempre retornar fonte da regra e tipo de evidência.
5. **`rankCandidates`**: normalizar somente métricas com comparabilidade e boa fundamentação; pesos do produtor; não somar métricas desconhecidas fingindo 0. Reponderar pesos presentes **e avisar**; não ranquear se informação essencial insuficiente. Notas 0–100 são **heurísticas relativas**, não estimativas físicas de produtividade, risco probabilístico ou saúde do solo.
6. **`explain`**: para cada benefício e risco: frase, `ruleId`, `inputsUsed`, `sourceRefs[]`, `certainty` (high/medium/low) e `missingData[]`.

### Água (escopo matemático)

Se houver ET₀ diário calculado de maneira válida/documentada e coeficientes Kc por fase verificados: `ETc(day) = Kc(day) × ET0(day)` (FAO-56). Não presumir ET₀ simplesmente porque há temperatura e chuva; implementá-lo apenas com equação e dados/unidades documentados, testes contra referência. Se não pronto, usar indicador comparativo **precipitação histórica na janela versus exigência hídrica publicada** e chamá-lo “triagem hídrica”, não “necessidade de irrigação”.

A primeira entrega *não* estima mudança exata de NPK, carbono, rendimento, economia em dinheiro ou erradicação de pragas.

### Exemplo de contrato de resultado

```ts
export interface RotationResult {
  id: 'A' | 'B' | 'C';
  titleKey: string;
  baseline: boolean;
  baselineAssumed: boolean;
  horizonMonths: 24;
  timeline: Array<{
    cropIds: string[];
    startYearMonth: string;
    endYearMonth: string;
    mode: 'single' | 'intercrop' | 'cover';
  }>;
  feasibility: 'pass' | 'warn' | 'fail' | 'unknown';
  score: number | null;
  metrics: Array<{
    id: string;
    value: number | null;
    unit?: string;
    labelKey: string;
    relative: boolean;
    evidenceRefs: string[];
  }>;
  explanations: Array<{
    kind: 'benefit' | 'risk' | 'limitation';
    messageKey: string;
    ruleId: string;
    sourceRefs: string[];
    certainty: 'high' | 'medium' | 'low';
  }>;
  missingData: string[];
}
```

**Regras exemplares** (codificar somente se há referência/região): calendário fora da janela => `fail/warn`; cultura de cobertura em período com risco de seca => apresentar simultaneamente possível proteção e consumo de água; fixação biológica N => mecanismo potencial, nunca “+N kg/ha”; família repetida => diversidade baixa, **não** diagnosticar patógeno específico; ausência de análise de solo => não afirmar deficiência ou reposição quantitativa.

## 6. Contratos de API

- `GET /api/climate?lat=<n>&lon=<n>` → `{status:'ok', origin:'live'|'verified_fixture', climateSummary, provenance, warnings}`; `400` entrada inválida, `503` NASA indisponível sem fallback autorizado. Implementar cache e limites básicos de requisições.
- `POST /api/analyze` com `{location, lastThreeCrops, futureBaseline?, soil?, priorities, irrigation}` → `{scope:'brazil_regional_context'|'global_climate_only', strategies, climateSummary, warnings, provenance}`; `422` campos inconsistentes. A função pura do motor deve poder ser usada sem API para testes.
- `GET /api/catalog` (opcional; ou import direto) → espécies e `parameterStatus`.
- Todos os erros com código legível, mensagem traduzível e sem expor stack trace ou dados privados.

## 7. Sprints e critérios de aceite (48 horas)

| Sprint | Janela | Objetivo e entregáveis | Critérios de aceite |
|---|---:|---|---|
| **S0 — Foundation** | 0–4 h | Scaffold, lint/typecheck/test/build, tokens de design, layout, AGENTS.md, schemas, README, mock navigation | Página inicial e wizard renderizam; comandos verdes; tipos sem `any` desnecessário |
| **S1 — NASA & provenance** | 4–12 h | Adaptador POWER, normalização, QA, fixture real do piloto + metadata, endpoint, indicadores | NASA usada de fato; 3 testes de parsing/ausências; fallback nunca usa fixture em outro local |
| **S2 — Catálogo & entrada** | 12–20 h | 10 fichas, 6 P0 priorizadas, 2 P1 exploratórias, wizard 5 passos, validação, solo opcional, presets de prioridade, rascunho | Formulário completo funciona no celular; entradas inválidas bloqueadas; dados ausentes preservados |
| **S3 — Engine** | 20–32 h | Baseline explícita/editável, 3 estratégias, filtros, ranking, explicações e `unknown` | 3 casos de validação agronômica; riscos e fontes por estratégia; fora do piloto sem recomendação regional |
| **S4 — Pixel art & polish** | 32–40 h | Sprites, CropCards, modal técnico, timeline, comparação, i18n, mobile/a11y | Status reais computados, sem números falsos; navegação teclado; visual pronto para demo |
| **S5 — Validation & ship** | 40–48 h | Testes unit/E2E, build, deploy, README, metodologia, ciência, fontes e roteiro de demo | Demo ponta a ponta sem incidentes críticos; URL pública; documentos e limites declarados |

### Gates (não seguir adiante sem estes pontos)

- **Gate A ao fim S1:** acesso a NASA real + uma fixture verificada para Rio Verde. Se indisponível, documentar bloqueio e priorizar análise manual com erro honesto; **não fabricar o dado**.
- **Gate B ao fim S3:** usuário compara baseline e duas opções defensáveis **ou** vê indisponibilidade justificada. Ranking sempre contém explicações e fontes.
- **Gate C ao fim S5:** fluxo funciona em navegador limpo, sem ambiente local e sem secrets.

### Critérios de corte se atrasar

1. Cortar mapa interativo (coordenadas continuam).
2. Cortar animações e ícones secundários (manter cards legíveis).
3. Cortar algodão/guandu das recomendações (manter catálogo).
4. Cortar ET₀ se não validado (manter triagem climática explícita).
5. Cortar segundo idioma **apenas** se o fluxo científico já estiver estável; manter nomes dos campos centralizados para tradução posterior.
6. **Nunca cortar** uso real de dados NASA, comparação de rotações, explicações, riscos, fontes e honestidade sobre incerteza.

## 8. Plano de testes (mínimo)

**Unitários:**
1. Coordenadas inválidas => `400`.
2. Resposta NASA com `-999`, `null` ou data faltante => ausente, não zero.
3. Agregação de chuvas usa apenas dias válidos e registra cobertura.
4. Latitude diferente da fixture não usa fixture regional.
5. Solo parcial é aceito e mantém `origin`/unidades.
6. Calendário fora da janela produz falha/alerta com evidência.
7. Peso do produtor muda ranking em um conjunto **sintético de testes**, sem atribuir valores fictícios às culturas reais.
8. Estrategia com métrica crítica desconhecida não recebe falso `100`.
9. Baseline presumida sempre tem marcador e pode ser alterada.
10. Exposição de risco hídrico de cultura de cobertura não desaparece pela vantagem de biomassa.
11. Sequências sobrepostas só são aceitas quando explicitamente definidas como consórcio.
12. Renderização bilíngue preserva unidades e labels.

**E2E:** (a) piloto Rio Verde -> histórico -> solo desconhecido -> prioridade água -> três estratégias e fontes; (b) coordenadas fora do piloto -> dados climáticos e aviso de indisponibilidade regional; (c) falha de API -> fallback verificado com indicação, ou erro honesto.

**Validação científica manual:** três cenários documentados: maior exposição à seca; repetição de culturas; trade-off cobertura × água. Revisar com fonte e, se possível, especialista local. Não dizer “validado em campo” sem validação real.

## 9. Definição de pronto (DoD) e demonstração

- Implementação e testes ligados a requisitos; sem botões inertes, placeholders disfarçados de resultado, ou saídas com dados inventados.
- Pelo menos um fluxo com NASA real e metadados exibidos; linha de base + duas alternativas interpretáveis (ou limitação explícita onde inviável); 8 cartas principais; design responsivo.
- Toda estimativa separada de observação, unidades corretas, datas/períodos informados, método e fontes acessíveis.
- `README.md` com execução/deploy, arquitetura, escopo, limitações, dados, licenças, decisões de design; `METHOD.md` com fórmulas/pesos/limiares; `SOURCES.md` com URLs; `VALIDATION.md` com cenários; `DEMO_SCRIPT.md` com apresentação de 2–3 minutos.

**Roteiro de demo (2–3 minutos):** abrir um município brasileiro (Rio Verde é exemplo reproduzível) → inserir histórico soja/milho/soja (datas plausíveis e explicitamente de exemplo) → solo opcional → alternar objetivo água/solo → comparar linha de base + alternativas → abrir “Por quê?” → mostrar NASA POWER e data do dado → finalizar com cobertura Brasil, evidências por município e limites locais.

## 10. Instruções obrigatórias para o GPT Codex

1. Ler `PROJECT_SPEC.md` e `AGENTS.md` antes de editar.
2. Implementar **um sprint por vez**; não iniciar o seguinte antes de testes e commit.
3. Antes de escrever código: listar arquivos-alvo, suposições, riscos, tarefas; não interromper a implementação por detalhes já resolvidos nesta spec.
4. Priorizar funções puras e tipos fortes; contratos Zod; desacoplar dados NASA, regras de cultura, UI e pontuação.
5. **Não preencher parâmetros agronômicos ausentes com estimativas próprias**. Pesquisar fonte original e guardar metadados ou deixar `null`, com comportamento de degradação honesto.
6. Se utilizar modo demo, indicar claramente data e fonte do fixture, jamais rótulo “ao vivo”.
7. Não alterar prioridades/escopo sem registrar `docs/DECISIONS.md`.
8. Ao terminar cada sprint: executar lint, typecheck, testes e build, reportar o que passou, o que falhou, pendências, cobertura e arquivos alterados; criar commit `sprint-N: ...` quando Git estiver disponível.
9. Se uma dependência externa estiver indisponível, implementar fallback explícito ou estado de erro, **nunca simular silenciosamente**.
10. Evitar arquitetura excessiva; deixar app pronto para demonstração antes de polimento.

## 11. Referências técnicas verificadas

1. NASA Space Apps Challenge 2026 — Field Shift: https://www.spaceappschallenge.org/2026/challenges/field-shift-adapting-farms-with-nasa-data/
2. NASA POWER Daily API: https://power.larc.nasa.gov/docs/services/api/temporal/daily/
3. SoilGrids data e indisponibilidade da API: https://docs.isric.org/globaldata/soilgrids/index.html
4. SoilGrids propriedades, unidades e profundidades: https://docs.isric.org/globaldata/soilgrids/SoilGrids_faqs_01.html
5. FAO-56, cálculo de evapotranspiração da cultura: https://www.fao.org/4/X0490E/x0490e0a.htm
6. FAO-56, coeficientes Kc: https://www.fao.org/4/X0490E/x0490e0b.htm

**Uso das referências:** documentos de arquitetura e método devem citar URL e data de acesso. Fontes agronômicas específicas para cada parâmetro ainda precisam ser preenchidas e verificadas pelo sprint S2. A disponibilidade de uma espécie no catálogo **não** prova sua aptidão em Rio Verde.


## Histórico de execução

# Sprint log

## UX1 — Fluxo e usabilidade (revisão P0–P2)

Status: complete — implementa a revisão de UX de 2026-12-03 (P0 a P2).

Implemented (P0): o progresso do chat passou a ter 5 etapas derivadas de uma única lista (`PROGRESS_STAGES`), eliminando “6/4”; títulos de cenário não repetem mais “Cenário A. Cenário A —”; “Ajustar plano” mostra o município (rótulo salvo ou consulta IBGE reversa) em vez de coordenadas; `/results?demo=brasil` abre o exemplo de Rio Verde num navegador sem rascunho e o selo de demonstração só aparece quando o rascunho é o exemplo sem alterações; o exemplo pede confirmação antes de substituir um rascunho do produtor; Ajustes, Demo guiada, Estaca e Metodologia ficam acessíveis pelo rodapé e Ajustes também pelo menu móvel.

Implemented (P1): a comparação começa com “Resumo em três linhas” por cenário (o que muda, principal cuidado, o que falta saber), derivado apenas do motor (`lib/engine/decision-summary.ts`); ausência de cuidado é mostrada como “nada registrado — não significa risco zero”, e planos vazios aparecem como N/D, não como iguais. Quando as culturas aceitas cobrem menos de duas famílias, ou B e C saem iguais a A, um aviso explica que falta entrada/evidência e leva a “Minhas culturas”; nenhuma cultura não aceita é inserida. Entradas duplicadas foram reduzidas: uma troca simples/avançada, um “Ajustar plano” por cenário. O painel da fazenda tem uma ação principal (“Comparar caminhos de rotação”) e separa “Agora e próximos dias” (Open-Meteo/NOAA, previsão) de “Histórico e contexto do lugar” (NASA POWER e dados do produtor). O chat não tem mais a tela de escolha texto/áudio: o microfone fica no campo; “Continuar” exige seleção e “Nenhuma destas” é explícito.

Implemented (P2): o Laboratório saiu da navegação principal e virou a gaveta “Ajustar plano” sobre a comparação (`/results?plano=ajustar`, `<dialog>` nativo modal com foco preso, Esc/fechar devolvendo o foco; `/lab` redireciona para ela); “Salvar e voltar à comparação” fecha a gaveta e recalcula; “slot” e “culturas P0” foram trocados por safra/safrinha e “culturas do catálogo”. Salvar o histórico leva de volta à comparação. A Estaca saiu da home para `/estaca` (cartão curto na home). O `<html lang>` é `pt-BR` no servidor e o idioma salvo é aplicado pelo script de inicialização antes da hidratação. O idioma salvo é lido com `useSyncExternalStore` (servidor e hidratação usam pt-BR), eliminando o aviso de hidratação em inglês. Textos: o dicionário de cópia (`lib/i18n.ts`) recebeu os textos novos e todos os pares bilíngues inline (`en ? '…' : '…'`, `pick/t/copy(locale, pt, en)`, objetos e listas paralelos) migraram por codemod para `lib/ui-text.ts` (~1.570 chaves pt/en, acesso tipado `ui(chave, en, valores)`); restam fora apenas códigos de idioma/formatação, prompts do Gemini e tabelas por módulo já separadas por idioma. `tests/unit/ui-text.test.ts` impede a volta de pares inline.

Evidence (2026-12-03): `npm run typecheck`, `npm run lint`, `npm run test` (553 unit tests, incl. `tests/unit/ux-flow.test.ts` e `tests/unit/ui-text.test.ts`) e `npm run build` passaram. Playwright em porta isolada (a 3000 estava ocupada por outro app local): 27/27; os 6 testes antigos de `/explore`, legenda da cena e status N/D foram reescritos para a jornada atual (`/farm`, demo guiada com nova tentativa, gaveta do plano). Inspeção visual em 390 px e 1440 px do chat completo, painel, comparação (demo e fazenda só-milho), ajuste do plano, home e estaca.

Limitations / next: as chaves de `lib/ui-text.ts` foram geradas automaticamente (escopo do arquivo + palavras do texto em inglês) e podem ser renomeadas/agrupadas com calma; textos de dados do motor e do catálogo continuam nas fontes de dados; o motor ainda usa “slot” em alguns textos gerados; estados N/D com ação (F35) seguem pendentes.


## Jornada leiga F12 — entrada única, progresso e contato por áudio

Status: complete — a jornada de primeira utilização agora começa pela análise da fazenda, expõe seus quatro passos e permite escolher texto ou áudio ao falar com João.

Implemented: a página inicial passou a ter um único caminho: `Analisar minha fazenda`, que abre a conversa com João. A demonstração Brasil e a escolha prévia de ponto no mapa não aparecem nessa tela. O idioma inicial foi alinhado ao contrato do produto: `pt-BR`, mantendo a troca para inglês.

Implemented: antes de responder ao João, o produtor escolhe `Continuar no chat` ou `Mandar mensagem de áudio`. No modo de áudio, o microfone usa reconhecimento de voz do navegador, coloca a transcrição no campo para revisão e nunca envia a mensagem automaticamente ou armazena gravação. O cadastro mostra `Sua análise em 4 passos` com a etapa atual, incluindo a revisão final. Navegadores sem reconhecimento exibem um aviso e preservam o chat escrito.

Reliability: o leitor de página passou a aplicar imediatamente o novo idioma após a troca; a comparação de resultados preserva os cenários quando uma resposta de clima indisponível não contém séries mensais ou sistemas de cultivo opcionais.

Evidence (2026-11-15): inspeção visual desktop da escolha de contato; Playwright simulou reconhecimento de voz pt-BR/en-US, comprovando microfone → texto no campo sem autoenvio. `npm run lint`, `npm run typecheck`, `npm run test` (422 unit tests), `npm run build` e `npm run test:e2e` (26 Playwright tests) passaram.

Limitations: áudio depende de `SpeechRecognition`/`webkitSpeechRecognition`, da permissão do dispositivo e, em alguns navegadores, de serviços de reconhecimento do próprio navegador. O produto não recebe ou guarda o arquivo de áudio; somente o texto revisado entra na conversa.

Improvement (2026-11-15): o fluxo de cadastro de fazenda foi retirado da jornada pública. João oferece apenas abrir a análise ou corrigir respostas; a rota histórica `/cadastro` redireciona para a conversa. Antes de avançar, João explica que a próxima tela compara três caminhos de rotação, mostra mudanças, principal cuidado e lacunas, sem prometer recomendação de plantio.

Improvement (2026-11-15): o cabeçalho agora usa somente play e stop no leitor de página, sem controle de velocidade, pausa ou reinício; ambos os botões são compactos, têm rótulo acessível e tooltip. O seletor de idioma foi reduzido visualmente sem perder seu alvo clicável. A home resume o propósito do Plantaê em linguagem direta: comparar caminhos de rotação a partir do cultivo declarado e do clima histórico regional.

Next: simplificar o primeiro resumo da comparação em uma decisão curta antes dos detalhes técnicos, mantendo incertezas e evidências acessíveis.

## README do pitch e arquitetura de decisão

Status: complete — narrativa do projeto, equipe SilkNASA, fluxos Mermaid, bases de dados e proposta de valor documentados.

Implemented: o README agora parte do pitch de 30 segundos do Plantaê e explica jornada do agricultor, fluxo decisório A/B/C, seis eixos de trade-off, níveis de evidência, arquitetura, rotas, execução, deploy e limites científicos. Uma tabela mostra como cada base NASA, brasileira, meteorológica e declarada é usada e o que agrega ao produtor. A foto da equipe SilkNASA e o vídeo de montagem do protótipo IoT foram adicionados como assets versionados.

Implemented: o IoT é descrito como solução solar de baixo custo para coleta direta de umidade do solo, chuva e temperatura, complementando limitações espaciais dos satélites e apoiando o pilar de acesso universal a dados. O texto distingue a visão do protótipo da implementação atual: suas medições ainda não alimentam automaticamente o motor.

Evidence (2026-11-15): foto PNG e vídeo MP4 foram verificados como assets não vazios; `git diff --check`, `npm run lint`, `npm run typecheck`, 401 testes unitários e `npm run build` passaram.

Limitations: o vídeo demonstra montagem física, não integração de telemetria, calibração, precisão, durabilidade ou validação de campo. Nenhuma dessas propriedades é inferida no README.

Improvement (2026-11-15): todo o README foi convertido para inglês, incluindo títulos, texto, tabelas, rótulos dos cinco diagramas Mermaid, descrições da equipe e do IoT, rotas, instruções de execução, limites e documentação relacionada. Nomes próprios de rotas em português foram preservados porque correspondem às URLs reais.

## Verificação dos botões do explorador

Status: complete — seleção de local, abas Dados/João, confirmação no chat e nova tentativa de clima verificadas no navegador.

Implemented: o merge passou a abrir o João como painel inicial do explorador, mantendo a aba de dados acessível. A regressão cobre Rio Verde oferecido ao João, confirmação “Sim, é aqui” e avanço para a cultura. Os testes de dados agora acionam explicitamente a aba “Dados”, limitam as asserções ao painel visível e clicam em “Tentar novamente”, comprovando uma nova requisição climática em vez de apenas verificar a presença do botão.

Evidence (2026-11-15): o fluxo Rio Verde → João passou duas vezes isoladamente. `npm run lint`, `npm run typecheck`, 341 testes unitários, os 27 testes Playwright e `npm run build` passaram; a suíte de navegador confirma os controles do explorador, voz, leitura, navegação, formulários, laboratório e resultados.

Limitations: serviços externos ainda podem falhar; nesses casos a interface mantém o erro e o botão de nova tentativa, sem fabricar valores climáticos.

## Voz bilíngue e leitor acessível

Status: complete — ditado no chat do João e leitura em voz alta do conteúdo principal.

Implemented: o campo de conversa ao lado do mapa ganhou botão de microfone quando `SpeechRecognition` ou `webkitSpeechRecognition` está disponível. O idioma acompanha a interface (`pt-BR` / `en-US`), a transcrição apenas preenche o campo para revisão e nunca é enviada automaticamente. Escuta, permissão negada, silêncio, ausência de microfone e falha de rede têm estados acessíveis e bilíngues; a captura para ao trocar idioma ou desmontar o chat.

Implemented: o cabeçalho ganhou leitor de página reutilizável via `speechSynthesis`, com iniciar, pausar, continuar, recomeçar, parar e velocidade. O leitor usa voz compatível com o idioma, divide textos longos, destaca e rola até o bloco atual, respeita movimento reduzido e para ao navegar/desmontar ou trocar idioma. `/results3` marca cabeçalho, seis blocos e próximos passos na ordem de leitura; outras páginas usam o conteúdo de `main` como fallback. Navegadores sem suporte mantêm toda digitação, leitura visual e compatibilidade com leitores de tela, sem mostrar controles inoperantes.

Evidence (2026-11-15): testes unitários cobrem idioma, detecção padrão/prefixada, mensagens de erro, divisão de texto e cópia acessível. Playwright Chromium validou ditado pt/en sem envio automático e leitura pt/en com destaque e parada. `npm run lint`, `npm run typecheck`, `npm run test` (321 testes) e `npm run build` passaram.

Limitations: disponibilidade e qualidade das vozes dependem do navegador/sistema. Alguns navegadores processam reconhecimento remotamente; o Field Shift não recebe nem persiste o áudio. Firefox Android e navegadores antigos podem mostrar somente entrada digitada.

## /results3 — explicação dos resultados reais com Gemini 3.5 Flash-Lite

Status: complete — a página deixou de usar fazenda, clima, solo, relevo e cenários mockados.

Implemented: `/results3` agora executa o mesmo `/api/analyze` do resultado principal, reaproveita o último resultado local somente quando a análise ao vivo falha e monta seis blocos com `AnalysisResult` real: cenários A/B/C, chuva e temperatura NASA POWER, balanço mensal precipitação menos ET0, solo informado/estimado, histórico/cenários e relevo NASA SRTM. Valores ausentes permanecem `N/D`; meses sem balanço completo não viram zero.

Implemented: `POST /api/explain-farm` usa `gemini-3.5-flash-lite` pela API REST oficial com `GEMINI_API_KEY` somente no servidor. O contexto enviado é um recorte Zod limitado dos resultados; a resposta JSON também é validada por Zod e exige seis seções curtas, até duas observações e uma limitação por tema. O prompt proíbe inventar medidas, diagnóstico, recomendação, previsão, produtividade, irrigação ou benefício. Sem chave, timeout, erro ou resposta inválida, a interface mantém explicações determinísticas e identifica o fallback.

Evidence (2026-11-15): `npm run lint`, `npm run typecheck`, `npm run test` (316 unit tests) e `npm run build` passaram. Seis testes cobrem as seis seções, preservação de desconhecidos, rejeição de saída incompleta, linguagem hídrica enganosa, ET0 sem explicação, histórico tratado como plano e fallback da rota sem chave. A rota dinâmica `/api/explain-farm` aparece no build.

Limitations / next: a chamada autenticada foi validada localmente; o ambiente publicado também precisa de `GEMINI_API_KEY` configurada no servidor/Vercel. Texto gerado é apoio de leitura e não substitui números, fontes, metodologia, assistência técnica ou observação do talhão.

Improvement (2026-11-15): com a chave configurada, a rota foi testada de ponta a ponta contra o Gemini real. O prompt agora prioriza linguagem cotidiana, converte números de mês em nomes, explica ET0 na primeira menção, trata `history` somente como passado e esclarece solo, clima e relevo regionais. A entrada de relevo foi renomeada para evitar confusão entre amostras inclinadas e focos de calor. A validação semântica rejeita diagnóstico hídrico, indicação de irrigação, cultivo passado apresentado como plano e uso de “saldo” sem contexto; saída rejeitada usa o fallback curto. O reteste final retornou `origin: gemini`, seis seções claras e nenhuma dessas ambiguidades.

## Soil Brazil SQ4 — resumo de solo em 30 segundos

Status: complete — quatro indicadores essenciais e detalhes sob demanda.

Implemented: Results now presents exactly four regional indicators — texture, pH in water, organic carbon and root-zone wetness — through a pure presentation adapter. Missing SoilGrids properties remain `N/D`; an available NASA moisture snapshot can still be shown independently when the static profile is missing.

Implemented: source, method, depth, reference point, sand/silt/clay, CEC, bulk density, water retention, NASA period, percentile, climatology and limitations remain available in an accessible disclosure. The home page now exposes the existing `Ver demonstração Brasil` action, so the hackathon flow reaches the preloaded Rio Verde analysis without manual entry.

Evidence (2026-11-14): `npm run lint`, `npm run typecheck`, `npm run test` (231 unit tests), and `npm run build` passed. The focused mobile Playwright flow passed, covering menu operation, one-click Brazil demo, all four summary indicators and the technical-details disclosure.

Limitations: all regional values remain modelled context, not field measurements. The summary does not calculate fertiliser, liming, ETc, irrigation need, crop water use, yield or forecasts; local laboratory evidence remains separate and primary.

## Soil Brazil SQ3 — contrato automático unificado

Status: complete — composição server-side única para solo estático e umidade.

Implemented: replaced the two independent API fields with `soilContext`, containing `staticProfile` and `moistureSnapshot` under one municipality and status (`available`, `partial`, or `unavailable`). The resolver rejects any cross-artifact municipality mismatch and runs automatically from the analysis coordinates without producer soil input or runtime data downloads.

Evidence (2026-11-14): `npm run lint`, `npm run typecheck`, `npm run test` (229 unit tests), and `npm run build` passed. Tests cover complete Rio Verde context, partial São Paulo context, outside-Brazil behavior, municipal identity consistency and API serialization.

Limitations / next: the contract exposes evidence; it does not insert regional estimates into farmer laboratory fields or crop constraints. SQ4 reduces presentation to four demo indicators and moves technical detail/provenance behind an accessible disclosure.

## Soil Brazil SQ2 — umidade radicular NASA pré-processada

Status: complete — climatologia e último mês válido para 5.571 municípios.

Implemented: added a reproducible offline NASA POWER Monthly Regional builder using `GWETROOT` over 25 cached 10° Brazilian tiles. The 1.8 MB artifact stores monthly 2015–2025 medians, the latest valid value through the build year, same-calendar-month percentile, native grid coordinate, request URLs and SHA-256 hashes. Coverage is 5,571/5,571 municipalities.

Implemented: `/api/analyze` now attaches the dated moisture context without a runtime NASA call. The automatic Results soil panel shows SoilGrids retention separately from NASA relative root-zone wetness, month/year and historical percentile. Labels explicitly reject volumetric field-moisture, sensor, forecast, ETc, crop-water-use, irrigation-need and yield interpretations.

Evidence (2026-11-14): `npm run lint`, `npm run typecheck`, `npm run test` (226 unit tests), and `npm run build` passed. Tests verify national coverage, bounded 12-month climatology, dated Rio Verde context, outside-Brazil unknown behavior and API composition.

Limitations: `GWETROOT` is a modelled regional relative index on the NASA POWER meteorology grid; it is not SMAP field moisture or a current farm measurement. Latest period varies by grid cell and is shown explicitly. No scenario-specific water conclusion is derived from it.

## Soil Brazil SQ1 — perfil municipal estático pré-processado

Status: complete — pacote nacional parcial, lookup automático e UI.

Implemented: added a reproducible offline builder over official SoilGrids 2.0 aggregated 5 km GeoTIFFs. It uses PROJ `cs2cs` for the native Interrupted Goode Homolosine grid, combines 0–5, 5–15 and 15–30 cm by depth, preserves source hashes and produces pH in water, SOC, sand/silt/clay, CEC, bulk density and water retention at 33/1500 kPa for all 5,571 IBGE municipality records. Interior fallback points remain inside the same municipality; no nearest municipality or pixel substitution occurs.

Implemented: the 3.0 MB server-only artifact has complete profiles for 5,456/5,571 municipalities (97.9%); the remaining 115 stay unknown. `/api/analyze` now performs an automatic municipal lookup and Results displays pH, texture, organic carbon and water retention without manual soil entry. Retention is explicitly separate from current moisture and no value drives fertiliser, liming, irrigation, yield or local-validation claims.

Evidence (2026-11-14): `npm run lint`, `npm run typecheck`, `npm run test` (223 unit tests), and `npm run build` passed. Tests verify national count/coverage, Rio Verde values, outside-Brazil behavior, municipal no-data preservation and API exposure. The builder configuration also validates without network writes unless `--execute` is supplied.

Limitations / next: this is a modelled value at a verified interior municipal reference point, not a municipal zonal statistic or field measurement. Source resolution is 5 km and only mean layers are used; no per-pixel prediction interval is claimed. SQ2 adds separately dated NASA moisture context.

## Family farm F11 — correções da auditoria de consórcios

Status: complete — contratos, motor, UI e validação corrigidos.

Implemented: expanded cropping-system types to single crop, simultaneous intercrop, succession, and rotation; added catalog-ID, unique-plot, Farmer-First restriction, overlap/order, and exact documented-example validation. Unknown crops remain rejected instead of disappearing from summaries. Permanent crops remain registrable but cannot enter annual baseline or laboratory slots.

Implemented: A/B/C now marks whether each declared system applies to its main crop, adds sourced competition/sequence limitations only to applicable hypotheses, and includes declared companions in qualitative species/cover context without claiming productivity, water savings, nutrient gains, or local suitability. Results show crop periods and scenario applicability.

Implemented: Farm now provides accessible selectors plus draggable crop cards for 2–3-crop systems, visible field-level validation, all four system labels, and corrected catalog-wide copy. Evidence coverage no longer treats a generic source URL as regional applicability.

Evidence (2026-11-14): `npm run lint`, `npm run typecheck`, `npm run test` (154 unit tests), and `npm run build` passed. Three focused Playwright flows passed: V1 draft migration, bilingual Farm/Lab/Results continuity, and 2–3-crop drag/drop with chronological validation and persistence.

Limitations: documented library examples remain exploratory and are not auto-selected. User-defined custom crops stay registered as unknown profile context but cannot enter catalog-dependent system calculations.

## Family farm F10 — catálogo e contratos de consórcios

Status: complete — catálogo, escolha Farmer-First, consórcios e comparação.

Implemented: merged the 16 supplied family-farm crops and 18 contextual evidence records without replacing existing crop IDs. Added aliases for existing maize, common bean, cowpea and upland rice; retained common bean and cowpea as distinct species. Metadata now keeps permanent crops registrable while excluding them from annual lab/rotation slots.

Implemented: added a pure cropping-system contract for single and 2–3-crop intercrops, requiring overlapping dates, rejecting duplicate crop IDs, preserving long cassava alongside shorter companion crops, and exposing documented-example constraints, sources and competition risks without quantitative benefit claims. The Farm draft now lets the producer add up to three crops per plot and requires explicit dates; Results presents this declared context as a layer over A/B/C, never as a productivity, soil or water-use claim.

Evidence (2026-11-14): `npm run lint`, `npm run typecheck`, `npm run test` (151 unit tests), and `npm run build` passed. Tests cover idempotent crop merge, distinct bean species/aliases, contextual harvest evidence, overlapping cassava+cowpea, invalid non-overlapping intercrops, permanent crops excluded from annual slots, and A/B/C system context.

Next: preserve these contracts when adding more agronomic evidence; do not turn library examples into automatic regional recommendations.

## Scope F9 — Brasil nacional

Status: complete — documentation and product-contract scope updated.

Implemented: changed the active project, agent, product, data, methodology, validation, demo and gamification documentation from a GO/Rio Verde pilot framing to Brazil nationwide. Rio Verde remains a reproducible example and exact-coordinate fixture, while the existing IBGE/ZARC municipal context is the national boundary. State-organized SoilGrids batches remain partial until their exact points or native-grid tiles have been processed and verified.

Guardrails: national product scope does not make every Brazilian coordinate regionally evidenced, locally validated or soil-covered. Global NASA inspection remains a technical climate-only capability outside the Brazilian agronomic promise.

Evidence (2026-11-14): `npm run lint`, `npm run typecheck`, `npm run test` (146 unit tests), and `npm run build` passed after the documentation-contract update.

## Soil artifacts F7 — versioned SoilGrids WCS extraction

Status: complete for the exact Rio Verde demonstration coordinate; Brazil-wide coverage intentionally not claimed.

Implemented: added a reproducible WCS collector that reads SoilGrids 2.0 Q0.05, Q0.5 and Q0.95 pixel samples without using the paused REST API, validates single signed-int16 GeoTIFF responses, applies documented conventional-unit conversions and writes a versioned JSON artifact plus SHA-256 sidecar. The committed 0–5 cm/250 m Rio Verde artifact includes pH, SOC, sand, silt, clay, CEC and bulk density, its source query for every quantile, license, citation, source resolution and 90% prediction interval.

Implemented: the regional adapter now exposes this data only for the exact captured coordinate and labels it `estimated`; every other point remains `unknown`. Added a national production policy: Brazil-wide native-resolution coverage must be generated as reviewed offline batches because it contains roughly 136 million 250 m cells before properties and quantiles.

Limitations: SoilGrids is a machine-learning spatial product and not suitable for assertions about an individual field. The artifact never replaces a local laboratory sample, does not add crop/irrigation calculations, and does not create nationwide coverage from a pilot point.

Evidence (2026-11-14): `npm run lint`, `npm run typecheck`, `npm run test` (146 unit tests), and `npm run build` passed. Unit tests verify the exact-coordinate gate, the retained unknown attributes, artifact SHA-256, source URLs, depth, resolution, units and prediction-interval ordering.

Next: generate reviewable offline regional batches before enabling additional Brazilian coordinates; keep any unprocessed coordinate as unknown.

## Soil artifacts F8 — batches organized by state

Status: complete — batch orchestration only; no statewide coverage claim.

Implemented: added the first state batch manifest for GO, registering the verified Rio Verde point under `partial` / `exact_points_only`. The new state-batch CLI validates every inventory entry and can sequentially regenerate approved WCS artifacts only with an explicit `--execute`; its safe default performs no download or overwrite.

Guardrails: state organization is not state aggregation. The manifest prohibits nearest-point, municipal-average and state-statistic substitution, and cannot be marked broader coverage without a reviewed native-grid tile processor and completed artifacts.

Evidence (2026-11-14): `npm run fetch:soilgrids-state-batch -- --batch data/soilgrids/batches/go.json` validated the inventory without network writes. `npm run lint`, `npm run typecheck`, `npm run test` (146 unit tests), and `npm run build` passed.

## Farmer-First F6 — solo regional verificável e incerteza

Status: complete — no spatial estimate loaded.

Implemented: introduced an isolated regional-soil adapter with SoilGrids and MapBiomas Solo provenance. It currently returns an explicit unavailable/unknown context with every spatial attribute, unit, depth, resolution and uncertainty as `null`; it does not call the suspended SoilGrids REST API. The Farm UI uses this boundary to state the N/D status, while preserving local laboratory values as the primary, separate source.

Implemented: expanded every analysis data-quality record with uncertainty and exposes it in Results alongside its classification, method, unit, inputs and limitations.

Evidence (2026-11-14): `npm run lint`, `npm run typecheck`, `npm run test` (144 unit tests), and `npm run build` passed. Focused Playwright checks for the crops-first opening and English end-to-end farm/laboratory/results flow passed.

Next: run the complete quality gate, focused browser checks, then perform the final requirement audit. A regional estimate can only become available after a compatible, versioned preprocessed artifact documents its source, depth, unit, resolution and uncertainty.

## Farmer-First F5 — abertura pelas culturas

Status: complete.

Implemented: changed the primary landing CTA from Atlas-first to `Conhecer minha fazenda` / `Meet my farm`. The Farm route now opens with farmer crop choices before location, soil and history; the Atlas remains an explicit “change location” step for climate context. This lets a producer express operational crops and goals before interacting with a map.

Evidence (2026-11-14): `npm run typecheck`, `npm run test` (143 unit tests), and `npm run lint` passed. Focused bilingual landing/Atlas Playwright coverage passed.

Next: final build and completion audit; retain all scientific gaps as unknown rather than extending the scope with unverified soil, crop-cycle or water-demand data.

## Farmer-First F4 — proveniência e cenários de aceite

Status: complete.

Implemented: added the `DataQualityRecord` contract to every analysis and Results: measured, observed, estimated, derived, scenario, or unknown, with method/formula, unit, inputs, source references and limitations. NASA historical climate is observed only when available; local lab soil is measured; separately declared regional soil is estimated; A/B/C are scenarios; qualitative soil-health comparison is derived.

Implemented: added four acceptance tests for (1) Rio Verde soybean/maize with lab soil and irrigation; (2) same crop context, rainfed, water-first; (3) global point without ZARC; and (4) custom crop plus unavailable regional soil. They verify that the flow stays operational without inventing evidence.

Evidence (2026-11-14): `npm run lint`, `npm run typecheck`, `npm run test` (143 unit tests), and `npm run build` passed. The Results provenance/Evidence Center Playwright flow passed after resolving an accessible-name collision.

Next: run final lint/build/browser validation and document the completion audit. No SoilGrids or MapBiomas values may be added without verified compatible artifacts.

## Farmer-First F3 — decisões, prioridades e jornada

Status: complete — no numeric recommendation.

Implemented: reframed farm preferences as “what do you most need to protect or improve?”, with an accessible primary-focus choice (water, soil, operations) plus secondary sliders and irrigation context. Objective crop restrictions remain farmer-declared availability/exploration/blocks from F1 and are called out where they affect alternatives. The journey labels now use farmer decision language: crops/land, possible futures, and plan.

Guardrails: primary focus only highlights compatible trade-offs already present in the comparison. It does not score crops, bypass blocks, infer unavailable operational windows, or create a recommendation.

Evidence (2026-11-14): `npm run typecheck`, `npm run test` (139 unit tests), and `npm run lint` passed. `npm run build` passed. Three focused navigation/farm Playwright flows passed; an accessible-name collision found during testing was corrected.

Next: final requirement-by-requirement audit of farmer scenarios, data provenance classification and remaining scientific limits.

## Farmer-First F2 — contexto qualitativo de saúde do solo

Status: complete — evidence-limited.

Implemented: added a pure soil-health layer to A/B/C and an accessible result comparison. It reports catalogued species diversity, immediate family repetition, cover purpose, documented nitrogen-fixation potential, potential bare-soil interval, erosion-protection context, and an explicitly initial local organic-carbon/matter reading. B/C display the delta from A as a qualitative difference only.

Guardrails: no carbon gain, fertility improvement, N quantity, soil-loss reduction, yield or irrigation claim is calculated. Bare-soil interval remains N/D without compatible dates, verified duration and management; erosion protection remains limited by management/terrain/field-cover evidence; nitrogen does not use family as a substitute for a documented potential.

Evidence (2026-11-14): `npm run lint`, `npm run typecheck`, `npm run test` (139 unit tests), and `npm run build` passed. Three focused Results Playwright flows passed. Unit coverage proves species/cover/carbon context, preserves unknown bare-soil periods, and rejects carbon/N-future claims.

Next: reorganize the farmer journey and priorities/restrictions into decision language while preserving existing routes and draft migration.

## Farmer-First F1 — culturas operacionais e Meu Solo

Status: complete — regional-soil evidence intentionally unavailable.

Implemented: added a validated farmer crop profile to the local draft: `Posso cultivar`, `Quero explorar`, `Não posso usar`, and named custom crops with stated purpose. The pure candidate engine preserves A/current strategy and filters B/C to catalog crops operationally available or accepted for exploration, excluding blocks. A custom crop stays explicit farmer context with no invented scientific parameters. The laboratory uses the same permitted catalog set.

Implemented: expanded optional local soil input with pH method, sand/silt/clay, organic carbon/matter, P, K, depth, date, drainage and source classification. Local laboratory evidence remains separate from regional estimates. The UI reports SoilGrids/MapBiomas regional context as N/D because no verified compatible preprocessed artifact exists and the suspended SoilGrids REST API is deliberately not called.

Evidence (2026-11-14): `npm run lint`, `npm run typecheck`, `npm run test` (138 unit tests), and `npm run build` passed. Seven focused Playwright farm/laboratory flows passed. New tests cover profile validation, custom crops, local-soil fields, alternatives changing with operational availability, and preserving a blocked current baseline.

Limitations / next: custom crops can be recorded but cannot enter catalog-derived B/C indicators until verified evidence exists. SoilGrids/MapBiomas integration requires licensed, preprocessed regional artifacts with depth/unit/uncertainty metadata; no estimates were created. Next sprint: derive qualitative soil-health deltas only from documented crop functions and complete sequence information.

## V5 — Mapa-base geográfico navegável

Status: complete.

Plan: replace the abstract coordinate canvas with a real-world, attributed MapLibre basemap. Retain click-to-position, draggable marker, pan/zoom and coordinate fallback; do not derive agricultural evidence from the basemap.

Implemented: replaced the neutral tiled canvas with OpenFreeMap's public Liberty MapLibre style, derived from OpenStreetMap. The rendered map has road/place geography, visible OpenStreetMap/OpenFreeMap attribution, compass and zoom controls; a farmer can pan, zoom, click to set the farm marker or drag it to refine the point. The latitude/longitude form remains the accessible fallback when WebGL2 is unavailable.

Evidence (2026-11-13): verified the style endpoint returns HTTPS `200` with public caching and CORS headers. `npm run lint`, `npm run typecheck`, `npm run test` (48 unit tests), `npm run build`, and `npm run test:e2e` (17 Playwright tests) passed. The headless test browser has no WebGL2, so it verified the fallback rather than rasterizing the basemap; real WebGL2 browsers load the external style and tiles directly.

Limitations / next: OpenFreeMap availability remains an external map dependency. The base map is used only for positioning and navigation; it does not identify farm boundaries, ownership, crops, soil, use of land or climate conditions.

## V4 — UI de demonstração enxuta

Status: complete.

Plan: remove repeated evidence-status badges and editorial caveats from the live hackathon flow while preserving the underlying evidence model, sources, validation, errors and methodology page.

Implemented: removed `supported`/`partial`/`insufficient`/`unavailable` evidence badges from crop cards, crop drawers and laboratory selections. Crop cards now focus on the crop sprite, name and purpose, restoring visual space and legibility on mobile. Removed repeated scope, suitability, talhão, scoring and recommendation caveats from explore, farm, lab and comparison screens; source details, unknown values, API/error states and the methodology remain available.

Evidence (2026-11-13): `npm run lint`, `npm run typecheck`, `npm run test` (48 unit tests), `npm run build`, and `npm run test:e2e` (17 Playwright tests) passed. Mobile deck and laboratory flows are covered by E2E after the badge removal.

Limitations / next: evidence statuses and caveats are still calculated and retained in the domain/API layers. The reusable `EvidenceStatusPill` component remains available for a future dedicated evidence view; it is intentionally absent from the demo flow.

## V3 — Atlas MapLibre local, tiles neutros e animações

Status: complete.

Plan: replace the optional externally configured style with a bundled local MapLibre base style; use the supplied neutral terrain texture and tile key as decorative coordinate-selection affordances; add reduced-motion-safe orbit, satellite and data-pulse animations. Preserve coordinate fields, do not load external tiles, and make the non-geographic status explicit.

Implemented: `/explore` now initializes a bundled, data-free MapLibre style without an environment variable or external tile provider. A local neutral texture and visible tile key make the selection surface tactile; the orbit, satellite, and pulse sprites animate around it and fall back to static art for reduced motion. The map remains only a coordinate picker: its disclosure explicitly rules out land-use, soil, climate, satellite-live or field-observation meaning. Latitude/longitude fields and examples remain fully usable.

Evidence (2026-11-13): `npm run lint`, `npm run typecheck`, `npm run test` (48 unit tests), `npm run build`, and `npm run test:e2e` (17 Playwright tests) passed. Browser inspection at 1280px and 390px verified local texture, responsive overlays and the visual disclosure; E2E checks the local canvas, animated orbit asset and either click-driven selection (with WebGL2) or the complete coordinate-entry fallback (without WebGL2).

Limitations / next: this is deliberately not a geographic basemap. It has no boundaries, roads, imagery, land cover, remote sensing layer or location lookup; an actual geographic layer requires separately authorized, attributed source data and an updated evidence policy. MapLibre requires WebGL2, so unsupported browsers receive an explicit coordinate-input fallback. The map visuals do not change NASA, ZARC, PAM, crop evidence or scenario outputs.

## V2 — Integração dos assets imersivos P0/P1

Status: complete.

Implemented: validated and published all 43 P0 and 24 P1 runtime PNGs while retaining their manifests, licenses and reproducible sources under `assets/`. Added optimized 64×64 runtime derivatives for the supplied common-bean and upland-rice art; the eight P0 crops now have dedicated sprites. The original 1254×1254 uploads remain source assets and are not shipped to the browser.

Implemented: replaced the CSS-only landing vignette with the modular farm scene and an explicit persisted day/night decorative preference. Added accessible evidence icons, equal-weight A/B/C artwork, journey icons, finite/reduced-motion-safe feedback animations, a one-time review transition, fictional technical-review character and neutral review-object icons. Visuals never modify NASA, ZARC, PAM, crop selection or evidence levels. Long crop names now use a vertical mobile card composition.

Evidence (2026-11-13): both supplied Python validators passed (43 P0 and 24 P1 assets). `npm run lint`, `npm run typecheck`, `npm run test` (47 unit tests), `npm run build` and `npm run test:e2e` (16 Playwright tests) passed. Browser verification covers explicit/persisted night theme, the two new crop sprites, reduced-motion review art and the existing end-to-end flow. Rendered inspection covered landing at 390/1440 px, the eight-crop atlas deck at 390 px and results at 390/1440 px.

Limitations / next: the neutral terrain tiles and NASA orbit/satellite sheets are published for future use but intentionally not shown as field or climate observations. Production deployment and smoke testing remain external follow-up; an authorized MapLibre style is still optional and not bundled. Scientific parameters still missing for common bean/upland rice remain `N/D`; visual assets do not close evidence gaps.

## B2 — MVP Brasil 2: oito culturas + contexto PAM

Status: complete.

Implemented: expanded the interactive P0 scope to eight crops with `common_bean` (*Phaseolus vulgaris*) and `upland_rice` (*Oryza sativa*, explicitly upland). Both retain unknown cycle, thermal, pH and Kc fields; accessible initials render until dedicated sprites arrive. Deferred/P1 crops remain outside the generator.

Implemented: added a reproducible IBGE PAM/SIDRA 5457 municipal index for the latest published year. Positive harvested area and production quantity are statistical context only. Aggregate rice and bean products carry explicit caveats. PAM never changes scenario selection, compatibility, ZARC evidence level or suitability. Automated refresh now covers IBGE geometry, MAPA ZARC and PAM.

Evidence (2026-11-13): official refresh produced 704,422 filtered ZARC source rows, 31,702 municipality/crop entries and 14,176 positive PAM municipality/product entries for PAM 2025. All 3,160 `upland_rice` ZARC entries are explicitly `Sequeiro`. `npm run lint`, `npm run typecheck`, `npm run test` (45 unit tests), `npm run build`, and `npm run test:e2e` (14 Playwright tests) passed.

Limitations: PAM does not identify a field or farming system. It aggregates paddy rice and grain beans, so it cannot validate upland rice, common bean or cowpea individually. New crop scientific parameters remain unknown. Dedicated sprites were supplied and integrated in V2.

## B1 — MVP Brasil 1: município IBGE + ZARC nacional

Status: complete.

Implemented: replaced the exact-coordinate Rio Verde regional gate with a server-only Brazilian context resolver. Coordinates are matched by bounding box plus point-in-polygon against 5,571 IBGE 2025 municipal geometries. The minimum-quality API artifact is completed with Boa Esperança do Norte from the official 2025 mesh; the two ZARC operational-area codes that are not municipalities remain explicitly unmatched. The exact Rio Verde rule remains only for the verified NASA fixture fallback.

Implemented: added reproducible `build:brazil-context` and `update:brazil-context` pipelines. The updater discovers the newest annual-safra CSV through the official MAPA CKAN package, downloads current IBGE API inputs and rebuilds temporary-source artifacts. A weekly/manual GitHub workflow runs checks and opens a reviewable PR only when data changes. The current build filters 536,728 official MAPA 2026/2027 source rows for the existing P0 scope into 23,068 municipality/crop entries, retaining source-row counts, culture names, cycle/soil/climate codes, managements, ordinances, non-zero decêndios and raw risk-code sets. Source URLs, access dates and SHA-256 hashes are embedded. The runtime never interprets those codes as probabilities and never treats absence as unsuitability.

Implemented: added `GET /api/regional-context`, municipality/ZARC provenance to `POST /api/analyze`, independent per-crop evidence levels, atlas and laboratory context loading, human-readable municipal coverage in results, source links and cache headers. National data stays in server chunks; it is not shipped in client components. Climate acquisition, regional context and agronomic evidence remain separate.

Evidence (2026-11-13): `npm run update:brazil-context` successfully discovered and rebuilt the current 2026/2027 official resource. `npm run lint`, `npm run typecheck`, `npm run test` (43 unit tests), `npm run build`, and `npm run test:e2e` (14 Playwright tests) passed during implementation. Tests cover Rio Verde, São Paulo, Salvador, the newly represented Boa Esperança do Norte, coordinates outside Brazil, invalid/missing coordinates, per-crop ZARC presence, raw-code preservation, NASA failure and mobile flows. Production build exposes `/api/regional-context`; inspection confirms the national JSON markers occur only in server chunks.

Limitations / next: municipal context does not prove the coordinate is a farm or identify a talhão. The artifact covers only existing P0 mappings and the newest annual-safra resource; perennial/olericultural/no-safra resources remain outside scope, and ruziziensis has no standalone row. Aggregation preserves unique dimension/code sets but not row-level correlations, so the app does not derive planting windows or risk percentages. Automated PRs still require normal human review before merge; PAM relevance remains later work.

## A1 — Especificação do pacote visual imersivo

Status: complete — documentation only.

Specified: a modular asset system for environment layers, NASA-to-farm narrative, provenance icons, A/B/C thumbnails, interaction feedback and journey markers. The brief defines exact filenames, dimensions, frame counts, export budgets, semantic restrictions and production priority. Existing crop sprites remain unchanged and sufficient; the minimum useful delivery is 15 files covering evidence, scenarios and the farm environment.

Evidence (2026-11-12): specification reconciled with the current routes, ten existing 64×64 RGBA crop sprites, gamification documents and scientific-scope rules. No runtime, scientific data or user flow changed; automated application checks were therefore not rerun.

Limitations / next: visual assets still need original production, licensing metadata and integration review at 390 px/1440 px. Any weather or field-state art must remain decorative or be rendered only beside its actual source data.

## U1 — Fluxo responsivo e contexto Brasil

Status: complete.

Implemented: replaced the invalid “validated locally” promise with global exploration contextualized by Brazilian sources, while preserving Rio Verde ZARC as exact-pilot regional evidence only. Added a clearly fictional one-click Brazil demo, consistent desktop/mobile navigation, localized journey labels, compact expandable farm history, explicit draft status, reusable crop sprites, distinct A/B/C crops when evidence permits, mobile comparison tabs, collapsible laboratory editing and a final decision-handoff summary. Raw validation IDs and missing-data tokens now have human-readable labels.

Evidence (2026-11-12): `npm run lint`, `npm run typecheck`, `npm run test` (35 unit tests), `npm run build`, and `npm run test:e2e` (13 Playwright tests) passed. E2E covers the mobile menu, one-click demo, compact farm validation, keyboard laboratory editing, NASA failure, provenance and mobile A/B/C comparison. Final rendered-screen review covered home, farm, laboratory and results at 390 px and 1440 px; the six-pillar re-audit scored 23/24.

Limitations / next: Brazilian provenance is not national agronomic applicability; the regional ZARC package remains restricted to the exact Rio Verde pilot coordinate, and `locally_validated` remains unavailable. A truly immersive final art direction still depends on an intentional terrain/farm-state asset pack; sprites support crop recognition but do not replace field-state visuals. No scientific measurement, calendar or suitability rule was added.

## R1 — Revisão de UX, valor e estratégia de competição

Status: complete — audit only; no runtime behavior changed.

Reviewed: compared the flow at `ceb05f8` with `3652658`, inspected current desktop/mobile renders across landing, farm, laboratory and results, scored the UI against six pillars, evaluated producer value against implemented evidence, and mapped the project to the current NASA Space Apps Field Shift challenge and global award positioning. The review identifies a plausible but unvalidated value hypothesis, recommends extension workers/agronomists with producers as the first user, and provides a 3-minute pitch narrative plus prioritized competition roadmap.

Artifacts: `docs/UI-REVIEW.md` and `docs/UX_VALUE_HACKATHON_REVIEW.md`.

Evidence (2026-11-12): local rendered screenshots at 1440 px and 390 px, current code/contracts/tests, Git diff, official NASA Space Apps challenge and awards pages. No scientific data, app logic or validation claim was added.

## P0 — Clareza da fazenda e linguagem visual agrícola

Status: complete.

Implemented: the farm timeline now presents each date as a month/year input with local, Portuguese validation and focus on the first invalid control. Saving is split into explicit actions: `Salvar rascunho` remains on the page and confirms the local save with its time; `Salvar e ir ao laboratório` saves first and then opens the lab with a visible handoff confirmation. Crop cards have larger sprites, taller touch targets and compact evidence labels; the global visual language now uses forest, soil and crop tones with larger default small-text rendering.

Evidence (2026-11-12): `npm run lint`, `npm run typecheck`, `npm run test` (35 unit tests), `npm run build`, and `npm run test:e2e` (12 Playwright tests) passed. E2E covers the inline month-error message, saved-without-navigation feedback, saved-and-continue confirmation, overlap error and 375px draft migration.

Limitations / next: the interface is clearer and more agricultural in palette, but a final immersive release still needs an intentional asset/art direction pass (terrain, farm-state and interaction sprites) after a product-level visual brief. This P0 does not change the evidence model, agronomic constraints, local-only storage or exploratory disclaimer.

## P1 — Orientação contínua da jornada

Status: complete.

Implemented: added a responsive route-progress trail for Explorar → Minha fazenda → Laboratório → Comparar, with the current step programmatically identified without falsely marking prior steps as complete. Primary navigation now exposes its active route. The existing save/continue handoff remains explicit, so the user can understand both the current screen and the next action without being pushed through a blocking wizard.

Evidence (2026-11-12): `npm run lint`, `npm run typecheck`, `npm run test` (35 unit tests), `npm run test:e2e` (12 Playwright tests), and `npm run build` passed. Browser coverage asserts the active exploration step.

Limitations: route progress communicates orientation only; it does not claim that a farm, laboratory plan or agronomic comparison is complete. This keeps missing evidence and local-first drafts visible rather than gamifying them as achievements.

## P2 — Atmosfera agrícola e feedback de exploração

Status: complete.

Implemented: created a decorative, CSS-built field vignette for the landing experience using the existing crop sprites. It is explicitly visual-only and carries no crop, yield, location or field-observation claim. The laboratory now gives a short visual acknowledgement when a crop slot changes; the interaction respects `prefers-reduced-motion`. Existing six P0 crop sprites remain sufficient for the MVP because they identify the selectable crops; no extra pseudo-scientific terrain or crop-state asset was introduced.

Evidence (2026-11-12): the same full validation suite passed. Playwright confirms the decorative vignette renders and that selecting a laboratory crop produces visible slot feedback.

Limitations / future art direction: a branded production release could commission original environment, weather-state and interaction art under a documented visual brief. Such assets must remain clearly decorative unless tied to a verified data source.

## S0 — Foundation

Status: complete.

Scope: Next.js foundation, strict TypeScript, Tailwind, base UI, schemas, navigation, i18n structure, and test configuration. No NASA or agronomic data is included.

Evidence (2026-11-12): `npm run lint`, `npm run typecheck`, `npm run test` (3 unit tests), and `npm run build` passed. Production build uses `next build --webpack`: the default Turbopack build cannot spawn a PostCSS child process in this sandbox (`Operation not permitted`), while the Webpack production build completed successfully.

Limitations: Playwright configuration and one navigation smoke test exist, but `npm run test:e2e` cannot launch because the Chromium executable is not present in the local Playwright cache. Run `npx playwright install chromium` in a network-enabled environment before treating E2E as green. The workspace was supplied without Git metadata, so the requested `sprint-0-foundation` commit was not created. No climate service, fixture, crop catalog, local storage, wizard implementation, or recommendation engine exists yet.

Next: S1 — NASA POWER adapter, provenance contract, verified Rio Verde fixture only if it can be obtained from the live API, and climate indicators.

## S1 — NASA & provenance

Status: complete — Gate A passed.

Implemented: NASA POWER Daily Point URL contract for `community=AG`, UTC, 2011-01-01 through 2025-12-31, seven requested parameters; normalization of sentinels/nulls/out-of-range values; unit warnings; variable coverage and missing-day provenance; monthly climatology and precipitation-window aggregation; `/api/climate` validation, timeout, HTTP cache directive, rate limit, and recoverable errors. The fixture collector writes raw response plus URL, timestamp, coordinate/period, timezone, and SHA-256 only after a successful response and required parameter check. Fallback only accepts a SHA-valid Rio Verde fixture for precisely matching pilot coordinates.

Evidence (2026-11-12): `npm run lint`, `npm run typecheck`, `npm run test` (7 tests), and `npm run build` passed. Unit coverage includes URL contract, sentinel/null handling, precipitation coverage, and fixture-coordinate isolation.

Gate A evidence: a verified Rio Verde fixture is now present at `data/nasa-power-rio-verde.json` (5,479 daily records), with SHA-256 `11a3b46a05dbfba06798bb629e8872e1ffc16ff0e2d6c36dddf71aae3c6adac9`. Its sidecar identifies the full NASA POWER URL, capture timestamp `2026-11-12T13:52:33.656Z`, exact coordinates/period, UTC, and response units (`C`, `mm/day`, `%`, `m/s`, `MJ/m^2/day`). The fixture test verifies its hash, coverage, units, and pilot-only scope. No fixture is used for different coordinates.

Remaining environment limits: live NASA DNS currently returns `EAI_AGAIN`; local endpoint runtime cannot be HTTP-tested because the sandbox blocks port binding (`EPERM`); E2E remains blocked by the missing Chromium executable. The workspace remains without Git metadata, so no `sprint-1-nasa` commit was created.

Next: S2 — catalog of 10 species, source/status-aware records, five-step wizard, validated inputs, versioned local draft, and responsive UI. No engine or regional recommendation logic before S3.

## S2 — Catalog & wizard

Status: complete — reduced scientific scope.

Implemented: catalog with the 10 specified stable IDs, taxonomy, source links, evidence status and explicit nulls; no missing property is coerced to zero. The five-step responsive wizard collects global/pilot coordinates, three chronological crop events, optional partial soil observations with origin, priorities, irrigation, and explicit baseline confirmation; it validates with Zod, supports a versioned local browser draft, restore and clear actions. Historical overlap and reverse dates are blocked.

Evidence (2026-11-12): `npm run lint`, `npm run typecheck`, `npm run test` (11 tests), and `npm run build` passed. Catalog tests prove exactly ten species and preserved missing fields; input tests cover partial soil and overlapping chronology. Official sources identified include MAPA ZARC Goiás and Embrapa records for cowpea, millet, ruziziensis/cowpea, sunn hemp, and pigeon pea.

Limitation: source discovery alone is not sufficient to enter cycle, temperature, pH, Kc, calendar, or residue values. The original eight-P0 scope was reduced: only soybean, maize, sunflower and grain sorghum have verified Rio Verde ZARC segments; the remaining P0 crops are display-only. No crop is recommendation-eligible until S3 rules establish complete requirements. Browser E2E/mobile verification remains unavailable because Chromium is absent. Git is not configured, so no `sprint-2-catalog-wizard` commit exists.

Next: S3 may use only the four audited pilot candidates and must surface unavailable alternatives where evidence is insufficient.

Audit update: the user supplied the official Rio Verde study locally. Tables 1, 2, 4 and 5 were visually inspected and six explicit ≤20% rainfed ZARC segments were recorded for soybean, maize, sunflower and grain sorghum. The study does not cover cowpea, pearl millet, ruziziensis or sunn hemp, which retain no regional window. Evidence report and validation tests were updated; lint, typecheck, 13 unit tests and production build passed.

## S3 — Decision engine

Status: complete — evidence-limited mode.

Implemented: pure `validateInputs`, `evaluateConstraints`, `generateCandidates`, `computeMetrics`, `rankCandidates`, `explain`, plus `POST /api/analyze`. Outside Rio Verde, output is climate-only. Inside pilot, baseline is explicit or marked presumed. Alternatives B/C are unavailable with source-linked limitation until validated regional templates exist; no NPK, yield, irrigation need, or numeric score is fabricated.

Evidence: lint, typecheck, 17 unit tests and build passed. Tests cover global climate-only scope, assumed baseline and unavailable alternatives.

Limitation: four audited ZARC crops alone do not prove a defensible coverage/soil or lower-water comparative template. Git unavailable; no `sprint-3-engine` commit.

Next: S4 — visual assets, result presentation, a11y and responsive states without changing engine logic.

## S4 — UI

Status: complete — evidence-limited mode.

Implemented: supplied sprites copied to `public/assets/crops`, responsive accessible CropCards, explicit visual-only pixel-art use, and results catalogue that labels pending evidence/non-eligibility rather than fabricated status bars.

Evidence: lint, typecheck, 17 unit tests and build passed.

Limitation: no three-strategy comparator/timeline is rendered because B/C have no defensible candidate timeline. UI does not alter engine logic. Next: S5 verification/docs/ship checklist.

## S5 — Verification & ship

Status: partial — external deployment and scientific-template limits.

Implemented: METHOD, SOURCES, VALIDATION, DEMO_SCRIPT and delivery checklist. Chromium installed; Playwright navigation E2E now passes.

Evidence: lint, typecheck, 17 unit tests, Playwright E2E and production build passed.

Remaining: public Vercel URL requires the user's Vercel project/account authority. Three defensible alternatives remain unavailable because validated regional templates/rules do not exist; application shows that limitation instead of fabricating rotations. No field validation claim is made.

### S5 closure update — 2026-11-12

Implemented: the exploration wizard now saves a validated local draft and opens `/results`; results call `POST /api/analyze` and render climate-only scope, presumed baseline, unavailable alternatives, limitations, certainty and source references. The methodology route now describes the actual NASA/fixture, scope, baseline, unavailable-score and non-calculation behavior. Crop evidence is normalized into per-parameter records with value, unit, context, cultivar, location, year, URL, page/section, excerpt and verification state. The audit matrix no longer reports verified Rio Verde ZARC data as `null`.

Evidence: `curl -I https://nasa-2026-one.vercel.app/` returned `HTTP/2 200`; `npm run lint`, `npm run typecheck`, `npm run test` (18 tests), `npm run build`, and `npm run test:e2e` all passed locally.

Limitations: deployment HTTP check predates this local update; push and Vercel deployment verification are still required. The scientific gap remains material: no validated Rio Verde templates for B/C, no stage-equivalent Kc/ET0, and no Rio Verde calendar for cowpea, pearl millet, ruziziensis or sunn hemp. Partial non-local evidence must not be promoted to regional eligibility. No field validation claim is made.

Deployment update: direct production deployment `dpl_8eZMn8jao9sya15z9A8fEYvPN7QA` reached `Ready` on 2026-11-12. Aliases include `https://nasa-2026-one.vercel.app`. Production `POST /api/analyze` returned `pilot_recommendation`, two unavailable alternatives and three null scores for a pilot input, matching evidence-limited behavior.

Next: obtain/review primary regional evidence before changing S3 availability; configure GitHub HTTPS authentication before pushing local commits through `origin`.

### Scientific-data update — 2026-11-12

Implemented: imported the supplied official MAPA Tábua de Risco 2026/2027 CSV through a reproducible extractor. `data/rio-verde-zarc.json` now has 117 verified Rio Verde/GO rainfed rows for soybean, maize, grain sorghum, sunflower and cowpea, including ZARC culture, safra, cycle group, soil code/name, portaria and raw non-zero decêndio values. Thirty maize–brachiaria consortium rows are system evidence, not a standalone ruziziensis calendar. Source URL, access date and CSV SHA-256 are stored; the 244 MB input CSV is ignored by Git.

Implemented: `crop-evidence.json` now carries institution and access date on every record. The 16 supplied-matrix additions remain `not_verified` until their primary page/section is checked; experimental pH values are not projected into crop suitability. The engine reads the new ZARC extraction only to identify audited crops; it does not interpret raw risk codes or generate regional alternatives.

Evidence: official MAPA dataset and data dictionary inspected on 2026-11-12. `npm run typecheck` and `npm run test` passed (19 tests).

Limitations / next: verify the numeric legend behind risk codes; verify all 16 primary sources/page sections; define and test pilot-compatible regional strategy templates before enabling B/C. Run lint, build and E2E after this update, then commit.

## S6 — Global exploratory scenarios

Status: complete.

Implemented: replaced the regional binary block with three global 24-month exploratory scenarios (A/B/C) and evidence levels `climate_exploration`, `regionally_contextualized`, and reserved `locally_validated`. A is the confirmed plan or explicit presumed continuation. B deterministically uses only P0 catalogued cover crops and prefers a different last-crop family. C requires a documented thermal range and likewise prefers a different family. No scenario invents cycle length or dates: it displays the selected planting month and unknown duration.

Implemented: added validated `plantingMonth` (1–12); shared NASA POWER/verified-fixture climate resolution between `/api/climate` and `/api/analyze`; normalized monthly climatology, historical monthly precipitation, provenance, coverage and gaps. NASA failure outside Rio Verde returns A/B/C with climate metrics unknown and a visible gap; the Rio Verde fixture remains exact-coordinate only. Rio Verde ZARC makes only matching crops `regionally_contextualized`, preserves raw codes without percentages, and never emits `locally_validated`.

Implemented: replaced numeric scores with qualitative thermal, historical-precipitation, cover, diversity and pH-context indicators. Priorities highlight indicators only and cannot select crops or fabricate a score. Results UI now renders all three columns globally, climate/provenance state, evidence level, unknowns, source-linked explanations and the exploratory-not-recommendation disclaimer. Wizard includes the common planting-month selector. METHOD, demo script and project spec were updated.

Evidence (2026-11-12): `npm run lint`, `npm run typecheck`, `npm run test` (21 unit tests), `npm run build`, and `npm run test:e2e` (2 Playwright tests) passed.

Limitations: catalog evidence still leaves many agricultural attributes unknown. No ET0/ETc, Kc, water demand, irrigation need, yield, NPK/SOC change, calendar, local validation or recommendation is calculated. Live NASA availability was not assumed; the compatible verified pilot fixture is the only fallback. `locally_validated` remains a type reserved for traceable future field/human validation.

## S7 — Baseline intent, climate display and boundary checks

Status: complete.

Plan: make the producer baseline genuinely editable without inventing dates; expose monthly climate context accessibly; verify the public analysis boundary under NASA failure; audit available crop evidence without promoting unsupported values.

Implemented: the wizard now records a confirmed baseline crop as intentional future input, or retains the explicit presumed continuation. The baseline contract intentionally has no dates/cycle; results continue to show the selected planting month and unknown duration. Results now render an accessible 12-month NASA temperature climatology bar panel and retain the selected-month historical precipitation, provenance and limitations.

Implemented: route tests mock climate acquisition and prove `POST /api/analyze` returns A/B/C with unavailable climate rather than failing, while invalid input returns 422 before climate resolution. `docs/CROP_EVIDENCE_AUDIT.md` audits 37 evidence records (21 verified, 16 not verified) and documents precisely which P0 fields remain unknown; no new agronomic value, calendar, Kc calculation or eligibility was invented.

Evidence (2026-11-12): `npm run lint`, `npm run typecheck`, `npm run test` (24 unit tests), `npm run build`, and `npm run test:e2e` (2 Playwright tests) passed.

Limitations / next: deployment of this commit requires Vercel project authority and a production smoke test. Future scientific work must verify missing primary records before any expansion of suitability indicators. The product still does not calculate ET0/ETc, crop water demand, irrigation, yield, nutrient change, local calendars or field validation.

## S8 — Evidence review and inspectable exploration

Status: complete.

Scope: implement remaining steps 2–6 while Vercel builds independently: review primary crop evidence; enable result-page baseline edits; expose sources/provenance; extend browser coverage; preserve non-calculation guardrails.

Implemented: primary-source review promoted only five cultivar-specific statements to verified evidence: BRS 310 grain sorghum flowering/maturity/disease response and BRS 323/BRS 422 sunflower physiological maturity. Page/section and excerpts were corrected from the primary Embrapa sources. These records remain cultivar-specific and do not become a universal calendar, Rio Verde rule or new scenario eligibility. The remaining 11 were reviewed: three Embrapa URLs returned 403, one cowpea pH item has no primary URL, and the cited ILPF page does not contain the claimed ruziziensis details; all remain excluded. The evidence audit now records 26 verified and 11 unverified records.

Implemented: results include native accessible drawers for climate provenance and per-scenario sources. The baseline scenario now links to `/explore?edit=baseline`; the wizard restores the saved draft directly to review, preserves the selected crop and allows resaving without adding dates/cycles.

Implemented: browser coverage now checks source/provenance drawer behavior, keyboard activation of baseline editing, confirmed baseline persistence, narrow-mobile A/B/C stacking, and global NASA-failure UI. The analysis-route boundary test additionally asserts public output does not expose numeric score, yield, ETc or irrigation-need fields and never emits `locally_validated`.

Evidence (2026-11-12): `npm run lint`, `npm run typecheck`, `npm run test` (24 unit tests), `npm run build`, and `npm run test:e2e` (4 Playwright tests) passed.

Limitations: 11 evidence records remain unverified; they are not projected into runtime compatibility. The product remains exploratory: no ET0/ETc, irrigation, yield, nutrient, universal calendar, local recommendation or local validation is calculated. Vercel deployment status was intentionally not changed while an external deployment is building.

## G0 — Auditoria de migração Field Shift 2.0

Status: complete.

Implemented: audited the existing routes, wizard, results UI, pure engine, NASA resolver, catalog/evidence records, local draft, region/ZARC conditions and regression tests. Wrote `docs/GAMIFICATION_MIGRATION.md` with the component/file map, geographic-condition audit, MapLibre client-only decision, authorized-tile fallback rule, V1→V2 draft migration plan, evidence-coverage design, risk register and G1–G5 test plan. No production UI, engine, scientific data or API behavior was changed.

Evidence (2026-11-12): baseline `npm run lint`, `npm run typecheck`, `npm run test` (24 unit tests), `npm run build`, and `npm run test:e2e` (4 Playwright tests) passed.

Limitations / next: G1 requires a separately approved MapLibre dependency and an authorized public map-style URL before tiles are enabled. Coordinate entry remains the mandatory fallback. ZARC stays Rio Verde-only contextual evidence; global NASA availability does not establish local crop suitability. Do not begin G1 until requested.

## G1 — Atlas global

Status: complete.

Plan: install only MapLibre GL; make `/explore` an atlas client-only; keep coordinate selection as a fully usable fallback when no authorized map style exists; reuse the existing climate endpoint; preserve the old form under `/farm` until G3.

Implemented: added `maplibre-gl`, `WorldMap`, `LocationExplorer`, typed atlas/API response contracts and `.env.example`. With `NEXT_PUBLIC_MAP_STYLE_URL`, the map supports click selection, a draggable marker and provider attribution. Without it, the page intentionally shows an accessible no-tiles state while latitude/longitude selection, examples and NASA climate lookup remain fully functional. The atlas offers Rio Verde, Accra and New Delhi examples; each is only a coordinate example, not a recommendation. The selected location transfers to `/farm` by query parameters and local browser state.

Implemented: panel shows NASA loading, recoverable error/retry, source, period, variable coverage and January point climatology; it does not show synthetic raster/heatmap, crop suitability or land-use claims. Rio Verde's exact-coordinate fixture rule is unchanged. Results baseline editing now correctly targets `/farm` after the route split.

Evidence (2026-11-12): `npm run lint`, `npm run typecheck`, `npm run test` (27 unit tests), `npm run build`, and `npm run test:e2e` (6 Playwright tests) passed. E2E covers no-style fallback, Brazil/Ghana/India selection, transfer to farm and retryable NASA failure.

Limitations / next: a real tile map needs a user-supplied, authorized `NEXT_PUBLIC_MAP_STYLE_URL`; this repository ships none and loads no public OSM tiles. G1 does not classify land/ocean because no land-use dataset exists. G2 should add crop deck/cards and pure evidence-coverage statuses without promoting Brazilian evidence to global suitability.

## G2 — Deck de culturas e evidência

Status: complete.

Implemented: added the six P0 crop deck to the global atlas, with pixel sprites, keyboard-operable cards, an accessible details dialog, explicit `N/D` values and source links. `evidenceCoverageAssessment` is a pure boundary: P0 crops are `insufficient_evidence` globally and only `partial` when an exact Rio Verde ZARC record exists. It never states that a crop is suitable for a coordinate; ZARC raw codes remain context, not percentages.

Evidence (2026-11-12): `npm run lint`, `npm run typecheck`, `npm run test` (31 unit tests), `npm run build`, and `npm run test:e2e` (6 Playwright tests) passed. Tests cover the exact six P0 IDs, non-pilot unknown evidence, Rio Verde partial context, preserved nulls, keyboard opening and source detail access.

Limitations / next: the cards expose only documented catalog values and provenance; they do not infer calendars, Kc, crop water demand, irrigation, yield, soil suitability or local validation. G3 replaces the retained `/farm` wizard with a local-first timeline and a non-destructive V1-to-V2 draft migration.

## G3 — Linha do tempo da fazenda

Status: complete.

Implemented: replaced the retained `/farm` wizard with a responsive, local-first three-event timeline. Each event selects only the six P0 cards or an explicit “other crop” label, then records start/end month. The view retains optional pH/origin, irrigation, priority sliders, shared planting month and optional producer baseline; it does not invent cycle dates. Zod remains the single validation boundary and prevents reverse or overlapping events before a save.

Implemented: draft persistence now writes V2. A valid V1 draft is read and projected to V2 in memory without overwriting the local V1 record; valid analysis data remains intact and unknown V1 root/data fields are carried in `legacy` when the user explicitly saves. Clearing still asks for confirmation. No server storage was added.

Evidence (2026-11-12): `npm run lint`, `npm run typecheck`, `npm run test` (33 unit tests), `npm run build`, and `npm run test:e2e` (8 Playwright tests) passed. Browser coverage proves V1-to-V2 save at 375px, other-crop entry and an overlap rejection.

Limitations / next: P0 selection is an interaction constraint, not a suitability claim; historical labels may still be any explicit user-provided other crop. The timeline stores local observations only. G4 can build experimental scenario slots only on the existing pure engine/evidence boundaries.

## G4 — Laboratório de rotações

Status: complete.

Implemented: added `/lab` with three editable A/B/C hypothesis boards, four neutral slots per scenario (two years × Temporadas A/B), P0 deck, evidence labels and an accessible keyboard-operable crop selection dialog. A slot is only a user hypothesis: no crop cycle, regional calendar, rainfall season, score or rotation duration is inferred. Empty slots remain `N/D`.

Implemented: introduced a validated `labPlan` inside the local V2 draft. The laboratory starts from the existing engine's proposed crop for the first slot only; it never creates a full fictional rotation. The API and pure engine accept that optional plan and recalculate only existing qualitative indicators for the selected first crop. Missing slots explicitly make the comparison partial.

Evidence (2026-11-12): `npm run lint`, `npm run typecheck`, `npm run test` (35 unit tests), `npm run build`, and `npm run test:e2e` (9 Playwright tests) passed. Unit coverage verifies 3×4 slot structure, no score field and engine reuse; E2E verifies keyboard dialog selection.

Limitations / next: a slot does not establish an agronomic sequence or local feasibility. G5 will make the result comparison explicitly table-oriented and partial, connect navigation/methodology, and add final desktop/mobile flow coverage.

## G5 — Comparação e QA

Status: complete.

Implemented: results now begin with a semantic, horizontally scrollable criteria table for A/B/C and a clear partial-comparison disclosure. Priority weights only highlight table cells; no aggregate score/ranking is rendered. Scenario panels retain drill-down explanations, risks/limitations, source drawers, climate provenance, unknowns and links back to lab/farm. The selected laboratory plan is sent through the validated analysis boundary.

Implemented: connected navigation across Explore → Farm → Laboratory → Compare → Methodology, added localized dictionary labels for the new navigation, updated landing CTAs, in-app methodology, `docs/METHOD.md` and the demo script. The methodology now distinguishes neutral lab slots from an agricultural calendar and explains why comparison remains partial.

Evidence (2026-11-12): `npm run lint`, `npm run typecheck`, `npm run test` (35 unit tests), `npm run build`, and `npm run test:e2e` (10 Playwright tests) passed. Browser coverage includes full lab-to-results navigation, keyboard slot editing, source/provenance, NASA failure, global examples and a 375px horizontally scrollable comparison table.

Limitations: the app remains pt-BR-first; the existing English dictionary is structural and not a runtime language switch. No laboratory slot is a verified rotation sequence, calendar, recommendation, score, yield, irrigation requirement or local validation. No deployment action was taken.

## NI-1 — NASA Insight causal

Status: complete.

Implemented: added a twelve-month historical precipitation lookup and a pure NASA Insight derivation that traces monthly NASA temperature through each proposed crop's documented thermal range. The output distinguishes a real A/B/C contrast, a shared signal, precipitation-only observation, and unknown evidence. It includes period, coverage, source, rule IDs, crop ranges, limitations, and scenario effects. The selected planting-month insight and all twelve exploratory months now travel in the public analysis result.

Implemented: added a responsive, bilingual NASA Insight panel above the comparison. Users may explore another month without changing crops, priorities, evidence levels, or the saved draft. The panel exposes the NASA observation, rule, per-scenario state, limitation, and direct source link. Historical precipitation is never converted into water demand, suitability, irrigation need, score, or recommendation.

Tests added: deterministic contrast from documented thermal ranges; precipitation-only degradation; NASA-unavailable degradation; twelve-month precipitation summaries; and browser coverage for the interactive month selector.

Evidence (2026-11-13): `npm run lint`, `npm run typecheck`, `npm run test` (52 unit tests), `npm run build`, and `npm run test:e2e` (17 Playwright tests) passed. Browser coverage verifies that the panel renders from the real analysis boundary, changes month interactively, and states that this exploration cannot mutate cultures or the saved draft.

Limitations / next: NASA Insight compares monthly median daily temperature with documented crop ranges; it is not causal inference, a forecast, or field validation. It does not use precipitation to judge crops. Future refinement may add historical distribution bands only after their semantics and labels are documented.

## LE-1 — Feedback imediato e Centro de Evidências

Status: complete.

Implemented: extracted the qualitative crop indicators into one pure shared function and added per-slot assessments for all A/B/C laboratory sequences. Slot 1 compares family with the last historical event; later slots use only the immediate predecessor, so an empty predecessor remains `unknown`. Results now expose all four neutral slots and configured-slot count while retaining the first configured crop only as a visual summary.

Implemented: the laboratory obtains analysis context once, then recomputes edits locally with the same engine. Each change shows a compact before/after delta, up to three changed indicators, persistent evidence gaps, a filtered evidence action and one-step undo. No change is called better/worse and no score, ranking or new NASA request is introduced.

Implemented: added an API-authored evidence manifest and responsive Evidence Center drawer/bottom sheet. It deduplicates NASA, farmer, catalog and ZARC/IBGE layers; traces summary and slot claims to rule/source IDs; groups gaps; exposes guardrails; supports scenario/slot/indicator filtering; traps keyboard focus, closes with Escape and restores focus. Repeated evidence badges remain absent.

Tests added: immediate-predecessor semantics, gap preservation, before/after delta without improvement language, source deduplication, claim traceability, guardrails, filtered drawer, undo, focus restoration and matching four-slot results.

Evidence (2026-11-13): `npm run lint`, `npm run typecheck`, `npm run test` (55 unit tests), `npm run build`, and `npm run test:e2e` (17 Playwright tests) passed. Browser coverage verifies immediate feedback, filtered evidence, one-step undo, Escape close, focus restoration and the results Evidence Center. React review found and corrected one render-time ref mutation before the final green lint.

Limitations / next: slot assessment remains exploratory and uses one common planting-month climate window; neutral seasons are not an agricultural calendar. Source/gap counts are navigation summaries, never confidence scores. Full core-flow English translation remains broader than this sprint.

## P1 — Internacionalização e entrega operacional

Status: partial — local implementation complete; external credentials/evidence required.

Implemented: added a persistent pt-BR/en locale provider and accessible language selector. Navigation, landing and methodology now switch at runtime and retain the selected language in browser storage. Removed the unused legacy `ExploreWizard`; `/farm` remains the sole farm flow. Updated README with the authorized MapLibre-style and Vercel deployment contract.

Evidence (2026-11-12): `npm run lint`, `npm run typecheck`, `npm run test` (35 unit tests), `npm run build`, and `npm run test:e2e` (11 Playwright tests) passed. E2E proves English selection persists after reload and changes landing/methodology content.

External blockers: no authorized `NEXT_PUBLIC_MAP_STYLE_URL` was supplied, so coordinate fallback remains the only shipped map mode. GitHub remote access cannot authenticate (`could not read Username`); Vercel CLI is not installed/authenticated. No crop evidence was promoted because no new primary source was supplied or verified. These are intentionally not replaced with placeholders, public tiles, credentials or inferred agronomic data.

### Evidência adicional — 2026-11-12

Reviewed the currently linked Embrapa BRS Guariba page directly and promoted only two existing cultivar-specific records: maturity cycle (65–70 days) and the stated disease-response profile. The source page/section and quote are now recorded; runtime does not use the disease claim and does not project either record into a Rio Verde calendar, global suitability, irrigation rule, score or validation. The evidence audit is now 28 verified / 9 unverified records. Lacking map authorization, GitHub/Vercel credentials and further verified primary evidence remain external blockers.

## P1-UX — Clareza, entrega e higiene

Status: implementation complete; production verification pending push.

Implemented: reduced Results density through progressive disclosure, removed repeated scenario artwork/source blocks, centralized provenance in the Evidence Center and added a Markdown technical-summary export. Evidence scopes, claim states and validation levels now have readable pt-BR/en labels. Explore and Results primary copy switch with the persistent locale. Methodology now explains each of four bases as origin, use and non-claim, followed by the three deterministic engine steps.

Implemented: added privacy-preserving local journey metrics for visits, successful comparison count and last completion duration. No analytics service, identifier or network request was added. Moved the TypeScript incremental cache to `.next/cache`, ignored `*.tsbuildinfo`, preserved `fieldshift_gamification_codex`, and added a repeatable Chromium visual-review script.

Visual evidence (2026-11-13): inspected full-page Chromium captures for Farm, Results and Methodology at 390×844 and 1440×900. Results are readable and progressively disclosed in both layouts. Farm remains the highest-friction step because three historical events are mandatory; reducing the contract to one required plus two optional events is a product decision for the next sprint.

Checks before commit: `npm run lint`, `npm run typecheck`, `npm run test` (56 unit tests), `npm run build`, and `npm run test:e2e`. Final counts and production validation are recorded after the final gates.

Limitations / next: the engine-generated agronomic explanation text is still authored in pt-BR, so English core navigation and primary instructions do not yet translate every evidence sentence. Local metrics measure this browser only. No scientific value, recommendation or validation level changed.

## P1-UX2 — Histórico progressivo e tradução integral da jornada

Status: complete.

Implemented: changed the validated history contract from exactly three events to one through three. Farm begins with one required event and offers explicit add/remove actions for two optional events. Chronology, overlap detection, “other crop,” local draft restoration and existing three-event drafts remain supported. No missing history is fabricated.

Implemented: completed the English presentation layer across Atlas crop cards/details, Brazil context, Farm, Laboratory, NASA Insight, comparison indicators, decision handoff, regional technical details and Evidence Center claims. Scenario, crop, indicator and explanation texts are localized semantically at presentation time while engine rules and identifiers remain stable.

Tests added: schema boundaries for 0/1/3/4 history events; browser add/remove/save behavior for the optional history; and an English Farm → Laboratory → Results flow that rejects Portuguese primary UI leakage.

Visual review: production-build captures at 390×844 and 1440×900 use a one-event draft and confirm reduced Farm height, visible “Add event” affordance, readable controls and unchanged Results hierarchy.

Limitations: third-party/source-authored proper names and raw rule IDs remain unchanged by design. Existing saved drafts are not rewritten until the user explicitly saves. No deployment or push was performed; the user will send the verified commits to Vercel.

## NASA-W1 — Contexto hídrico multissensor

Status: complete.

Implemented: extended the existing credential-free NASA POWER request with `IMERG_PRECTOT` and `GWETROOT`, after validating both parameters, units and a complete 2011–2025 Rio Verde request against the live service. Daily normalization now preserves GPM IMERG precipitation and modeled relative root-zone wetness independently, including per-variable coverage and null/sentinel handling. The verified legacy Rio Verde fixture remains immutable and valid; because it predates these parameters, enhanced indicators correctly remain `unknown` during fallback.

Implemented: added pure monthly water-context indicators: GPM monthly total, median count of days with recorded rainfall, and median relative root-zone wetness. Results expose these alongside historical precipitation and the already available median minimum/maximum air temperatures. The comparison now includes rainfall distribution and root-zone wetness for A/B/C. Water priority highlights root-zone context but does not select, replace, rank or score crops. Methodology, project specification, sources, validation rules and bilingual UI explain that these are regional historical grids—not field moisture, crop demand, drought tolerance, forecast or irrigation advice.

Evidence (2026-11-13): the full nine-parameter live NASA request returned HTTP 200 with 809,637 bytes in 2.96 seconds. `npm run lint`, `npm run typecheck`, `npm run test` (60 unit tests), `npm run build`, and `npm run test:e2e` (19 Playwright tests) passed. New unit coverage verifies URL parameters, GPM rain-day calculation, root-zone median and absence-preserving fallback behavior.

Limitations / next: `GWETROOT` is a POWER/MERRA-2 modeled relative wetness index, not SMAP volumetric soil moisture or a talhão measurement. Direct SMAP ingestion would require an authenticated/preprocessed Earthdata pipeline and is intentionally not simulated. ECOSTRESS/Landsat field-scale layers remain out of scope until the product has an explicit farm polygon and a defensible cloud/coverage workflow. No deployment or push was performed.

## NASA-W2 — Atlas SMAP e demonstração global

Status: complete.

Implemented: recaptured the verified Rio Verde NASA POWER fixture with all nine runtime parameters. The new sidecar records the exact URL, UTC period, capture timestamp, units and SHA-256 `6d317f61771a84149464b9b0313aa3a2edc34900ac1502306434d0e779295142`; parsing proves 100% coverage for `IMERG_PRECTOT` and `GWETROOT`. The fixture remains exact-coordinate only.

Implemented: renamed public scenario C from “Resiliência hídrica” / “Water resilience” to “Contexto hídrico” / “Water context” across engine, laboratory and presentation. Crop selection remains deterministic and unchanged; the new title avoids claiming lower water use, drought tolerance or superior performance.

Implemented: added an on-demand global NASA comparison for Rio Verde, Accra and New Delhi. Each card calls the climate boundary for its own coordinate and compares the same January temperature, monthly rain, IMERG rain-day and root-zone-context fields. A failed location shows unavailable rather than receiving another location's value. Historical monthly totals are rounded to two decimals at the pure median boundary.

Implemented: added an opt-in NASA SMAP L4 analyzed root-zone soil-moisture layer from public EOSDIS GIBS, pinned to 2025-06-30 with official metadata, 9 km/model-value-added labeling, source attribution and a compact accessible color scale. Added user-drawn exploratory polygons with three-or-more-point fill/outline and local-browser handoff. Polygon and raster are visual context only: neither enters analysis nor establishes ownership, agricultural land use, field identity or local validation.

Evidence (2026-11-14): verified official GIBS layer metadata/capabilities and a live Rio Verde tile (`HTTP 200`, PNG). `npm run lint`, `npm run typecheck`, `npm run test` (62 unit tests), `npm run build`, and `npm run test:e2e` (20 Playwright tests) passed during implementation. E2E covers SMAP disclosure, exploratory drawing when WebGL is available, and independent three-region comparison. Production-build screenshots were reviewed at 390×844 and 1440×900; the fallback remains usable where WebGL is unavailable.

Limitations / next: GIBS supplies a dated visual raster, not a numeric field sample or current talhão condition. The exploratory polygon is not yet part of the validated farm-analysis contract and is intentionally ignored by the engine. A future numeric SMAP pipeline still requires authenticated/preprocessed Earthdata acquisition, uncertainty handling and temporal aggregation. No deployment or push was performed.

## NASA-W3 — Resposta hídrica documentada

Status: complete.

Implemented: promoted verified crop-coefficient profiles into the typed runtime catalog and added the official ANA/SNIRH profile for common colored bean. The qualitative “documented water response” indicator now pairs crop-specific Kc peak/stage evidence with the shared NASA historical exposure window (IMERG rain days and/or POWER root-zone wetness). It remains unknown when either side is unavailable. Scenario C receives a traceable explanation only when both evidence classes exist; crop selection remains unchanged.

Guardrails: the feature does not calculate ET0, ETc, crop water demand, irrigation requirement, drought tolerance, productivity or a water score. Kc values are displayed only with their exact source and stage. The ANA aggregate paddy-rice record was not assigned to upland rice because the production system is ambiguous. Missing profiles remain unknown.

Evidence (2026-11-14): catalog projection and engine tests verify the common-bean ANA record, observed/unknown behavior, exact source traceability, peak Kc display and absence of ETc/irrigation-score outputs. Browser coverage verifies the hydric row and its limitation in Results. `npm run lint`, `npm run typecheck`, `npm run test` (63 unit tests), `npm run build`, and `npm run test:e2e` (20 Playwright tests) passed.

Limitations / next: Kc is a dimensionless crop-stage coefficient, not a measured water requirement. A defensible quantitative balance would additionally require verified ET0, stage durations and locally appropriate calendars; those inputs are intentionally absent rather than inferred. No deployment or push was performed.

## NASA-W4 — Decisão concreta e polígono analisável

Status: complete.

Implemented: NASA Insight now emits a structured attention decision whenever a monthly NASA temperature signal falls outside a proposed crop's documented range. Results name the month, hypothesis and crop, then show the observed value, documented interval, rule and source trail. Unknown evidence cannot create an attention decision, and month exploration still does not change crops.

Implemented: the user-drawn Atlas polygon now enters the validated farm draft and public analysis contract. The pure boundary analysis reports vertex count, approximate geodesic area, centroid and whether the nominal 9 km SMAP grid is coarser than the boundary. Results, technical export and Evidence Center expose the spatial context and its SMAP gap.

Scientific boundary: the dated GIBS raster remains visual and is never decoded from colors. The official historical numeric product is SMAP L4 SPL4SMGP v8 (3-hourly, nominal 9 km, 31 March 2015 to present), but numeric polygon aggregation requires authenticated Earthdata preprocessing. Until a polygon-matched artifact exists, the value remains N/D; POWER/MERRA-2 root-zone wetness is not relabeled as SMAP.

Evidence (2026-11-14): schema tests cover valid/invalid polygons; pure tests cover area, resolution interpretation, explicit SMAP preprocessing status, public-result integration and structured attention decisions. The browser flow carries a three-vertex polygon from Atlas into Farm. `npm run lint`, `npm run typecheck`, `npm run test` (66 unit tests), `npm run build`, and `npm run test:e2e` (20 Playwright tests) passed.

## UX-Atlas — Data corrente e densidade espacial

Status: complete.

Implemented: replaced the hard-coded January Atlas summary with a same-calendar-day historical context. The client sends the current month/day, and the server computes medians only from that calendar day across the complete NASA POWER period for temperature, precipitation, GPM IMERG and root-zone wetness. The panel explicitly labels the result as historical climatology, never a live measurement or forecast.

Implemented: removed the Brazil-context block from the Atlas and stopped its redundant municipal request on that screen. Crop sprites are now passive compact catalog cards: they no longer open evidence dialogs. Regional evidence remains available later in analysis/results where it affects interpretation. Desktop Atlas allocation changed from 65/35 to 56/44, and the wider panel uses four compact crop columns at XL widths so the pixel-art catalog appears substantially earlier without harming the mobile two-column layout.

Evidence (2026-11-14): unit coverage verifies same-day historical medians and missing-value preservation; browser coverage verifies the current-day panel, absence of the Brazil block, passive sprites and Atlas-to-Farm navigation. `npm run lint`, `npm run typecheck`, `npm run test` (67 unit tests), `npm run build`, and `npm run test:e2e` (20 Playwright tests) passed.

## Sprint 1 — Decisão clara + estados de evidência

Status: complete.

Implemented: `DecisionHero` at the top of Results (month, hypothesis/crop, NASA signal, documented range, state attention | compatible | N/D, rule, source link and next human check), driven by the pure `lib/engine/decision-hero.ts`. `compatible` requires every hypothesis to have a documented range containing the NASA value; a scenario without a range is listed as N/D and never counted as compatible. Compact data-state chips (historical available, verified cache, partial coverage, N/D) come from `lib/source-health.ts`. Inline pixel-art `StatusCharacter` shows calm / alert / no-reading. Repeated technical text (NASA Insight intro, duplicate attention banner, limitation and temporary-month notes, the long boundary block) was removed from Results; detail lives in the Evidence Center. The Markdown export now has "Decisão concreta" and "Estado das fontes".

Scope held: no score, automatic recommendation, forecast, yield or irrigation.

Evidence (2026-11-14): `tests/unit/decision-hero.test.ts` covers attention with month/value/range/rule/source/next step, compatible only when all are readable, N/D for unavailable climate, missing thermal data and precipitation-only, export content, source states and no Brazilian context outside Brazil. Verified in the browser with real NASA POWER data for Rio Verde (compatible), Accra (compatible) and New Delhi (attention).

## Sprint 2 — Polígono útil + entrada rural simples

Status: complete.

Implemented: `lib/geojson.ts` imports Polygon / Feature / FeatureCollection / single-polygon MultiPolygon, drops the closing vertex, ignores altitude, and fails with clear pt-BR/en messages for invalid JSON, non-polygons, several polygons, holes, bad coordinates, <3 distinct vertices, >64 vertices, self-intersection, zero area and files over 200k characters. `GeoJsonImport` is available in the Atlas (also sets the point to the centroid) and Farm; the boundary persists in the local draft. `BoundarySummary` shows area, centroid, vertices and the relation to the nominal 9 km SMAP cell in Atlas, Farm, Results and the export. Optional producer-declared water point (well, river, reservoir, other, plus a note) is stored in the draft as declared context only. SMAP historical stays "N/D — requer pré-processamento Earthdata"; GIBS colors are never converted to numbers.

Evidence (2026-11-14): `tests/unit/geojson.test.ts` covers valid shapes, every error code, persistence of boundary and water point in the draft, rejection of an unknown water kind, and that adding a water point leaves the whole analysis (crops, indicators, evidence, NASA insight) unchanged.

## Sprint 3 — Operação, acessibilidade e demo global

Status: complete, with the limitations below.

Implemented: PWA manifest, generated icons (`scripts/generate-pwa-icons.mjs`), and `public/sw.js` (network-first pages, cache-first static assets, never `/api` or cross-origin), registered in production only. The last server analysis is kept in `localStorage` and shown with a clear saved-at banner when the request fails; an offline banner appears when the browser is offline. `/settings` has text size, high contrast and reduced animations (applied before hydration; `PixelAnimation` honors it) and JSON export/import of the draft, validated against the draft schema (invalid files change nothing). "Saúde das fontes" in the Evidence Center lists NASA POWER, GPM IMERG, SMAP, ZARC, PAM and IBGE with origin, period, coverage, cache and gap. `/demo` is a 90 s, six-step guided demo (location, polygon, NASA decision, hypothesis under attention, evidence, human next step) for Brazil, Ghana and India; Brazilian sources appear as N/D outside Brazil. Skip link, visible focus ring and keyboard-operable controls were added.

Evidence (2026-11-14): unit tests for draft export/import, the analysis cache and preferences; browser checks of the demo for all three places with real data, settings applying attributes and persisting, and the source-health drawer. A hydration mismatch introduced in Settings was found in the browser and fixed.

Limitations / next: (1) the in-app browser could not register a service worker, so offline reload through `sw.js` is not verified; the fallback to the saved analysis is covered by unit tests only. Pages work offline only after being opened once online. (2) Playwright's Chromium is not installed, so the e2e suite was not run and no e2e was added. (3) Desktop/mobile screenshot capture and the final visual review were not done; checks were at the narrow pane width. (4) `/lab` and `/farm` still read `localStorage` during render (pre-existing hydration warning on `/lab`). (5) The Atlas map worker issue seen in dev is unchanged.

## Plan 10 — A NASA passa a diferenciar os cenários

Status: complete, with the limitations below. Plan: `docs/PLAN_10.md`; decisions: `docs/DECISIONS.md` (Plan 10).

Implemented: FAO-56 Penman–Monteith ET0 (`lib/climate/et0.ts`) from NASA POWER daily fields plus surface pressure `PS`, monthly precipitation-minus-ET0 water balance (`historicalWaterBalanceByMonth`, median over complete years, with coverage), a 12-month thermal calendar per hypothesis with signed margin to the documented range, rule-based season insights (month of divergence, smallest thermal margin, climate water deficit), a chart with accessible table, and "what if" sliders (temperature ±3 °C, rainfall ±30%, ET0 not recomputed, clearly hypothetical, resettable). The decision card now carries the highlights; the Markdown export has the calendar, balance and NDVI status. MODIS NDVI infrastructure: parser, hash-verified fixture reader (server-only), relative low-vegetation months, offline script `npm run fetch:modis-ndvi`, source-health entry and a vegetation strip; without a fixture it is N/D. Technical fixes re-applied: `ClientOnly` wrapper for `/lab` and `/farm` (hydration) and the MapLibre 6 worker (`setWorkerUrl` + `predev`/`prebuild` copy). The Rio Verde POWER fixture was recaptured with `PS`.

Scope held: ETc, crop water use, irrigation need, yield, forecast and scores are not computed; ET0 is a climate indicator only (AGENTS.md exception recorded).

Evidence (2026-11-14): `tests/unit/et0.test.ts` reproduces FAO-56 Example 18 within 0.06 mm/day and covers null-never-zero; `season.test.ts` covers calendar states/margins, offsets, unknown months, contrast, margin fallback, deficit and low-coverage handling, N/D and rain scaling; `ndvi.test.ts` covers parsing, scaling, fill values, monthly medians, tamper/mismatch/absent fixtures and source health. Browser check with live data: Rio Verde (soy margin 4.2 °C vs sorghum 8.2 °C in April; deficit Apr–Oct, worst September −180 mm), Accra and New Delhi (soybean outside its documented range in July at 31.3 °C while cowpea is inside); sliders recalculated the calendar and left the decision unchanged. Results 500 caused by a client import of `node:fs` was found in the browser and fixed by splitting `ndvi-fixture.ts`.

Limitations / next: (1) No NDVI fixture is committed: the ORNL DAAC MODIS service returned HTTP 502/503 on every attempt, the response parser follows the documented structure but was not exercised against the live service, and the scale/fill constants come from the LP DAAC product guide. Run `npm run fetch:modis-ndvi -- rio-verde|accra|new-delhi` when it is back. (2) SRTM relief, erosion and hotspot maps were not added (no verified soil/relief source). (3) Crop catalog completeness (cover, family, pH, duration) was not expanded: it needs primary sources per parameter. (4) Offline service-worker reload, the Playwright suite and desktop/mobile screenshots remain unverified. (5) ET0 uses G = 0 and RH-mean vapour pressure (documented simplifications).

## Plan 10b — MODIS real, relevo SRTM, erosividade e culturas

Status: complete, with the limitations below.

Implemented: (1) MODIS NDVI collected through the Microsoft Planetary Computer STAC catalog (NASA LP DAAC MOD13Q1 v061 copies, Terra only) because the ORNL DAAC service kept returning HTTP 502/503; `scripts/fetch-modis-ndvi.ts` now lists the composites per year and samples the pixel; fixtures for Rio Verde, Accra and New Delhi are committed (335 composites, all valid, SHA-256 in the sidecars). (2) Relief: `lib/terrain/` samples a SRTM grid over the boundary (or 3×3 around the point), computes slope by finite differences, classifies with the Embrapa relief table, marks relief hotspots (slope ≥ 8%) and renders a hotspot map; failures degrade to N/D. (3) Rainfall erosivity: Arnoldus Modified Fournier Index with its published classes. Soil loss (RUSLE) is explicitly N/D. (4) Seven verified crop-evidence records from Embrapa publications (sorghum pH and ideal temperature, maize and sunflower viable temperature, soybean pH, common bean ideal temperature and pH), each checked against the PDF text; scenario C moved from cowpea to maize because maize now has a documented range. SRTM appears in the source health, the decision-card chips and the export.

Evidence (2026-11-14): `terrain.test.ts` recovers known slopes from synthetic planes (5%, 10% in two directions), covers class boundaries, margins, hotspots, missing elevations never becoming flat, grid limits and every SRTM failure mode; `erosivity.test.ts` checks the MFI formula and class limits; `ndvi.test.ts` verifies the three committed fixtures. Live check in the browser: SRTM answered for all three demo points; Rio Verde boundary: 739–747 m, mean slope 2.8%, 25 cells, no hotspots, MFI 171.5 (very severe), NDVI lowest in Jul–Sep; scenario C is maize. `npm run lint`, `npm run typecheck`, `npm run test` (129 unit tests) and `npm run build` pass.

Limitations / next: (1) OpenTopoData public limits are 1 call/s and 1000 calls/day; heavy use would need a cache layer or a self-hosted copy. (2) SRTM vertical error makes slopes on small boundaries approximate. (3) NDVI exists only at the three demonstration points and they are city centres (low absolute NDVI). (4) Common bean has no documented viable temperature, so it shows N/D in the thermal calendar; upland rice, cowpea pH and soybean cycle remain open for lack of a range in the sources found. (5) The Playwright suite, offline service-worker reload and screenshots remain unverified.

## Climate Risk Intelligence — Forecast pressure and dry-spell experiment

Status: complete, evidence-limited.

Implemented: added an independent Open-Meteo Forecast adapter with Zod payload/unit checks for daily precipitation, provider-calculated FAO reference ET0 and temperatures; a `/api/climate-risk` boundary with source URL, issue time, UTC, model selection, units, availability and explicit limitations; and pure 7/15-day `P − ET0` pressure calculations. A horizon with even one missing precipitation or ET0 value is N/D rather than a partial aggregate. The NASA comparison is a same-calendar historical climatology, never current forecast data.

Implemented: added reproducible offline dry-spell logistic training (`npm run train:dry-spell`), versioned `data/dry-spell-models.json`, past-only 30-day windows, a 30-day chronological embargo, Brier score and five-bin calibration. Event: at least seven consecutive days under 1 mm/day. The Rio Verde 7-day model test has 1,059 samples and Brier 0.11025 vs climatology 0.10964; the 15-day model has 1,057 and 0.09830 vs 0.09381. Both are `not_validated`, so no ML probability is disclosed; only a pilot-specific climatological reference is available. Other coordinates explicitly have no location-compatible artifact.

Implemented: integrated an accessible bilingual Climate Risk Lab into Results. It preserves the existing historical NASA panels and A/B/C analysis. Strategy-specific forecast exposure stays N/D because crop dates, durations and stages are not verified; the UI makes that gap explicit instead of inventing differences.

Evidence (2026-11-14): `npm run train:dry-spell`; `npm run typecheck`; `npm run test` (134 unit tests); `npm run lint`; and `npm run build` passed. Playwright: 19 existing navigation flows plus the new forecast-provenance/no-unvalidated-probability flow passed when run within the environment time window. The remaining legacy incomplete-analysis mock exceeds the sandbox's 30-second command window; it was not changed by this sprint.

Limitations / next: Open-Meteo free access is for non-commercial/evaluation use and requires attribution; production use needs a licence/plan review. Provider `best_match` is a model-selection request, not field validation. Forecast ET0 is provider-calculated reference ET0 and is not recomputed locally. The dry-spell artifact only covers the exact Rio Verde fixture, excludes root-zone wetness pending complete compatible features, and is intentionally not released as a predictive probability. ETc, crop water use, soil water, irrigation, yield and strategy-specific forecast claims remain out of scope.
## Sprint F12 — Sprites para 16 culturas da agricultura familiar

Status: complete.

Implemented: integrated the supplied, versioned 64×64 RGBA PNG sprites for cassava, pumpkin, sweet potato, peanut, watermelon, lettuce, tomato, carrot, kale, onion, bell pepper, okra, coffee, banana, cacao and açaí into `public/assets/crops`. `CropSprite` now has an explicit canonical-ID mapping (while preserving legacy filenames), catalog-name alt text, fixed contained/pixelated rendering, and retains an error/unknown-ID fallback. The shared component is used in the catalog/deck and A/B/C result cards already, and now also in farmer crop selection and draggable intercrop cards.

Evidence (2026-11-14): asset tests validate the 16 unique manifest IDs, physical files, 64×64 RGBA headers, transparent corners/background pixels, exact runtime URLs and fallback. The intercropping Playwright flow asserts the catalog-name sprite and Cassava URL before drag-and-drop. `npm run lint`, `npm run typecheck`, `npm run test`, `npm run build`, and the focused intercropping browser flow pass.

Scope / limitations: sprites are visual identifiers only; growth habit, annual/perennial treatment, evidence and agronomic interpretation continue to come exclusively from the crop catalog. The supplied IDs exactly match the catalog; no persisted IDs or translations were changed.

## Explore — Soil and planting context panels

Status: complete, with the limitations below.

Implemented: the Explore side panel gained a "Contexto de solo e plantio" section with six cards. (1) Rain forecast for the next 7 days (and 16-day total) through a new `/api/forecast` route over the existing Open-Meteo adapter. (2) Rainy season: the longest circular run of months where median precipitation exceeds median FAO-56 ET0 (`lib/climate/seasonality.ts`). (3) Dry spells inside that season: longest run of days under 1 mm per complete season, reusing `DRY_SPELL_DEFINITION` (7+ days); seasons with any missing day are skipped. (4) Root-zone soil moisture (POWER GWETROOT) by month, multi-year median against 2025. (5) Monthly air minimum/maximum medians plus soil temperature from POWER `TSOIL1` (added as an enhanced parameter; the offline Rio Verde fixture has no soil layer and shows N/D). (6) El Niño / La Niña from NOAA CPC RONI through a new `/api/enso` route (`lib/climate/enso.ts`), and the municipal PAM harvested-area ranking from the existing regional-context route. `/api/climate` and its Zod schema carry `seasonality`, `rootZoneByMonth` and `tsoilMedianC`.

Evidence (2026-11-14): `tests/unit/seasonality.test.ts` covers wrap-around and tie rules for the rainy season, incomplete-season exclusion for dry spells, the median/last-year root-zone logic with a missing day, RONI parsing, NOAA thresholds and season-to-month mapping; `nasa-power.test.ts` now asserts `TSOIL1` in the request. `npm run lint`, `npm run typecheck` and `npm run test` pass. Live check on Luís Eduardo Magalhães (BA): rainy season Nov–Mar, 11 of 14 complete seasons with a 7+ day dry spell, RONI ASO 2026 = +1.97 (strong El Niño), PAM 2025 top crop soybean, all rendered in the page.

Limitations / next: the rainy-season rule is a water-balance definition, not the onset of rains. Dry-spell thresholds are the project's existing 7 days / 1 mm. POWER values are grid-cell models (about 50 km); TSOIL1 is near-surface modelled soil, not a probe. RONI is a global index with no local effect claimed. PAM only indexes six grain crops. Open-Meteo free access is non-commercial. The 2026-10-01 GWETROOT model change reported by another project was not verified here; the series ends in 2025. No component or e2e test covers the new cards yet.

## Sprint F13 — Future Farm Stories ("Explore seus futuros possíveis")

Status: complete, with the limitations below.

Implemented: the A/B/C comparison ("Comparar critérios") now has an `Explore seus futuros possíveis` button that opens `/future-stories`. Each scenario is a pixel-art farm with a scenario selector (tabs, arrow keys), a cycle stepper (Ciclo 1..4, Anterior/Próximo, `aria-current="step"`, arrow/Home/End keys), a text panel (crops, documented catalogue role, sequence justification from the functional-diversity indicator, potential benefits, risks and unknowns, missing data, evidence level and source links, declared intercrop notes, scenario notes) and a permanent bilingual disclaimer. `lib/future-farm/adapter.ts` is a read-only adapter from `AnalysisResult` plus the draft's current laboratory plan and declared cropping systems to `FarmScenarioView`: A/B/C order, real slot order and gaps are preserved, empty slots are never filled, and persisted IDs are untouched. `lib/future-farm/composer.ts` composes real scenes at runtime from `farm-base-960x540.png` and crop sprites (`/assets/crops` first, then `crop-overlays`, then `unknown-generic.png` with the crop name kept in the legend) with a deterministic layout and a single plant size for all crops, so the same crop looks identical in A/B/C and nothing encodes vigour, yield, soil or water. Declared intercrops alternate rows schematically with a legend; companions never replace the stage's crop. If the farmer edits a crop after the last analysis, the scene follows the draft immediately and that stage's indicators/evidence are withheld with a "reanalyse" notice instead of being guessed. The page reuses the comparison's cached analysis when it was produced from the current farm input; otherwise it makes the same `/api/analyze` call once. The 12 supplied GIF/WebP/PNG scenes are used only in the explicit, isolated demo (`/future-stories?demo=ilustrativa`), which neither reads nor writes the draft and shows no evidence. Motion is a 1–2 px CSS leaf sway with a pause button; `prefers-reduced-motion` and the app's reduced-animation setting give a static scene (static PNG in the demo). Only the active cycle is mounted; the base landscape goes through `next/image`; demo animations use `<picture>` (animated WebP, GIF fallback, PNG on error or reduced motion) inside a fixed 16:9 box (no layout shift). Assets copied to `public/assets/farm-stories/`; the demo/manifest JSON to `data/future-farm-*.json`; `public/assets/crops/` was not modified. `cropSpriteFiles` moved to `lib/crop-sprite-files.ts` (re-exported from `CropSprite`).

Evidence (2026-11-15): `tests/unit/future-farm.test.ts` (10 tests) covers A/B/C mapping with four real stages and gaps, an edited crop redrawn with stale evidence withheld, unknown crops keeping their name with the generic sprite, two- and three-crop intercrops in the same stage, identical appearance of the same crop in A/B/C, no fabricated benefits from missing data, single-crop fallback without a lab plan, the 12 demo PNG/GIF(6 frames)/WebP files at 960×540, demo isolation and both disclaimers. `tests/e2e/future-stories.spec.ts` (4 tests, Chromium in a Node 22 container) covers the comparison → stories → compare flow, keyboard stepping and `aria-current`, pause, a crop edited after analysis, reduced motion with static PNG and demo isolation, and the mobile layout (scene above the panel, 16:9). `npm run lint`, `npm run typecheck`, `npm run test` (241 tests) and `npm run build` pass. Full Playwright run: 17 passed, 9 failed in the pre-existing `navigation.spec.ts` (home/atlas selectors that no longer exist and the legacy incomplete-analysis mock crashing in `deriveDecisionHero`); none touches the new code.

Limitations / next: (1) Laboratory slots have no calendar dates, so a declared intercrop is shown in every stage whose main crop belongs to it; the panel says the exact stage is not inferred. (2) Catalogue risks/limitations from the intercrop seed are Portuguese only, as elsewhere in the app. (3) Climate props (rain, dry, water) are not used: no dated, sourced climate observation is wired to the scene. (4) Unknown-crop path is covered by tests, but the current lab schema only accepts catalogue IDs, so it is defensive. (5) The legacy `navigation.spec.ts` failures above remain to be updated.

## Explore — UI polish

Status: complete, with the limitations below.

Implemented: on desktop (≥1024 px) the map and the results share one fixed-height row, so only the results panel scrolls (with `overscroll-behavior: contain`) and the page stays put; on narrow screens the map is shorter (22rem) and, after a city search, the results panel scrolls into view once loaded (respecting reduced motion). Loading shows a skeleton with the shape of the results instead of one line of text. The soil/planting cards are collapsible `<details>` showing a headline value (7-day rain, rainy season, typical dry-spell pause, root-zone moisture this month, air range this month, ENSO phase, top municipal crop); forecast and rainy season open by default. pt-BR numbers in the Explore panel use a decimal comma. The map caption no longer says every layer is about one day behind: rain and cloud layers say that, and soil moisture states it is a reference image from 30 Jun 2025, not today's.

Evidence (2026-11-15): checked in the browser pane at 1280×800 and 375×812 (sticky map, collapsed/open cards, skeleton, comma decimals, scroll-to-results after searching "Rio Verde"). Lint, typecheck and unit tests pass.

Limitations / next: the SMAP layer is still a fixed 2025-06-30 image, only its caption changed. No SMAP colour legend was added. The default place is still Luís Eduardo Magalhães (BA). No automated UI test covers the new behaviours.

## João explains the results — Phase 1 (text engine)

Status: complete for phase 1 (engine and tests only; no UI yet).

Implemented: `lib/explain/joao.ts`, a pure function `explainPlace(data, locale)` that turns the numbers already on the Explore panel into plain-language lines in João's voice (pt-BR and en): an intro, a 2–3 sentence summary and four sections (rain, soil, heat, world and town), each line with a tone (`info`, `attention`, `unknown`) and an optional small "how I worked this out" hint, plus a fixed not-a-recommendation footer. Every comparison is against the place's own history: the 7-day forecast against what that week normally brings (each day takes its own month's median, so a month boundary works; "close to usual" = within 25%; in the dry season it is described in absolute terms), root-zone moisture this year against the median (±0.05), rainy season relative to today, dry spells with the project's 7-day / 1 mm definition, the month's typical night and afternoon temperatures, El Niño without any local-effect claim, and the top municipal crops by harvested area. Loading says nothing; failed or missing data becomes an honest "I do not have this" line; outside Brazil no crop line is produced.

Evidence (2026-11-15): `tests/unit/joao.test.ts` (22 tests) covers exact sentences, boundary cases, the unavailable/loading states, the empty-climate case, pt/en parity of lines and order, decimal comma vs point, a sentence-length ceiling, no NaN/undefined, and a vocabulary guard that fails on orders or promises ("plante", "adube", "ideal", "recomend…", "vai chover", and the English equivalents). Run against live Rio Verde data it produced a readable summary ("A época de mais chuva costuma ir de novembro a março. Estamos nela agora. Esta semana, a previsão é de cerca de 57 mm, mais do que o normal.").

Limitations / next: the weekly "normal" spreads a monthly median evenly over the days, so the text says "cerca de". The ±25% and ±0.05 bands are declared constants, not agronomic thresholds. Next phase: the João header and sections in the Explore panel (one shared data fetch for João and the cards), then expressions and read-aloud.

## João explains the results — Phase 2 (UI in the Explore panel)

Status: complete for phase 2; expressions and read-aloud (phase 3) not started.

Implemented: the Explore results panel now opens with João Silva (the existing chat portrait, labelled "Personagem fictício"): a speech bubble with his greeting and a 2–3 sentence summary, then four sections (the rain, the soil, the heat, the world and your town) written by `lib/explain/joao.ts`. Each section ends with "Ver os números", which opens the matching number cards and scrolls only the results panel to them (the page on narrow screens), and a "Como eu calculei" disclosure with the method hints. Attention and no-data lines carry a visible label ("Chama atenção", "Sem dado") plus an amber bar, so colour is never the only signal. While the climate loads, João shows a typing bubble above the skeleton. `ExploreExtrasProvider` fetches the rain forecast, El Niño and municipal crops once per place and shares them between João and the cards, and holds which cards are open; cards start closed because João now carries the story. The old "Contexto de solo e plantio" block is now "Os números". `buildJoaoData` maps the panel's state onto João's input without altering any value (loading and failed readings stay distinct).

Evidence (2026-11-15): checked in the browser pane at 1280×900 and 375×812: João renders at the top of the panel, "Ver os números" opened the right cards and moved only the panel on desktop (page scroll stayed at 0; the card landed 9 px from the panel top) and the page on mobile (card at 8 px), no horizontal overflow at 375 px, "Ver os números" buttons are 44 px tall. `tests/unit/joao-data.test.ts` covers loading/failed/ready mapping, null vs undefined rainy season, and Brazil-only crops. Lint, typecheck and unit tests pass.

Limitations / next: João is one static portrait; expressions per tone and read-aloud are phase 3. In development React runs effects twice, so the extra fetches appear twice there. No Playwright test covers the new panel yet. The summary and sections are computed on the client from the loaded data, so nothing is server-rendered.

## João as comments, not as the page — Explore and /results2

Status: complete, with the limitations below. Supersedes the João header/summary of phase 2.

Implemented: direction change from the user: the page shows the data, and João only comments. The new full-body João art (`public/assets/brand/joao-full.webp`, transparent, 178×360, 25 KB, trimmed and resized from the supplied image) appears in a speech bubble (`components/joao/joao-note.tsx`) next to each block of data: what is happening, "Por que eu digo isso" (how the number was worked out) and, where it exists, "O que isto não diz". In Explore the big João header, summary and sections were removed; `JoaoLinesProvider` computes his lines once and each card (and the typical-month chart) renders its own `JoaoComment`. Cards now start open, because the comment is meant to be always visible; a reader can still fold them. The engine gained a `typical-month` line that says what the month normally brings and how to read the bars and the line. In /results2 the "Em palavras simples" half of every drawer became João's comment (data first, João after it: beside the visual on desktop, below it on mobile), all drawers start open, and the hero's three reasons are now João explaining why the maize shows up first.

Evidence (2026-11-15): checked in the browser pane at 1280×900 and 375×812. Explore: chart, forecast, rainy season and the other cards each show their data followed by João's bubble; /results2: data left and João right on desktop, stacked on mobile. A mobile overflow of 16 px in the /results2 drawers (grid children could not shrink) was fixed with `min-w-0`; scrollWidth now equals the viewport. New tests cover the typical-month line. Lint, typecheck and unit tests pass.

Limitations / next: João's "why" repeats part of some cards' own method note (for example the rainy season), so the two could be merged. The engine's `summary` and section list are no longer shown on any page. /results2 is still mock data and still says "Sugestão" and "Combina bem", which the project's own copy rules do not allow once it is wired to real results. On mobile the drawer headers squeeze their title next to the status chip. No Playwright test covers the new comments.

## /results3 — João outside the block, following the scroll

Status: complete as a visual prototype (mock data, like /results2).

Implemented: `/results3` shows only the data blocks; João is never inside a block and is not fixed to one place. `useActiveBlock` picks the block being shown (the one closest to a line a little above the middle of the screen, among those on screen; keyboard focus inside a block also selects it). On desktop (≥1024 px) each block has a margin cell beside it, outside the block, with João and a comment bubble that is sticky inside that block's height; only the active block's João is visible, the others fade out (they stay readable for screen readers, in order), and the active block gets a lime border so the link between block and comment is clear. On mobile there is no margin, so a dock peeks in from the bottom edge only while a block is on screen, with a one-line comment ("João sobre: Solo — …"); tapping opens the full comment, and it folds again when another block takes over. A "Comentários do João" switch in the header turns the whole guide off. The nine blocks reuse /results2's visuals and wording (mock).

Evidence (2026-11-15): browser pane at 1280×900: João sat beside "Para começar a pensar", then "Água disponível", then "Relevo e erosão", then "Vegetação", changing with the scroll, and the blocks no longer stretch to the margin's height; at 375×812: dock appears and changes with the block, expands on tap, collapses to one line, no horizontal overflow (two overflow causes fixed: grid items needed `min-w-0`; `line-clamp-1` was defeated by `display:block`), and the switch removes the dock and all margin comments. Lint, typecheck and unit tests pass.

Limitations / next: no automated test for the active-block logic or the dock. The margin cell makes short blocks' rows as tall as João's bubble, leaving some empty space under them. The mobile dock covers the bottom of the screen while a block is shown. /results3 is mock data and keeps the "Combina bem" / "Combina" wording that the project's copy rules would not allow on real results.

## João's moods follow the data

Status: complete, with two moods still missing art.

Implemented: three new João images (alert, sad, happy) join the neutral one, all processed into one 240×360 transparent canvas with the figure bottom-aligned, so changing the mood never moves him (`public/assets/brand/joao/{neutral,alert,sad,happy}.webp`; the old single `joao-full.webp` was removed). `lib/explain/joao-mood.ts` is the manifest: mood, image or `null`, status (`ready`/`missing`), when it is used and where. The engine got a fourth tone, `good`, and every line now carries a `mood`: `good` → happy (root-zone moisture wetter than normal; dry spells in at most a quarter of the years; the 7-day forecast above normal while the rainy season is on), `attention` → alert (drier than normal; dry spells in half the years or more; forecast below normal during the rainy season), `unknown` → sad (data missing or failed), `info` → neutral. The mood is a reaction to a number against its own normal, never a verdict on a field. In /results2 a drawer's tone drives João's mood and in /results3 a block's tone does (margin figure and the face in the mobile dock). Explore passes each line's mood to its comment. `JoaoFigure` falls back to the neutral João for a mood without art and, in development, shows an amber "Falta arte: …" tag on it. `/joao-moods` lists every mood, its image or a dashed "Falta arte" box, when it appears and where; `docs/JOAO_MOODS.md` says the same and how to deliver a missing image.

Missing art (flagged): `unsure` ("Em dúvida": used on the El Niño line, where João says he cannot tell the local effect) and `thinking` ("Pensando": for loading, not used anywhere yet because João stays quiet while data loads).

Evidence (2026-11-15): `tests/unit/joao.test.ts` now has 28 tests, including the mood per tone, the rainy-season-only forecast rule, sad for missing data, unsure for El Niño and pt/en parity of moods. Browser: Explore reported forecast:happy, dry-spells:alert, root-zone:alert, enso:unsure (flagged), the others neutral; /results3 moods happy/alert/neutral follow the blocks' tones; the dock face shows the alert João; `/joao-moods` shows four ready moods and two dashed "Falta arte" boxes. Lint, typecheck and unit tests pass.

Limitations / next: the "good" rules are declared thresholds (±0.05 wetness, ±25% rain, a quarter of the years), not agronomic limits. `sad` is used for missing data, so a genuinely bad reading has no distinct mood yet. The "Falta arte" tag shows only outside production builds. The mock blocks in /results2 and /results3 map their tone directly (ok → happy), which is a layout choice, not a computed result.

## Methodology nav icon

Status: complete.

Implemented: the Metodologia link in the header (desktop and mobile menu) had no icon; it now uses the supplied pixel art (open book with a sprout and a gear) as `public/assets/journey/journey-methodology.png`, 96×96 transparent like the other nav icons, trimmed and scaled to fit with 4 px of padding. `site-header.tsx` points the link at it. Checked in the browser at 1280 px and in the 375 px menu; lint, typecheck and unit tests pass. Limitation: the book is wider than tall, so it fills less of the square than the map and the barn; the source is a smooth upscale of pixel art, so it was scaled with Lanczos rather than nearest-neighbour.

## Sprint F14 — Frente 1 da auditoria (decisão de rotação com 4 dimensões integradas)

Status: complete, with the limitations below. Source: `AUDITORIA_DESAFIO3_FIELDSHIFT.md` (15/11/2026), tasks 1.1–1.7.

Implemented:
- 1.1 Priorities now change scenarios. `lib/engine/priorities.ts`: the dominant priority (strictly highest weight) drives B/C selection with documented, deterministic rules (soil → documented N fixation, then residue; water → lowest documented FAO-56 peak Kc, then shortest documented cycle; operations → shortest documented cycle, commercial crop as an explicit proxy). When an attribute is null the criterion is not applied and the scenario says so. `rankCandidates` never reorders A/B/C; it attaches a qualitative `priorityAlignment` (supports / neutral / conflicts / unknown, with reason) shown as "Alinhamento com suas prioridades" in the comparison table. No numeric score. C is titled "Menor exposição hídrica documentada", "Ciclo mais curto documentado" or "Diversificação" depending on the rule actually applied (audit C7).
- 1.2 `/methodology` no longer says farmer data "não entram em nenhum cálculo"; it describes how history, restrictions, priorities and soil analysis enter.
- 1.3 Two-year sequences. `lib/lab/sequence.ts` detects the current safra→safrinha pattern from history (anchored on Aug–Dec starts; trailing safra does not break the pair). A = detected pattern ×2, B = safra → cover, C = safra → alternative safrinha; both pattern crops are excluded from B/C. The lab opens with 4/4 slots, legacy 1/4 plans are migrated only if untouched, and "Restaurar sugestão" resets. `analyze()` builds the same default sequences without a lab plan, so `/results` shows them. Scenario indicators aggregate the 4 slots (`lib/engine/aggregate.ts`); each slot is assessed in its own month (`lib/engine/slot-season.ts`: safra = planting month, safrinha = start month observed in the history, otherwise unknown — never inferred). `proposedCrop` is the distinguishing safrinha crop for default plans.
- 1.4 Demo uses a realistic Cerrado calendar: planting in October, soybean 2023-10→2024-02, maize 2024-02→2024-06, soybean 2024-10→2025-02, priorities water 2 / soil 3 / operations 1, no forced baseline.
- 1.5 Regional SoilGrids soil enters the engine as a separate `regionalSoil` parameter (never written into the farmer's `input.soil`), labelled "Estimativa regional (SoilGrids, média municipal 0–30 cm), não é análise do talhão"; separate `regional_soil` data-quality record (`estimated`).
- 1.6 Catalog: FAO-56 Table 12 Kc (with Table 11 stage lengths) replaces the SciELO/ANA field-study Kc for soybean, maize, sorghum, sunflower, common bean, cowpea, pearl millet, cotton (old records kept with `supersededBy`). Embrapa-sourced `nitrogenFixationPotential` for soybean, cowpea, common bean, sunn hemp, pigeon pea. Verified disease notes are merged. Product decision: FAO-56 cycle totals are not projected (they mix climates and do not represent Brazilian calendars).
- 1.7 Entry: "Ver demonstração Brasil" is the primary home CTA. `/explore` ("Explore uma região") shows NASA POWER climate as a pixel-art HUD inside the map (month badge, 12-month strip), an example or drawn farm perimeter with one subtle Open-Meteo "now" effect clipped to it (context only), and the João chat on the right. Max zoom is capped at 17 (satellite tiles verified at LEM and Rio Verde). Hidden `?simular=` switch for demos.

Evidence (2026-11-15): `npm run lint`, `npm run typecheck`, `npm run test` (45 files, 264 tests) and `npm run build` pass; `npx playwright test` 24/24 (stale navigation tests updated to the current UI; tests for removed features deleted). Demo flow checked in the browser: hero compares maize × cowpea × sorghum; cover, N fixation and family-repetition rows differ across A/B/C.

Limitations / next: (1) the João chat on `/explore` does not yet receive the point picked on the map; (2) the hero and NASA Insight still compare the distinguishing crop against the planting month, not its own season (Frente 2.1); IMERG/root-zone wetness exist only for the planting month; (3) in Sorriso, water vs soil priorities change titles and alignment but not crops, because the catalog lacks the attributes to separate the candidates (e.g. residue potential is undocumented for every crop); (4) cowpea, pigeon pea and sunn hemp lack cycle ranges; upland rice has no Kc. Next: Frente 2 (2.1 per-slot climate windows, 2.2 ZARC, 2.3 trade-off matrix, 2.7 C naming review).

## Merge of origin/main (Frente 1 da auditoria) with João's data panel

Status: complete.

Implemented: `origin/main` rebuilt the Explore page around the map (pixel climate HUD, farm-perimeter weather effects, drawable farm area) and a João chat in the right column, and dropped the data panel. To keep both, the right column is now a tabbed `atlas-side-col`: "Conversa com o João" (the upstream chat, default tab) and "Dados" (our data panel with João's comments, moods and forecast/ENSO/crops cards). Both stay mounted, so a conversation is never lost when switching. The old "Cadastrar minha fazenda" button became "Conversar com o João sobre a minha fazenda" and opens the chat tab (the map selection already feeds the chat). On desktop the column is exactly as tall as the map and only the data scrolls; on narrow screens it sits under the map and, after a city search, scrolls into view. Conflicts resolved: `globals.css` and `docs/SPRINT_LOG.md` kept both sides; `location-explorer.tsx` was rebuilt from the upstream version with our panel, helpers and João providers added back.

Evidence (2026-11-15): lint, typecheck and the unit suite pass on the merged tree (310 tests: ours plus the upstream audit tests). Browser at 1280×900: map with HUD and weather effects on the left, tabs on the right; "Dados" was the default when checked (now the chat is), the panel scrolls inside the map's height (582 px visible of 5586), eight João comments render; switching to "Conversa com o João" shows the chat and hides the data without unmounting either.

Limitations / next: the data panel's older "Agora" tiles duplicate part of the upstream on-map weather note. The upstream map overlay no longer takes our live-weather strip. The default tab is "Conversa com o João", as in the upstream design; "Dados" is one click away. No Playwright test covers the tabs.

## Farm registration: SQLite, demo login and the farm panel

Status: complete for the hackathon, with the hosting limitation below.

Implemented: a SQLite database through Node's built-in `node:sqlite` (Node 22.13+, so no native dependency; `engines.node` set to `>=22.13`). `lib/db/connection.ts` opens the file (`data/runtime/plantae.sqlite`, git-ignored; `PLANTAE_DB_PATH` overrides; `/tmp/plantae.sqlite` on Vercel) and applies versioned migrations with `PRAGMA user_version`. Tables: `users` (username unique, case-insensitive, scrypt-salted password hash), `sessions` (only the SHA-256 of the random token is stored; 30 days), `farms` (one per user: name, place, coordinates, planting month, irrigation, perimeter, soil report and the full validated analysis input as JSON) and `crop_events` (the history, one row per event). Reads validate the stored JSON again with the same Zod schema. Demo login: username (3–24 chars) + password (6+), no email and no recovery; the session is an httpOnly, sameSite=lax cookie (secure in production); login attempts are limited in memory (8 failures per 10 minutes per client and username). Routes: `POST /api/auth/register|login|logout`, `GET /api/auth/me`, `GET|PUT /api/farm`. Flow: the chat's confirm step now also offers "Cadastrar minha fazenda", which saves the draft and opens `/cadastro` (summary of what will be saved, farm name, username and password); on success the user lands on `/painel`. `/entrar` signs in or creates an account. `/painel` (server-checked session, redirects to `/entrar`) shows the farm: summary and a map framed on the drawn perimeter, the climate and water of the place (the same NASA charts, forecast, El Niño and João comments as Explore), the crop history as a timeline with a rotation read (alternates / repeats / unknown by botanical family) and João's comment, and soil and relief (what the user reported, the regional soil context and the SRTM terrain panel). The header has a "Meu painel" link. `AGENTS.md` got an approved exception for the database and the demo login.

Evidence (2026-11-15): 16 new tests (database, password hashing, credentials, sessions, one farm per user, isolation between users, re-validation, cascade delete, rotation read, chat register effect); the full suite (326 tests), lint, typecheck and `npm run build` pass, so `node:sqlite` bundles for the server routes. Browser, end to end: draft in the browser → `/cadastro` → sign-up and farm save → `/painel` with map, charts, history, rotation, soil and terrain; the SQLite file held the user (hash starts with `scrypt$`), the farm, the perimeter, the soil report, the two crop events and one session. API checks: logout clears the session, `/api/farm` without a session is 401, a wrong password is 401, a duplicate username in another letter case is 409, a short password and an empty farm name return clear messages, and logging in again reads the farm back. `/painel` redirects to `/entrar` when signed out; no horizontal overflow at 375 px.

Limitations / next: this is a demo login, not a hardened one (no email, no recovery, no CSRF token beyond sameSite=lax, in-memory login throttle that resets on restart). On Vercel the disk is temporary: the file lives in `/tmp` and can disappear between runs or differ between instances, so the pages show a "demo environment" notice; real persistence there needs a hosted SQLite (for example Turso) behind the same `lib/db` functions, or a server with a fixed disk and `PLANTAE_DB_PATH`. One farm per user. There is no screen to edit the farm yet (registering again overwrites it), and no Playwright test covers the sign-up flow.

## Registration summary block

Status: complete.

Implemented: `RegistrationSummary` (`components/farm/registration-summary.tsx`), one block that shows the registration at a glance: farm name, account, place with coordinates, planting month, what is growing now with its period, the earlier crops, how the crop gets water, the approximate area of the drawn perimeter in hectares and its number of points, and the soil report (chips plus the user's note). A completeness chip says "Cadastro completo" or "n/3 preenchidos", and a "Ainda falta: …" line lists what the user can still tell us (previous crop, how the crop gets water, area drawn on the map) with a link to the chat or to the map (`lib/farm/summary.ts`; a missing soil report is not a gap, because "nothing unusual" is a valid answer). It has two modes: `preview` on `/cadastro` ("isto é o que eu vou guardar", one column, updating with the farm name as it is typed) and `saved` on `/painel` (first block under the title, with the account and the registered/updated dates, two columns). It replaces the old list on `/cadastro` and the small facts grid on `/painel`.

Evidence (2026-11-15): `tests/unit/farm-summary.test.ts` (4 tests) covers each gap on its own, all three together, the progress count and the soil report not counting as a gap. Lint, typecheck and the full suite (330 tests) pass. Browser: `/painel` for a real registration (Amargosa, BA) shows "2/3 preenchidos" and "Ainda falta: como a lavoura recebe água"; `/cadastro` with a draft that has no previous crop, water or area shows "0/3 preenchidos" in one column. A first version spanned two columns in preview because a `col-span-2` child forces a second grid track; fixed by spanning only in the saved layout.

Limitations / next: the block is read-only; changing the registration still means going through the chat and registering again (which overwrites). The hectares are the same approximation the boundary summary uses.

## Sprint F15 — Frente 2 da auditoria (dados NASA diferenciam as estratégias; trade-offs)

Status: complete, with the limitations below. Source: `AUDITORIA_DESAFIO3_FIELDSHIFT.md`, tasks 2.1–2.7 and Frente 1 pendencies P1–P4, P7, P11, P12. Full report: `docs/RELATORIO_FRENTE2.md`.

Implemented: per-slot crop windows with window P−ET0, monthly IMERG/root-zone and frost screening (2.1, 2.6); ZARC 20/30/40 % risk legend from the MAPA Painel manual, per decêndio × soil × cycle group, per slot (2.2); 6-axis trade-off matrix with "Ganha em / Perde em / Não sabemos" ordered by priorities (2.3); 24-month bare-soil calendar × Fournier erosivity × SRTM slope (2.4); MODIS NDVI fixtures on cropland in Rio Verde, Sorriso, LEM and Cascavel (2.5); B/C selection prefers a different family from the safra crop and avoids ZARC not-indicated crops; Embrapa residue, cowpea cycle and ECOCROP ranges in the catalog.

Evidence (2026-11-15): `npx tsc --noEmit`, `npm run lint`, `npm run build` pass; `npx vitest run` 52 files / 356 tests. Demo (Rio Verde, `/api/analyze`): A soja→milho, B soja→sorgo, C soja→braquiária; B and C better in water (+101 mm window P−ET0) and soil; C calendar unknown (braquiária not in ZARC).

Limitations / next: Brazilian cycles still missing for most crops (assumed 4-month windows); ZARC soil class not inferred from SoilGrids; screening thresholds await agronomist review; Frente 3 (3.1 decision-first results, 3.2 jargon).

## "Minha fazenda" merges the farm panel; João asks for the device location

Status: complete in code; not yet checked in a browser.

Implemented: `/farm` is now the user's farm hub (server-checked session). With no session or no farm it shows João's registration chat. The chat now opens by asking for permission to use the device location (`geoGreeting`, `geoChoices`, `geoFallback`, `geoFound` in `lib/chat/flow.ts`). If the user declines, the browser has no geolocation, permission is denied or the 10 s timeout passes, the chat falls back to asking for the city. If the user accepts, the point is labelled through `/api/places?lat&lon` and shown in a read-only satellite mini map inside the chat (`components/chat/chat-mini-map.tsx`), and João asks whether that is the farm. The rest of the flow is unchanged and ends in `/cadastro`, which saves the farm to the account and opens `/farm?chegada=1`. That first arrival plays a pixel-art animation of João walking to the place's pin and "entering the world" (`components/farm/farm-arrival.tsx`, with a skip button; it is skipped under reduced motion). With a farm, `/farm` shows the merged dashboard (former `/painel`): a satellite map framed on the perimeter, where the user can draw or edit the perimeter (saved via `PUT /api/farm`), then summary, climate and water, history and rotation, soil and relief. At the end, "Análise detalhada" saves the draft and opens `/results`. `/painel` redirects to `/farm` and was removed from the header. `/entrar` and the sign-in form now go to `/farm`. The old manual timeline moved to `/farm/historico`, and the lab/results "edit farm" links point there. Explore no longer embeds the registration chat; it is for general consultation and links to "Minha fazenda".

Evidence (2026-11-15): `npx tsc --noEmit`, eslint on app/components/lib/tests and `npx vitest run` (402 tests) pass. `/farm`, `/farm/historico` → 200; `/painel` → 307. The e2e specs for the timeline now target `/farm/historico`. The explorer-chat e2e test was removed.

Limitations / next: `npm run build` and Playwright were not run, so the dev server would not be disturbed. Not yet verified in a browser: the geolocation prompt, the mini map, the arrival animation and drawing the perimeter. The unused `dashboard` i18n key remains.

## "Minha fazenda" simplified (layout A), explore-style map, suggested perimeter, ENSO notice

Status: complete in code; the user reviewed the prototypes in the browser and chose layout A.

Implemented: `/farm` uses `components/farm/layouts/layout-a.tsx`, which shows:
- João's headline.
- The explore-style map (`components/farm/farm-map.tsx`: satellite, weather pixel FX, climate HUD, layers, perimeter editing).
- Three traffic-light cards: Chuva, Plantio, Solo e rotação.
- The crop strip and a CTA to `/results` for details.

All texts come from `useFarmInsights` (`components/farm/layouts/use-farm-insights.ts` + pure `lib/farm/insights.ts`), which reuses João's explore lines and shows "Sem dado" when data is missing. When NOAA RONI reports an active El Niño or La Niña, a highlighted "Notícia importante" card shows the phase, João's sentence, the RONI reading as evidence and the NOAA source link. A neutral phase stays a footnote. Technical panels (charts, regional soil, terrain) now live only in Compare.

A new farm gets a suggested 25 ha square around the chosen point (`lib/farm/default-boundary.ts`; a fixed starting shape, not data). It is marked `fieldBoundaryOrigin: 'suggested'` and labelled "Área sugerida" until the farmer edits it ('drawn').

Prototypes B and C and the layout switch were removed.

Evidence (2026-11-15): typecheck, eslint and vitest (412 tests) pass; `/farm` → 200.

Limitations: the 25 ha default is not regional data. `/results` still labels a suggested polygon as an ordinary boundary. `npm run build` and Playwright were not run, to avoid disturbing the dev server.

## Repository licensing and media disclaimer

Status: complete.

Implemented: added a root MIT license for the original software and documentation, attributed to the SilkNASA contributors. The README now distinguishes the repository license from third-party terms, identifies creative illustrations, animations, and videos as AI-generated or AI-assisted where applicable, and explicitly identifies the team photograph as a real photograph used with permission. It also states that Plantaê is the official project name, Field Shift is the NASA Space Apps 2026 challenge it addresses, and Plantaê is an independent, non-commercial SilkNASA hackathon project rather than an official NASA repository, product, certification, or endorsement.

Checks: reviewed the rendered Markdown structure, relative links, repository diff, and license text. No application code or runtime behavior changed, so lint, typecheck, unit tests, end-to-end tests, and build were not required for this documentation-only change.

Limitations: the MIT license covers original repository material only. Third-party datasets, services, libraries, and media remain under their own licenses and terms. The team remains responsible for retaining consent for identifiable people and verifying that every submitted asset is covered by the stated provenance.

## Future Farm Stories: month-by-month weather (storm, rain, cloudy, sunny, drought, frost, heat)

Status: complete in code; checked in the browser (demo mode, all 7 states).

Implemented: each cycle's scene now steps through the months of the crop window (`lib/future-farm/weather.ts`). Each month is classified from NASA POWER/IMERG historical medians already in the analysis: P−ET0, monthly precipitation, IMERG rain days, ALLSKY solar (new optional `solarMedianMjM2Day` in `monthlyClimatology`), Tmax and the share of frost years. Priority: frost ≥ 20 % of years; storm ≥ 200 mm and ≥ 20 rain days; rain P−ET0 ≥ +30 mm; heat Tmax ≥ 34 °C; drought P−ET0 ≤ −60 mm; cloudy ≥ 12 rain days or solar ≤ 85 % of the annual median; otherwise sunny. These are scene screening thresholds, not agronomic ones. The evidence text keeps using the accumulated window P−ET0 (±20 mm). `FarmScene` draws CSS pixel-art effects per state, with a clickable month strip and auto-advance (static under reduced motion). The demo gets fictional, clearly labelled months covering all states. New cloud sprite: `scripts/gen-weather-cloud.py` → `public/assets/farm-stories/weather/cloud.png`.

Evidence (2026-11-15): tsc and eslint pass; vitest `future-farm*.test.ts` (20 tests) and Playwright `future-stories.spec.ts` (4 tests) pass. Rio Verde check: Jan–Feb and Nov rain, Mar–Apr and Dec cloudy, May–Aug drought, Sep–Oct heat. These months came from a run with the earlier storm cut (250 mm, 18 rain days); with the final cut (200 mm, 20 rain days) January (~205 mm, 28 rain days) should be storm, but this was not re-run.

Limitations / next: thresholds are fixed national values; Jun–Aug show as drought rather than sunny and Oct as heat in Rio Verde. `npm run build` was not run.

## README platform and team imagery

Status: complete.

Implemented: generated a real 1440×900 desktop capture of the Plantaê home page with the English locale active and placed it at the beginning of the README. Moved the real SilkNASA team photograph to the final `Meet SilkNASA` section, after the license and disclaimers. Both images include descriptive English alternative text.

Checks: visually inspected the generated screenshot and verified that the English headline, navigation, accessibility controls, calls to action, and platform artwork render cleanly. README links and Markdown formatting pass `git diff --check`.

Limitations: the screenshot represents the current desktop home page and should be refreshed if the hero layout changes materially.

## Sprint F16 — João: inventário de culturas e cenários declarados

Status: complete.

Implemented: João now asks, after location, for one or more crop groups derived from the existing combined catalog (`lib/chat/crop-categories.ts`), then walks each selected group in the chosen order. Crop cards use the existing `CropSprite` mapping and its visual fallback, retain original catalog IDs, have accessible pressed/checkbox states, a visible multiple-selection hint and counters. The producer then chooses one next planting from their inventory or opens the existing full catalog; that intent is separate from the inventory and from declared cropping systems. `farmerCrops` now carries optional `categoryIds` and `workedCropIds`, while `futureBaseline` carries the confirmed next planting. The existing chat answers, location, history and soil remain intact when selection is revisited.

Scenario A is titled “Cenário A — Meu plano” and uses the confirmed next planting. B and C are titled for soil recovery and water conservation, respectively, while keeping the existing evidence-based selection, NASA/ET0 context, evidence manifest and four-slot laboratory. A permanent or non-annual declared crop remains the farmer's intent but is not automatically inserted into an annual lab slot; the engine reports that limitation instead of inventing a rotation.

Evidence (2026-11-15): `tests/unit/chat-flow.test.ts` covers multi-group and multi-crop progression, source IDs, next planting and transfer to the analysis contract. Full `npm run test -- --run` passes (62 files, 423 tests); `npm run typecheck`, `npm run lint` and `npm run build` pass.

Limitations / next: partial chat answers are held in the active conversation until the validated analysis draft is saved at confirmation; a browser reload mid-conversation does not yet restore an incomplete crop selection. Mobile layout is responsive by component design but was not browser-automated in this sprint.

## Sprint F17 — Conversa ocupa a tela útil

Status: complete.

Implemented: widened João's conversation from `max-w-2xl` to the application's `max-w-6xl` desktop content width and increased its desktop height to use the available viewport. Crop selectors now use 1/2/3/4 responsive columns from mobile through wide desktop, avoiding a needlessly tall scroll area while retaining touch-sized cards and keyboard interaction.

Evidence (2026-11-15): `npm run typecheck` and `npm run lint` pass.

## Sprint F18 — Nomes das culturas no resumo do João

Status: complete.

Fixed: the conversation summary rendered `N/D` for selected family-farm crops because the presentation formatter only consulted the older P0 evidence list. It now resolves names from the complete catalog first, retaining P0 as compatibility fallback. The regression test confirms mandioca/aipim/macaxeira, batata-doce and the next planting display by name.

Evidence (2026-11-15): focused chat and visual-asset tests (42 assertions), typecheck and lint pass.

## Sprint F19 — Comparação simples e avançada

Status: complete.

Implemented: `/results` now defaults to an accessible Simple/Advanced tab control, with direct `?mode=simple` and `?mode=advanced` links. Simple comparison reuses the already loaded `AnalysisResult`, current laboratory plan and `buildFarmScenarioViews`: scenario cards, pixel-art `ScenarioStories`, A/B/C selection, configured stages, animation controls and reduced-motion behavior are embedded without a second analysis request. Its cycle evidence panel leads with potential offering, attention, NASA context and remaining confirmation needs; sources remain available under “Ver fontes e detalhes”. Advanced comparison retains the prior complete technical result blocks, evidence center, export, indicators and trade-off table, with an explicit scientific-analysis introduction and a return control.

Updated E2E coverage verifies simple-by-default, one `/api/analyze` request across mode switching, direct advanced technical panels, embedded Stories and results-to-lab return flow. Existing `/future-stories` remains unchanged as a compatible standalone route.

Evidence (2026-11-15): full unit suite (62 files / 424 tests), typecheck, lint, production build; targeted Playwright coverage for simple/advanced, Stories, technical evidence, map fallback and laboratory return (5 tests) pass.

Limitations / next: the complete Playwright suite was started; two pre-existing timing-sensitive navigation checks initially failed during a parallel run, then passed when rerun in isolation after the affected results-flow assertion was updated. No scientific calculation, source, API route or cache contract was changed.

## Sprint F20 — Correções da revisão da comparação

Status: complete.

Fixed: `/results` now reuses a saved analysis only when both the complete analysis input and all four A/B/C laboratory slots still match the current draft. This prevents Simple comparison from combining stale scientific results with a newer live plan. A compatible saved-result notice and the demo-data notice are visible in both modes. Simple comparison receives the same draft snapshot that produced the loaded state, including declared cropping systems, and localizes scenario explanations instead of exposing raw Portuguese in English. Its crop icons wrap safely on narrow screens. Advanced-only explanation requests and technical block construction no longer run while Simple mode is active.

Tests: added unit coverage for compatible cache reuse and rejection after input or laboratory-plan changes. Full `npm run test -- --run` passes (63 files / 425 tests); `npm run typecheck`, `npm run lint` and `npm run build` pass. Targeted Playwright coverage for embedded Future Stories, advanced provenance, one analysis request across mode switching and results/laboratory return passes (4 tests).

Limitations: the complete Playwright suite was not rerun; only the four directly affected end-to-end flows were exercised. Production build emits Node's existing experimental SQLite warning, without failing.

## Sprint F21 — Remoção dos atalhos internos da comparação

Status: complete.

Implemented: removed the horizontal in-page navigation bar from Advanced comparison, including the buttons for Decision at a glance, Scenarios A/B/C, Rain and temperature, Rain minus ET₀, Season and calendar, Soil context and the remaining result blocks. The analysis panels, João's contextual guide, sources, export and Simple/Advanced mode navigation remain unchanged.

Checks: `npm run typecheck`, `npm run lint`, `npm run test -- --run` and `npm run build` pass.

Limitations: this change only removes the duplicated section shortcuts; it does not shorten or reorder the advanced report itself.

## Sprint F22 — João explica os planos junto à fazenda animada

Status: complete.

Implemented: removed the three duplicated A/B/C summary cards that preceded Future Farm Stories in Simple comparison. The scenario selector now uses the direct labels “João explica o plano A/B/C”. For the selected scenario, João's concise reading follows the animated farm in document order and sits beside it on wide screens: potential documented benefits first, then attention points, NASA climate context, remaining unknowns and an expandable sources section. Scenario B/C explanations prioritize their evidence-backed trade-off gains and losses; when none are available, the panel falls back to the selected cycle's existing evidence. No benefit is generated outside the analysis result.

Cleanup: at the user's request, removed the files and directories reported as untracked by `git status`; internal workspace directories such as `.agents`, `.codex` and `.aws` were deliberately preserved.

Checks: React component review, `npm run typecheck`, `npm run lint`, `npm run test -- --run` (63 files / 425 tests), `npm run build` and the targeted embedded Future Farm Stories Playwright flow pass.

Limitations: the full Playwright suite was not rerun. The removed untracked files were not recoverable through Git because they had never been committed.

## Sprint F23 — Resultado direto e catálogo completo no João

Status: complete.

Implemented: removed the `ReviewTransition` pixel-art interstitial from `/results`, so the comparison mode controls follow the Strategy comparison heading directly. Fixed João's next-planting loop: the picker already exposed the complete crop catalog, but `chooseNextPlanting` validated selections through the legacy eight-crop text parser. Selection now validates original IDs through `cropById`. The text parser now derives IDs, Portuguese/English common names and registered metadata aliases from the same combined catalog, while preserving curated aliases such as feijão de corda.

Regression evidence: before the fix, cassava selection stayed on `nextPlanting` and “mandioca” returned no crop. New tests reproduced both failures; after the fix, focused chat tests pass (51/51). Full `npm run test -- --run` passes (63 files / 426 tests); `npm run typecheck`, `npm run lint` and `npm run build` pass.

Limitations: no full Playwright run. The picker-to-flow defect is covered at the real state-transition seam; visual removal is covered by typecheck, lint and build.

## Sprint F24 — Linha do tempo da rotação no Avançado, card D4 e João em duas versões

Status: complete.

Implemented:
- Advanced comparison is replaced by the "Linha do tempo da rotação" interface (design Proposta 2): 24-month lanes A/B/C with crop bars from the real slot windows and bare-soil hatching from `bareSoil`; collapsible evidence bands aligned on the same month ruler (rain, P−ET₀ with second-crop window sums vs A, temperature with the documented range of each scenario's second crop, ZARC per occupied month, erosivity share and bare months in erosive months, GWETROOT, NDVI); hypothetical "E se?" temperature/rain sliders (display shift only, ET₀ not recomputed); keyboard month cursor; side panel "Mês"/"Cenário" (bottom sheet below 1024px); bottom tabs "Solo e relevo", "Fontes e qualidade", "Leve ao técnico" (export + methodology); accessible glossary tooltips. Missing series render as N/D; the prototype's illustrative values were not copied. Code: `components/rotation-timeline/*`, pure model in `lib/rotation-timeline/*`.
- The old advanced blocks (and the João rail/dock and /api/explain-farm call in that view) are no longer rendered there; their files are kept. Every datum they showed is recorded in `docs/ADVANCED_COMPARISON_DATA_INVENTORY.md` (origin field, source, unit, João comment source).
- Simple comparison ends with a D4-style card "Rotação de 24 meses · visão simples" (`components/results/rotation-summary-card.tsx`, `lib/rotation-summary.ts`): lanes with crop sprites and bare-soil months, B/C outcome = second-crop-window P−ET₀ difference vs A (N/D when null) plus a ZARC or trade-off tag, João line and a button to the advanced view.
- "João explica o plano" panel now shows João's sprite, a short plain-language text from the existing data, and the full explanation behind "Ler explicação completa".
- The Future Stories "Comparar" link now opens the advanced timeline.

Checks: `npx tsc --noEmit`, `npm run lint`, `npx vitest run` (65 files / 445 tests) and `npm run build` (in an isolated copy, so the running dev server was not touched) pass. Playwright `future-stories.spec.ts` + `navigation.spec.ts`: 22/24 pass; the 2 failures (home heading "Converse com o João…", explore map-unavailable status) are in untouched screens and pre-date this sprint.

Limitations: the D4 card compares only year 1's second crop; the Climate Risk Lab forecast panel left the advanced view (component and unit tests kept); the timeline layout was verified by e2e only, not by visual review. Next: visual review of the timeline on mobile/desktop, fix the two stale home/explore e2e assertions.

## Sprint F25 — NDVI MODIS municipal nacional (5.571 municípios)

Status: complete — the MODIS MOD13Q1 NDVI series is now available for every Brazilian municipality of the IBGE 2025 catalog, validated and wired into the municipal analysis.

Implemented:
- Source: NASA MODIS MOD13Q1 v061, Terra only (MYD13Q1/Aqua excluded by id prefix `MOD13Q1.`), band `250m_16_days_NDVI`, 250 m nominal, 16-day composites, scale 0.0001, fill −3000, valid raw range −2000..10000. Out-of-range and fill values become `null`, never zero.
- Access: Microsoft Planetary Computer STAC (`modis-13Q1-061`). COGs are read directly over HTTP Range with a minimal built-in TIFF/deflate reader (no new dependencies). The SAS token from `/api/sas/v1/token/{account}/{container}` is kept in memory only; no token or signed URL is stored.
- Points: `data/ndvi-brazil/points.json` has one interior point per municipality of `data/brazil-municipalities.json` (IBGE 2025): 5.571 municipalities, which is the 5.570 in the catalog plus Boa Esperança do Norte/MT (5101837), created in 2025. Method: centroid of the largest polygon when inside the municipality (5.523), otherwise the interior grid point nearest the centroid (48). Every point was checked to lie inside its own municipality geometry; Polygon and MultiPolygon are both handled. Command: `npm run build:ndvi-municipal-points`.
- Pipeline: `npm run fetch:ndvi-brazil` with `--resume`, `--force`, `--concurrency` (1–16), `--uf`, `--ibge`, `--dry-run` and `--source cog|point`. `--source point` is an explicit low-concurrency fallback through the point API. Checkpoint in `data/ndvi-brazil/manifest.json` (format version, product/band, period, processed items, completed municipalities, recoverable and permanent failures, catalog and generator SHA-256, SHA-256 of each `states/<UF>.json`), written atomically (tmp + rename). Raw per-tile values stay in `data/ndvi-brazil/.work/` (gitignored, 29 MB) so a resume does not download again.
- Validator: `npm run validate:ndvi-brazil [-- --require-complete]` writes `data/ndvi-brazil/report.json`. A municipality is `available` with at least 90% of the expected composites listed (23 per year) and at least 70% valid.
- Output: `data/ndvi-brazil/states/<UF>.json` (27 files, 7.5 MB in total). Each record carries the monthly climatology (median per calendar month), observations, valid observations, coverage, status, point, period and provenance.
- Runtime: `lib/climate/ndvi-municipal.ts` `readMunicipalNdvi(ibgeCode)` resolves, in order: (1) the municipal artifact by IBGE code, validated against the IBGE mesh, checksum-verified, and used only when `status` is `available`; (2) the seven exact-coordinate pilot fixtures in `data/ndvi` (unchanged); (3) N/D. It is never resolved by coordinate or UF alone. Only `/api/analyze` passes the IBGE code, from the regional context; climate-only routes (`/api/climate`, `/api/climate-risk`, global) keep the fixture-only behaviour. `next.config.ts` traces the manifest and `states/` for `/api/analyze` on Vercel.
- Copy: when the origin is municipal, the UI and the export show four mandatory caveats: “NDVI MODIS representativo do município.”, “Ponto modelado de 250 m; não representa necessariamente a fazenda.”, “Série histórica, não previsão.” and “Não mede produtividade, saúde da cultura ou condição atual do talhão.” The series is not used for yield, crop recommendation, property degradation, field biomass, soil recovery, irrigation, or as a replacement for local observation.
- Documentation: `docs/DATA_CROSSWALK.md`, `components/methodology/content.ts`, `data/ndvi-brazil/README.md` and `data/README.md` describe the municipal artifact; stale “7 points” and “exists only at demonstration points” statements were corrected.

Bugs found and fixed while piloting:
- Items from 2024 onward lack the STAC `platform` property, so a server-side platform filter silently dropped them. Terra is now selected by the id prefix instead.
- LP DAAC reprocessed composites appear twice for the same tile and date, with a newer production timestamp. Only the latest one is kept.

Evidence (2026-11-15):
- National run: 5.571/5.571 municipalities processed; 0 duplicates, 0 invalid points, 0 failures. Result: 5.556 `available`, 10 `insufficient_coverage`, 5 `unavailable`. Coverage mean 99.78% (min 0, max 100).
- Real period: composites from 2011-01-01 through 2025-12-19 (the last composite ends 2026-01-03). 334 of the 345 expected composites exist per tile in the Planetary Computer catalog; the gaps are in 2023–2025.
- Scope: 15 MODIS tiles, 5.010 STAC items sampled, about 50 thousand range requests, about 69 GB estimated transfer. National run took 59 min 19 s at concurrency 8 (pilots: DF 59 s; GO 5 min 09 s).
- Value validation: exact match against the Planetary Computer point API for 60/60 random points and for the three Rio Verde composites.
- Non-available municipalities (the point falls on water inside the IBGE boundary, where MODIS fills the pixel): `unavailable` in Salvador BA, Madre de Deus BA, Afuá PA, Chaves PA and Arraial do Cabo RJ; `insufficient_coverage` in Japurá AM, Itaparica BA, Saubara BA, Viana MA, Belém PA, Cabedelo PB, Quinze de Novembro RS, Laguna SC, Cananéia SP and Rubinéia SP. The app shows N/D for these 15.
- Tests: 513/513 passing (new: `ndvi-municipal-points`, `modis-sinusoidal`, `cog-reader`, `ndvi-raster-source`, `ndvi-brazil-pipeline`, `ndvi-municipal`). Lint, typecheck and build pass.

Limitations:
- One point per municipality. It is not representative of every land use in the municipality and can fall on water near the coast (the 15 cases above).
- Municipal context only. There is no field-level or farm-level NDVI, and the series does not diagnose the crop.
- Catalog gaps in 2023–2025 (334 of 345 composites per tile).
- The IBGE mesh used is the “qualidade mínima” simplified geometry.

Next: optionally a land-preferring fallback point for the 15 water points. Whether to do it is the user's decision.
## Sprint F26 — Clareza da jornada e recuperação da comparação

Status: complete.

Implemented (2026-11-17): reviewed the home → farm → comparison → laboratory journey with parallel investigation and independent review. The main navigation now exposes Laboratory directly and uses the mobile menu below `lg` to accommodate the fifth link. Comparison explains Simple and Advanced modes; an analysis error offers retry, while missing data links honestly to My Farm. João's farm introduction now describes the map perimeter as exploratory, not a verified property boundary, and identifies available information and gaps. No scientific calculation or evidence source changed.

Checks: `npm run test` passes (71 files, 515 tests); `npm run typecheck` and `npm run build` pass. `npm run lint` fails on three pre-existing React hook errors in `components/estaca/estaca-devices.tsx` (two) and `components/joao/joao-figure.tsx` (one); none is in a modified file.

Limitations / next: no browser-based visual walkthrough was run; verify navigation at narrow desktop widths and keyboard use in the farm arrival modal. Fix the existing lint errors in a separate sprint.

## Sprint F27 — Nomes de culturas, largura da metodologia e diagnóstico N/D

Status: complete (2026-11-17).

Implemented: stored catalog crop labels now resolve to the selected language even when only the other language's name is available; the laboratory's change message uses that resolver. Technical methodology cards, grid columns and water-balance table now permit long content to wrap or scroll within their own panel. `docs/ND_GAPS_REPORT.md` records the causes and a sourced-data improvement plan for nitrogen fixation, bare periods, erosion context, municipal NDVI, ZARC and additional crops. No missing agronomic or NASA value was filled.

Checks: `npm run test` passes (72 files, 516 tests); `npm run typecheck` and `npm run build` pass. `npm run lint` still fails on three pre-existing React hook errors in `components/estaca/estaca-devices.tsx` and `components/joao/joao-figure.tsx`.

Limitations / next: no browser visual check of technical-methodology widths was run. Audit each remaining raw crop-name rendering path and add a responsive browser regression check. Implement the N/D reason codes and evidence inventory in a later sprint, after source review.

## Sprint F28 — Nomes livres reconhecíveis e motivos de N/D

Status: complete (2026-11-17).

Implemented: exact normalized matching of free-text crop names to catalog names and registered aliases, with ambiguous/novel names left unlinked. On farm-history save, a unique match is stored by stable catalog ID; display follows the selected language. Added a crop × field evidence inventory with source, verification, cultivar and context; the catalog distinguishes partial sourced profiles from fields without a verifiable parameter. Added stable reasons and next actions for unknown nitrogen fixation, bare-soil interval, erosion context, municipal NDVI and ZARC. The NDVI artifact reader now reports coverage, unavailable-point, missing-record, missing-artifact and checksum gaps without converting them to measurements; the advanced source panel shows the specific gap. ZARC unknown cells show the existing rule note by crop. Scientific values and selection logic did not change.

Checks: `npm run test` passes (74 files, 519 tests); `npm run typecheck` and `npm run build` pass. `npm run lint` remains blocked by three pre-existing React hook errors in `components/estaca/estaca-devices.tsx` and `components/joao/joao-figure.tsx`.

Limitations / next: catalog evidence is still incomplete for many crops; adding Kc, cycles, limits or regional windows requires primary-source review and applicable context. No browser visual check was run. The three unrelated lint errors remain for a separate sprint.

## Sprint F29 — Inventário reproduzível de N/D

Status: complete (2026-11-17), baseline and ownership inventory.

Implemented: `npm run audit:nd` reads the 28 catalog crops, active source records, municipal NDVI report and ZARC index and writes `docs/nd-audit/inventory.json` plus a summary. The matrix has 224 crop × core-field rows with source, URL, context, cultivar, verification and seed-value status. It also indexes 272 source lines that can display N/D, grouped by data family and planned sprint. Source presence is explicitly not treated as national applicability or a projected engine value.

Evidence/checks: 63/224 crop-field rows have at least one active verified non-null record; NDVI report has 5,556 available/5,571 processed municipalities. `npm run typecheck`, `npm run test -- --maxWorkers=4` (75 files, 520 tests) and `npm run build` pass. `npm run lint` fails on the three previously documented React hook errors outside this sprint.

Limitations / next: a source-code N/D occurrence may only render an upstream unknown; runtime tracing of representative cases remains in F30–F35. The inventory does not fill missing measurements. Next: F30, complete producer inputs and crop-window evidence one sprint at a time.

## Sprint F30 — Entradas e janelas da rotação

Status: parcial; encerrado a pedido do usuário (2026-11-18). Não avançou para F31.

Implemented: added an optional producer supplied start month for the second crop to the input schema and farm history form. The rotation engine uses it when present and otherwise retains the month observed in crop history; absent months remain unknown. The N/D action for a missing month now points to the farm history field, while missing slots point to the Laboratory. Added tests for an absent start month, an explicit month, and overlapping windows without double counting occupancy.

Evidence/checks: `npm run typecheck`, `npm run build` and `git diff --check` pass; `npm run test -- --maxWorkers=4` passes (75 files, 523 tests). `npm run lint` still fails on the same three pre-existing React hook errors in `components/estaca/estaca-devices.tsx` and `components/joao/joao-figure.tsx`.

Limitations / next: 17 of 28 crops still have no verified cycle record in the inventory (`ruziziensis`, `cassava`, `pumpkin`, `sweet_potato`, `peanut`, `watermelon`, `lettuce`, `tomato`, `carrot`, `kale`, `onion`, `bell_pepper`, `okra`, `coffee`, `banana`, `cacao`, `acai`). Existing four-month fallback windows remain explicitly presumed, not measured. F30 acceptance is not met until source review, context selection and the remaining slot cases are completed. The F31–F35 data acquisition and validation sprints are pending; no missing agronomic or NASA value was fabricated.

## Sprint F31a — Evidência contextual de ciclo Plantaê

Status: implemented; build verification pending.

Implemented: integrated `data/plantae_ciclos_17_culturas_2026-11-18.json` as a separately validated Zod dataset. Enforced 17 unique IDs, HTTP(S) source URLs, catalog ID resolution, positive ordered ranges, and null terminal-cycle values for `not_applicable_as_single_cycle`. Crop details now show supplied ranges and milestones with cultivar, purpose, region, system, definition, integration note, source quote, locator, access date and URL. Dataset ranges are not projected into the rotation engine; this prevents regional references, first harvests and perennial milestones from becoming field-level slot durations.

Checks: `npm run typecheck` passes; `npm run test -- --maxWorkers=4` passes (76 files, 525 tests). `npm run lint` reports the same three existing React hook errors in `components/estaca/estaca-devices.tsx` and `components/joao/joao-figure.tsx`.

Limitations / next: production build pending. Dataset is evidence presentation only; cycle ranges are not customized to a farm cultivar, region or management system and do not affect rankings or slot windows.

Follow-up (2026-11-18): corrected the catalog summary to show contextual ranges without calling them missing, included those sources in catalog coverage, and added scenario crop references and milestones to the Evidence Center. Typecheck and build pass; 76 test files / 525 tests pass. Lint still reports the three previously recorded hook errors. Automatic slot selection remains unimplemented: the current slot model does not record cultivar, management or cycle-start convention, and the dataset contains context-specific and non-terminal milestones. The offline N/D audit still requires an update for this separate dataset. No contextual range was promoted to a field-specific duration.

## Sprint F31b — Inventário offline de ciclos contextuais

Status: complete (2026-11-18).

Implemented: `npm run audit:nd` now includes the 17-crop Plantaê dataset, retaining each complete contextual record and milestones in the cycle row. Nine non-null ranges count as source records, including one explicitly conditional on a harvest assumption; eight null cycles retain their milestones without counting those as terminal cycles. The generated report distinguishes source presence from applicability and automatic engine projection. The matrix now has 72 of 224 crop-field combinations with a verified or conditionally verified source record.

Checks: audit generation, typecheck, build and 76 test files / 525 tests pass. Lint still fails on the three pre-existing React hook errors in `components/estaca/estaca-devices.tsx` and `components/joao/joao-figure.tsx`.

Limitations / next: audit coverage does not establish applicability to an individual farm; automatic contextual cycle selection remains pending.

## Sprint F31c — Dataset de simulação 2.2

Status: complete for dataset ingestion and presentation (2026-11-18).

Implemented: imported the supplied `data/plantae_ciclos_17_culturas_v2.2.json` without replacing the historical evidence dataset. Strict Zod validation preserves all supplied fields and enforces unique catalog IDs, ordered positive ranges, HTTP(S) sources, policy restrictions and no automatic release for perennials. Added a pure resolver requiring explicit context confirmation and rejecting recommendation/ZARC use. Catalog details and the Evidence Center show the current simulation ranges, start/end events, source locators, milestones, estimates and warnings. Offline inventory retains each full 2.2 record as `simulationReference`, separately from verified-evidence counts.

Checks: audit generation, typecheck, build and 77 test files / 529 tests pass; diff check passes. Lint still fails on the three previously recorded React hook errors outside these changes. Tests compare the parsed dataset to the entire input JSON and verify confirmation, prohibited uses, perennial occupancy and invalid ranges/IDs.

Limitations: this sprint integrates the supplied dataset and resolver; the existing rotation-slot UI and engine do not yet collect confirmation or call the resolver, so automatic rotation windows are unchanged. No independent agronomic re-verification of the supplied source claims was performed.

## Sprint F31d — Confirmação por slot, janelas 2.2 e fechamento de lint

Status: complete (2026-11-18).

Implemented: Laboratory slots expose the 2.2 cultivar, region, system, start/end events, range, source and warning alongside an explicit confirmation checkbox. Confirmation is retained by the LabPlan/storage schema and revoked on crop change. Confirmed slots use the pure simulation resolver to build monthly exploratory windows (ceiling of maximum days / 30); unconfirmed 2.2 slots retain unknown occupancy. Slot assessments carry the calculated window to bare-soil analysis, timeline, comparison summary, NASA insight and farm weather views. Source links and estimate warnings accompany simulation results; ZARC continues using the original official rules independently of this confirmation. Perennial simulation windows retain the 24-month horizon without a terminal cycle; permanent crops remain outside replaceable annual slots as required by the product model.

Fixed: removed an unused ref written during render in Estaca, initialized demo device data directly, and kept network state updates in asynchronous callbacks. João's variant is selected in a cancellable animation-frame callback with mood-aware fallback, avoiding synchronous effect state changes and stale art.

Checks: lint and typecheck pass; all 77 unit test files / 531 tests pass, including engine integration for confirmation, revocation, occupancy and unchanged ZARC, plus perennial horizon checks. Audit and diff checks pass. Production build passes.

Limitations: the supplied agronomic claims have not undergone an independent source review; windows are exploratory and explicitly contextual, never a recommendation or an inferred harvest forecast. No browser visual walkthrough was run in this sprint.

## Sprint F31e — Lote 1: pesquisa de FBN e palhada

Status: dataset integrated for research review (2026-11-18).

Implemented: retained the supplied 56 records for 28 crops and two fields in `data/plantae_F31_lote1_fbn_palhada_28_culturas_2026-11-18.json`, validated with Zod and exposed in crop details and the Evidence Center with context, references, limitations, conflicts and a clear pending-review label. The reproducible N/D audit records the full research entry in each corresponding row and reports 24 source-bearing values and 32 insufficient-source entries separately from approved coverage. No values are projected into catalog parameters, engine calculations or recommendations while review is pending.

Evidence and checks: 23 residue records in the supplied file have `evidenceType: qualitative_potential` rather than `qualitative_residue_behavior`; the discrepancy is preserved and flagged for review. Two sampled Embrapa URLs returned 502 and 403 during automated access, so the source claims are not independently verified. `npm run audit:nd`, lint, typecheck, build and 78 unit test files / 533 tests pass. Typecheck was rerun after build because concurrent Next.js type generation caused a transient missing-generated-file error.

Limitations / next: review each source and the 23 field/type discrepancies with agronomic expertise before promotion. Existing verified-source counts are unchanged; pending evidence is not evidence of field-level nitrogen fixation or observed residue.

## Sprint — Limpeza de arquivos redundantes

Status: complete (2026-11-18).

Implemented: removed the root copy of the F31 lot 1 JSON after SHA-256 confirmed it was identical to the application copy under `data/`; all imports and the audit use the latter. Removed three unreferenced, completed bootstrap/integration prompt files: `fieldshift_codex/SPRINT_PROMPTS.md` and the `CODEX_INTEGRATION.md` files from the P0 and P1 asset packs. Preserved the scoped AGENTS files, project specification, asset manifests, licenses, generators, source packs, and gamification materials because they have distinct instructions, reproducibility value or existing dependencies. No empty project directories were found.

Checks: lint, typecheck and 78 unit test files / 533 tests pass. Production build passes. A simultaneous duplicate build briefly failed to acquire Next.js's build lock; the build was rerun after the first completed.

Limitations / next: original source art and documentation with uncertain historical or licensing value remain in place. No changes to runtime functionality were intended.

## Sprint — Consolidação do planejamento e instruções

Status: concluído (2026-11-18).

Implementado: reunidos o contrato histórico do produto, o plano de N/D e todo o histórico de sprints em `PLANEJAMENTO.md`; criado um único `AGENTS.md` na raiz, conciso, com regras científicas e referência ao planejamento central. Removidas as cópias anteriores após migração e atualizadas as referências ativas. As especificações históricas de gamificação e wireframes foram incorporadas ao apêndice; as pastas `fieldshift_codex` e `fieldshift_gamification_codex` foram removidas após consolidação. Pacotes de assets, licenças, manifestos e dados usados pela aplicação permanecem.

Verificações: lint, typecheck, build e 78 arquivos de testes / 533 testes passaram.

Limitações / próximo sprint: completar verificação dos critérios de F30 e revisão agronômica do lote F31 antes de promover dados pendentes.


## Sprint F31f — Lote 2: pesquisa de temperatura e pH

Status: integrado como pesquisa contextual pendente de revisão (2026-11-18).

Implementado: `data/plantae_F31_lote2_temperatura_ph_28_culturas_2026-11-18.json` preserva integralmente as 56 referências recebidas, com validação Zod das 28 culturas, duas variáveis por cultura, fontes HTTP(S), unidades, limites ordenados e política que proíbe pontuação automática. Fichas e Centro de Evidências exibem contexto, definição, limitações, conflitos e fonte; o alvo de pH do arroz é apresentado como meta, não faixa de tolerância. O inventário registra cada pesquisa pendente separadamente; temperatura aparece na linha `idealTempC` apenas para localização, sem ser promovida a limite viável ou parâmetro do motor.

Verificações: lint, typecheck, build e 79 arquivos de testes / 535 testes passaram. Os testes preservam os 56 registros, impedem promoção automática e rejeitam duplicatas, intervalos invertidos e alterações da política.

Limitações / próximo passo: nenhuma das 56 fontes foi submetida a revisão agronômica independente neste sprint. Estatísticas de temperatura, cultivar, sistema e método de pH precisam ser compatíveis antes de qualquer uso futuro; ECOCROP não comprova adequação municipal. Continuar lote 3 e revisão de evidências.


## Sprint F31g — Registro da conferência informada das fontes

Status: concluído.

Implementado: registrado no catálogo, Centro de Evidências e inventário que o usuário informou ter conferido os links dos lotes 1 e 2 no ChatGPT web. Os dados originais, conflitos e estados de revisão foram preservados; essa informação não representa validação agronômica independente. As referências já estão disponíveis para consulta contextual. Não foram promovidas a limites automáticos ou a medições de talhão, respeitando os próprios contratos dos lotes.

Verificações: auditoria, lint, typecheck, build, 79 arquivos de teste e 535 testes passaram.

Limitações / próximo passo: a conferência relatada não fornece decisão por registro, nem prova aplicabilidade local. Permanecem 32 entradas sem valor e 23 divergências de tipo do lote 1; prosseguir com revisão agronômica e demais lotes.


## Sprint F31h — Lote 3: pesquisa de sistema radicular

Status: integrado como referência contextual (2026-11-18).

Implementado: `data/plantae_F31_lote3_sistema_radicular_28_culturas_2026-11-18.json` preserva integralmente os 28 registros recebidos, validados com Zod. Fichas, Centro de Evidências e inventário exibem arquitetura, profundidades, definição, condições de solo, fases, fontes adicionais, conflitos e limitações. Duas culturas não têm profundidade principal numérica; mínimos ausentes permanecem nulos. Valores por fase são identificados como tais. A pesquisa não é convertida em classe radicular nacional, medição do talhão, adequação municipal, ETc ou irrigação.

Evidência e verificações: usuário informou conferência das fontes no ChatGPT web; a revisão agronômica independente permanece pendente. Auditoria, lint, typecheck, build e 80 arquivos de teste / 538 testes passaram. Testes cobrem preservação do JSON, lacunas, fases, fração de raízes, duplicatas, limites invertidos e proibição de pontuação.

Limitações / próximo passo: profundidades têm definições e condições distintas e não devem ser comparadas diretamente. Concluir revisão agronômica e demais lotes de F31.


## Sprint F31i — Lote 4: Kc e fases de cultivo

Status: integrado como referência contextual (2026-11-18).

Implementado: `data/plantae_F31_lote4_kc_ciclos_28_culturas_2026-11-18.json` preserva integralmente os 56 registros recebidos, validados com Zod. Fichas e Centro de Evidências exibem valores por fase, condições, fonte, conflitos e limitações; o inventário preserva os registros como pesquisa pendente sem modificar os valores de motor, os ciclos 2.2 ou as janelas. Das 56 entradas, 23 contêm valores de Kc, 20 contêm fases e 13 não têm valores. As referências não alimentam ETc, irrigação ou decisão automática.

Evidências e verificações: o usuário informou conferência das fontes no ChatGPT web; isso não substitui a revisão agronômica independente. A soma das fases de sorgo (125 dias) difere do total impresso (130 dias), como já sinalizado no lote e agora no inventário. Lint, typecheck, build, 81 arquivos de teste / 540 testes e auditoria passaram; teste focado também confirmou a divergência após regeneração.

Limitações / próximo passo: Kc depende de fase, clima, espécie e manejo; exemplos de fases não definem liberação do talhão. Revisar agronomicamente e resolver divergências antes de qualquer promoção futura.


## Atualização — Situação F29–F35 e inventário

Status: atualização documental concluída (2026-11-18).

Implementado: distinguidos os 63 registros da linha de base histórica das 72 combinações com fonte do inventário atual; o resumo agora registra 540 testes e explicita que o inventário F29 não concluiu o rastreamento de todos os N/D. Corrigida a descrição gerada do uso do dataset histórico de ciclos e das janelas exploratórias 2.2 confirmadas por slot.

Verificações: auditoria regenerada, lint, typecheck, build e 81 arquivos de testes / 540 testes passaram.

Limitações / próximo passo: F30 e F31 continuam pendentes dos critérios descritos acima. Presença de fonte não estabelece aplicabilidade ao talhão nem substitui revisão agronômica.


## Apêndice histórico — gamificação e experiência

Os documentos abaixo foram incorporados integralmente para consulta histórica; `AGENTS.md` e a situação atual no início deste arquivo prevalecem sobre instruções antigas de migração.

# Field Shift — Especificação de UX gamificada e implementação pelo Codex

Versão: 2.0 | 12/11/2026 | Status: design/implementação; não é validação agronômica.

## 0. Decisão de produto e mudança em relação ao projeto anterior

**Substituir o wizard com 5 formulários sequenciais por uma experiência exploratória de mapa + cartas de culturas + linha do tempo agrícola + laboratório de rotações + comparação.** O produto atende o Brasil nacionalmente: o usuário deve poder clicar em qualquer coordenada brasileira e consultar o contexto disponível, com posição editável manualmente. Rio Verde é apenas um exemplo. O mapa pode manter inspeção ambiental global, mas fora do Brasil não há promessa de jornada agronômica ou contexto regional brasileiro.

**Distinção científica obrigatória:** escopo Brasil nacional ≠ fornecer recomendação agronômica validada para qualquer talhão brasileiro. O motor avalia a disponibilidade e aplicabilidade de cada evidência de cultura/regra **na coordenada, município, estação, tipo de solo e contexto de manejo selecionados**. Quando incompletos, apresentar carta informativa ou comparação parcial somente para indicadores sustentados; NÃO inventar adequação, classificação, Kc, janela de semeadura ou recomendação regional. Manter estados explícitos `supported`, `partial`, `insufficient_evidence`, `unavailable`.

**Objetivo da demo:** usuário seleciona ponto no mapa → vê perfil climático verificado → abre painel de culturas com indicadores suportados e incerteza → monta histórico → explora três estratégias (inclui linha de base) → muda prioridades → compara resultados e evidências.

## 1. Não objetivos

Não criar mundo 3D, personagens, loot, moedas, XP, rendimento de safra inventado, saúde do solo inferida diretamente de clima, ranking sem base, simulação NPK sem análise de solo, previsão de clima futuro, recomendação de fertilização/irrigação prescritiva, ranking agrícola brasileiro sem dados locais aplicáveis. Não insistir em drag-and-drop como única interação (touch/teclado precisam de alternativa).

## 2. Contexto do projeto existente

- Projeto original: Next.js App Router, TypeScript strict, Tailwind/shadcn, Zod, Recharts, Vitest/Playwright, API NASA POWER.
- Telas atuais: Localização, Histórico (1 obrigatório + até 2 opcionais), Solo, Prioridades, Revisar. **Reutilizar lógica e validação**; redesenhar a apresentação sem reimplementar o motor agronômico do zero.
- Catálogo ativo P0: soja, milho, sorgo granífero, girassol, feijão-caupi, *Urochloa ruziziensis*. P1: algodão, feijão-guandu (cartas de exploração opcionais; sem indicação automática se não habilitadas). Milheto e crotalária excluídos do escopo prioritário.
- Imagens: usar sprites existentes no projeto, PNG transparentes; fornecer fallback textual para imagens faltantes; `image-rendering: pixelated` e dimensões apropriadas.
- Atualizar instruções existentes que limitem recomendação ao piloto brasileiro. Substituir regra `location === Rio Verde` por `evidenceCoverageAssessment(location, crop, rotation, soil, season, management)`.

## 3. Stack proposta, sujeita à inspeção do repositório

- Mapa: MapLibre GL JS + react-map-gl/maplibre **ou** integração direta com MapLibre (escolher uma). Consultar versão instalada e compatibilidade com Next.js antes de adicionar. Componente client-only via import dinâmico; SSR do app permanece seguro.
- Estilo cartográfico de provedor com autorização e atribuição; configurar `NEXT_PUBLIC_MAP_STYLE_URL` para estilo/tiles permitidos. Não usar tiles públicos do OpenStreetMap em volume incompatível com a política de uso. Para demo, estilo público autorizado e atribuição sempre visível. Fallback sem tiles: seleção por latitude/longitude e entrada textual de coordenadas.
- Geocoding opcional; não depender de serviço gratuito sem SLA. Não enviar lat/long a serviços externos além daqueles necessários e consentidos para dados climáticos/mapa. Sem solicitação de localização do dispositivo por padrão.
- Manter motor agronômico como funções puras. Não transformar o mapa em fonte de scores.
- Se o mapa for bloqueador de prazo, implementar marcador em mapa leve ou coordenadas com visualização de contexto; não bloquear fluxo científico.

## 4. Modelo de domínio e contratos

### 4.1 Tipos a acrescentar / adaptar

```ts
type GeoPoint = { latitude: number; longitude: number; label?: string };
type EvidenceStatus = 'supported' | 'partial' | 'insufficient_evidence' | 'unavailable';
type DataOrigin = 'nasa_power' | 'soilgrids_prepared' | 'user_lab' | 'zarc' | 'embrapa' | 'fao' | 'peer_review' | 'user_input';
type EvidenceRef = {
  id: string; title: string; institution: string; url: string;
  publicationDate?: string | null; accessDate: string;
  pageOrSection?: string | null; excerpt?: string | null;
  applicableRegions?: string[]; cultivars?: string[];
};
type MeasuredIndicator = {
  id: string; label: string; value: number | string | null; unit?: string;
  status: EvidenceStatus; explanation: string; sources: EvidenceRef[];
  spatialResolution?: string | null; temporalCoverage?: string | null;
};
type CropCardModel = {
  cropId: string; displayName: string; imageUrl: string;
  roles: Array<'commercial' | 'cover' | 'forage'>;
  status: EvidenceStatus; indicators: MeasuredIndicator[];
  warnings: string[]; missingEvidence: string[];
};
type RotationSlot = { id: string; year: number; seasonId: string; cropIds: string[]; startMonth?: string; endMonth?: string };
type RotationScenario = {
  id: string; kind: 'baseline' | 'suggested' | 'custom'; label: string;
  slots: RotationSlot[]; eligible: boolean; indicators: MeasuredIndicator[];
  warnings: string[]; missingEvidence: string[];
};
type AnalysisSession = {
  schemaVersion: 2; point: GeoPoint | null;
  cropHistory: Array<{ cropId: string; start: string; end: string; management?: string }>;
  soil: { provenance: 'user_lab' | 'regional_estimate' | 'unknown'; ph?: number | null; phMethod?: string | null; texture?: string | null; soc?: number | null };
  priorities: { water: number; soil: number; operations: number };
  irrigation: 'yes' | 'no' | 'unknown';
  scenarios: RotationScenario[];
};
```

Não confundir `missingEvidence` com zero. Edição de históricos pode conter cultura não cadastrada: armazenar como `other` com rótulo do usuário, sem inferir atributos.

### 4.2 Contratos API / funções

- `GET /api/climate?lat={...}&lon={...}` → `{ location, source, datasetVersion?, observationPeriod, spatialResolution?, status, metrics[], warnings[] }`. Implementar proxy NASA POWER existente, com validação Zod, timeout, caching e rate limiting razoável. Dados devem ser reais; fixtures testadas e identificadas se houver fallback de demonstração. Coordenadas válidas `[-90,90]`, `[-180,180]`. Click em oceano: perfil climático possível, **sem indicação de cultivo terrestre**.
- `POST /api/evaluate-location` com `{ point, season?, soil?, cropIds? }` → `{ locationStatus, crops: CropCardModel[], missingEvidence, warnings }` baseado no catálogo e regras de aplicabilidade, nunca por proximidade arbitrária de município.
- `POST /api/rotation-scenarios` com `{ session }` → `{ scenarios, comparisonStatus, caveats, evidenceRefs }`. Garantir linha de base, mais até 2 estratégias justificadas se viáveis. Se faltarem dados: preservar baseline e fornecer cartões de alternativas exploratórias sem nota, ou mensagem “não há evidência suficiente”; nunca preencher três recomendações fictícias.
- Se existente motor no cliente, rotas são apenas adaptadores; evitar duplicação de lógica. Resposta deve identificar API offline, falta de parâmetros, janela não validada, e erro de dados.

### 4.3 Cobertura brasileira e níveis de avaliação

1. **Clima no Brasil**: série NASA POWER para coordenadas brasileiras; apresentar período, unidade, resolução/limitações. A consulta global pode permanecer como ferramenta técnica separada.
2. **Dados locais opcionais**: solo laboratório e histórico fornecidos pelo usuário; solo regional brasileiro estimado somente quando produto/arquivo confiável disponível. Nunca inventar propriedade do talhão.
3. **Viabilidade de cultura**: por cultura e local, verificar (a) evidência climática aplicável, (b) ciclo/fenologia e calendário aplicáveis, (c) limitações de solo relevantes, (d) compatibilidade entre cultivos e manejo, (e) fontes. Sem validação de calendário/região, exibir `partial`/`insufficient_evidence`.
4. **Estratégias**: comparativo somente para dimensões com dados. Nunca normalizar ausência como zero ou gerar score agregado quando faltam dimensões críticas. Exibir “comparação parcial” e quais variáveis faltam.
5. **Rótulos de interface**: “Compatibilidade com dados disponíveis”, não “Melhor cultura da região” sem base; “Condições históricas”, não “Previsão”; “Indicador relativo”, não “probabilidade”.

## 5. IA de interação e etapas (novo fluxo)

### 5.1 Navegação

Rotas sugeridas: `/explore` (mapa inicial), `/farm` (histórico/solo/prioridades em drawer/abas), `/lab` (deck e montador), `/results` (comparador), `/methodology` (fontes, limitações). Preservar URLs atuais mediante redirecionamento ou link contextual. Navegação persistente `Explorar | Minha fazenda | Laboratório | Comparar | Metodologia` com indicação de progressão, mas sem bloqueio em wizard.

### 5.2 Tela A — Atlas / mapa do Brasil

- Mapa ocupa maioria da viewport e permite pan/zoom/click, pino movível.
- Busca de cidade é opcional; entrada manual lat/lon sempre disponível; botão “Usar exemplo” seleciona Rio Verde **apenas como exemplo**, nunca filtro obrigatório.
- Painel direito mostra local, métricas climáticas históricas, status de evidência e cartas de cultura (visual compacto). Antes de consulta, instrução clara.
- Categorias de painel: `Clima observado` e `Culturas para explorar`; não inventar ranking. Cartas não habilitadas exibem `Dados insuficientes` com explicação.
- Camadas `Precipitação`/`Temperatura` só se houver raster/tiles ou geodados reais; senão usar gráficos temporais de ponto e alternância de indicador, nunca pintar um heatmap sintético como observação NASA.
- CTA: `Usar este local` → mantém pin + leva à Minha fazenda.

### 5.3 Tela B — Minha fazenda

- Linha do tempo de um a três eventos históricos editáveis (cartas de cultura + início/fim); campo de cultura “Outra”; detecção de sobreposição com mensagem clara.
- Solo opcional em painel expansível com indicação de origem e método de pH. Irrigação e prioridades com sliders e valores numéricos.
- Preview de clima por janela selecionada; se faltarem datas, “sem janela definida”.
- Salvar rascunho versionado localmente; limpar/restaurar rascunho com confirmação.

### 5.4 Tela C — Laboratório de rotações

- Deck de 6 cartas P0; P1 apenas informativas se presentes; cada carta abre ficha com evidência e riscos.
- Três colunas: `Atual (linha de base)`, `Alternativa 1`, `Alternativa 2`.
- Horizonte sugerido: dois anos agrícolas, slots por estação/janela em função da localidade; **não assumir “safra/safrinha” globalmente**. Rótulos genéricos `Temporada A/B` configuráveis pelo usuário; onde dados locais verificados permitam, exibir nomes regionais.
- Arrastar e soltar é enhancement opcional; **obrigatório** botão `Adicionar/Trocar cultura`, acessível por teclado e celular.
- Ações `Duplicar atual`, `Gerar opções com evidências`, `Desfazer`, `Limpar alternativa`, `Comparar`.
- Atualizar indicadores com debounce se necessário; estados `calculando`, `parcial`, `insuficiente`. Nunca apresentar ganho de 20% sem modelo validado.
- Consórcio milho + braquiária apenas se regra específica estiver presente/aplicável; não habilitar combinações livres sem evidência.

### 5.5 Tela D — Comparador

- Três estratégias lado a lado desktop; vertical com seletor de cenários mobile.
- Métricas água, cobertura/potencial de solo, diversidade, risco, operação/comercial **somente quando sustentadas**; `N/D` caso contrário.
- Marcas contextualizadas `Menor demanda hídrica estimada`, `Mais diversidade funcional` somente com cálculos reais; evitar selo “campeão” absoluto.
- Mostrar “Por quê?” expandable com fontes, unidades, janelas, metodologia, limitações. Alternar pesos das prioridades e recálculo com explicação do ranking.
- Diferenciar `baseline`, `partial` e `eligible`; em localização sem evidência, comparação deve ensinar por que não é possível concluir, mas manter exploração de cartas e clima.

### 5.6 Tela E — Metodologia

- Fontes NASA, Embrapa/FAO/MAPA, metodologia, classes de evidência, data de obtenção, tratamento de dados ausentes, resolução e alertas científicos.
- Linha clara: observação histórica vs inferência agronômica vs dado informado pelo usuário.

## 6. Sistema visual / gamificação

- Dark navy já existente + verde-lima de ação, pixel art apenas nas culturas e elementos pontuais; não tornar textos científicos pixelados.
- Cartas: sprite, nome, finalidade, indicadores contextualizados com unidade e estado; cor nunca única via de comunicação; legenda para barras e `N/D`.
- Microinterações 150–250 ms: hover, seleção, mudança de slot e mini-animacão do resultado. Respeitar `prefers-reduced-motion`.
- Três estados dos cards: `Explorável`, `Análise parcial`, `Sem evidência local` (não confundir com inadequação real).
- A satisfação vem de experimentar cenários, não de moedas, XP ou recompensas falsas.

## 7. Acessibilidade, responsividade e comportamento nacional

- Desktop ≥1024px: mapa ~65% + painel ~35%; tablet: drawer; mobile <768px: mapa topo e bottom sheet; controles sticky sem obstruir atribuição do mapa.
- Teclado: pino por coordenadas, seleção das cartas por botões, edição por dialog, rotação sem DnD; foco visível, labels, contraste, aria-live para resultados sem excesso de anúncios.
- i18n pt-BR/en preservado, nomes botânicos consistentes; coordenadas numéricas decimais e unidades explícitas; datas para hemisférios diferentes sem assumir mês de plantio brasileiro.
- Estado de erro de rede, carregamento, dados ausentes, terreno não agrícola, rejeição de seleção, falha de tiles e sessão de rascunho migrada.
- Privacidade: coordenadas e histórico em `localStorage` somente se o usuário aceitar rascunho; botões de apagar e não logar coordenadas arbitrárias no backend.

## 8. Critérios de aceite verificáveis

**Brasil nacional:** clicar em pelo menos três pontos geograficamente distantes em UFs diferentes salva coordenadas e consulta NASA POWER; a resposta informa cobertura, município e fonte. Não inventar adequação agrícola fora da evidência aplicável.

**Atlas:** click/pin atualiza localização, mostra loading/erro, panel coerente, acessível sem mapa via coordenadas; mapas com atribuição e fallback.

**Cartas:** seis culturas P0 visíveis, com pixel art/fallback; dados sem evidência aparecem como `N/D`, indicação de origem e expansão de fontes.

**Histórico:** um evento obrigatório e até dois opcionais com datas; mensagens para datas inválidas; local e inputs sobrevivem à navegação e migração de rascunho.

**Lab:** baseline imutável por padrão (edição apenas em cópia), duas alternativas editáveis; troca por botão em mobile/teclado; nenhuma combinação inválida silenciosa; recálculo sem scores fictícios.

**Resultados:** cada métrica tem origem; comparação parcial apresentada como parcial; alterar prioridade só muda ranking onde computável; `/methodology` acessível.

**Qualidade:** lint, typecheck, testes unitários da cobertura/evidência/slots, Playwright ponta a ponta desktop e mobile, build; sem token embutido nem dependência de API no teste unitário.

## 9. Plano de sprints para Codex (incremental, preservar dados reais)

### Sprint G0 — Auditoria e arquitetura (2–3 h)
- Inspecionar repositório, componentes, dados, rotas e estrutura antiga. Mapear regras de Rio Verde hardcoded. Escrever ADR curta (map, navigation, coverage). Não quebrar lógica atual.
- Aceite: diagnóstico de arquivos + plano de migração e testes atuais verdes.

### Sprint G1 — Atlas Brasil (5–7 h)
- Implementar mapa client-only, pino click/drag, busca opcional, coordenadas, fallback, painel climático NASA e exemplo Rio Verde sem geofence.
- Aceite: pontos em 3 continentes, eventos de clique e erro, fonte e período, testes de componentes/integração.

### Sprint G2 — Deck e painel lateral (4–5 h)
- Integrar sprites reais, cards e fichas; classificar evidências por local/cultura; retirar “fortes na região” de cards sem suporte; UX loading/partial/unknown.
- Aceite: seis P0, N/D não vira zero, fontes clicáveis, navegação por teclado.

### Sprint G3 — Fazenda em timeline (4–5 h)
- Transformar histórico em slots de timeline; solo e prioridades em painéis; migrar draft antigo; preservar validações.
- Aceite: um a três eventos, adição/remoção mobile, datas válidas e estado persistente.

### Sprint G4 — Laboratório interativo (6–8 h)
- Três cenários (baseline + 2), slots de ano/temporada, menus trocar/adicionar, replicar base, regras do motor existente e faltas de evidência. Drag-and-drop somente se sobrar tempo.
- Aceite: atualização imediata sem falsos scores e sem combinações não validadas.

### Sprint G5 — Comparação e acabamento (5–7 h)
- Comparação, rótulos de cobertura, fontes, prioridades, demo guiada, responsive, i18n, Playwright e build/deploy.
- Aceite: fluxo completo ponta a ponta; estado regional brasileiro insuficiente é honesto e útil; sem quebra de navegação.

**Prioridades de corte:** primeiro mapa + seleção brasileira + cards contextualizados + timeline + baseline/2 alternativas + comparação honesta. Cortar em ordem: layers geoespaciais, geocoding, DnD, animações, modos de jogo, estilo avançado. Nunca cortar proveniência/validação.

## 10. Riscos e decisões de produto

- `MapLibre` exige estilo e tiles de provedor autorizado; se offline, fallback coordenadas mantém aplicativo operante.
- NASA POWER possui resolução regional; clique não equivale a medição da parcela. Não desenhar precisão de talhão.
- Localização mundial não implica calendários agrícolas globais; interface deve suportar "desconhecido" e exigir entrada local no caso necessário.
- Dados SoilGrids preparados podem não cobrir todas as coordenadas; nunca criar pH/CTC genérico.
- Fontes de Rio Verde ou ZARC não devem ser aplicadas fora da região de validade; avaliações exploratórias não são recomendações locais.
- O usuário pode selecionar mar/oceano; mensagem de contexto e continuar explorando clima se disponível, mas desabilitar rotação agrícola naquele ponto.

## 11. Instrução pronta para o Codex

> Leia `GAMIFICATION_SPEC.md`, `UX_WIREFRAMES.md`, `AGENTS.md` e os arquivos de especificação atuais. Preserve a implementação existente sempre que possível. O objetivo é transformar o wizard em um atlas interativo do Brasil com cartas pixel art, timeline agrícola, laboratório de três rotações e comparador explicável. Remova o geofence Rio Verde da seleção, mas NÃO trate evidências de um município, UF ou lote de solo como válidas em outro. Comece **somente** pelo Sprint G0. Antes de codificar, reporte os componentes existentes, regras hardcoded e plano de migração. A cada sprint, implemente alterações mínimas, valide lint/typecheck/test/build e reporte arquivos alterados e lacunas. Não invente dados científicos, indicadores regionais ou notas.


### Wireframes históricos de experiência

# Field Shift — Wireframes textuais completos (desktop + mobile)

Versão 2.0 | Layouts conceituais, não imagens finais. Todos os valores abaixo são placeholders de UI **sem valores científicos inventados**.

## I. Fluxo geral

```text
[Landing / Iniciar exploração]
       |
       v
[ATLAS BRASIL /explore] -- clicar no mapa --> [PIN + PAINEL REGIONAL]
       |                                      |
       |                                      +-- [Carta de cultura] --> [Ficha detalhada]
       v
[MINHA FAZENDA /farm] -- histórico (3 cultivos) + solo + prioridades
       |
       v
[LABORATÓRIO /lab] -- baseline + alternativa 1 + alternativa 2
       |                 alterar cartas, períodos, prioridades
       v
[COMPARAÇÃO /results] -- indicadores suportados / N-D + evidências
       |
       +------------------------------------> [METODOLOGIA /methodology]
```

Todos os passos podem ser revisitados sem perder os dados. Nenhum ponto do mapa é bloqueado por país. Sem evidências agronômicas locais, o laboratório permanece exploratório, e a comparação mostra lacunas em vez de recomendações.

## II. Tela 0 — Entrada / landing

```text
+------------------------------------------------------------------------------------+
| sprout FIELD SHIFT                         Explorar  Minha fazenda   Metodologia    |
+------------------------------------------------------------------------------------+
|                                                                                    |
|  DADOS NASA  ->  DECISÕES AGRÍCOLAS                                               |
|  Explore condições climáticas e compare rotações com evidências                    |
|                                                                                    |
|  [ EXPLORAR O MAPA ]      [ TESTAR EXEMPLO: RIO VERDE ]                             |
|                                                                                    |
|  [mini visuais de culturas pixel art]                                              |
|  Clima no Brasil  •  Diferentes estratégias  •  Incerteza explícita                |
+------------------------------------------------------------------------------------+
```

**Ações:** clicar mapa abre `/explore`; exemplo preenche somente localização demonstrativa; não afirma validação de talhão no Brasil.

## III. Tela 1 — Atlas Brasil /explore

```text
+------------------------------------------------------------------------------------+
| FIELD SHIFT             Explorar*   Minha fazenda   Laboratório   Comparar   [?]   |
+------------------------------------------------------------------------------------+
| [Buscar local opcional...]  [Lat ____] [Lon ____] [Ir] [Exemplo Rio Verde]         |
+------------------------------------------------------+-----------------------------+
|                                                      | LOCAL SELECIONADO            |
|   MAPA INTERATIVO MUNDIAL                            | [Nome quando disponível]     |
|                                                      | Lat: __ / Lon: __            |
|             [+] [-]                                  | [Dados NASA: carregando...]  |
|                                                      | --------------------------- |
|                         * PIN SELECIONADO            | CLIMA HISTÓRICO              |
|                                                      | Chuva: [valor ou N/D]        |
|   [alterar camada: dados pontuais]*                  | Temperatura: [valor/N/D]    |
|                                                      | Período / fonte / resolução  |
|                                                      | --------------------------- |
|   [attribution]                                      | CULTURAS PARA EXPLORAR       |
|                                                      | [sprite] Soja [status]       |
|                                                      | [sprite] Milho [status]      |
|                                                      | [sprite] Sorgo [status]      |
|                                                      | [ver todas / filtros]        |
|                                                      | [ USAR ESTE LOCAL ]          |
+------------------------------------------------------+-----------------------------+
| *não ativar layer raster sem dados geográficos reais                               |
+------------------------------------------------------------------------------------+
```

**Estados:** sem seleção: painel instrucional; loading: skeleton; erro NASA: ação tentar novamente + fonte indisponível; oceano: aviso de uso não agrícola; sem dado agronômico: cards apenas informativos e `Evidência local insuficiente`.

**Interações:** click, pan, zoom, pin arrastável; lat/lon alternativos; carta abre ficha; link `Ver evidência` abre painel com fonte e período; CTA salva coordenadas e vai a `/farm`.

### Painel de cultura (overlay / drawer)

```text
+--------------------------------------+
| [X] SOJA   Glycine max               |
| [PIXEL ART em destaque]              |
| Comercial  •  Fixação biológica N    |
| -----------------------------------  |
| Clima da localidade: [status + fonte] |
| Água: [valor/unidade ou N/D]         |
| Solo: [dados do usuário / estimativa]|
| Janela local: [período validado/N/D]  |
| -----------------------------------  |
| Potenciais: ...                      |
| Riscos e limites: ...                |
| Evidências: [abrir documentos]       |
| [ ADICIONAR À ESTRATÉGIA ]           |
+--------------------------------------+
```

Se contexto insuficiente, trocar CTA para `CONSIDERAR COMO HIPÓTESE` e exigir revisão antes de usar em comparação.

## IV. Tela 2 — Minha fazenda /farm

```text
+------------------------------------------------------------------------------------+
| < Voltar ao mapa                SUA ÁREA: [local + lat/lon]       [Alterar local]   |
+------------------------------------------------------------------------------------+
| HISTÓRICO DE CULTIVOS (1 obrigatório + até 2 opcionais)                             |
| [1] [sprite] [Selecionar cultura / Outra] [Início ___] [Fim ___] [editar]          |
|  |                                                                                 |
| [2] [sprite] [Selecionar cultura / Outra] [Início ___] [Fim ___] [editar]          |
|  |                                                                                 |
| [3] [sprite] [Selecionar cultura / Outra] [Início ___] [Fim ___] [editar]          |
|                                                                                    |
| [ + OUTRO EVENTO (futuro) ]        [Validar períodos]                               |
|                                                                                    |
| +---------------------------------+ +--------------------------------------------+ |
| | SOLO (OPCIONAL)                 | | MINHAS PRIORIDADES                          | |
| | ( ) Não sei                    | | Água        [----o------]                   | |
| | ( ) Análise laboratorial       | | Solo        [------o----]                   | |
| | ( ) Estimativa regional        | | Operações   [---o-------]                   | |
| | pH [__] método [__]            | | Irrigação   [Sim | Não | Não sei]          | |
| | textura [__] SOC [__]          | | Valores visíveis / explicação               | |
| +---------------------------------+ +--------------------------------------------+ |
| [Salvar rascunho]                      [ IR AO LABORATÓRIO ]                        |
+------------------------------------------------------------------------------------+
```

**Interações:** selecionar culturas via grid de cartas, não select obrigatório; digitar cultura livre para histórico; validação de datas, ordem e sobreposição (consórcio explícito); “solo não informado” continua funcional com limitações.

## V. Tela 3 — Laboratório /lab

```text
+------------------------------------------------------------------------------------+
| LABORATÓRIO DE ROTAÇÕES    Sua área: [local]   [Dados disponíveis: parcial/suporte] |
+------------------------------------------------------------------------------------+
| DECK DE CULTURAS      [Comercial] [Cobertura] [Filtrar] [Ver todas]                 |
| [sprite Soja] [sprite Milho] [sprite Sorgo] [sprite Girassol] [Caupi] [Braquiária] |
| [status fonte] [status]   [status]    [status]           [status] [status]          |
+------------------------------------------------------------------------------------+
| HORIZONTE: Ano 1 / Ano 2   [Ajustar temporadas e meses]                            |
|                                                                                    |
|  A. ATUAL (baseline)       B. ALTERNATIVA 1        C. ALTERNATIVA 2                |
|  +-------------------+    +-------------------+   +-------------------+             |
|  | Temporada A       |    | Temporada A       |   | Temporada A       |             |
|  | [sprite] cultura  |    | [+ Escolher]      |   | [+ Escolher]      |             |
|  +-------------------+    +-------------------+   +-------------------+             |
|  | Temporada B       |    | Temporada B       |   | Temporada B       |             |
|  | [sprite] cultura  |    | [+ Escolher]      |   | [+ Escolher]      |             |
|  +-------------------+    +-------------------+   +-------------------+             |
|  | Água: N/D ou ...  |    | Água: N/D ou ...  |   | Água: N/D ou ...  |             |
|  | Solo: N/D ou ...  |    | Solo: N/D ou ...  |   | Solo: N/D ou ...  |             |
|  | Riscos: [...]     |    | Riscos: [...]     |   | Riscos: [...]     |             |
|  +-------------------+    +-------------------+   +-------------------+             |
|  [Ver base]               [Duplicar A] [Editar]   [Duplicar A] [Editar]            |
|                                                                                    |
| [GERAR ALTERNATIVAS JUSTIFICADAS]   [ REVISAR COMPARAÇÃO ]                           |
+------------------------------------------------------------------------------------+
```

**Progressão por exploração:** selecionar/trocar uma cultura mostra diferenças nos indicadores sustentados. Se nenhuma das 3 alternativas pode ser calculada, demonstrar alternativas como hipóteses, com aviso claro, sem inventar notas.

**Botão sem DnD:** cada slot tem `[Escolher/Trocar]` que abre modal acessível de cards. Desktop DnD opcional. Bloqueios críticos explicados no próprio slot, não por erro genérico.

**Timeline visual:** usar `Jan–Dez` somente como meses numéricos localizados; não assumir estação chuvosa ou safra agrícola brasileira em outros hemisférios.

## VI. Tela 4 — Comparação /results

```text
+------------------------------------------------------------------------------------+
| COMPARAÇÃO DE ESTRATÉGIAS     [Voltar ao laboratório]  [Alterar prioridades]       |
+------------------------------------------------------------------------------------+
| Evidência: [Parcial / adequada]  Condições históricas NASA: período [...]           |
|                                                                                    |
| Critério                  A. Atual             B. Alternativa 1   C. Alternativa 2  |
| Água (estimativa)         [N/D ou índice]     [N/D ou índice]   [N/D ou índice]  |
| Potencial de cobertura   [N/D ou índice]     [N/D ou índice]   [N/D ou índice]  |
| Diversidade funcional    [N/D ou índice]     [N/D ou índice]   [N/D ou índice]  |
| Risco documentado        [contexto]           [contexto]         [contexto]        |
| Viabilidade operacional  [contexto/N/D]       [contexto/N/D]     [contexto/N/D]    |
|                                                                                    |
| [Ver por que A]         [Ver por que B]       [Ver por que C]                        |
|                                                                                    |
| [Benefícios] [Riscos] [Dados ausentes] [Fontes]                                    |
|                                                                                    |
| Nota: indicador relativo não é produtividade nem probabilidade.                   |
+------------------------------------------------------------------------------------+
```

**Alterar pesos:** se há score agregado válido recalcular e explicar, caso contrário não renderizar ranking. Exportação opcional JSON/PDF fora do essencial.

## VII. Tela 5 — Metodologia /methodology

```text
+------------------------------------------------------------------------------------+
| COMO CHEGAMOS A ESSES RESULTADOS?                                                   |
| [1] Fonte de clima NASA (dados históricos, limites espaciais/temporais)             |
| [2] Solo: usuário / estimativa regional / indisponível                              |
| [3] Características das culturas e fonte por campo                                 |
| [4] Método de comparação e pesos                                                    |
| [5] Níveis de evidência, riscos e o que não é possível concluir                     |
| [6] Referências clicáveis                                                          |
+------------------------------------------------------------------------------------+
```

## VIII. Mobile (<768px)

### Atlas

```text
+--------------------------------------+
| FIELD SHIFT             [menu]        |
| [Buscar ou coordenadas...]            |
|                                      |
|         MAPA (~50vh)                 |
|         [PIN] [+][-]                  |
|                                      |
|         [atribuição]                 |
+--------------------------------------+
| ┌─ arraste para expandir ───────────┐ |
| | Local • dados NASA • status        | |
| | [sprite] [sprite] [sprite]         | |
| | [Ver culturas] [Usar local]        | |
| └───────────────────────────────────┘ |
+--------------------------------------+
```

### Fazenda

```text
+--------------------------------------+
| < Mapa      Minha fazenda            |
| [Timeline vertical, um evento/linha] |
| [Solo opcional (acordeão)]           |
| [Prioridades (sliders)]              |
| [Continuar para laboratório]         |
+--------------------------------------+
```

### Lab e comparação

```text
+--------------------------------------+
| Laboratório                          |
| [Deck horizontal com scroll]         |
| [A Atual|B Alt 1|C Alt 2] (tabs)     |
| [Slots de safra/cultura]             |
| [+ Trocar cultura]                    |
| [Indicadores e alertas]              |
| [Comparar 3 estratégias]             |
+--------------------------------------+
```

Na comparação usar seletor de estratégia, mas garantir ação de contraste `Comparar critérios` para ver pelo menos dois cenários lado a lado numa tabela horizontal rolável sem perder cabeçalhos.

## IX. Biblioteca de componentes

- `WorldMap`, `MapFallbackCoordinates`, `SelectedLocationMarker`, `LocationExplorerPanel`.
- `ClimateMetric`, `EvidenceStatusPill` (sem cor isolada), `SourcePopover`, `DataGapMessage`.
- `CropSprite`, `CropCard`, `CropDetailDrawer`, `CropDeck`.
- `HistoryTimeline`, `HistoryEventCard`, `SoilPanel`, `PriorityControls`.
- `RotationBoard`, `RotationScenarioColumn`, `RotationSlotCard`, `CropSelectionDialog`.
- `ScenarioComparisonTable`, `RiskDisclosure`, `MethodologySourceList`.

## X. Microinterações e estados

| Gatilho | Feedback | Condição de segurança |
|---|---|---|
| Clique no mapa | Pin e loading no painel | Só exibir indicador após resposta válida |
| Seleciona cultura | Card destaca e abre fonte | Dados ausentes = N/D, nunca nota inventada |
| Troca slot | Pequeno highlight e atualização | Se não suportado, aviso de comparação parcial |
| Muda prioridade | Rerank quando válido | Sem dados críticos, não ranquear |
| NASA fora do ar | Banner + retry/fonte | Fixture somente se real e claramente identificada |
| Região sem evidência local | Painel de lacunas | Não confundir com solo/cultura inviável |
| Oceano | Aviso e sem rotação | Permitir explorar clima se houver dados |

## XI. Textos UX recomendados

- “Escolha qualquer ponto do mapa para explorar o clima histórico.”
- “Estas culturas estão disponíveis para exploração. A adequação local depende de evidências adicionais.”
- “Não há dados suficientes para estimar este indicador nesta localização.”
- “Esta comparação é parcial: [quais campos faltam].”
- “NASA POWER apresenta informações climáticas de uma grade regional, não medições específicas da sua parcela.”
- “Os resultados ajudam a explorar opções, não substituem avaliação agronômica local.”

## XII. Testes de experiência (cenários E2E)

1. Seleção no Brasil: selecionar Rio Verde por botão; pin e painel aparecem; usar como exemplo, não padrão obrigatório.
2. Seleção em UFs distintas: coordenadas persistem; o retorno NASA e o contexto municipal são resolvidos independentemente, sem extrapolar ZARC, solo ou artefato de uma UF para outra.
3. Seleção remota: coordenadas digitadas; funciona sem interagir com tiles.
4. Oceano: informa que o ponto não corresponde a área agrícola terrestre; sem roteiros de rotação.
5. NASA indisponível: erro, retry, sem falso indicador.
6. Histórico de três culturas: datas ordenadas, cartas, exclusão/alteração preservando estado.
7. Laboratório: duplicar baseline, alterar alternativa por teclado; rerender e justificativas.
8. Sem Kc para cultura selecionada: água = N/D; sem pontuação agregada inadequada.
9. Mobile 375px: mapa + bottom-sheet, cartas sem corte, alternativas editáveis sem DnD.
10. Metodologia: fonte por indicador e ressalva observação vs inferência visível.
