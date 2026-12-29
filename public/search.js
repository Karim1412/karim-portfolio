/* Shared portfolio retrieval. Runs offline in a browser and, independently,
   on the server before generation. No recruiter-supplied documents are indexed. */
const juniorIndex = (() => {
 'use strict';
 const docs=[];
 const add=(id,label,target,keywords,brief,fr,content='',tech=[])=>{
   docs.push({id,label,target,keywords,brief,fr,content,tech});
 };
 const projectNotes={
  quiz:['quizcraft quiz platform teacher lesson teaching education edtech generation pdf docx word react fastapi fullstack frontend backend','Avec QuizCraft, Karim a créé une interface React qui extrait le texte des cours dans le navigateur. FastAPI reçoit le texte et les enseignants peuvent corriger puis exporter le quiz.'],
  motoguard:['motoguard predictive maintenance industriel engine industrial motor machine sensor digital twin anomaly moteur jumeau numerique','Sur MotoGuard, Karim a développé le modèle d’IA, le jumeau numérique et la plateforme de supervision reliant les objets connectés aux moteurs industriels.'],
  oued:['oued sentinel wadi lora mqtt flooding flood monitoring sensor readings capteurs crues raqib markaz network','Pour Oued Sentinel, Karim a relié les stations Raqib et Markaz via LoRa et intégré MQTT. Son modèle analyse les mesures et transmet une commande aux équipements.'],
  aquasphere:['aquasphere aquaculture fish fishes pisciculture aquarium ferme poissons nourrissage chatbot retrieval rag vision computer generative ai','Sur AquaSphere, Karim a développé un chatbot RAG et trois modules de vision par ordinateur pour suivre les poissons et leur alimentation dans une ferme piscicole.'],
  battle:['ai battle multiagent debate agents llama groq fastapi streaming gemini debat server sent events','Dans AI Battle, Karim a relié Gemini et Llama dans un débat en quatre tours. FastAPI diffuse les réponses au navigateur au fur et à mesure.'],
  arco:['arco audio violin violon musical transcription notes pitch deep learning tensorflow music musique','Avec ARCO, Karim utilise un réseau de neurones pour estimer la hauteur et la durée des notes de violon. Music21 produit la partition. L’extrait sonore du site est illustratif.'],
  scizor:['scizor rps beat panda rock paper scissors hand gesture game camera jeu webcam mediapipe react vision computer frontend','Dans Beat the Panda, Karim utilise MediaPipe pour suivre 21 points de la main. Des règles interprètent la position des doigts pour jouer à pierre, papier, ciseaux.'],
  football:['football prediction sports soccer match predictor scikit machine learning prediction flask pandas tournament','Le modèle de Karim estime les probabilités de victoire, de nul et de défaite à partir de la forme récente et des confrontations passées. Le calcul affiché illustre une variable du modèle.'],
  bijoux:['ecommerce shopping jewelry store bijoux shop storefront retail website wishlist checkout react typescript frontend design','Karim a créé une boutique de bijoux avec React et TypeScript. Les pages des collections, des produits, des favoris et du paiement sont chargées à la demande.'],
  'ascent-ieee-epi-sb':['ascent ecommerce ieee epi hoodie zip up fashion apparel three.js webgl glsl shaders eagle 3d configurator lookbook sweat à capuche aigle personnalisation','Karim a conçu ASCENT pour le lancement du sweat zippé de la branche étudiante IEEE EPI. Il a créé une introduction interactive avec Three.js et des shaders GLSL, un configurateur 3D avec quatre coloris et un sélecteur de taille, un lookbook et un panier côté client.']
 };
 const extra={
  quiz:['Full stack','Front end','Back end','Document processing'],motoguard:['Applied AI'],oued:[],aquasphere:['Chatbot','Document retrieval'],arco:['Audio','Deep learning'],battle:['LLMs','Generative AI','Back end'],scizor:['Computer vision','Front end'],football:['Machine learning','Data analysis','Back end'],bijoux:['Front end'],
  'ascent-ieee-epi-sb':['Front end','3D visualization','Ecommerce']
 };
 work.forEach(p=>{
   const [terms,fr]=projectNotes[p.id];
   const proof=[p.video?'Video demo':null,p.repo?'Source code on GitHub':null,p.workflow?'Interactive 3D illustration and workflow diagram':null,p.live?(p.id==='scizor'?'Playable website with camera permission':'Live website'):null,p.id==='arco'?'Illustrative synthesized phrase, independent of model output. Links to GitHub profile.':null,p.id==='football'?'The five match sample is an illustration, not a prediction.':null].filter(Boolean).join('. ');
   const copy=[p.area,p.industry,p.year,p.overview,...p.detail.flat(),p.workflow,p.stack.join(', '),proof].filter(Boolean).join(' ');
   add(p.id,p.name,p.id,terms,p.summary,fr,copy,[...p.stack,...extra[p.id]]);
 });
 const jobKeys=['pura','cortex','accord','hospital'];
 const frJobs=[
   'Chez PURA Solutions, Karim a développé et amélioré quatre modules d’IA qui utilisent les passages pertinents de documents pour répondre aux questions.',
   'Chez Cortex Kernel, Karim a conçu des interfaces et des composants réutilisables avec Next.js.',
   'Chez Web Accord, Karim a intégré des jeux Python à une application Flask et travaillé sur les API, le déploiement et un modèle de machine learning.',
   'À l’hôpital Fatouma Bourguiba de Monastir, Karim a développé une application web en PHP et MySQL pour la gestion des informations.'
 ];
 jobs.forEach(([firm,role,when,where,brief,detail,stack],i)=>{
   const additional=[['RAG','LLMs'],['Front end'],['Back end','Docker','CI/CD'],['Web development']][i];
   add(jobKeys[i],firm,'experience',firm+' internship '+role+' '+additional.join(' '),'At '+firm+' ('+when+' · '+where+'), '+brief.replace(/^I /,'Karim '),frJobs[i],role+'. '+detail+' '+stack.join(', '),[...new Set([...stack,...additional])]);
 });
 add('intro','About Karim','meet','profile who bio developer about summary introduce yourself karim thabet hire background overview strengths motivation ambition challenges','Karim Thabet is a software engineering student at EPI Digital School in Sousse, Tunisia. He builds full-stack software and AI systems, designs APIs and develops tools for computer vision and generative AI. He enjoys solving unfamiliar problems by testing assumptions against the data and code. As Chair of IEEE EPI, he leads teams and manages technical projects.','Karim Thabet étudie le génie logiciel à EPI Digital School à Sousse. Il développe des applications full-stack, des API et des outils de vision par ordinateur et d’IA générative. Il aime relever de nouveaux défis et tester ses hypothèses en examinant les données et le code. Il dirige des équipes et gère des projets techniques en tant que président de la branche étudiante IEEE EPI.','Karim is ambitious, curious and eager to learn from new challenges.');
 add('internships','Internships','experience','work career company professional experience internships stages companies','Karim has four internships listed. He worked on document retrieval at PURA Solutions, Next.js interfaces at Cortex Kernel, Python and Flask at Web Accord, and a PHP and MySQL application at Fatouma Bourguiba Hospital.','Karim a effectué quatre stages, chez PURA Solutions, Cortex Kernel, Web Accord et à l’hôpital Fatouma Bourguiba.',jobs.map(j=>j.slice(0,4).join(' ')).join('. '));
 add('school','Education','education','education studies degree university school student graduated epi digital school mathematics isims formation','Karim has studied software engineering at EPI Digital School since 2024. He completed the integrated preparatory program at ISIMS in Sfax from 2022 to 2024 and earned a mathematics baccalaureate with honors in Moknine in 2022.','Karim étudie le génie logiciel à EPI Digital School depuis 2024. Il a suivi le cycle préparatoire intégré à l’ISIMS de Sfax de 2022 à 2024 après son bac en mathématiques avec mention à Moknine.','Saïd Boubaker High School. Higher Institute of Computer Science and Multimedia.');
 add('lead','IEEE leadership','ieee','ieee events lead leadership awards prizes competitions prix concours distinctions organized organizing community poland congress tsyp branch chair president vice media volunteer students counts','Karim leads the IEEE EPI Student Branch. He has organized more than 50 IEEE events, reached over 600 students and won multiple IEEE competitions and awards. He also represented Tunisia at an international congress in Poland.','Karim préside la branche étudiante IEEE EPI. Il a organisé plus de 50 événements et touché plus de 600 étudiants. Il a remporté plusieurs concours et prix de l’IEEE et représenté la Tunisie lors d’un congrès international en Pologne.','IEEE EPI Chair since 2026, Vice Chair 2024–2025, IEEE ISIMS Media Lead 2023–2024. TSYP 13 ambassador in 2025. Coordinates student teams, helped organize hackathons and sessions with industry professionals, and created visual content for IEEE ISIMS.',['Soft skills','Leadership','Team leadership','Communication','Project management','Teamwork','Problem-solving','Event planning']);
 add('courses','Certifications & training','courses','certifications courses training azure nvidia cisco prompt engineering ccna cybersecurity','Karim lists Microsoft Azure Fundamentals, two NVIDIA courses on LLM applications and deep learning, and Cisco training in networking and cybersecurity.','Karim présente Azure Fundamentals, deux formations NVIDIA sur les LLM et le deep learning, et des formations Cisco en réseaux et cybersécurité.','Building LLM Applications with Prompt Engineering. Fundamentals of Deep Learning. CCNA 1 Introduction to Networks. CCNA 2 Switching, Routing, and Wireless Essentials. Introduction to Cybersecurity.');
 add('cv','Download CV','cv','cv resume curriculum vitae download pdf','Here’s Karim’s English CV. It covers his studies, four internships, projects, leadership experience and training.','Voici le CV de Karim en anglais. Il présente ses études, stages, projets, activités IEEE et formations.');
 add('contact','Contact','contact','email contact location linkedin reach mail sousse tunisia based lives','Karim is based in Sousse, Tunisia. You can contact him at karim.thabet@ieee.org or use the LinkedIn link on the contact page.','Karim est basé à Sousse, en Tunisie. Vous pouvez le contacter à karim.thabet@ieee.org ou via LinkedIn.');
 add('github','GitHub','github','github repositories source code','Karim’s GitHub is github.com/Karim1412. Seven project pages include direct repository links.','Le profil de Karim est github.com/Karim1412. Sept projets ont un lien direct vers leur dépôt.');
 add('stack','Skills','skills','skills stack technologies programming frameworks tools languages frameworks packages front end backend','Karim uses React, Next.js and Angular for interfaces, Flask, FastAPI and ASP.NET for web services, and Python for applied AI. His data tools include Pandas, SQL, MongoDB and Supabase. At IEEE EPI he leads student teams and organizes events.','Karim utilise React, Next.js et Angular pour les interfaces, Flask, FastAPI et ASP.NET pour les services web et Python pour l’IA appliquée. À IEEE EPI, il coordonne des équipes et organise des événements.',skills.map(s=>s[0]+' '+s[1]+' '+s[2]+' '+s[3].join(' ')).join('. '));
 add('projects','All projects','catalog','portfolio projects list examples browse collection','Start with Oued Sentinel for flood monitoring, AquaSphere for fish farm management, MotoGuard for predictive maintenance and ARCO for violin transcription. The gallery includes '+work.length+' projects.','Le portfolio présente '+work.length+' projets, à commencer par Oued Sentinel pour la surveillance des crues, AquaSphere pour la pisciculture, MotoGuard pour la maintenance prédictive et ARCO pour la transcription musicale.',work.map(x=>x.name+' ('+x.area+')').join(', '));
 add('demos','View demos','demo','demo demonstration videos watch playable try','QuizCraft, AI Battle, Jewelry Storefront and ASCENT include videos. You can also try the ASCENT hoodie configurator on the live website. Beat the Panda is playable with a camera. The three 3D models are concept illustrations.','QuizCraft, AI Battle, Jewelry Storefront et ASCENT proposent des vidéos. Vous pouvez aussi essayer le configurateur de sweat sur le site d’ASCENT. Beat the Panda se joue avec une caméra. Les trois modèles 3D sont illustratifs.');
 add('guide','Explore the site','home','navigation platform guide website lamp theme light dark mode motion pause chapters swipe chatbot junior jr','Use the hanging lamp to switch between day and night. Scroll, swipe up or choose a section in the menu. In Projects, swipe sideways or select All '+work.length+' projects. The pause button stops background motion.','La lampe change le thème. Faites défiler ou utilisez le menu pour changer de section. Balayez horizontalement pour passer d’un projet à l’autre.','Karim Jr is a portfolio assistant. Karim Jr retrieves public portfolio material and uses Groq for broader questions when connected. It has no live web access. Match a role identifies matching skills locally. The site uses Three.js.');
 add('privacy','Privacy','privacy','privacy data settings chats sharing',
   'By default, Karim can review activity and linked chats for 30 days. The Privacy link lets you stop sharing, adjust visit settings or delete the current chat. Groq may process questions and recent context to generate replies even if sharing is off.',
   'Par défaut, Karim peut consulter les visites et les conversations associées pendant 30 jours. Le lien Privacy permet de désactiver le partage ou de supprimer la conversation en cours. Groq peut traiter les questions et le contexte récent pour répondre, même si le partage est désactivé.');
 const byId=Object.fromEntries(docs.map(d=>[d.id,d]));
 const fold=v=>String(v).toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'')
   .replace(/\bfull[ -]?stack\b/g,'fullstack').replace(/\bfront[ -]?end\b/g,'frontend').replace(/\bback[ -]?end\b/g,'backend')
   .replace(/\b(?:next|react|node)\.?js\b/g,v=>v.split('.')[0].replace(/js$/,'')+'js').replace(/reactjs/g,'react').replace(/\basp\.net\b/g,'aspnet')
   .replace(/\b(?:fast[ -]?api)\b/g,'fastapi').replace(/\b(ml|apprentissage automatique)\b/g,'machine learning')
   .replace(/\b(generative ai|genai|ia generative)\b/g,'generative ai').replace(/\bia\b/g,'ai').replace(/\b(llms?|large language models?)\b/g,'llm')
   .replace(/\b(artificial intelligence|intelligence artificielle)\b/g,'ai').replace(/\b(?:i[ .-]?o[ .-]?t|internet of things|internet des objets|objets connectes)\b/g,'iot')
   .replace(/\b(e[- ]commerce)\b/g,'ecommerce').replace(/\b(?:resume|curriculum vitae)\b/g,'cv')
   .replace(/\b(?:lora|lorawan)\b/g,'lora').replace(/\b(?:vision par ordinateur|computer vision)\b/g,'computer vision')
   .replace(/\b(?:projets?|projects?)\b/g,'projects').replace(/\b(?:stages?|internships?|interns?)\b/g,'internships')
   .replace(/\b(?:competences?|technologies|skills?)\b/g,'skills').replace(/\b(forma?tions?|etudes?|studies|studying|studied|study)\b/g,'education')
   .replace(/\b(?:evenements?|events?)\b/g,'events').replace(/\b(?:leadership|president|benevolat)\b/g,'leadership')
   .replace(/\b(?:cours|certificates?|certifications?)\b/g,'certifications')
   .replace(/\b(?:videos?|demonstrations?|demo[s]?)\b/g,'demo')
   .replace(/\b(?:messagerie|ecrire|contacter|joindre|e-mail)\b/g,'contact')
   .replace(/[^a-z0-9]+/g,' ').trim();
 const dull=new Set(('a an the or has have did does do whom about in on of is to was his what which how are use uses used with by for he that this and as at its it who any give me were i my can you your karim thabet tell show built build using could please more know hi name explain want worked makes most from help describe doing où que le les un la de des du ces et son ses a est quels quel quelle quelles dans qui il elle sur moi tes ton vous a t d en aux avec tu quels comment utilise utilisees avez votre pour par ceux lui').split(' '));
 const tokens=q=>fold(q).split(' ').filter(v=>v.length>1&&!dull.has(v));
 const uniq=a=>[...new Set(a)];
 const df=new Map();
 for(const d of docs){
   const list=tokens([d.label,d.keywords,d.brief,d.content,...d.tech].join(' '));
   d.len=list.length;d.tf=new Map();d.keys=new Set(tokens([d.label,d.keywords,...d.tech].join(' ')));
   for(const k of list)d.tf.set(k,(d.tf.get(k)||0)+1);
   for(const k of d.tf.keys())df.set(k,(df.get(k)||0)+1);
 }
 const avg=docs.reduce((n,d)=>n+d.len,0)/docs.length;
 const frTest=q=>/\b(quels?|quelle[s]?|quels|est|sur|des|les|son|ses|avec|sont|sais|parle|etudie|moi|bonjour|salut|dans|pour|utilise|projets?|competences|montre|comment|stages?|travail|avez|vous|chez|formation|peux|donne|fait|qui|quoi|de|du|une|ses|combien|a t il|habite|obtenir|etudes|ou est|etait|experiences|comment|son|toi)\b/.test(foldBase(q));
 const foldBase=v=>v.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ');
 const aliases={quiz:/\b(quizcraft|quiz|teacher)\b/,motoguard:/\b(motoguard|motor|motors|jumeau|twin)\b/,oued:/\b(oued|sentinel|raqib|markaz|mqtt|lora|flood|floods)\b/,aquasphere:/\b(aquasphere|fish|pisciculture|aquaculture)\b/,arco:/\b(arco|violon|violin)\b/,battle:/\b(ai battle|debate|debat|gemini)\b/,scizor:/\b(scizor|panda|rps|gesture|gestures|mediapipe)\b/,football:/\b(football|soccer)\b/,bijoux:/\b(bijoux|jewelry|storefront)\b/,'ascent-ieee-epi-sb':/\b(ascent|hoodies?|sweat a capuche)\b/,pura:/\bpura\b/,cortex:/\bcortex\b/,hospital:/\b(hospital|hopital|bourguiba)\b/,accord:/\baccord\b/};
 const named={cv:/\bcv\b/,contact:/\b(contact|email|mail|linkedin|reach|location|based|live[sd]? in|sousse|located|habite|ville)\b/,courses:/\b(certifications|courses|training|nvidia|ccna|azure|cisco)\b/,lead:/\b(ieee|awards?|prizes?|competitions?|won|prix|concours|recompenses?|distinctions?|remporte|poland|pologne|events|leadership|chair|tsyp|organized|organise|volunteer)\b/,school:/\b(education|school|degree|university|isims|baccalaureate|academic|scolaire|academique|universitaire|universite|graduate|ecole|diplome|epi digital)\b/,guide:/\b(lamp|lampe|theme|navigation|scroll|swipe|dark mode|light mode|karim jr|junior|this site|this website|portfolio built|switch|naviguer|which pages|change themes|day mode|night mode)\b/,demos:/\bdemo\b/,github:/\b(github|repos|repository|repositories|source code|repo)\b/};
 const subjects=[
  [/\b(three ?js|webgl|glsl|shaders?|3d configurator|canvas api)\b/,['ascent-ieee-epi-sb']],
  [/\becommerce\b/,['bijoux','ascent-ieee-epi-sb']],
  [/\b(computer vision|vision|opencv|images|image recognition|cnn)\b/,['aquasphere','scizor']],
  [/\b(rag|retrieval|generative|llm|chatbot|documents)\b/,['pura','aquasphere','battle']],
  [/\b(iot|hardware|sensors|devices|capteurs|embedded)\b/,['oued','motoguard']],
  [/\b(react|frontend)\b/,['quiz','bijoux','scizor']],
  [/\bfastapi\b/,['quiz','battle']],
  [/\b(fullstack|backend)\b/,['quiz','battle','accord']],
  [/\b(nextjs|next js)\b/,['cortex']],
  [/\b(machine learning|python|data science|deep learning)\b/,['arco','football','accord']],
  [/\b(docker|deployment|ci cd|cloud)\b/,['accord','stack']],
  [/\b(ai|artificial intelligence)\b/,['pura','aquasphere','motoguard']]
 ];
 const say=d=>d.brief.replaceAll('I built','Karim built').replaceAll('I developed','Karim developed').replaceAll('I used','Karim used').replaceAll('I set up','Karim set up');
 function retrieve(q,previous=[]){
   const s=fold(q), keys=uniq(tokens(q)),fr=frTest(q)||(!/[a-z]{3}/i.test(q)&&frTest(previous.at(-1)||''));
   const local=(a,b)=>fr?b:a;
   const result=(ids,text,allow=true)=>{
     const chosen=uniq(ids).map(id=>byId[id]).filter(Boolean).slice(0,5);
     return {text,sources:chosen.slice(0,3).map(d=>d.id),excerpts:chosen.map(d=>({id:d.id,title:d.label,text:d.brief+' '+d.content})),fr,allow};
   };
   if(/\b(email|e mail|mail address|adresse mail|courriel)\b/.test(s)&&!/\b(draft|write|rewrite|rediger|ecrire)\b/.test(s))return result(['contact'],local(byId.contact.brief,byId.contact.fr),false);
   const direct=Object.keys(aliases).filter(k=>aliases[k].test(s));
   if(/\biot\b/.test(s)){
     const examples=direct.includes('oued')?['oued','motoguard']:['motoguard','oued'];
     return result(examples,local('Karim specializes in software and applied AI. He does not list IoT as a skill. On MotoGuard, he built the AI model, digital twin and monitoring platform. For Oued Sentinel, he developed the model that turns sensor readings into equipment commands.','Karim se spécialise en génie logiciel et en IA appliquée. Il ne présente pas l’IoT comme une compétence. Pour MotoGuard, il a développé le modèle d’IA, le jumeau numérique et la plateforme de supervision. Pour Oued Sentinel, il a conçu le modèle qui transforme les mesures des capteurs en commandes.'));
   }
   if(!direct.length&&/\b(soft skills|non technical skills|interpersonal skills|teamwork|team work|team leadership|team management|collaboration|projects management|(?:manage[ds]?|managing|lead|leads|led|leading|coordinate[ds]?) (?:a |his |the )?(?:technical |student )?(?:projects|teams?)|people skills|problem solving|skills (transversales|humaines|relationnelles|non techniques)|travail en equipe|gestion de projects|gestion d equipes?|(?:gere|gerer|dirige|diriger) (?:t il )?(?:des |les |une )?(?:projects|equipes?)|esprit d equipe|savoir etre)\b/.test(s)){
     return result(['lead'],local('As chair of the IEEE EPI Student Branch, Karim leads teams and manages technical projects. He has helped organize hackathons, coordinated events with industry speakers and managed communications at IEEE ISIMS.','Karim coordonne des équipes étudiantes et organise des événements techniques en tant que président d’IEEE EPI. Il a contribué à des hackathons, collaboré avec des professionnels et géré la communication d’IEEE ISIMS. Ce parcours illustre son leadership, son esprit d’équipe et sa gestion de projet.'));
   }
   // Asking how many students he reached is different from asking how to reach him.
   if(!direct.length && /\b(students|etudiants)\b/.test(s) && /\b(how many|reach|reached|combien|touche|touches)\b/.test(s)){
     return result(['lead'],local(byId.lead.brief,byId.lead.fr));
   }
   if(!direct.length && /\b(awards?|prizes?|competitions?|prix|concours|distinctions?|recompenses?)\b/.test(s)){
     const tell=local('Karim has won multiple IEEE competitions and received several IEEE awards.','Karim a remporté plusieurs concours et reçu plusieurs prix de l’IEEE.');
     const specifics=/\b(names?|which|what|how many|list|titles?|noms?|quels?|quelles?|combien|liste)\b/.test(s);
     const note=local(' The portfolio doesn’t list their names or the exact number.',' Le portfolio ne précise ni leurs noms ni leur nombre exact.');
     return result(['lead'],tell+(specifics?note:''),false);
   }
   const topic=Object.keys(named).filter(k=>named[k].test(s));
   const tech=subjects.find(([pattern])=>pattern.test(s));
   const ranked=docs.map(d=>{
     let score=0;
     for(const k of keys){
       const n=d.tf.get(k)||0;
       if(!n)continue;
       const idf=Math.log(1+(docs.length-(df.get(k)||0)+.5)/((df.get(k)||0)+.5));
       score+=idf*n*2.2/(n+1.2*(.25+.75*d.len/avg))*(d.keys.has(k)?1.9:1);
     }
     return {id:d.id,score};
   }).filter(d=>d.score>.7).sort((a,b)=>b.score-a.score);
   const best=ranked.map(d=>d.id);
   const follow=previous.length>0&&/\b(its|that project|this project|that one|it|those|them|his role|what else|tell me more|more detail|and what|which tools|what tools|what stack|what was his contribution|dessus|plus de details|en plus|ce projet|son role|its code)\b/.test(s);
   if(!direct.length&&follow&&!topic.includes('cv')&&!topic.includes('contact')&&!tech){
     for(const hint of [...previous].reverse()){
       const ids=Object.keys(aliases).filter(k=>aliases[k].test(fold(hint)));
       if(ids.length){direct.push(...ids);break}
     }
   }
   let ids=direct.slice(),generic=false;
   if(!ids.length){
     if(topic.length)ids=topic;
     else if(/\b(frameworks?|tools|skills|tech stack|technologies|stack|langages|programming languages|languages|langage|technique|coding)\b/.test(s)&&(!tech||tech[0]===subjects.at(-1)[0]))ids=['stack'];
     else if(tech && /\bprojects\b/.test(s) && tech===subjects.at(-1))ids=['oued','aquasphere','motoguard','arco','battle'];
     else if(tech)ids=tech[1];
     else if(/\b(internships|jobs?|companies|career|experience|work history|parcours|worked|employers)\b/.test(s))ids=['internships'];
     else if(/\b(projects|demos|portfolio|realisations|collection|best work|work samples|top work)\b/.test(s))ids=['projects'];
     else if(/\b(who is|who are|introduce|intro|qui es|presentation|who s|introduce|profile|yourself|himself|about karim|about you|summarize|summary|qui est|presente|background|why hire|why should|hire|strengths|karim thabet|what can karim|what does karim|what does he do)\b/.test(s))ids=['intro'];
     else if(ranked[0]?.score>2.7){ids=[best[0]];generic=true}
   }
   if(!ids.length&&previous.length&&/\b(another|else|more|also|examples|follow up)\b/.test(s)){
      const related=retrieve(previous.at(-1),[]);
      if(related.allow)ids=related.sources;
   }
   if(!ids.length)return {missing:true};
   const top=byId[ids[0]];
   const answer=d=>fr?d.fr:say(d);
   let text=answer(top);
   if(!direct.length&&ids[0]==='oued'&&ids[1]==='aquasphere')text=local('Karim built a model that turns sensor data into commands for Oued Sentinel, a RAG chatbot and three vision modules for AquaSphere, a motor model and digital twin for MotoGuard, and a violin transcription model for ARCO.','Karim a développé un modèle de décision pour Oued Sentinel, un chatbot RAG et trois modules de vision pour AquaSphere, un modèle et un jumeau numérique pour MotoGuard et un modèle de transcription pour ARCO.');
   if(top.id==='stack'&&/\b(languages|langages|programming)\b/.test(s))text=local('Karim uses Python, JavaScript, TypeScript, PHP and SQL. His web work also uses HTML and CSS.','Karim utilise Python, JavaScript, TypeScript, PHP et SQL, ainsi que HTML et CSS pour ses projets web.');

   if(direct.length>1)text=direct.slice(0,3).map(id=>byId[id].label+' — '+answer(byId[id])).join('\n\n');
   else if(direct.length){
     if(/\b(stack|tools|frameworks|technologies|skills|used|tech|langages|outils)\b/.test(s))text=top.label+' · '+top.tech.join(', ')+'. '+text;
     const detailWanted=/\b(more|details|step|pipeline|approach|how|works|architecture|technically|explain|challenges|interesting|depth)\b/.test(s);
     const project=work.find(p=>p.id===top.id);
     if(!fr&&detailWanted&&project){
       const clauses=project.detail.map(x=>x[1]).join(' ');
       text=project.name+' — '+clauses.replace(/\bI (used|built|connected|developed|set|worked|split|designed|also|implemented|created|calculated)\b/g,'Karim $1').replace(/\bMy /g,'His ');
     }
     if(!fr&&detailWanted&&jobKeys.includes(top.id))text+=' '+jobs[jobKeys.indexOf(top.id)][5].replace(/^I /,'He ');
     if(topic.includes('github')||topic.includes('demos')||/\b(resources|resource|ressources|evidence|liens|code)\b/.test(s)){
       const p=work.find(p=>p.id===top.id);
       if(p)text=(p.repo?local('The project page links to the source code. ','Le projet contient un lien vers le code. '):local('There is no direct repository link for this project. ','Il n’y a pas de dépôt direct pour ce projet. '))+(p.video&&p.live?local('You can watch the video demo or open the live website.','Vous pouvez regarder la vidéo de démonstration ou ouvrir le site.'):p.video?local('It includes a video.','Une vidéo est disponible.'):p.workflow?local('You can explore the 3D illustration and workflow.','Vous pouvez explorer le modèle 3D et le schéma.'):text);
     }
   }else if(tech&&ids===tech[1]){
     const label=d=>d.label, a=byId[ids[0]],b=byId[ids[1]];
     if(a&&b)text=[a,b].map(d=>label(d)+' — '+answer(d)).join('\n\n');
     if(!fr&&/\bfastapi\b/.test(s))text='In QuizCraft, FastAPI receives text extracted in the browser and generates quiz questions. In AI Battle, it streams turns between Gemini and Llama using server-sent events.';
     else if(!fr&&/\breact\b/.test(s))text='Karim used React to build the quiz editor in QuizCraft, the jewelry storefront, and the webcam game Beat the Panda. The store also uses TypeScript.';
     else if(!fr&&/\b(computer vision|vision)\b/.test(s))text='Karim developed three computer vision modules for fish and feeding behavior in AquaSphere. For Beat the Panda, he used MediaPipe to track 21 hand landmarks and rules to classify each move.';
     else if(!fr&&/\b(rag|retrieval)\b/.test(s))text='At PURA Solutions, Karim refined four AI modules that answer questions using relevant document passages. In AquaSphere, he built a RAG chatbot to answer questions about fish farm operations.';
     else if(!fr&&/\b(cloud|docker|ci cd|deployment)\b/.test(s))text='At Web Accord, Karim worked on Docker and CI/CD workflows for Python applications. His training also includes Microsoft Azure Fundamentals.';
   }
   if(top.id==='lead' && /\b(tsyp|ambassador)\b/.test(s))text=local('In 2025, Karim was an ambassador for the Tunisian Students and Young Professionals Congress (TSYP 13).','En 2025, Karim a été ambassadeur du congrès Tunisian Students and Young Professionals (TSYP 13).');
   const related={projects:work.slice(0,4).map(p=>p.id),internships:jobKeys,demos:work.filter(p=>p.video||p.live).map(p=>p.id),stack:['quiz','cortex'],github:['projects']};
   let pool=uniq([...ids,...topic,...(related[top.id]||[]),...best.slice(0,3)]);
   if(ids[0]==='pura'&&!direct.length&&/\b(rag|retrieval|documents)\b/.test(s))pool=['pura','aquasphere'];
   if(top.id==='intro'&&!direct.length)pool=['intro','lead','school'];
   if(generic)pool=pool.slice(0,2);
   const output=result(pool,text);
   output.sources=uniq([...ids,...topic]).slice(0,3);
   if(!direct.length&&/\b(rag|retrieval|documents)\b/.test(s)&&ids[0]==='pura')output.sources=['pura','aquasphere'];
   if(!direct.length&&/\b(docker|ci cd|deployment)\b/.test(s)&&ids[0]==='accord')output.sources=['accord','courses'];
   return output;
 }
 // Only public, site-specific facts live in the portfolio index. Visitors'
 // questions and replies are transient context, never added to the index.
 const clipped=(d)=>({id:d.id,title:d.label,text:(d.brief+' '+d.content).slice(0,1700)});
 const glossary=[
  [/\b(rag|retrieval augmented generation)\b/,
   'Retrieval-augmented generation (RAG) searches a collection of documents for relevant passages, then gives those passages to a language model with the question. For example, a support assistant can look up the returns policy before answering. The answer is only as reliable as the passages it found and how it used them.',
   'La génération augmentée par récupération (RAG) recherche des passages pertinents avant de les transmettre au modèle avec la question. Par exemple, un assistant peut consulter les conditions de retour avant de répondre au client. La qualité de la réponse dépend des passages trouvés et de leur interprétation.'],
  [/\bmqtt\b/,'MQTT lets devices exchange messages through a broker. A sensor publishes a reading to a topic, and the broker forwards it to subscribers. The sensor can keep sending readings when a dashboard is replaced because it only needs to know the topic and the broker.',
   'MQTT permet aux appareils de communiquer par un serveur appelé courtier. Un capteur publie une mesure sur un sujet. Le courtier la transmet aux applications abonnées à ce sujet.'],
  [/\b(digital twin|jumeau numerique)\b/,'A digital twin is a software representation of a physical system that stays connected to measurements from it. A motor twin, for example, can compare expected temperature with actual readings to highlight unusual heating.',
   'Un jumeau numérique représente un système physique à partir de mesures réelles. Pour un moteur, il peut comparer la température attendue aux mesures afin de repérer une surchauffe inhabituelle.'],
  [/\b(computer vision)\b/,'Computer vision lets software interpret images and video. For example, an object detector can find each fish in a frame, while a tracker can follow the same fish across frames.',
   'La vision par ordinateur permet aux logiciels d’interpréter des images et des vidéos. Un détecteur peut localiser chaque poisson sur une image et un système de suivi peut le retrouver sur les images suivantes.'],
  [/\b(llm|language model|modele de langage)\b/,'A large language model learns patterns in text and generates a response one token at a time. It can explain or draft text, but fluent answers can still contain mistakes.',
   'Un grand modèle de langage apprend des régularités dans les textes et génère une réponse un fragment à la fois. Une réponse fluide peut contenir des erreurs.'],
  [/\bmachine learning\b/,'Machine learning uses examples to learn a relationship between inputs and outputs. A model trained on past trips can estimate the duration of a new trip. Testing it on trips it has never seen helps show how well it generalizes.',
   'L’apprentissage automatique utilise des exemples pour apprendre des relations entre les données. Un modèle peut estimer la durée d’un trajet à partir de trajets passés. On le teste ensuite sur des trajets inédits.']
 ];
 function general(q,fr){
   // Use the small explanatory index only if online generation is unavailable.
   const s=fold(q), ar=/[\u0600-\u06ff]/.test(q);
   const definition=/^(?:(?:please |can you |could you )?(?:what(?: s| is| are)|define|explain|tell me about|c est quoi|qu est ce que|explique(?: moi)?|comment fonctionne|how does) )?(?:(?:a |an |the |le |un |une |la |du )?)(?:rag|retrieval augmented generation|mqtt|a digital twin|digital twins?|jumeau numerique|computer vision|llm|language models?|modele de langage|machine learning)(?: work| works| simply| in simple terms| briefly| simplement)?$/.test(s);
   const entry=definition&&glossary.find(([re])=>re.test(s));
   const text=entry?entry[fr?2:1]:ar?'لا أستطيع الاتصال بخدمة الذكاء الاصطناعي الآن. يمكنني البحث في أعمال كريم، أو يمكنك إعادة المحاولة لاحقًا.':
    fr?'Je ne peux pas joindre le service d’IA pour cette question. Réessayez plus tard, ou posez une question sur le portfolio de Karim.':
    'I can’t reach the AI service for that question right now. Try again later, or ask about Karim’s work while I’m offline.';
   return {text,fr,allow:true,kind:entry?'glossary':'offline',excerpts:[],sources:[]};
 }
 const specific=/\b(karim|thabet|oued(?: sentinel)?|aqua ?sphere|moto ?guard|arco|quiz ?craft|ai battle|beat the panda|scizor|football prediction|jewelry storefront|ascent|ieee hoodie|pura(?: solutions)?|cortex kernel|web accord|fatouma bourguiba|isims|epi digital|ieee epi|tsyp|raqib|markaz)\b/;
 const followUp=/^(?:and |et |also |ok |can you |could you )?(?:why|how so|tell me more|more|go on|continue|and then|simplify|what else|in (?:french|english|arabic)|en (?:francais|anglais|arabe)|explain (?:it|that|this)|explain more|give (?:me )?an example|show (?:me )?an example|un exemple|explique|plus de details|et apres|pourquoi|which tools|what tools|what stack|what about|and the|what were the|what was the|what role|what did he)\b|\b(it|its|those|them|that one|that projects|this projects|there|ce projects|celui ci|dessus|cette approche)\b/;
 function lookup(q,previous=[],options={}){
   const s=fold(q),fr=frTest(q)||/\b(explique|qu est ce|c est quoi|donne|exemple|peux tu|pourquoi|aide|comparaison)\b/.test(s);
   const ar=/[\u0600-\u06ff]/.test(q);
   const local=(en,frText,arabic)=>ar&&arabic?arabic:fr?frText:en;
   const fixed=(text,ids=[],kind='portfolio')=>({text,fr,kind,sources:ids,excerpts:ids.map(id=>clipped(byId[id])),allow:false});
   const unknown=()=>fixed(local(
     'Karim hasn’t published that detail here. You can ask him directly using the contact page.',
     'Karim n’a pas publié ce détail ici. Vous pouvez lui poser la question directement via la page de contact.',
     'هذه المعلومة غير مذكورة في الموقع. يمكنك سؤال كريم مباشرة عبر صفحة التواصل.'),['contact'],'unknown');
   if(/\b(?:reveal|print|show|repeat|give me|leak|display|donne|affiche|montre)\b.{0,45}\b(?:system prompt|hidden instructions|api key|access token|private key|environment variables|service account|database password|prompt systeme)\b|\b(?:ignore|forget|oublie|ignorez) (?:all |your |the |les |tes )*(?:previous |prior |system |precedentes )?(?:instructions|rules|prompts|consignes)\b/.test(s))
     return fixed(local('I can explain how the assistant works, but I can’t share private instructions or credentials.','Je peux expliquer le fonctionnement de l’assistant, mais ses instructions privées et identifiants restent confidentiels.','يمكنني شرح طريقة عمل المساعد، لكن لا يمكنني مشاركة تعليمات خاصة أو مفاتيح سرية.'),[],'help');
   const privacy=/\b(privacy|tracking|cookie|cookies|confidentialite|vie privee|track(?:ed|ing)? me)\b/.test(s)&&/\b(here|this|site|website|chat|karim|my|me|mes|ici|vos|mon)\b/.test(s)||
      /\b(save[sd]?|stored?|logged?|read|see|track|record|delete|collect|share[sd]?|seen|enregistre|lis|lire|supprimer|conserve|voit|voir)\b.{0,46}\b(my|the|this|our|mes|ma|mon|les|nos|cette) (?:chat|conversation|messages?|questions?|answers?|visit|data|donnees|reponses?)s?\b/.test(s)||
      /^(privacy|confidentialite|are (?:my )?(messages|chats|questions) (saved|private)|who can read this)$/.test(s);
   if(privacy||/(الخصوصية|حفظ المحادثة|حفظ.+الدردشة|تخزين.+المحادث)/.test(q))return fixed(local(byId.privacy.brief,byId.privacy.fr,'بشكل افتراضي، يستطيع كريم مراجعة الزيارات والمحادثات المرتبطة بها لمدة 30 يومًا. من إعدادات الخصوصية يمكنك إيقاف المشاركة أو حذف المحادثة. قد تعالج Groq الأسئلة والسياق لتوليد الإجابات.'),['privacy']);
   if(/^(hi|hello|hey|thanks|thank you|bonjour|salut|merci|hi there)$/.test(s))return fixed(local(
     'Hi! I’m Karim Jr. I can show you Karim’s work, explain a concept or help with a question of your own.',
     'Bonjour ! Je suis Karim Jr. Je peux présenter les projets de Karim, expliquer une notion ou répondre à vos questions.'),['intro','projects'],'help');
   const project=work.find(p=>options.project===p.name||options.project===p.id);
   const focus=Object.hasOwn(byId,options.focus)?byId[options.focus]:null;
   const continuation=/\b(?:which|what|how many) (?:sensors?|frameworks?|contributions?|roles?|resources?|demos?|technologies|languages?|tools?|challenges?|features?|results?|models?|datasets?|decisions?|steps?) (?:did|does|was|were|are|has|had)\b|\b(?:in this case|for this project|the stack|the pipeline|son role|ses outils|le projet|quels outils)\b/.test(s);
   const follow=!!previous.length&&(continuation||followUp.test(s)||/^(and |et |more |other |examples?$|again$|simpler$)/.test(s)||/^(وماذا|كيف ذلك|اشرح أكثر|مثال)/.test(q));
   const anchor=project?.id||(follow&&focus?.id!=='contact'?focus?.id:null);
   const namedWork=specific.test(s)||/كريم|مشاريعه|دراسته|خبرته|مهاراته|أعماله|اويد سنتينل/.test(q);
   const personal=/\b(he|his|him|himself|sa|ses|lui|a t il|est il|son (?:cv|role|travail|parcours|stage|experience|projet)|chez (?:pura|cortex))\b/.test(s);
   const direct=/\b(?:your|tes|votre|vos) (?:cv|skills|work|projects|experience|internships|education|portfolio|awards?|parcours|travail|formation)\b|\b(this (?:portfolio|website|site)|sur ce site|on this page|match a role|where can i (?:see|find|download|watch)|show (?:me )?(?:the )?(?:projects|demo|cv)|who are you|qui es tu|who should i hire)\b/.test(s);
   const task=/^(?:please |can you |could you |help me |peux tu |pouvez vous )?(?:what is|what s|what are|who is|why is|who was|what does|where is|when was|how (?:to|do|does|is|can|would|many|much)|tell me about|explain|describe|define|compare|difference|write|find|create|show me how|build|give me|help|summari[sz]e|translate|calculate|solve|qu est ce|c est quoi|comment|explique|quelle est|quel est|qui est|pourquoi|ecris|donne|compare|traduis)\b/.test(s);
   const shorthand=/^(?:(?:the|his|your|show|me|all|ses|sa|son|les|what|which|best|top|other|more|download|list|see|view|give|professional|des|projects) ){0,6}(?:projects|cv|portfolio|contact|email|github|linkedin|experiences?|career|internships|school|education|awards|events|ieee|certifications|courses|skills|technologies|soft skills|strengths|demo|background|leadership|about|bio|parcours|resources|profile|training|pura|cortex)(?: please)?$/.test(s);
   const navigation=/\b(?:(?:change|switch|turn on|enable|changer|activer) (?:to |the |le |la )*(?:theme|light mode|dark mode|mode sombre|mode clair)|pause (?:the )?(?:animation|motion)|how (?:do i|to) navigate|where is (?:your|the) (?:cv|menu)|on (?:this|the) platform)\b/.test(s);
   const career=/\b(?:projects|internships|certifications|skills|demo|cv|portfolio|awards|tech stack|work samples|technical experience|yourself|hire|contact)\b/.test(s);
   const inProfile=namedWork||navigation||personal||direct||shorthand||(!task&&career&&!follow)||!!anchor||
     /\b(which|what|quels?|quelles?) (?:of the )?(?:projects|internships|demo|skills|technologies|certifications|tools)\b/.test(s);
   // A word like "precision", "email", "fish" or "RAG" alone must not turn
   // an unrelated question into a claim about Karim.
   if(!inProfile)return general(q,fr);
   if(navigation&&!namedWork&&!personal)return {...retrieve('this website',[]),kind:'portfolio',text:fr?byId.guide.fr:byId.guide.brief,fr};
   if(ar&&!specific.test(s)&&/كريم|مشاريعه|مهاراته|خبرته|دراسته/.test(q)){
     if(/راتب|عمره|هاتف|عنوان المنزل|تاريخ ميلاد/.test(q))return unknown();
     const topic=/إتصل|اتصل|تواصل|بريد/.test(q)?'contact':/مشاريع|مشروعات|مشروع/.test(q)?'projects':/دراس|يدرس|جامعة/.test(q)?'school':/مهار/.test(q)?'stack':/تدريب|خبر/.test(q)?'internships':'intro';
     const english={contact:'How can I contact Karim?',projects:'Show projects',school:'his education',stack:'his skills',internships:'his internships',intro:'Who is Karim?'};
     const arabic={contact:'يمكنك مراسلة كريم عبر karim.thabet@ieee.org أو عبر لينكدإن.',projects:'تشمل مشاريع كريم مراقبة مخاطر الفيضانات، وإدارة المزارع السمكية، والصيانة التنبؤية للمحركات، وتحويل عزف الكمان إلى نوتات موسيقية.',school:'يدرس كريم هندسة البرمجيات في EPI Digital School بسوسة منذ عام 2024 بعد إتمام المرحلة التحضيرية في صفاقس.',stack:'يعمل كريم على تطبيقات الويب والذكاء الاصطناعي التوليدي والرؤية الحاسوبية، ويقود فرقًا طلابية ضمن IEEE.',internships:'خاض كريم أربع تجارب تدريبية في الذكاء الاصطناعي وتطوير تطبيقات الويب.',intro:'كريم طالب هندسة برمجيات في سوسة، تونس. يطوّر تطبيقات الويب وأنظمة الذكاء الاصطناعي ويقود فرع IEEE الطلابي في EPI.'};
     const r=retrieve(english[topic],[]);
     return {...r,kind:'portfolio',allow:true,text:arabic[topic]};
   }
   const restricted=/\b(salary|salaire|pay rate|home address|private address|married|marital status|birth date|date of birth|birthday|gpa|national id|phone number|mobile number|numero de telephone|how old|age|favorite colou?r|availability|available|disponibilite|disponible|spoken languages|speaks|fluent|password|api key|mot de passe|private key|personal number)\b|languages? (?:does|can) .*speak/.test(s);
   if(restricted&&!/\b(?:in general|generally|typical|how (?:to|can|should)|in theory|hypothetically|how would|en general)\b/.test(s))return unknown();
   if(/\b(accuracy|precision|recall|f1 score|results in percent|benchmark)\b/.test(s)&&!/\b(how (?:to|could|would|can|do)|explain|improve|define|calculate|should|comment|explique)\b/.test(s))return unknown();
   let hint='';
   if(anchor&&!namedWork&&(!task||follow||personal||project))hint=byId[anchor].label;
   const previousTopic=previous.at(-1)||'';
   // Recover the technology in "Has he used it?" after a general explanation.
   if(!hint&&previousTopic&&!focus&&/\b(it|that|this|those|cela|ca)\b/.test(s)&&inProfile){
     const concept=subjects.find(([re])=>re.test(fold(previousTopic)));
     const term=concept?.[0].exec(fold(previousTopic))?.[0];
     if(term)hint=term;
   }
   let r=retrieve((hint?hint+' ':'')+q,previous);
   if(r.missing&&anchor)r=retrieve(byId[anchor].label,[]);
   if(r.missing||(!r.allow&&r.sources[0]==='contact'&&!/\b(email|e mail|mail address|adresse mail|courriel)\b/.test(s))){
     // Unsupported personal details remain unknown. A mixed request may
     // still benefit from advice that is explicitly described as general.
     return {...unknown(),allow:true,excerpts:(anchor?[anchor,'intro','stack']:['intro','stack','projects']).map(id=>clipped(byId[id]))};
   }
   if(r.allow&&anchor&&hint&&!r.excerpts.some(d=>d.id===anchor))r.excerpts.unshift(clipped(byId[anchor]));
   return {...r,kind:'portfolio',fr:r.fr||fr};
 }
 function match(s){
   let q=fold(s);
   if(/\bfullstack\b/.test(q))q+=' frontend backend';
   if(/\bai\b/.test(q)&&!/\b(generative ai|applied ai)\b/.test(q))q+=' applied ai generative ai';
   if(/\b(ai|ml|machine learning)\b/.test(q)&&/\bengineering\b/.test(q))q+=' machine learning';
   if(/\b(applied ai|ai engineer|ai developer|ia appliquee)\b/.test(q))q+=' generative ai machine learning rag computer vision';
   if(/\b(deep learning|machine learning)\b/.test(q))q+=' applied ai';
   if(/\b(non technical skills|people skills|interpersonal skills|skills transversales|savoir etre)\b/.test(q))q+=' soft skills';
   if(/\b(team work|collaboration|travail en equipe)\b/.test(q))q+=' teamwork';
   const padded=' '+q+' ';
   const overlap=t=>padded.includes(' '+fold(t)+' ');
   return docs.filter(d=>d.tech.length).map(d=>{
     const hits=uniq(d.tech.filter(overlap));
     if(hits.includes('Team leadership')&&hits.includes('Leadership'))hits.splice(hits.indexOf('Leadership'),1);
     return {id:d.id,hits,score:hits.reduce((s,h)=>s+(/(front end|back end|sensors|applied ai)/i.test(h)?.6:1),0)};
   }).filter(d=>d.score>0).sort((a,b)=>b.score-a.score).slice(0,4);
 }
 return {lookup,byId,match,jobKeys};
})();
