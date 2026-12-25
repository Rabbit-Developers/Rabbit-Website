export type Lang = "pt" | "en" | "es";
export type Phase = "idle" | "dialing" | "hold" | "talking" | "done";
export type Chore = { ask: string; result: string; detail: string; lines: { who: "them" | "errand"; text: string }[] };

export const LANGS: { id: Lang; name: string; href: string }[] = [
  { id: "pt", name: "Português", href: "/" },
  { id: "en", name: "English", href: "/en/" },
  { id: "es", name: "Español", href: "/es/" },
];

/** O que a ilha mostra em cada botão da seção do Nenu. */
export interface Island {
  aria: string;
  tabs: { music: string; weather: string; agenda: string; timer: string };
  song: string; artist: string; lyrics: string[];
  sky: string; range: string; days: [string, string, number][];
  soon: string; event: string; when: string; join: string;
  focus: string; round: string;
}

/** `words`: a palavra gigante de cada momento e o tamanho (vw) que preenche a largura. */
export interface Texts {
  menu: string; navAbout: string; navContact: string; langLabel: string;
  label: string[];
  words: Record<Phase, [string, number]>;
  status: Record<Phase, string>;
  demo: string; heard: string; you: string; again: string; pitch: string; tryIt: string;
  chores: Chore[];
  island: Island; nenuTitle: string; nenuText: string; nenuButton: string; nenuNote: string; nenuUrl: string;
  aboutTitle: string; about: string[]; contactTitle: string; contactText: string;
}

