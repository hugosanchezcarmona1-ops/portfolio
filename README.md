# Hugo Sánchez Carmona

[English version](EN.md) · [Probar una aplicación](https://hugosanchezcarmona1-ops.github.io/donde-lo-demuestras/) · [Ver las pruebas](test_examples.py)

Trabajo entre e-commerce, datos e inteligencia artificial. En L’Oréal desarrollé FASART para convertir instrucciones de contenido en cambios estructurados. En otros proyectos he trabajado con agendas, documentos y series históricas. Aquí explico qué decisión resuelve cada herramienta y cómo comprobar su comportamiento.

| Si buscas un perfil de… | Empieza por | Qué puedes revisar |
|---|---|---|
| Data Analyst | [Ocupación de agenda](#agenda) e INVESTORIA | [Consulta SQL con funciones de ventana](occupancy.sql) |
| Junior Software Engineer | [FASART y catálogos](#catalogos) | [Código Python](examples.py) y [validador CSV](https://github.com/hugosanchezcarmona1-ops/digitalfutureia-control-catalogos) |
| AI Specialist | [Biblioteca 3D](#biblioteca) | [Buscador documental](https://github.com/hugosanchezcarmona1-ops/biblioteca-3d-rag) y evaluación de resultados |

<a id="agenda"></a>
## ¿Cuánto tiempo queda libre en una barbería?

**CRM de reservas · Piloto · JavaScript, Cloudflare Workers, SQL**

Una cita puede empezar antes de abrir o coincidir con otra. Sumar duraciones infla la ocupación. En el piloto de CRM trabajé con la disponibilidad de los profesionales y los intervalos ocupados del calendario. Para este ejemplo trasladé el cálculo a SQLite.

En un turno de 09:00 a 11:00, las reservas del puesto A cubren de 09:00 a 10:15 y de 10:30 a 11:00. Una reserva corta dentro de la primera franja no debe abrir un hueco ficticio. Por eso [la consulta](occupancy.sql) compara cada inicio con el **mayor final anterior**, incluso si la cita inmediatamente anterior terminó antes.

| Puesto | Minutos ocupados | Libres | Ocupación |
|---|---:|---:|---:|
| A | 105 | 15 | 87,5 % |
| B | 0 | 120 | 0 % |

El puesto B solo tenía una cancelación. Conservarlo en el informe permite ver la capacidad disponible. La ocupación mide tiempo reservado y por sí sola no acredita ingresos.

### INVESTORIA 2.0 · Análisis de datos y aprendizaje automático

Proyecto académico en Python y Streamlit sobre empresas del S&P 500. La aplicación permite recorrer series históricas por compañía, consultar resultados de modelos supervisados con datos macroeconómicos y comparar grupos de empresas por características similares. Separé la consulta de resultados históricos del entrenamiento para que el panel pudiera abrirse sin recalcular los modelos. Los grupos describen semejanzas y las predicciones corresponden a una ejecución histórica.

<a id="catalogos"></a>
## ¿Cómo cambiar una ficha sin sobrescribir una edición reciente?

**FASART · L’Oréal · Python, Streamlit, XML, Salesforce Commerce Cloud**

El equipo de e-commerce parte de un brief de contenido. FASART estructura esas instrucciones y genera XML para Salesforce Commerce Cloud. En un flujo relacionado de SEO para fichas de producto, distingo los atributos del catálogo de los componentes reutilizables de la biblioteca de contenidos. Un cambio en un componente compartido puede afectar a varias fichas.

La [demostración independiente](examples.py) reproduce una decisión sencilla. Si el identificador aparece una sola vez y el título coincide con la versión revisada, genera una vista previa. Si alguien ha cambiado el título o hay dos coincidencias, se detiene.

```xml
<preview sku="P01"><before>Linen</before><after>Linen &amp; cotton</after></preview>
```

El formato es ficticio. Para probar otro control de calidad, el [validador de catálogos CSV](https://github.com/hugosanchezcarmona1-ops/digitalfutureia-control-catalogos) incluye una plantilla, ejemplos y pruebas.

<a id="biblioteca"></a>
## ¿Encuentra el buscador el documento correcto?

**[Biblioteca 3D con RAG](https://github.com/hugosanchezcarmona1-ops/biblioteca-3d-rag) · FastAPI, ChromaDB, Sentence Transformers**

La aplicación reúne documentos en una biblioteca visual, permite buscar por significado y exportar resúmenes. La pregunta que probaría antes de ajustar la generación es si el texto que contiene la respuesta llega al modelo.

Preparé un [ejemplo de evaluación](examples.py) con tres consultas ficticias sobre devoluciones, entregas y tallas. Cada una tiene un documento relevante conocido. Con dos resultados por consulta, el buscador simulado encuentra dos de tres documentos (**Recall@2 = 66,7 %**). Aparecen en las posiciones 1 y 2. La tercera consulta aporta cero, así que **MRR@2 = (1 + ½ + 0) / 3 = 0,50**. Estas cifras ilustran el cálculo y no miden el rendimiento real de la biblioteca.

## Dos herramientas para el trabajo diario

**Digital Future IA Hub · CRM comercial.** Organicé la revisión de conversaciones, el alta de contactos y los seguimientos por fecha. Una consulta sobre una web puede clasificarse por palabras clave. Si incluye una negociación de precio, pasa a revisión humana. La ficha conserva el canal, la etapa y la próxima acción para que el equipo pueda retomar el caso.

**[¿Dónde lo demuestras?](https://hugosanchezcarmona1-ops.github.io/donde-lo-demuestras/) · Preparación de entrevistas.** Cruza una oferta con un CV y propone preguntas para defender cada competencia con ejemplos. Pulsa **Probar con un ejemplo ficticio** para ver la diferencia entre mencionar SQL en un curso y explicar cómo se detectaron pedidos duplicados. [Código y versión sin conexión](https://github.com/hugosanchezcarmona1-ops/donde-lo-demuestras).

## Reproducir los ejemplos

Desde la carpeta del repositorio con Python 3.9 o posterior y SQLite 3.25 o posterior, sin instalar paquetes adicionales:

```sh
python3 examples.py
python3 -m unittest -v
```

Los ejemplos están escritos para este portfolio y utilizan datos sintéticos. Los sistemas privados se describen a nivel funcional. Sus datos, código interno y accesos quedan fuera del repositorio.
