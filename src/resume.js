export const resumePath = (lang) =>
  `/resume/Hossein-Jalili-${lang.toUpperCase()}.pdf`;

export const focusAreas = ["AI", ".NET", "Angular", "React"];
export const languages = [
  [
    "فارسی · زبان مادری یا تسلط دوزبانه",
    "Persian · Native or bilingual proficiency",
  ],
  ["انگلیسی · مهارت کاری محدود", "English · Limited working proficiency"],
];

export const employers = [
  {
    name: ["رویای سبز نرم‌افزارهای آینده", "FuSoft"],
    shortName: "فیوسافت",
    overviewTitle: [
      "مهندس ارشد نرم‌افزار و مدیر فنی پروژه",
      "Senior Software Engineer & Technical Project Manager",
    ],
    overview: [
      "در فیوسافت کارم را با توسعهٔ فول‌استک شروع کردم و به‌تدریج مدیریت پروژه را هم بر عهده گرفتم. هنوز در کنار هدایت تیم، کد می‌نویسم.",
      "I started as a full-stack developer at FuSoft and gradually took on project management. I still write code alongside leading the team.",
    ],
    website: "https://fusoft-co.com/",
    positions: [
      { title: ["رئیس هیئت‌مدیره", "Chairman of the Board"], start: "2021-04" },
      {
        title: ["توسعه‌دهندهٔ ارشد فول‌استک", "Senior Full Stack Developer"],
        start: "2019-04",
        note: [
          "توسعهٔ فول‌استک با Node.js، ‎.NET 6، Angular و React، کار با Azure و مدیریت پروژه.",
          "Full-stack development with Node.js, .NET 6, Angular and React, working with Azure and managing projects.",
        ],
      },
      {
        title: ["توسعه‌دهندهٔ ارشد فرانت‌اند", "Senior Frontend Developer"],
        start: "2018-04",
        end: "2019-04",
        note: [
          "طراحی و پیاده‌سازی رابط کاربری کلینیک مدیریت رویای سبز برای توانیر.",
          "I designed and built the user interface for Royaye Sabz Management Clinic for use at Tavanir.",
        ],
      },
      {
        title: ["توسعه‌دهندهٔ جونیور فول‌استک", "Junior Full Stack Developer"],
        start: "2015-04",
        end: "2018-04",
      },
    ],
  },
  {
    name: ["شرکت کارگزاری نهایت‌نگر", "Nahayatnegar Broker"],
    shortName: "نهایت‌نگر",
    website: "https://www.nahayatnegar.com/homePage/brokerage",
    positions: [
      {
        title: [
          "توسعه‌دهندهٔ فول‌استک سطح میانی",
          "Mid-level Full Stack Developer",
        ],
        start: "2017-08",
        end: "2018-04",
        note: [
          "رابط کاربری و سرویس‌های بک‌اند سامانهٔ تحلیل بنیادی را در تیم N2Funda توسعه دادم.",
          "I worked on the user interface and backend services for the N2Funda analysis platform.",
        ],
      },
    ],
  },
  {
    name: ["شرکت برید سامانه نوین", "Baridsoft"],
    shortName: "برید سامانه",
    focus: ["پروژه‌های OFM و BPMS پرگار", "Pargar OFM and BPMS"],
    // The start is known only to the Persian year. Do not invent a month.
    currentAssignment: { startYear: ["۱۳۹۷", "2018/19"] },
    overviewTitle: [
      "مدیر پروژه و توسعه‌دهندهٔ نرم‌افزار",
      "Project Manager & Software Developer",
    ],
    overview: [
      "همکاری‌ام با برید از تیم برون‌سپاری فیوسافت شروع شد. امروز در کنار برنامه‌نویسی، مدیریت پروژه را بر عهده دارم و با هماهنگی مدیر تولید، تیم را هدایت می‌کنم و دربارهٔ معماری تصمیم می‌گیرم.",
      "I began working with Baridsoft on FuSoft’s outsourced development team. I now manage projects and write code, coordinating team leadership and architecture decisions with the production manager.",
    ],
    website: "https://baridsoft.net/",
    positions: [
      {
        title: ["توسعه‌دهندهٔ جونیور فول‌استک", "Junior Full Stack Developer"],
        start: "2015-05",
        end: "2017-08",
        note: [
          "توسعهٔ فول‌استک در تیم برون‌سپاری فیوسافت.",
          "Full-stack development on FuSoft’s outsourcing team.",
        ],
      },
    ],
  },
];

function monthIndex(value) {
  const [year, month] = value.split("-").map(Number);
  return year * 12 + month - 1;
}

