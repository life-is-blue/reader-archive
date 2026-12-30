---
id: "RAW_cbbb77f2cb"
title: "LLM 权重中的 RISC-V 处理器内含 1.024 个数字神经元"
url: "https://dev.to/_0e3192755d4df45b92/1024-neuronas-digitales-en-un-procesador-risc-v-dentro-de-los-pesos-de-un-llm-jmb"
source: "DEV Community: machinelearning"
category: "Artificial_Intelligence"
type: "ARTICLE"
published_at: "2026-12-13T13:58:48.000Z"
score: 84
read_time_min: 7
---

# LLM 权重中的 RISC-V 处理器内含 1.024 个数字神经元

> VIDRAFT 推出 CellOS NeuroCore：一个由 1.024 个神经元组成的合成电路，在托管于 LLM 冻结权重中的虚拟 RISC-V 处理器内学习和记忆；实验表明，规则反转后记忆仍能持续，并发起奖金总额为 5.000 美元的开放竞赛 Brain Challenge。

## 核心要点

- **CellOS NeuroCore 在冻结的 LLM 权重中运行虚拟 RISC-V 处理器，并在其上执行合成神经电路**：三层架构（GPU → 虚拟 RISC-V 处理器 → 神经程序）使学习仅发生在存储于虚拟 RAM 中的连接强度上，无需重新训练语言模型。虚拟处理器基于 Divyansh Agrawal 的 QwenPU。
- **电路展现出持久记忆：奖励完全反转后，仍在 24 次尝试中的 23 次遵循旧规则**：学习后保存并恢复状态、屏蔽反馈，电路按新规则仅答对 1/24 次，却有 95，8% 的情况与旧规则一致。重新学习后，准确率恢复至 83，3%。这表明记忆会在环境变化后持续存在，并会导致错误，直到记忆得到更新。
- **刺激痕迹和已学习的连接对于系统表现都不可或缺**：在 CPU 消融实验中，保留两种记忆时准确率为 95，4%；仅移除已学习的连接后，准确率降至 49，7%；仅移除刺激痕迹后，准确率降至 50，8%。两者必须同时存在。
- **该架构可扩展至 1 百万个神经元，采用稀疏激活并支持学习策略演化**：架构分为 800 个信号 × 320 条路径 × 4 种角色，每个信号只需计算 1.280 个神经元。三种策略（固定策略、在线演化、组合策略）在最终测试中均达到 98，25%，但适应期间的表现有所不同（334、328、339 分），说明最终得分无法体现适应速度。
- **Brain Challenge 发起全球竞赛，邀请参与者为同一电路设计教学策略**：竞赛包含 9 条线索，奖金总额为 5.000 美元，所有参与者使用相同电路和相同数量的课程。参与者提交 JSON，说明信号顺序、复习重点、重试次数和奖励强度。评估标准为：学习 40%、适应 40%、保持 20%。本地分析显示，根据任务动态的不同，出错后重试在某些线索中有帮助，在另一些线索中则会适得其反。

## 正文

**Resumen (TL;DR):** En VIDRAFT conectamos un circuito de 1.024 neuronas digitales a un procesador RISC-V virtual que se ejecuta dentro de los pesos congelados de un modelo de lenguaje. El circuito aprende, guarda su estado, lo restaura y, cuando invertimos todas las respuestas correctas, sigue eligiendo la regla antigua en 23 de 24 intentos. Ese error es la huella de la memoria. Con el mismo circuito lanzamos **Brain Challenge**, una competición abierta de 9 pistas y 5.000 dólares en premios: misma red, mismo número de lecciones, y tú decides cómo enseñar.

