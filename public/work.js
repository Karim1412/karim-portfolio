/* Project content and resource links. The order is also the browsing order. */
const work = [
  {
    id:'aquasphere', name:'AquaSphere', area:'Aquaculture', type:'ai', year:'2026', hue:'#63e6dc',
    summary:'A fish farm management platform. I built a RAG chatbot and three computer vision modules to monitor fish and their feeding behavior.',
    stack:['RAG','Computer vision','Generative AI'],
    overview:'AquaSphere brings fish farm operations into one platform. I worked on how staff find answers to their questions and how they monitor the fish.',
    detail:[
      ['Farm questions','I built a retrieval-augmented generation (RAG) chatbot. It looks up information on farm operations and uses the relevant passages to answer questions in everyday language.'],
      ['Visual monitoring','I developed three computer vision modules to analyze images of fish. They help the team follow fish activity and observe how the fish respond at feeding time.']
    ],
    workflow:'A question passes through retrieval to an answer. A second path processes fish imagery through three vision modules.'
  },
  {
    id:'oued',name:'Oued Sentinel',area:'Flood monitoring',type:'ai',year:'2026',hue:'#c7a5ff',
    summary:'A flood monitoring network for wadis. I set up LoRa and MQTT communications and built an AI model that turns sensor readings into equipment commands.',
    stack:['LoRa','MQTT','Applied AI'],
    overview:'After heavy rain, a dry riverbed can fill quickly. Oued Sentinel connects monitoring stations along these riverbeds, known as wadis, to track flood risk.',
    detail:[
      ['Communication between stations','I set up the LoRa link from the Raqib sensor station to the Markaz gateway. Markaz shares readings with the monitoring dashboard over MQTT.'],
      ['From measurement to action','I developed the AI model that interprets incoming measurements, selects an action and sends the corresponding command to the equipment.']
    ],
    repo:'sentinel',
    workflow:'Stations communicate via LoRa and MQTT. Sensor measurements inform an AI decision and an equipment command.'
  },
  {
    id:'motoguard',name:'MotoGuard',area:'Predictive maintenance',type:'ai',year:'2026',hue:'#8ed3ff',
    summary:'I built an AI model, a digital twin and monitoring software to help maintenance teams spot problems in industrial motors.',
    stack:['Monitoring software','Digital twin','Machine learning'],
    overview:'MotoGuard helps maintenance teams monitor industrial motors and identify potential problems before a breakdown.',
    detail:[
      ['Model and digital twin','I developed the AI model that interprets motor measurements. I also built a digital twin that represents the motor’s condition in software.'],
      ['Monitoring software','I built the platform that brings motor sensor data into a dashboard for maintenance teams. Operators can review readings, alerts and maintenance recommendations in one place.']
    ],
    repo:'motoguard',
    workflow:'Motor data feeds the AI model and digital twin. Their outputs come together in the monitoring software.'
  },
  {
    id:'arco',name:'ARCO',area:'Music transcription',type:'ai',year:'2026',hue:'#ffc584',
    summary:'From violin recording to sheet music. I built a deep learning model to identify the notes in a melody and turn them into musical notation.',
    stack:['Python','TensorFlow','Librosa','Music21','Flask'],
    overview:'How do you separate a new note from the natural vibrato of a violin? ARCO tackles that problem by converting a recording of a melody into a sequence of notes.',
    detail:[
      ['Audio features','I used Librosa to extract a mel spectrogram and chroma features from a recording. Together, they describe how the sound and its pitch change over time.'],
      ['From pitch to score','My neural network estimates each note’s pitch, start time and duration. I used Music21 to turn the sequence into a score that can be exported as MusicXML or PDF.']
    ],profile:true
  },
  {
    id:'battle',name:'AI Battle',area:'Multi-agent AI',type:'ai',year:'2025',hue:'#ffa7de',
    summary:'Choose a topic and watch two AI agents debate. I built a four-round exchange between Gemini and Llama with live updates after each turn.',
    stack:['Python','FastAPI','Gemini','Llama 3.3','Groq','Server-sent events'],
    overview:'What happens when one language model has to defend its argument against another? I built AI Battle so a reader can follow the exchange one turn at a time.',
    detail:[
      ['Four rounds','Gemini opens the debate. Llama 3.3, served through Groq, counters the argument. Gemini responds and Llama closes. My prompts pass the previous response to the next speaker.'],
      ['Following the exchange','I used FastAPI to stream status updates and replies to the browser as server-sent events. The interface shows which agent is thinking while the next reply is in progress.']
    ],
    repo:'ai_battle',video:'1KYmiSnJ0Oy6obrXkkDfBl2V7G_58XBi4'
  },
  {
    id:'football',name:'Football Prediction',area:'Sports analytics',type:'ai',hue:'#87ecb1',
    summary:'I built a Python model that uses recent form and head-to-head records to estimate the chances of a home win, draw or away win.',
    stack:['Python','Flask','Pandas','scikit-learn','NumPy'],
    overview:'Two teams with the same number of wins can have very different recent form. My predictor uses match history to estimate the probability of each outcome.',
    detail:[
      ['From results to features','I used Pandas to prepare rolling statistics on goals, points and shots on target. I also calculated how often the home team won previous meetings.'],
      ['Three possible outcomes','The prediction code fills missing values and passes the features to a calibrated model. A Flask application presents probabilities for a home win, a draw and an away win.']
    ],
    repo:'football-predictor',file:'blob/main/predictor.py'
  },
  {
    id:'scizor',name:'Beat the Panda',area:'Gesture recognition',type:'ai',hue:'#83c3ff',
    summary:'Play rock, paper, scissors against an animated panda. I used MediaPipe to translate webcam images into moves in the browser.',
    stack:['MediaPipe Hands','React','JavaScript','Web Audio API'],
    overview:'In Beat the Panda (Scizor RPS vs AI), your hand is the controller. The camera feed shows a hand skeleton so you can see how the game interprets your gesture.',
    detail:[
      ['Recognizing a move','I used MediaPipe to track 21 landmarks on the hand. The game compares fingertip and joint positions to recognize rock, paper or scissors.'],
      ['Responding to the player','I connected the result to character animations, sound effects and a running score. To play, open the game on a device with a camera and allow camera access.']
    ],
    repo:'RPS_vs_AI',live:'https://karim1412.github.io/RPS_vs_AI/',action:'Play game'
  },
  {
    id:'quiz',name:'QuizCraft',area:'Learning software',type:'web',usesAI:true,hue:'#c3acff',
    summary:'I built QuizCraft to turn a lesson into an editable multiple-choice quiz. Teachers choose the difficulty, review the answers and export the result.',
    stack:['React','FastAPI','Python','Tailwind CSS','Vite'],
    overview:'QuizCraft gives teachers a first draft of a quiz from their own teaching materials. They can set a difficulty level and generate up to 20 questions.',
    detail:[
      ['Preparing the lesson','I built a browser workflow that extracts text from PDF, DOCX and TXT files. Only the extracted text goes to the FastAPI service for question generation.'],
      ['Review and export','Teachers can rewrite each question, edit the answer options and change the answer key. They can then export the quiz as PDF, Word or JSON.']
    ],
    repo:'quiz-platform',video:'1JEhw7lerXs1k4FYb24j0SkICs8PVuoIw'
  },
  {
    id:'bijoux',name:'Jewelry Storefront',area:'Jewelry retail',type:'web',hue:'#ffcc90',
    summary:'I built a jewelry storefront with browsable collections, product pages, a wishlist and checkout. Pages load as the shopper opens them.',
    stack:['React','TypeScript','Tailwind CSS','Vite','Zustand','Framer Motion'],
    overview:'I designed the shopping flow around the way people compare jewelry. Visitors can browse a collection, open an item and save it to a wishlist before deciding what to buy.',
    detail:[
      ['Browsing and checkout','I built the collection, product, wishlist and checkout pages in React and TypeScript. Each product has its own route so shoppers can return to a specific piece.'],
      ['Page transitions','I split the storefront into pages that load on demand with React and Suspense. Framer Motion handles transitions as visitors move between views.']
    ],
    repo:'ecommerce_bijoux',video:'1r5xLuNg8Zu9FXGPlyjJ6qX3v25PR_KAS'
  },
  {
    id:'ascent-ieee-epi-sb',name:'ASCENT — Ecommerce',area:'Interactive 3D Experience',industry:'Fashion & Apparel',type:'web',hue:'#8ed3ff',
    cover:'panoramic',alt:'A glowing blue wireframe eagle facing forward against a dark navy background.',
    summary:'An immersive 3D product experience created for the IEEE EPI Student Branch hoodie launch, combining cinematic storytelling, real-time 3D visualization and interactive product customization.',
    stack:['JavaScript','Three.js','WebGL','GLSL','HTML5','CSS3','Canvas API'],
    overview:'I designed and developed an immersive digital experience for the launch of the IEEE EPI Student Branch zip-up hoodie. Visitors enter a cinematic mountain environment, interact with a responsive eagle and dive through its eye to discover the collection in 3D.',
    detail:[
      ['Cinematic 3D experience','I created a scroll-driven journey using Three.js and custom GLSL shaders. The eagle follows the visitor’s cursor, while camera movements, dynamic lighting, particle effects and seamless transitions guide visitors from the opening scene to a rotating display of hoodies.'],
      ['Interactive product customization','I built a real-time 3D product configurator that allows visitors to rotate the hoodie, zoom into its details, switch between four color options and select their preferred size. I also developed an interactive lookbook and a client-side shopping bag with selection validation.']
    ],
    repo:'',video:'1vFkuztSkE4FvyhfjDitVbOlMMlbC9-vS',
    live:'https://karim1412.github.io/ieee_epi_hoodie/',action:'Live website'
  }
];
const order=['oued','aquasphere','motoguard','arco','quiz','battle','scizor','football','bijoux','ascent-ieee-epi-sb'];
work.sort((a,b)=>order.indexOf(a.id)-order.indexOf(b.id));
const githubHome = 'https://github.com/Karim1412';
const jobs=[
 ['PURA Solutions','AI & Data Science Intern','Summer 2026','4 months','I developed and refined four AI modules for document analysis. Each uses retrieved passages to answer questions about the source material.','I worked on retrieval so the language model could base its response on the parts of the document most relevant to the question.',['RAG','Document retrieval','Generative AI'],'Built four AI modules for document search and Q&A.'],
 ['Cortex Kernel','Front-End Development Intern','Summer 2026','2 months','I designed web interfaces in Next.js and built reusable components.','I refined existing components to make interactions easier for users and the code easier for other developers to maintain.',['Next.js','React','UI components'],'Built reusable interfaces with Next.js.'],
 ['Web Accord','Software Engineering Intern','Summer 2025','Tunisia','I built games in Python and integrated them into a web application using Flask. I also implemented a machine learning model for user interactions.','I worked on the REST APIs, deployment workflows and integration between the browser and the Python application.',['Python','Flask','Machine learning','REST APIs'],'Integrated Python games and machine learning into a Flask app.'],
 ['Fatouma Bourguiba Hospital','Web Development Intern','Summer 2023','Monastir','I built a web application to help hospital staff organize and retrieve information.','I worked on the MySQL data model, role-based access and web interfaces for staff using PHP, JavaScript and AJAX.',['PHP','MySQL','JavaScript','AJAX'],'Built a PHP and MySQL application for hospital staff.']
];
const skills=[
 ['Applied AI','Machine learning','I build models that turn sensor data, audio and historical records into decisions or predictions.',['Python','TensorFlow','PyTorch','scikit-learn'],'football'],
 ['Generative AI','Document retrieval','At PURA Solutions I worked on four AI modules for document analysis. I built a retrieval chatbot for AquaSphere.',['RAG','LLMs','LangChain','Prompt engineering','NLP'],'aquasphere'],
 ['Vision','Computer vision','I built three vision modules for fish monitoring. For Scizor, I used hand landmarks to recognize gestures.',['OpenCV','MediaPipe','CNNs','Deep learning'],'scizor'],
 ['Soft skills','Leadership & teamwork','I lead the IEEE EPI Student Branch and coordinate teams for hackathons and technical events. Through IEEE, I’ve organized over 50 events and reached more than 600 students.',['Team leadership','Communication','Project management','Teamwork','Problem-solving'],'ieee'],
 ['Front end','Interfaces','I build web interfaces, from reusable components at Cortex Kernel to product pages and quiz screens.',['React','Next.js','Angular','TypeScript','JavaScript','HTML','CSS'],'bijoux'],
 ['Back end','Web services','My server-side work connects web interfaces to data, games and AI predictions.',['Flask','FastAPI','Node.js','Spring Boot','ASP.NET','PHP'],'quiz'],
 ['Data','Data engineering','I work with tabular match records for modeling and relational and document databases for applications.',['SQL','MySQL','MongoDB','Supabase','Pandas'],'football'],
 ['Cloud','Deployment','At Web Accord, I worked on Docker and CI/CD workflows for Python applications. My training also covers Azure fundamentals.',['Docker','Azure','GitHub','CI/CD'],'accord']
];