export function workMonths(positions, today = new Date()) {
  const currentMonth = today.getUTCFullYear() * 12 + today.getUTCMonth();
  const periods = positions
    .map(({ start, end }) => [
      monthIndex(start),
      end ? monthIndex(end) : currentMonth,
    ])
    .sort(([first], [second]) => first - second);

  let total = 0;
  let coveredThrough = -Infinity;
  for (const [first, last] of periods) {
    // Count the displayed start and end months once, even for concurrent roles.
    total += Math.max(0, last - Math.max(first, coveredThrough + 1) + 1);
    coveredThrough = Math.max(coveredThrough, last);
  }

  return total;
}

export function workDuration(positions, lang, today = new Date()) {
  const total = workMonths(positions, today);
  const years = Math.floor(total / 12);
  const months = total % 12;
  if (lang === "fa") {
    const number = new Intl.NumberFormat("fa-IR");
    return [
      years && number.format(years) + " سال",
      (months || !years) && number.format(months) + " ماه",
    ]
      .filter(Boolean)
      .join(" و ");
  }
  return [
    years && years + (years === 1 ? " yr" : " yrs"),
    (months || !years) && months + (months === 1 ? " mo" : " mos"),
  ]
    .filter(Boolean)
    .join(" ");
}

export const education = [
  {
    degree: [
      "کارشناسی ارشد مهندسی نرم‌افزار کامپیوتر",
      "Master of Engineering (M.Eng.), Computer Software Engineering",
    ],
    school: [
      "دانشگاه آزاد اسلامی، واحد علوم و تحقیقات",
      "Islamic Azad University, Science and Research Branch",
    ],
    start: "2016-01",
    end: "2021-01",
  },
  {
    degree: [
      "کارشناسی مهندسی نرم‌افزار کامپیوتر",
      "Bachelor of Science (B.S.), Computer Software Engineering",
    ],
    school: [
      "دانشگاه آزاد اسلامی، واحد تهران شمال",
      "Islamic Azad University North Tehran Branch",
    ],
    start: "2010",
    end: "2016",
  },
];

export const topSkills = [
  ["JavaScript", "JavaScript"],
  ["C#", "C#"],
  ["توسعهٔ فرانت‌اند", "Front-End Development"],
  ["متدولوژی‌های چابک", "Agile Methodologies"],
  ["توسعهٔ وب", "Web Development"],
];

