<!-- Spanish note: Vale rules are English-only. -->
<!-- vale off -->

<!-- START doctoc generated TOC please keep comment here to allow auto update -->
<!-- DON'T EDIT THIS SECTION, INSTEAD RE-RUN doctoc TO UPDATE -->
**Table of Contents** *generated with [DocToc](https://github.com/thlorenz/doctoc)*

- [Del humano en el bucle al desarrollo desatendido: construir confianza para soltar el control (540)](#del-humano-en-el-bucle-al-desarrollo-desatendido-construir-confianza-para-soltar-el-control-540)
  - [El proceso](#el-proceso)

<!-- END doctoc generated TOC please keep comment here to allow auto update -->

# Del humano en el bucle al desarrollo desatendido: construir confianza para soltar el control (540)

- <https://luma.com/346v8275?tk=CyFOc2>
- <https://meet.google.com/ahv-fhsz-fbk?utm_source=luma>
- 5.6 horas que una PR sigue abierta, de media
- Qué ha cambiado: no revisan el 90% de las PRs

## El proceso

- June 2025: Reglas de consenso. CLAUDE.md
- Oct 2025 - Feb 2026: Commands --> Skills
- Mar 2026 --> Skill / Implement
  - Encadena de principio a fin el análisis del ticket, rama, plan, implementación, QA, commit, push y PR en draft (aviso en Slack)
  - Necesidad de que haga varias rondas de QA, que paralelice varias cosas
- May 2026: deterministic guardrails (hooks, lints, checks)
- June 2026: Workflow/implement, orquestación
  - [Workflows](https://code.claude.com/docs/en/workflows) sacados por Claude
  - Subagentes que hacen cosas diferentes
- El orquestador se corre en local, en la máquina de cada desarrollador.
- Explorando la automatización de los merges de las PRs
- Diferentes modelos para distintas fases
  - Ver qué dijo
- No hay evals
- Retroalimentación de aprendizaje manual
