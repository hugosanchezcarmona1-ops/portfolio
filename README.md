[![Hugo Sánchez Carmona · Datos, software e IA aplicada · Abrir las seis demos](docs/assets/cover.png)](https://hugosanchezcarmona1-ops.github.io/portfolio/)

**[Abrir portfolio interactivo ↗](https://hugosanchezcarmona1-ops.github.io/portfolio/)** &nbsp; · &nbsp; [English version](EN.md) &nbsp; · &nbsp; [LinkedIn](https://www.linkedin.com/in/hugosanchezcarmona/)

Soy **Hugo Sánchez Carmona**. En L’Oréal desarrollé herramientas para preparar contenido de e-commerce. También he trabajado en CRM, análisis de datos y búsqueda semántica. Aquí puedes probar las decisiones técnicas que hay detrás de seis proyectos, sin instalar nada ni crear una cuenta.

## Elige un recorrido

[![Software · FASART](docs/assets/fasart.svg)](https://hugosanchezcarmona1-ops.github.io/portfolio/fasart/) | [![Datos · INVESTORIA](docs/assets/investoria.svg)](https://hugosanchezcarmona1-ops.github.io/portfolio/investoria/) | [![IA · Biblioteca 3D](docs/assets/biblioteca.svg)](https://hugosanchezcarmona1-ops.github.io/portfolio/biblioteca/)
:-- | :-- | :--
**[Software Engineer](https://hugosanchezcarmona1-ops.github.io/portfolio/?area=software#projects)** | **[Data Analyst](https://hugosanchezcarmona1-ops.github.io/portfolio/?area=data#projects)** | **[AI Specialist](https://hugosanchezcarmona1-ops.github.io/portfolio/?area=ai#projects)**
Edita un brief, provoca un error y comprueba qué bloquea la exportación. | Cambia la escala de dos variables y observa cómo se reagrupan 48 empresas. | Compara dos buscadores y revisa una pregunta que ambos fallan.

## Seis proyectos que puedes comprobar

| Proyecto | Prueba concreta | Código |
| --- | --- | --- |
| [FASART · L’Oréal](https://hugosanchezcarmona1-ops.github.io/portfolio/fasart/) | Convierte un brief en una página y XML. Cambia una referencia a `P99` y comprueba que la exportación se bloquea. | [Python](campaign.py) · [JavaScript](docs/js/catalog.mjs) |
| [INVESTORIA 2.0](https://hugosanchezcarmona1-ops.github.io/portfolio/investoria/) | Varía el número de grupos y compara una empresa con su centroide. Exporta los resultados a CSV. | [K-means](docs/js/clustering.mjs) · [Verificación](research/check_clusters.py) |
| [Biblioteca 3D](https://hugosanchezcarmona1-ops.github.io/portfolio/biblioteca/) | Contrasta BM25 con MiniLM en español e inglés. La consulta 09 muestra por qué la fuente correcta puede quedarse fuera. | [Modelo](research/encode.py) · [Evaluación](docs/js/retrieval.mjs) |
| [Digital Future IA Hub](https://hugosanchezcarmona1-ops.github.io/portfolio/hub/) | Procesa seis eventos. Uno llega repetido y otro reabre una conversación. Quedan cinco mensajes únicos y cuatro contactos. | [SQLite](inbox.py) · [Reglas](docs/js/inbox.mjs) |
| [CRM de reservas](https://hugosanchezcarmona1-ops.github.io/portfolio/agenda/) | Reconciliar las citas reduce la suma de 130 a 105 minutos ocupados. Queda libre la franja de 10:15 a 10:30. | [SQL](occupancy.sql) · [Intervalos](docs/js/capacity.mjs) |
| [¿Dónde lo demuestras?](https://hugosanchezcarmona1-ops.github.io/portfolio/entrevista/) | Elige un perfil y contrasta una respuesta de entrevista con una implementación. | [Aplicación original](https://github.com/hugosanchezcarmona1-ops/donde-lo-demuestras) |

Las demostraciones utilizan datos ficticios. Los casos profesionales y académicos son recreaciones independientes. FASART usa un formato XML ilustrativo, sin plantillas internas ni conexión a Salesforce. Las cifras de esta página corresponden a los ejemplos y no representan resultados comerciales de terceros.

## Un resultado y su límite

De 24 preguntas en español, **MiniLM encontró la fuente correcta entre las tres primeras en 23 casos y BM25 en 19**. Para una pregunta sobre una calle equivocada después del envío, los dos recuperaron primero textos que no resolvían el problema. [Ver preguntas, resultados, límites y reproducción](research/README.md).

También están disponibles el [código de la Biblioteca 3D](https://github.com/hugosanchezcarmona1-ops/biblioteca-3d-rag), el [validador de catálogos CSV](https://github.com/hugosanchezcarmona1-ops/digitalfutureia-control-catalogos) y la [aplicación de entrevistas](https://hugosanchezcarmona1-ops.github.io/donde-lo-demuestras/).

## Ejecutar en local

Desde la raíz del repositorio con Python 3.9 o posterior, SQLite 3.25 o posterior y Node.js 20 o posterior. Las pruebas básicas no necesitan paquetes externos.

```sh
python3 -m unittest
node --test tests/*.test.mjs
python3 campaign.py research/brief.txt
python3 inbox.py
python3 examples.py
node research/report.mjs
python3 -m http.server 8000 --directory docs --bind 127.0.0.1
```

Abre [la web local](http://127.0.0.1:8000/). Consulta la [guía técnica](research/README.md) para reproducir los cálculos, regenerar el sitio o probar la interfaz.