export const recommendations = [
  {
    name: "Gholamreza Sadeghzadeh",
    persianName: "غلامرضا صادق‌زاده",
    role: [
      "معاون توسعهٔ محصول در برید سامانه نوین",
      "Deputy of Product Development at Baridsoft",
    ],
    photo: "/media/recommendations/gholamreza-sadeghzadeh.webp",
    url: "https://www.linkedin.com/in/gholamreza/",
    fa: [
      "حسین یکی از خاص‌ترین برنامه‌نویس‌هایی است که در سال‌های کاری‌ام فرصت همکاری با او را داشته‌ام.",
      "وقتی با مسئله‌ای روبه‌رو می‌شوم که حل آن برای دیگران دشوار یا حتی غیرممکن به نظر می‌رسد، حسین همیشه یکی از اولین انتخاب‌های من است.",
      "داشتن حسین در یک تیم واقعاً یک نعمت است؛ ترکیبی از توان فنی بالا، قدرت حل مسئله و جسارت ورود به چالش‌هایی که خیلی‌ها ترجیح می‌دهند سراغشان نروند.",
      "واقعاً مسئله‌ای نیست که فکر کنم حسین از پس آن برنیاید؛ حتی اگر خودش در ابتدا به شما بگوید «نمی‌شود»!",
      "اما چیزی که برای من به اندازه توانایی فنی او ارزشمند است، تجربه همکاری با خود حسین است. کار کردن با او لذت‌بخش بوده و بعد از این همه سال همکاری، با اطمینان می‌توانم بگویم دلم برای کار کردن کنارش تنگ خواهد شد.",
      "حسین از آن آدم‌هایی است که حضورشان در یک تیم، سطح اطمینان شما را نسبت به حل سخت‌ترین مسائل چند پله بالاتر می‌برد.",
    ],
    en: [
      "Hossein is one of the most exceptional software developers I’ve had the opportunity to work with throughout my career.",
      "Whenever I face a problem that seems too difficult—or even impossible—for others to solve, Hossein is always one of the first people I turn to.",
      "Having Hossein on a team is truly a privilege. He brings a rare combination of deep technical expertise, exceptional problem-solving ability, and the courage to take on challenges that anyone else would rather avoid.",
      "There is hardly a problem I can imagine that Hossein wouldn’t be able to solve—even if he initially tells you, “It can’t be done!”",
      "But what I value just as much as his technical abilities is the experience of working with Hossein himself. Working alongside him has always been a pleasure, and after all these years of collaboration, I can genuinely say that I will miss working with him.",
      "Hossein is one of those people whose presence on a team gives you confidence that even the toughest problems will eventually be solved.",
    ],
  },
  {
    name: "Alireza Esmaeili",
    persianName: "علیرضا اسماعیلی",
    role: [
      "مهندس راهبر نرم‌افزار در حوزهٔ هوش مصنوعی و معماری پلتفرم",
      "Lead Software Engineer · AI Engineering & Platform Architecture",
    ],
    photo: "/media/recommendations/alireza-esmaeili.webp",
    url: "https://www.linkedin.com/in/alireza-esmaeili/",
    en: [
      "I have had the privilege of knowing Hossein for 15 years, and he is as exceptional a professional as he is a true friend. Throughout my career in software engineering, Hossein has consistently been the person I turn to when I need a trusted perspective. He has an unparalleled eye for detail—especially when it comes to user interfaces. Whenever I need to verify if a UI design hits the mark, he is always my go-to person. His outstanding understanding of design principles translates into crafting UIs through code.",
      "We also collaborated on building a complex workflow designer together. On that project, Hossein demonstrated that his expertise goes well beyond just the visual layer; he was absolutely brilliant at architecting and building out the complex logic under the hood. Beyond his impressive technical capabilities, Hossein is a genuinely great friend and a joy to work with. I highly recommend him to any team looking for someone who builds with both precision and deep technical depth.",
    ],
    translated: true,
    fa: [
      "پانزده سال است که افتخار آشنایی با حسین را دارم. همان‌قدر که دوستی واقعی است، در کارش هم کم‌نظیر است. در تمام سال‌هایی که در مهندسی نرم‌افزار کار کرده‌ام، هر وقت به نظری قابل‌اعتماد نیاز داشته‌ام، سراغ حسین رفته‌ام. نگاهش به جزئیات، به‌خصوص در رابط‌های کاربری، بی‌نظیر است. هر وقت می‌خواهم مطمئن شوم طراحی یک رابط کاربری به هدفش رسیده، اولین کسی که به او رجوع می‌کنم حسین است. اصول طراحی را عمیقاً می‌فهمد و این درک را در رابط‌هایی که با کد می‌سازد می‌شود دید.",
      "ما با هم یک ابزار پیچیده برای طراحی گردش کار ساختیم. در آن پروژه دیدم که تخصص حسین خیلی فراتر از لایهٔ بصری است. در معماری و پیاده‌سازی منطق پیچیدهٔ پشت آن ابزار واقعاً درخشید. گذشته از توانایی‌های فنی‌اش، حسین دوست فوق‌العاده‌ای است و همکاری با او لذت دارد. به هر تیمی که دنبال کسی با این دقت و عمق فنی می‌گردد، حسین را با اطمینان توصیه می‌کنم.",
    ],
  },
  {
    name: "Mohammad Reza Amoo Obaei",
    persianName: "محمدرضا عمو عبایی",
    role: ["مدیر محصول در برید سامانه نوین", "Product Manager at Baridsoft"],
    photo: "/media/recommendations/mohammad-reza-amoo-obaei.webp",
    url: "https://www.linkedin.com/in/mohammad-reza-amoo-obaei-5a897b75/",
    en: [
      "I had the privilege of working alongside Hossein on the same team. He is a highly skilled full-stack developer with strong expertise in .NET, Angular, and React, along with hands-on experience in AI-driven solutions.",
      "Hossein consistently delivers clean, scalable code and tackles complex challenges with a solution-oriented approach. He is exceptionally collaborative and never holds back when it comes to sharing his knowledge and experience with teammates. His professionalism and composure under pressure make him a reliable and valuable asset to any team.",
      "I strongly recommend him for any senior development role.",
    ],
    translated: true,
    fa: [
      "افتخار داشتم که در یک تیم کنار حسین کار کنم. او توسعه‌دهندهٔ فول‌استک بسیار ماهری است که به ‎.NET، Angular و React تسلط دارد و در ساخت راهکارهای مبتنی بر هوش مصنوعی هم تجربهٔ عملی دارد.",
      "حسین همیشه کدی تمیز و مقیاس‌پذیر تحویل می‌دهد و وقتی با مسئله‌ای پیچیده روبه‌رو می‌شود، روی پیدا کردن راه‌حل تمرکز می‌کند. در کار تیمی کم‌نظیر است و در به‌اشتراک‌گذاشتن دانش و تجربه‌اش با هم‌تیمی‌ها دریغ نمی‌کند. حرفه‌ای‌بودن و آرامشش زیر فشار، از او همکاری ارزشمند و قابل‌اتکا برای هر تیمی می‌سازد.",
      "من او را برای هر نقش توسعه‌دهندهٔ ارشد با اطمینان توصیه می‌کنم.",
    ],
  },
];
