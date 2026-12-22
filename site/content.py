"""Portfolio copy in pairs (Spanish, English). Private software is described, never embedded."""

OWNER = "https://github.com/hugosanchezcarmona1-ops"
REPO = OWNER + "/portfolio"
BASE = "https://hugosanchezcarmona1-ops.github.io/portfolio/"
LINKEDIN = "https://www.linkedin.com/in/hugosanchezcarmona/"
PRACTICE = "https://hugosanchezcarmona1-ops.github.io/donde-lo-demuestras/"

PROJECTS = [
    {
        "slug": "fasart",
        "roles": ["software"],
        "name": ("FASART · L’Oréal", "FASART · L’Oréal"),
        "field": ("E-commerce", "E-commerce"),
        "title": ("Del brief al XML", "From brief to XML"),
        "intro": (
            "Cómo convertir instrucciones de contenido en cambios de catálogo sin sobrescribir una edición reciente.",
            "How to turn content instructions into catalog changes while protecting recent edits.",
        ),
        "tech": ["Python", "Streamlit", "Salesforce Commerce Cloud"],
        "lead": (
            "En L’Oréal desarrollé herramientas para preparar contenido de e-commerce. Aquí puedes transformar un brief en bloques de contenido y validar los productos antes de exportar.",
            "At L’Oréal, I developed tools for e-commerce content. Turn a brief into content blocks and check the product references before export.",
        ),
        "demo": ("Construye una campaña", "Build a campaign"),
        "guide": (
            "Edita el brief, compara la vista de página con el XML y simula una referencia de producto desconocida.",
            "Edit the brief, compare the page preview with the XML and try an unknown product reference.",
        ),
        "context": (
            "Una campaña trae instrucciones en un documento. La tienda necesita contenido estructurado. Si alguien actualiza la ficha entre la aprobación y la carga, un fichero bien formado también puede borrar trabajo válido.",
            "Campaign instructions arrive in a document. The store needs structured content. Even a well-formed file can undo a valid edit made between approval and upload.",
        ),
        "decision": (
            "Trabajé en la lectura de briefs, la adaptación del contenido a distintas estructuras y la generación de XML para Salesforce Commerce Cloud. En un flujo de SEO relacionado separé atributos de producto y componentes reutilizables. Editar un componente compartido puede afectar a varias páginas.",
            "I worked on parsing briefs, adapting content to different structures and generating XML for Salesforce Commerce Cloud. In a related SEO workflow I separated product attributes from reusable components. Editing a shared component can affect several pages.",
        ),
        "limit": (
            "La demo valida el orden de los bloques, las referencias y los caracteres XML. Un control adicional comprueba si ha cambiado el título de la ficha. El formato es ficticio. Una integración real también tendría que verificar el esquema y volver a comprobar la versión justo al escribir.",
            "This demo checks block order, references and XML characters. A separate control checks whether a listing title has changed. The schema is fictional. A real integration would also validate the schema and check the version again at write time.",
        ),
        "note": (
            "Ejemplo independiente de un flujo privado. Sin información interna de L’Oréal.",
            "Independent example of a private workflow. No internal L’Oréal data.",
        ),
        "source": "catalog.mjs",
        "extra": [
            (
                ("Validador de catálogos CSV", "CSV catalog validator"),
                OWNER + "/digitalfutureia-control-catalogos",
            ),
            (("Ejemplo en Python", "Python example"), REPO + "/blob/main/campaign.py"),
        ],
    },
    {
        "slug": "investoria",
        "roles": ["data", "ai"],
        "name": ("INVESTORIA 2.0", "INVESTORIA 2.0"),
        "field": ("Análisis de datos", "Data analysis"),
        "title": ("¿Qué empresas se parecen?", "Which companies look alike?"),
        "intro": (
            "Explora 48 empresas ficticias y descubre cómo las unidades de medida cambian los grupos que encuentra K-means.",
            "Explore 48 fictional companies and see how measurement units change the groups K-means finds.",
        ),
        "tech": ["Python", "Streamlit", "K-means"],
        "lead": (
            "En este proyecto académico trabajé con series históricas del S&P 500 y perfiles de empresas. La demo permite experimentar con una decisión del análisis de grupos.",
            "In this academic project I worked with S&P 500 history and company profiles. The demo isolates one decision in cluster analysis.",
        ),
        "demo": (
            "Agrupa empresas por ingresos y margen",
            "Group companies by revenue and margin",
        ),
        "guide": (
            "Desactiva la normalización y observa qué empresas cambian de grupo. Selecciona un punto para compararlo con la media de su grupo.",
            "Turn off standardization and see which companies switch groups. Select a point to compare it with its group average.",
        ),
        "context": (
            "El panel académico permite consultar una empresa, explorar indicadores macroeconómicos y revisar resultados históricos de modelos supervisados. La vista de grupos plantea otra pregunta. ¿Qué empresas comparten características aunque pertenezcan a sectores distintos?",
            "The academic dashboard lets readers explore a company, inspect macroeconomic indicators and review past supervised model results. The clustering view asks which companies share characteristics even across different industries.",
        ),
        "decision": (
            "Separé la exploración de resultados guardados del entrenamiento. En esta versión pública, K-means se recalcula al instante. Si medimos ingresos en millones y margen en puntos porcentuales, la distancia puede quedar dominada por los ingresos. Estandarizar da a ambas variables una varianza de uno.",
            "I separated exploration of saved results from model training. In this public version, K-means runs on every change. With revenue in millions and margin in percentage points, revenue can dominate distance. Standardization gives both variables unit variance.",
        ),
        "limit": (
            "El coeficiente de silueta resume la separación de los grupos según la distancia elegida. Compara distintos valores de k manteniendo la misma escala. Los datos son sintéticos y los grupos describen similitudes, sin pronosticar rentabilidades.",
            "The silhouette score summarizes how well the groups separate under the selected distance. Compare different values of k with the same scaling. These synthetic groups describe similarities and do not forecast returns.",
        ),
        "note": (
            "Recreación del análisis con empresas ficticias. Sin datos de mercado.",
            "Recreated analysis using fictional companies. No market data.",
        ),
        "source": "clustering.mjs",
        "extra": [
            (
                ("Método y reproducción", "Method and reproduction"),
                REPO + "/tree/main/research#clustering",
            )
        ],
    },
    {
        "slug": "biblioteca",
        "roles": ["ai", "data"],
        "name": ("Biblioteca 3D", "3D Library"),
        "field": ("Inteligencia artificial", "Artificial intelligence"),
        "title": ("Buscar por significado", "Searching by meaning"),
        "intro": (
            "Compara un buscador por palabras con un modelo multilingüe en 24 preguntas con respuesta conocida.",
            "Compare a keyword search engine with a multilingual model on 24 questions with known answers.",
        ),
        "tech": ["FastAPI", "ChromaDB", "MiniLM"],
        "lead": (
            "Construí una biblioteca visual para buscar y resumir documentos. Para comprobar si recupera la fuente correcta, preparé un experimento con dos buscadores y preguntas en español e inglés.",
            "I built a visual library for searching and summarizing documents. To check source retrieval, I designed a two-method experiment with questions in Spanish and English.",
        ),
        "demo": ("Compara los resultados de búsqueda", "Compare search results"),
        "guide": (
            "Elige una pregunta y comprueba la posición de la fuente correcta. Prueba la pregunta 09 en español para ver un fallo de los dos métodos.",
            "Pick a question and check the rank of the correct source. Try question 09 with Spanish queries and documents to see both methods fail.",
        ),
        "context": (
            "Una respuesta puede sonar convincente aunque el buscador haya recuperado el fragmento equivocado. Por eso evalué primero la recuperación, con una fuente esperada por pregunta. La interfaz 3D del proyecto original organiza los documentos y permite explorar sus resúmenes.",
            "An answer may sound convincing when retrieval has supplied the wrong passage. I tested retrieval first, with one expected source per question. The original 3D interface organizes documents and lets readers explore their summaries.",
        ),
        "decision": (
            "En la biblioteca, FastAPI procesa los archivos, MiniLM convierte fragmentos en vectores y ChromaDB los indexa. El resumen selecciona frases del texto. Para esta prueba calculé por separado las similitudes con MiniLM y las comparé con BM25, que pondera las coincidencias de palabras.",
            "In the library, FastAPI processes files, MiniLM turns passages into vectors and ChromaDB indexes them. Summaries extract sentences from the text. For this test I computed MiniLM similarities separately and compared them with BM25, which weights keyword matches.",
        ),
        "limit": (
            "Con las preguntas y los textos en español, la consulta 09 confunde una dirección errónea con el envío. El documento correcto queda noveno con MiniLM. Revisaría consultas ambiguas con usuarios antes de ajustar el sistema. Las 24 preguntas son un conjunto de prueba pequeño y diseñado a mano.",
            "With Spanish questions and documents, query 09 confuses an incorrect address with shipping. MiniLM puts the correct document ninth. I would review ambiguous queries with users before tuning. The 24 questions form a small, hand-authored test set.",
        ),
        "note": (
            "Textos ficticios y puntuaciones reales precalculadas con MiniLM. BM25 se ejecuta en tu navegador.",
            "Fictional texts and real precomputed MiniLM scores. BM25 runs in your browser.",
        ),
        "source": "retrieval.mjs",
        "extra": [
            (("Biblioteca original", "Original library"), OWNER + "/biblioteca-3d-rag"),
            (
                ("Reproducir el experimento", "Reproduce the experiment"),
                REPO + "/tree/main/research",
            ),
        ],
    },
    {
        "slug": "hub",
        "roles": ["software"],
        "name": ("Digital Future IA Hub", "Digital Future IA Hub"),
        "field": ("CRM comercial", "Sales CRM"),
        "title": ("De la bandeja al seguimiento", "From inbox to follow-up"),
        "intro": (
            "Convierte seis mensajes de tres canales en una lista de contactos sin duplicados y con una próxima acción.",
            "Turn six messages across three channels into a deduplicated contact list with a next action.",
        ),
        "tech": ["JavaScript", "Python", "CRM"],
        "lead": (
            "Desarrollé un CRM para que el equipo pueda retomar una conversación, saber qué se ha pedido y distinguir qué consultas requieren atención personal.",
            "I developed a CRM that helps the team resume conversations, see what was requested and identify enquiries that need a personal response.",
        ),
        "demo": ("Procesa la bandeja de entrada", "Process the inbox"),
        "guide": (
            "Marca la primera conversación como revisada y avanza. Una nueva consulta de Alba la reabre. El último mensaje es un reintento y se descarta.",
            "Mark the first conversation as reviewed. Alba’s next question reopens it. The last event is a retry and gets discarded.",
        ),
        "context": (
            "Cuando una conversación empieza en redes y el equipo también atiende correo, releer todas las bandejas para decidir a quién contestar es costoso. Además, una integración puede notificar dos veces el mismo evento.",
            "When conversations start on social media and the team also handles email, reading every inbox again to decide whom to contact takes time. An integration may also deliver the same event twice.",
        ),
        "decision": (
            "En el Hub organicé conversaciones, fichas, etapas y próximas fechas. En la simulación separo dos decisiones. El identificador del evento permite descartar reintentos, mientras que el contacto agrupa mensajes distintos. Las solicitudes de precio y reuniones se reservan para una persona.",
            "In the Hub I organized conversations, contact records, stages and follow-up dates. The simulation separates two decisions. The event ID filters out retries while the contact groups distinct messages. People handle price requests and meetings.",
        ),
        "limit": (
            "Las reglas son explícitas y pueden fallar frente a la ironía o una intención ambigua. Esta demo distingue contactos por canal e identificador aunque tengan el mismo nombre. Incluí un ejemplo con SQLite que impide registrar dos veces el mismo evento. En producción también habría que gestionar eventos que llegan fuera de orden.",
            "The explicit rules can miss irony or ambiguous intent. The demo distinguishes contacts by channel and ID even when names match. I included a SQLite example to prevent recording an event twice. A production integration would also need to handle out-of-order events.",
        ),
        "note": (
            "Simulación local con nombres inventados. No se envían mensajes.",
            "Local simulation with invented names. No messages are sent.",
        ),
        "source": "inbox.mjs",
        "extra": [
            (
                ("Procesamiento en SQLite", "SQLite event processing"),
                REPO + "/blob/main/inbox.py",
            )
        ],
    },
    {
        "slug": "agenda",
        "roles": ["data", "software"],
        "name": ("CRM de reservas", "Booking CRM"),
        "field": ("Analítica operativa", "Operations analytics"),
        "title": ("El coste de contar dos veces", "The cost of double counting"),
        "intro": (
            "Descubre por qué 130 minutos de citas caben en un turno de dos horas y dónde queda un hueco libre.",
            "Find out how 130 minutes of bookings fit into a two-hour shift and where a free slot remains.",
        ),
        "tech": ["SQL", "JavaScript", "Cloudflare Workers"],
        "lead": (
            "En un piloto de CRM para una barbería trabajé con disponibilidad y reservas. Este ejemplo reconstruye un turno y permite comprobar cada minuto del informe de ocupación.",
            "I worked on availability and scheduling for a barbershop CRM pilot. Reconstruct a shift and check every minute in the occupancy report.",
        ),
        "demo": (
            "Calcula la ocupación real del turno",
            "Calculate actual shift occupancy",
        ),
        "guide": (
            "Quita la cita B, que está dentro de otra. Después quita la C. ¿Cuánto tiempo recuperas en cada caso?",
            "Remove booking B, which sits inside another booking. Then remove C. How much time do you recover each time?",
        ),
        "context": (
            "Una reserva puede empezar antes de abrir o terminar después de cerrar. Otra puede estar completamente dentro de ella. Si se suman sin más, la ocupación puede superar el 100 % y ocultar un hueco aprovechable.",
            "One booking can start before opening or end after closing. Another may sit entirely inside it. Simply adding them up can push occupancy above 100% and conceal an available slot.",
        ),
        "decision": (
            "En el piloto calculé disponibilidad a partir de intervalos de calendario sin necesitar los nombres de clientes. Aquí implementé dos soluciones equivalentes. JavaScript recorre los intervalos ordenados y SQL compara cada inicio con el mayor final anterior mediante una función de ventana.",
            "In the pilot I calculated availability from calendar intervals without needing customer names. Here I implemented two equivalent solutions. JavaScript scans sorted intervals and SQL compares each start with the latest prior end using a window function.",
        ),
        "limit": (
            "La consulta SQL conserva los puestos que solo tienen cancelaciones. Para decidir si una nueva cita cabe, hay que comprobar la duración de cada hueco, además del tiempo libre total. Un intervalo reservado tampoco acredita una venta.",
            "The SQL query retains chairs with cancellations only. To decide whether a new appointment fits, check each gap as well as total free time. A booked interval alone does not establish a sale.",
        ),
        "note": (
            "Turno ficticio de un puesto. Sin conexión con agendas reales.",
            "Fictional single-chair shift. No connection to live calendars.",
        ),
        "source": "capacity.mjs",
        "extra": [
            (("Consulta SQLite", "SQLite query"), REPO + "/blob/main/occupancy.sql")
        ],
    },
    {
        "slug": "entrevista",
        "roles": ["software", "data", "ai"],
        "name": ("¿Dónde lo demuestras?", "Where’s the evidence?"),
        "field": ("Herramienta abierta", "Open-source tool"),
        "title": ("Del CV a la entrevista", "From CV to interview"),
        "intro": (
            "Elige un perfil y contrasta una habilidad con código, una prueba y una pregunta de entrevista.",
            "Choose a role and check a skill against code, a test and an interview question.",
        ),
        "tech": ["Python", "JavaScript", "HTML"],
        "lead": (
            "Creé una herramienta abierta para convertir una oferta y un CV en preguntas de entrevista. Aquí aplico ese enfoque a mis propios proyectos para que puedas evaluar mi trabajo.",
            "I built an open-source tool that turns a job posting and a CV into interview questions. Here I apply that approach to my own projects so you can assess my work.",
        ),
        "demo": ("Pon a prueba una competencia", "Test a skill"),
        "guide": (
            "Selecciona un perfil, abre la solución y contrástala con el código. La aplicación original también permite practicar con tu propio CV.",
            "Choose a role, reveal the solution and check it against the code. The original app also lets you practice with your own CV.",
        ),
        "context": (
            "Una lista de tecnologías no permite saber qué problema resolvió una persona. Diseñé un flujo para distinguir habilidades mencionadas en un curso, experiencias concretas y requisitos que no aparecen en el CV.",
            "A technology list gives little insight into the problems someone solved. I designed a workflow to distinguish skills mentioned in a course, concrete experience and requirements missing from a CV.",
        ),
        "decision": (
            "Python genera un HTML autónomo con un catálogo de 58 términos. El navegador compara los textos localmente y propone preguntas. El usuario puede descargar un guion y practicar sin crear una cuenta. Aquí las preguntas están preparadas para estos casos.",
            "Python generates a standalone HTML file with 58 terms. The browser compares texts locally and suggests questions. Users can download an interview script and practice without creating an account. The questions here were written for these cases.",
        ),
        "limit": (
            "Una coincidencia de palabras puede incluir una negación o una tecnología que solo aparece en una formación. Por eso presento preguntas revisables y dejo la valoración a la persona que entrevista.",
            "A keyword match may include a negation or a technology mentioned only in training. I present reviewable questions and leave the assessment to the interviewer.",
        ),
        "note": (
            "Preguntas de ejemplo sobre este portfolio. Sin tratamiento de CV personales.",
            "Sample questions about this portfolio. No personal CV processing.",
        ),
        "source": None,
        "extra": [
            (
                ("Probar la aplicación original", "Try the original app in Spanish"),
                PRACTICE,
            ),
            (
                ("Código de la aplicación", "Application code"),
                OWNER + "/donde-lo-demuestras",
            ),
        ],
    },
]