- Space: [https://huggingface.co/spaces/FINAL-Bench/CellOS-NeuroCore](https://huggingface.co/spaces/FINAL-Bench/CellOS-NeuroCore)
- Puntuador público: [https://huggingface.co/spaces/FINAL-Bench/CellOS-NeuroCore/blob/main/league.py](https://huggingface.co/spaces/FINAL-Bench/CellOS-NeuroCore/blob/main/league.py)

## ¿Qué es CellOS NeuroCore en pocas palabras?

Es una pila de tres capas:

- **Hardware físico:** una GPU calcula las capas de circuito dedicadas de DARWIN.
- **Procesador virtual:** esas capas representan un procesador que ejecuta instrucciones RISC-V.
- **Programa neuronal:** el circuito de neuronas corre como programa sobre ese procesador.

Los pesos del modelo que definen el procesador están **congelados**. Lo que aprende el circuito es la fuerza de las conexiones, que se guarda por separado en la RAM virtual de la máquina. Cuando las neuronas aprenden una regla nueva, no se reentrena el modelo de lenguaje. ViKernel no proporciona las respuestas correctas.

La implementación del procesador virtual se basa en el trabajo abierto de **Divyansh Agrawal**, Qwenputer/QwenPU: [https://github.com/divagr18/QwenPU](https://github.com/divagr18/QwenPU). Gracias por publicarlo.

## ¿De dónde salen las neuronas? ¿Son neuronas humanas reales?

No son células vivas. Son un **circuito sintético** cuyo modelo de neurona se ajustó a dos rasgos de células humanas registradas.

- **Fuente:** registros electrofisiológicos de 4 neuronas humanas publicadas en la [Allen Cell Types Database](https://alleninstitute.github.io/AllenSDK/cell_types.html), de la capa 3 de la corteza del giro frontal inferior de un mismo donante.
- **Rasgos que conservamos:** la velocidad con la que se desvanece el efecto de un estímulo sobre el potencial de membrana, y el umbral de disparo.
- **Lo que diseñamos nosotros:** la estructura de conexiones entre células y la regla de aprendizaje, adaptadas al objetivo de la investigación.

Por eso todos los resultados de este artículo son medidas sobre un circuito neuronal sintético.

## ¿Cómo se verifica que la GPU calcula lo correcto?

Tras el arranque inicial, en los tramos largos una implementación de referencia en CPU propone primero el orden de cálculo. Después, la GPU calcula cada siguiente resultado usando solo la información disponible hasta ese instante y lo compara. Al final de cada tramo se compara también la memoria virtual.

La GPU no ve más allá del instante que calcula: comprueba paso a paso el orden que propone la CPU.

## ¿Qué pasa cuando se invierten todas las respuestas?

Este es el experimento central. Configuración:

- Circuito de **1.024 neuronas**.
- 8 señales (cues), decisión binaria: izquierda o derecha.
- Tras aprender, el estado se guarda, se borra de la memoria y se restaura.
- Durante la evaluación, la retroalimentación (recompensa) está bloqueada.
- Grupo de control: el mismo circuito con las conexiones fijas.

FaseCircuito que aprendeControl con conexiones fijas

Antes de aprender18/32 (56,3 %)18/32 (56,3 %)

Tras guardar y restaurar**45/48 (93,8 %)**15/48 (31,3 %)

Justo después de invertir todas las respuestas**1/24 (4,2 %)**15/24 (62,5 %)

Tras reaprender la regla nueva**40/48 (83,3 %)**30/48 (62,5 %)

Resultado de una ejecución de DARWIN.

El dato clave es el **1/24**. En 23 de 24 intentos, el circuito eligió la acción que premiaba la regla antigua. Un 4,2 % de acierto con la regla nueva y un 95,8 % de coincidencia con la regla vieja son la misma observación. El circuito no perdió lo aprendido. Cuando el entorno cambió, esa memoria pasó a ser la causa del error. Después de reaprender, se recuperó hasta el 83,3 %.

## ¿Qué memoria está actuando: la traza del estímulo o la regla aprendida?

Un comportamiento puede venir de dos fuentes: la huella que deja el estímulo inmediatamente anterior, o las conexiones aprendidas. Para separarlas, borramos una memoria cada vez en un experimento de control en CPU. Cada grupo de comparación usa 64 condiciones de evaluación y 3.072 decisiones.

CondiciónPrecisión

Ambas memorias conservadas**95,4 %**

Solo se eliminan las conexiones aprendidas49,7 % (-45,7 puntos)

Solo se elimina la traza del estímulo anterior50,8 % (-44,6 puntos)

El azar es el 50 %. Quitar cualquiera de las dos memorias deja el circuito cerca del nivel del azar. Las dos son necesarias a la vez.

## ¿Escala a un millón de neuronas?

Escalamos a **1.024.000 neuronas**, organizadas como 800 señales × 320 rutas × 4 roles.

Para entender bien la cifra:

- Por cada señal presentada se calculan **1.280 neuronas**, no el millón completo a la vez.
- Cada una de las 800 señales se presenta una vez, y solo 8 reciben retroalimentación adicional.
- Hay cuatro candidatos. Cada 48 ensayos, el candidato con mayor recompensa transmite su memoria. Lo que evoluciona es la **estrategia de aprendizaje**.

[https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fhuggingface.co%2Fdatasets%2FFINAL-Bench%2Fcellos-neurocore-assets%2Fresolve%2Fmain%2Fen%2Fen-02-results.jpg](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fhuggingface.co%2Fdatasets%2FFINAL-Bench%2Fcellos-neurocore-assets%2Fresolve%2Fmain%2Fen%2Fen-02-results.jpg)

Resultados:

- **Prueba final sin recompensa:** las tres estrategias obtienen **786/800 (98,25 %)**.
- **Adaptación durante 384 ensayos:** estrategia fija **334**, evolución en vivo **328**, combinada **339**.

Cómo leer cada etiqueta:

- **Fija (334):** control en CPU.
- **Evolución en vivo (328):** verificada en DARWIN.
- **Combinada (339):** verificada en DARWIN; un selector preentrenado tomó las 384 decisiones, así que esta cifra no se interpreta como efecto aislado de la evolución en vivo.

La lección técnica es clara: la puntuación final por sí sola no muestra la velocidad de adaptación. Tres estrategias con el mismo 98,25 % final se separan durante el periodo de adaptación.

En la pestaña de evolución en vivo, ejecutada por separado, ganó el candidato D en la generación 7 y el candidato B en la generación 8. Las barras muestran el número de conexiones.

## ¿Qué es Brain Challenge y cómo se participa?

Brain Challenge convierte el experimento en competición. Todos usan **el mismo circuito y el mismo número de lecciones**. Lo único que cambia es la estrategia de enseñanza.

[https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fhuggingface.co%2Fdatasets%2FFINAL-Bench%2Fcellos-neurocore-assets%2Fresolve%2Fmain%2Fen%2Fen-03-playground.jpg](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fhuggingface.co%2Fdatasets%2FFINAL-Bench%2Fcellos-neurocore-assets%2Fresolve%2Fmain%2Fen%2Fen-03-playground.jpg)

Un envío define cuatro cosas:

- el **orden** de presentación de las señales,
- el objetivo del **repaso** (focus),
- cuántas veces se **reintenta** tras un error,
- la **intensidad de la recompensa** en cada fase.

Formato de la estrategia en JSON:

```
{"order": "ABCDEFGH", "focus": "cycle", "retry": 0, "rewards": [18, 18, 18]}
```

   Enter fullscreen mode Exit fullscreen mode

Reglas de evaluación oficiales:

- Cada pista usa un conjunto de prueba privado común de 32 casos.
- Ponderación: aprendizaje 40, adaptación 40, retención 20.
- 9 pistas; la suma de las mejores puntuaciones de cada pista da un máximo de **900 puntos**.
- Hasta 5 envíos por pista y día, 45 en total como máximo.
- Los envíos oficiales requieren iniciar sesión en Hugging Face.
- Cierre: **31 de marzo de 2027, 23:59:59 KST**.
- Premios: 500 dólares al ganador de cada pista × 9, más un bono general de 500 dólares. Total: **5.000 dólares**.

[https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fhuggingface.co%2Fdatasets%2FFINAL-Bench%2Fcellos-neurocore-assets%2Fresolve%2Fmain%2Fen%2Fen-01-board.jpg](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fhuggingface.co%2Fdatasets%2FFINAL-Bench%2Fcellos-neurocore-assets%2Fresolve%2Fmain%2Fen%2Fen-01-board.jpg)

Estado de la clasificación a las 14:05 KST del 13 de diciembre de 2026: **423 envíos oficiales**. El primero suma **800,260 de 900**, la única puntuación por encima de 800. Le siguen 798,164 y 797,682. La diferencia entre los tres primeros es menor de 3 puntos.

## ¿Ayuda reintentar después de un error?

Depende de la pista. Lo medimos con el puntuador público `league.py`, ejecutado en local: cambiamos solo el reintento tras un error de 0 a 1 y comparamos 256 pares con la misma semilla aleatoria.

PistaSeñales que cambianSin reintentoCon 1 reintentoDiferenciaSemillas donde ganó el reintento

T1 Neuro Lab2 de 891,05593,169**+2,114**198/256

T4 Rule Reversallas 876,81076,419**-0,391**111/256

Es una ejecución local del puntuador público, no puntuaciones oficiales de la clasificación ni resultados de DARWIN. Las condiciones de las dos pistas son distintas, así que la diferencia no se explica solo por el número de señales que cambian. La conclusión práctica: el mismo ajuste es ganancia en una pista y pérdida en otra.

### ¿Cómo reproduzco este resultado?

Con Python 3.12 y Pydantic 2, coloca este script junto a `league.py`:

```
from statistics import mean
from league import BASE, episode

def points(track, seed, retry):
    plan = BASE.model_copy(update={"retry": retry})
    learn, adapt, retain = episode(track, plan, seed)
    return (40 * learn + 40 * adapt + 20 * retain) / 48

for track in (1, 4):
    delta = [points(track, s, 1) - points(track, s, 0) for s in range(256)]
    print(track, round(mean(delta), 3), sum(d > 0 for d in delta))
```

   Enter fullscreen mode Exit fullscreen mode

Hemos vuelto a ejecutarlo en local y coincide: T1 da +2,114 con 198 victorias del reintento sobre 256 semillas, y T4 da -0,391 con 111.

## Preguntas frecuentes

**¿Se reentrena el modelo de lenguaje cuando las neuronas aprenden?**

   No. Los pesos del LLM que definen el procesador RISC-V virtual están congelados. El aprendizaje es la fuerza de las conexiones, guardada en la RAM virtual.

**¿Las neuronas son biológicas?**

   No. Es un circuito sintético ajustado a dos rasgos (desvanecimiento del estímulo y umbral de disparo) de 4 neuronas humanas registradas en la Allen Cell Types Database. Las conexiones y la regla de aprendizaje son de diseño propio.

**¿Se calculan un millón de neuronas al mismo tiempo?**

   No. El circuito tiene 1.024.000 neuronas, pero por cada señal presentada se calculan 1.280.

**¿Por qué el 1/24 tras la inversión es un buen resultado?**

   Porque muestra memoria. En 23 de 24 casos el circuito eligió lo que premiaba la regla anterior. Tras reaprender, alcanzó 40/48.

**¿Qué tengo que enviar a Brain Challenge?**

   Una estrategia de enseñanza en JSON: orden de señales, objetivo de repaso, número de reintentos e intensidad de recompensa por fase. El circuito y el número de lecciones son iguales para todos.

**¿Hasta cuándo puedo participar?**

   Hasta el 31 de marzo de 2027 a las 23:59:59 KST. Hay 9 pistas y 5.000 dólares en premios.

## Enlaces

- Space CellOS NeuroCore y Brain Challenge: [https://huggingface.co/spaces/FINAL-Bench/CellOS-NeuroCore](https://huggingface.co/spaces/FINAL-Bench/CellOS-NeuroCore)
- Puntuador público `league.py`: [https://huggingface.co/spaces/FINAL-Bench/CellOS-NeuroCore/blob/main/league.py](https://huggingface.co/spaces/FINAL-Bench/CellOS-NeuroCore/blob/main/league.py)
- Blog en inglés: [https://huggingface.co/blog/FINAL-Bench/the-brain-teaching-challenge-how-would-you-teach-1](https://huggingface.co/blog/FINAL-Bench/the-brain-teaching-challenge-how-would-you-teach-1)
- Allen Cell Types Database: [https://alleninstitute.github.io/AllenSDK/cell_types.html](https://alleninstitute.github.io/AllenSDK/cell_types.html)
- Qwenputer/QwenPU de Divyansh Agrawal: [https://github.com/divagr18/QwenPU](https://github.com/divagr18/QwenPU)

Si tu circuito eligiera hoy la respuesta correcta de ayer, ¿cuándo protegerías esa memoria y cuándo volverías a enseñar? Envía tu estrategia y compruébalo en la clasificación.

*Publicado por VIDRAFT.*

---
原文链接：https://dev.to/_0e3192755d4df45b92/1024-neuronas-digitales-en-un-procesador-risc-v-dentro-de-los-pesos-de-un-llm-jmb
