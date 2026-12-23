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
  bijoux:['ecommerce shopping jewelry store bijoux shop storefront retail website wishlist checkout react typescript frontend design','Karim a créé une boutique de bijoux avec React et TypeScript. Les pages des collections, des produits, des favoris et du paiement sont chargées à la demande.']
 };
 const extra={
  quiz:['Full stack','Front end','Back end','Document processing'],motoguard:['Applied AI'],oued:[],aquasphere:['Chatbot','Document retrieval'],arco:['Audio','Deep learning'],battle:['LLMs','Generative AI','Back end'],scizor:['Computer vision','Front end'],football:['Machine learning','Data analysis','Back end'],bijoux:['Front end']
 };
 work.forEach(p=>{
   const [terms,fr]=projectNotes[p.id];
   const proof=[p.video?'Video demo':null,p.repo?'Source code on GitHub':null,p.workflow?'Interactive 3D illustration and workflow diagram':null,p.live?'Playable website with camera permission':null,p.id==='arco'?'Illustrative synthesized phrase, independent of model output. Links to GitHub profile.':null,p.id==='football'?'The five match sample is an illustration, not a prediction.':null].filter(Boolean).join('. ');
   const copy=[p.area,p.year,p.overview,...p.detail.flat(),p.workflow,p.stack.join(', '),proof].filter(Boolean).join(' ');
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
 add('projects','All projects','catalog','portfolio projects list examples browse collection','Start with Oued Sentinel for flood monitoring, AquaSphere for fish farm management, MotoGuard for predictive maintenance and ARCO for violin transcription. The gallery includes nine projects.','Le portfolio présente neuf projets, à commencer par Oued Sentinel pour la surveillance des crues, AquaSphere pour la pisciculture, MotoGuard pour la maintenance prédictive et ARCO pour la transcription musicale.',work.map(x=>x.name+' ('+x.area+')').join(', '));
 add('demos','View demos','demo','demo demonstration videos watch playable try','QuizCraft, AI Battle and Jewelry Storefront include videos. Beat the Panda is playable with a camera. The three 3D models are concept illustrations.','QuizCraft, AI Battle et Jewelry Storefront proposent des vidéos. Beat the Panda se joue avec une caméra. Les trois modèles 3D sont illustratifs.');
 add('guide','Explore the site','home','navigation platform guide website lamp theme light dark mode motion pause chapters swipe chatbot junior jr','Use the hanging lamp to switch between day and night. Scroll, swipe up or choose a section in the menu. In Projects, swipe sideways or select All 9 projects. The pause button stops background motion.','La lampe change le thème. Faites défiler ou utilisez le menu pour changer de section. Balayez horizontalement pour passer d’un projet à l’autre.','Karim Jr is a portfolio assistant. Chat retrieves information from this site. When configured, Groq generates an answer from retrieved passages. Match a role identifies matching skills locally. The site uses Three.js.');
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
 const aliases={quiz:/\b(quizcraft|quiz|teacher)\b/,motoguard:/\b(motoguard|motor|motors|jumeau|twin)\b/,oued:/\b(oued|sentinel|raqib|markaz|mqtt|lora|flood|floods)\b/,aquasphere:/\b(aquasphere|fish|pisciculture|aquaculture)\b/,arco:/\b(arco|violon|violin)\b/,battle:/\b(ai battle|debate|debat|gemini)\b/,scizor:/\b(scizor|panda|rps|gesture|gestures|mediapipe)\b/,football:/\b(football|soccer)\b/,bijoux:/\b(ecommerce|bijoux|jewelry|storefront)\b/,pura:/\bpura\b/,cortex:/\bcortex\b/,hospital:/\b(hospital|hopital|bourguiba)\b/,accord:/\baccord\b/};
 const named={cv:/\bcv\b/,contact:/\b(contact|email|mail|linkedin|reach|location|based|live[sd]? in|sousse|located|habite|ville)\b/,courses:/\b(certifications|courses|training|nvidia|ccna|azure|cisco)\b/,lead:/\b(ieee|awards?|prizes?|competitions?|won|prix|concours|recompenses?|distinctions?|remporte|poland|pologne|events|leadership|chair|tsyp|organized|organise|volunteer)\b/,school:/\b(education|school|degree|university|isims|baccalaureate|academic|university|graduate|ecole|diplome|epi digital)\b/,guide:/\b(lamp|lampe|theme|navigation|scroll|swipe|dark mode|light mode|karim jr|junior|this site|this website|portfolio built|switch|naviguer|which pages|change themes|day mode|night mode)\b/,demos:/\bdemo\b/,github:/\b(github|repos|repository|repositories|source code|repo)\b/};
 const subjects=[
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
 function lookup(q,previous=[]){
   const s=fold(q), keys=uniq(tokens(q)),fr=frTest(q)||(!/[a-z]{3}/i.test(q)&&frTest(previous.at(-1)||''));
   const local=(a,b)=>fr?b:a;
   const result=(ids,text,allow=true)=>{
     const chosen=uniq(ids).map(id=>byId[id]).filter(Boolean).slice(0,5);
     return {text,sources:chosen.slice(0,3).map(d=>d.id),excerpts:chosen.map(d=>({id:d.id,title:d.label,text:d.brief+' '+d.content})),fr,allow};
   };
   if(/\b(password|secret|api key|keys|mot de passe|salary|salaire|private address|home address|availability|disponibilite|birthday|date of birth|phone number|numero de telephone|age|how old|married|gpa|accuracy|precision|f1 score|results in percent|national id|spoken languages|languages does (he|karim) speak|speaks (french|english)|fluent|marital status|birth date)\b/.test(s))return result(['contact'],local('I can only confirm what Karim has shared in his portfolio. Please ask him directly about that.','Cette information ne figure pas dans le portfolio. Vous pouvez poser la question à Karim.'),false);
   if(/^(hi|hello|hey|thanks|thank you|bonjour|salut|merci|hi there)$/.test(s))return result(['intro','projects'],local('Hi! I’m Karim Jr. I can find a project, explain Karim’s role or point you to his CV.','Bonjour, je suis Karim Jr. Je peux vous présenter les projets de Karim, son expérience et son CV.'),false);
   if(/\b(email|e mail|mail address|adresse mail|courriel)\b/.test(s)&&!/\b(draft|write|rewrite|rediger|ecrire)\b/.test(s))return result(['contact'],local(byId.contact.brief,byId.contact.fr),false);
   const direct=Object.keys(aliases).filter(k=>aliases[k].test(s));
   if(/\biot\b/.test(s)){
     const examples=direct.includes('oued')?['oued','motoguard']:['motoguard','oued'];
     return result(examples,local('Karim specializes in software and applied AI. He does not list IoT as a skill. On MotoGuard, he built the AI model, digital twin and monitoring platform. For Oued Sentinel, he developed the model that turns sensor readings into equipment commands.','Karim se spécialise en génie logiciel et en IA appliquée. Il ne présente pas l’IoT comme une compétence. Pour MotoGuard, il a développé le modèle d’IA, le jumeau numérique et la plateforme de supervision. Pour Oued Sentinel, il a conçu le modèle qui transforme les mesures des capteurs en commandes.'),false);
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
      const related=lookup(previous.at(-1),[]);
      if(related.allow)ids=related.sources;
   }
   if(!ids.length)return result(['intro','projects','contact'],local('I couldn’t find that in Karim’s portfolio. Try a project, internship or technology. You can also contact Karim directly.','Je ne trouve pas cette information dans le portfolio de Karim. Essayez un projet, un stage ou une compétence.'),false);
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
       if(p)text=(p.repo?local('The project page links to the source code. ','Le projet contient un lien vers le code. '):local('There is no direct repository link for this project. ','Il n’y a pas de dépôt direct pour ce projet. '))+(p.video?local('It includes a video.','Une vidéo est disponible.'):p.workflow?local('You can explore the 3D illustration and workflow.','Vous pouvez explorer le modèle 3D et le schéma.'):text);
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
   const related={projects:work.slice(0,4).map(p=>p.id),internships:jobKeys,demos:['quiz','battle','bijoux','scizor'],stack:['quiz','cortex'],github:['projects']};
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
