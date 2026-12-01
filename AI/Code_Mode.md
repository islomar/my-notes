<!-- Spanish note: Vale rules are English-only. -->
<!-- vale off -->

<!-- START doctoc generated TOC please keep comment here to allow auto update -->
<!-- DON'T EDIT THIS SECTION, INSTEAD RE-RUN doctoc TO UPDATE -->
**Table of Contents** *generated with [DocToc](https://github.com/thlorenz/doctoc)*

- [Code Mode](#code-mode)
  - [General](#general)
  - [Resources](#resources)

<!-- END doctoc generated TOC please keep comment here to allow auto update -->

# Code Mode

## General

En lugar de que un LLM decida y ejecute individualmente cada llamada a una herramienta,
puede escribir un pequeño programa que coordine muchas llamadas, procese los resultados y devuelva únicamente la información relevante.

La diferencia es que las decisiones operativas que pueden expresarse en código —bucles, filtros, condiciones, agregaciones, paralelismo— ya no requieren necesariamente otra intervención del LLM.

El modelo sigue siendo responsable de interpretar la intención y generar el programa, pero la ejecución del programa es determinista, siempre que sus entradas y las herramientas externas también lo sean.

## Resources

- <https://chatgpt.com/c/6aff28ce-aa3c-83ed-b13f-d1d570d2e623>
- <https://odzen.substack.com/p/what-changed-when-our-agents-started>
  - <https://agent-code-mode-demo.fastapicloud.dev/>
  - <https://github.com/Odzen/agent-code-mode-demo/blob/964f9d2/app/agents.py#L109-L136>
- <https://pydantic.dev/docs/ai/harness/code-mode/>
- <https://developers.cloudflare.com/agents/tools/codemode/>
- <https://github.com/pydantic/monty>
  - Con Code Mode, el LLM genera código ejecutable.
  - Eso plantea una cuestión de seguridad muy importante: ¿podemos ejecutar código Python generado por un LLM sin darle acceso indiscriminado al servidor?
  - Monty es una implementación parcial de Python escrita en Rust.
    Su objetivo no es sustituir a CPython, sino proporcionar el subconjunto del lenguaje necesario para que un agente pueda expresar y ejecutar lógica de orquestación.
  - Su diseño se basa en algo parecido al *principle of least authority*.
  - Un programa ejecutado en Monty no tiene acceso directo a la red, a los archivos del servidor ni a las variables de entorno.
    Solo puede utilizar las capacidades que la aplicación anfitriona le proporciona explícitamente. Es posible conceder acceso controlado a archivos, herramientas u otras funciones.