export const TEXTS: Record<Lang, Texts> = {
  pt: {
    menu: "Menu",
    navAbout: "Sobre",
    navContact: "Contato",
    langLabel: "Idioma",
    label: ["Apps para Windows", "feitos pela", "Rabbit Developers"],
    words: {
      idle: ["RABBIT", 26],
      dialing: ["OK NENU", 21],
      hold: ["OUVINDO", 20],
      talking: ["FALANDO", 19.6],
      done: ["PRONTO.", 21.5],
    },
    status: {
      idle: "",
      dialing: "Chamando",
      hold: "Ouvindo",
      talking: "Falando",
      done: "Pronto",
    },
    demo: "Demonstração",
    heard: "O Nenu ouviu o nome dele",
    you: "Você",
    again: "Testar outro",
    pitch: "Chame o Nenu e ele responde.",
    tryIt: "Escolha um pedido e veja como o Nenu faz:",
    chores: [
      {
        ask: "Ok Nenu, bom dia",
        result: "Resumo do dia na tela",
        detail: "Com clima, agenda e notícias",
        lines: [
          {
            who: "errand",
            text: "Bom dia! Hoje tem sol, com 24 graus.",
          },
          {
            who: "errand",
            text: "Você tem dentista às 15h.",
          },
          {
            who: "errand",
            text: "E estas são as notícias de hoje.",
          },
        ],
      },
      {
        ask: "Ok Nenu, toca Coldplay",
        result: "Música tocando",
        detail: "Com a letra na ilha",
        lines: [
          {
            who: "errand",
            text: "Tocando Coldplay.",
          },
        ],
      },
      {
        ask: "Ok Nenu, abre a calculadora",
        result: "Calculadora aberta",
        detail: "Sem tirar a mão do que você faz",
        lines: [
          {
            who: "errand",
            text: "Abrindo a calculadora.",
          },
        ],
      },
    ],
    island: {
      aria: "A ilha do Nenu no topo da tela",
      tabs: { music: "Música", weather: "Clima", agenda: "Agenda", timer: "Timer" },
      song: "Janela Aberta", artist: "Lua Baixa", lyrics: ["a rua dorme lá embaixo", "e o rádio toca só pra nós", "deixa a janela aberta", "que a noite chega sem pedir", "a lua vem sentar mais perto", "só pra escutar a gente rir"],
      sky: "Céu limpo", range: "Máx. 28°, sem chuva", days: [["Sex", "☀️", 28], ["Sáb", "⛅", 25], ["Dom", "🌧️", 21]],
      soon: "Em 5 minutos", event: "Reunião do projeto", when: "14:30 às 15:15", join: "Entrar",
      focus: "Hora de focar", round: "Pomodoro 2 de 4",
    },
    nenuTitle: "O primeiro é o Nenu",
    nenuText: "Uma ilha que mora no topo da sua tela. Ela mostra a música com a letra, a agenda, o clima e os timers, e responde quando você chama pelo nome.",
    nenuButton: "Conhecer o Nenu",
    nenuNote: "Para Windows 10 e 11",
    nenuUrl: "https://nenu-site.vercel.app/",
    aboutTitle: "Sobre a Rabbit",
    about: ["A Rabbit Developers nasceu em 2026 para fazer os apps que a gente queria ter no próprio computador.", "Um bom app abre rápido, faz o que promete e sai da frente quando você precisa se concentrar. É assim que construímos o Nenu, e é assim que vamos construir os próximos.", "Usamos o que criamos todos os dias. Quando alguma coisa incomoda, a gente conserta."],
    contactTitle: "Fale com a gente",
    contactText: "Dúvidas, ideias ou um problema com o Nenu? Escreva para nós.",
  },
  en: {
    menu: "Menu",
    navAbout: "About",
    navContact: "Contact",
    langLabel: "Language",
    label: ["Apps for Windows", "made by", "Rabbit Developers"],
    words: {
      idle: ["RABBIT", 26],
      dialing: ["OK NENU", 21],
      hold: ["LISTENING", 18],
      talking: ["TALKING", 21.5],
      done: ["DONE.", 28],
    },
    status: {
      idle: "",
      dialing: "Calling",
      hold: "Listening",
      talking: "Talking",
      done: "Done",
    },
    demo: "Demo",
    heard: "Nenu heard its name",
    you: "You",
    again: "Try another",
    pitch: "Call Nenu and it answers.",
    tryIt: "Pick a request and see how Nenu handles it:",
    chores: [
      {
        ask: "Ok Nenu, good morning",
        result: "Your day on screen",
        detail: "With weather, calendar and news",
        lines: [
          {
            who: "errand",
            text: "Good morning! It is sunny today, 24 degrees.",
          },
          {
            who: "errand",
            text: "You have the dentist at 3 pm.",
          },
          {
            who: "errand",
            text: "And here is the news.",
          },
        ],
      },
      {
        ask: "Ok Nenu, play Coldplay",
        result: "Music playing",
        detail: "With lyrics on the island",
        lines: [
          {
            who: "errand",
            text: "Playing Coldplay.",
          },
        ],
      },
      {
        ask: "Ok Nenu, open calculator",
        result: "Calculator open",
        detail: "Without leaving what you were doing",
        lines: [
          {
            who: "errand",
            text: "Opening the calculator.",
          },
        ],
      },
    ],
    island: {
      aria: "The Nenu island at the top of the screen",
      tabs: { music: "Music", weather: "Weather", agenda: "Calendar", timer: "Timer" },
      song: "Open Window", artist: "Low Moon", lyrics: ["the street is sleeping down below", "and the radio plays just for us", "leave the window open", "the night comes without asking", "the moon pulls up a little closer", "just to hear us laughing"],
      sky: "Clear sky", range: "High 28°, no rain", days: [["Fri", "☀️", 28], ["Sat", "⛅", 25], ["Sun", "🌧️", 21]],
      soon: "In 5 minutes", event: "Project meeting", when: "2:30 to 3:15 pm", join: "Join",
      focus: "Time to focus", round: "Pomodoro 2 of 4",
    },
    nenuTitle: "The first one is Nenu",
    nenuText: "An island that lives at the top of your screen. It shows your music with lyrics, your calendar, the weather and your timers, and it answers when you call its name.",
    nenuButton: "Meet Nenu",
    nenuNote: "For Windows 10 and 11",
    nenuUrl: "https://nenu-site.vercel.app/en/",
    aboutTitle: "About Rabbit",
    about: ["Rabbit Developers started in 2026 to make the apps we wanted on our own computers.", "A good app opens fast, does what it promises and gets out of the way when you need to focus. That is how we build Nenu, and how we will build the next ones.", "We use what we make every day. When something bothers us, we fix it."],
    contactTitle: "Talk to us",
    contactText: "Questions, ideas or a problem with Nenu? Write to us.",
  },
  es: {
    menu: "Menú",
    navAbout: "Sobre",
    navContact: "Contacto",
    langLabel: "Idioma",
    label: ["Apps para Windows", "hechas por", "Rabbit Developers"],
    words: {
      idle: ["RABBIT", 26],
      dialing: ["OK NENU", 21],
      hold: ["ESCUCHO", 18.5],
      talking: ["HABLO", 26],
      done: ["LISTO.", 28],
    },
    status: {
      idle: "",
      dialing: "Llamando",
      hold: "Escuchando",
      talking: "Hablando",
      done: "Listo",
    },
    demo: "Demostración",
    heard: "Nenu oyó su nombre",
    you: "Tú",
    again: "Probar otro",
    pitch: "Llama a Nenu y te responde.",
    tryIt: "Elige un pedido y mira cómo lo hace Nenu:",
    chores: [
      {
        ask: "Ok Nenu, buenos días",
        result: "Tu día en la pantalla",
        detail: "Con clima, agenda y noticias",
        lines: [
          {
            who: "errand",
            text: "¡Buenos días! Hoy hace sol, con 24 grados.",
          },
          {
            who: "errand",
            text: "Tienes dentista a las 15:00.",
          },
          {
            who: "errand",
            text: "Y estas son las noticias de hoy.",
          },
        ],
      },
      {
        ask: "Ok Nenu, pon Coldplay",
        result: "Música en marcha",
        detail: "Con la letra en la isla",
        lines: [
          {
            who: "errand",
            text: "Reproduciendo Coldplay.",
          },
        ],
      },
      {
        ask: "Ok Nenu, abre la calculadora",
        result: "Calculadora abierta",
        detail: "Sin dejar lo que estás haciendo",
        lines: [
          {
            who: "errand",
            text: "Abriendo la calculadora.",
          },
        ],
      },
    ],
    island: {
      aria: "La isla de Nenu en la parte superior de la pantalla",
      tabs: { music: "Música", weather: "Clima", agenda: "Agenda", timer: "Timer" },
      song: "Ventana Abierta", artist: "Luna Baja", lyrics: ["la calle duerme allá abajo", "y la radio suena para nosotros", "deja la ventana abierta", "que la noche llega sin pedir", "la luna viene a sentarse cerca", "solo para oírnos reír"],
      sky: "Cielo despejado", range: "Máx. 28°, sin lluvia", days: [["Vie", "☀️", 28], ["Sáb", "⛅", 25], ["Dom", "🌧️", 21]],
      soon: "En 5 minutos", event: "Reunión del proyecto", when: "14:30 a 15:15", join: "Entrar",
      focus: "Hora de concentrarse", round: "Pomodoro 2 de 4",
    },
    nenuTitle: "La primera es Nenu",
    nenuText: "Una isla que vive en la parte superior de tu pantalla. Muestra la música con la letra, la agenda, el clima y los temporizadores, y responde cuando la llamas por su nombre.",
    nenuButton: "Conocer Nenu",
    nenuNote: "Para Windows 10 y 11",
    nenuUrl: "https://nenu-site.vercel.app/es/",
    aboutTitle: "Sobre Rabbit",
    about: ["Rabbit Developers nació en 2026 para hacer las apps que queríamos tener en nuestro propio PC.", "Una buena app abre rápido, hace lo que promete y se aparta cuando necesitas concentrarte. Así construimos Nenu, y así construiremos las próximas.", "Usamos lo que creamos todos los días. Cuando algo molesta, lo arreglamos."],
    contactTitle: "Habla con nosotros",
    contactText: "¿Dudas, ideas o un problema con Nenu? Escríbenos.",
  },
};
