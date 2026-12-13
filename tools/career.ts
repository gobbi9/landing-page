// This is the complete public data set. Neither CV checkout is a build input.
export type Translate = (en: string, de: string) => string;

interface Role {
  company: string;
  city: string;
  dates: string;
  years: string;
  title: string;
  work: string;
  tools: string;
}

export function career(t: Translate): Role[] {
  const remote = t('remote', 'remote');
  return [
    {
      company: 'DUX Healthcare', city: 'Karlsruhe', dates: t('Jul 2026 – present', 'Juli 2026 – heute'), years: t('Since 2026', 'Seit 2026'),
      title: t('Full-stack developer & DevOps', 'Fullstack-Entwickler & DevOps'),
      work: t('I build backend services and React frontends for digital health applications. I work on the backend-for-frontend layer that handles health data, run the AWS infrastructure with Kubernetes and test how services perform under load. I also contribute to the iOS and Android apps and maintain reusable workflows for AI-assisted development.',
        'Ich entwickle Backend-Dienste und React-Oberflächen für digitale Gesundheitsanwendungen. Ich arbeite an der Backend-for-Frontend-Schicht, die Gesundheitsdaten verarbeitet, betreibe die AWS-Infrastruktur mit Kubernetes und prüfe die Dienste unter Last. Außerdem arbeite ich an den iOS- und Android-Apps mit und pflege wiederverwendbare Abläufe für die KI-gestützte Entwicklung.'),
      tools: 'Kotlin, Vert.x, React, TypeScript, PostgreSQL, AWS, Kubernetes, OpenTofu, Terraform',
    },
    {
      company: 'Dedalus HealthCare', city: `Trier · ${remote}`, dates: t('Oct 2025 – Jan 2026', 'Okt. 2025 – Jan. 2026'), years: '2025–26',
      title: t('Hospital software developer', 'Softwareentwickler für Kliniksoftware'),
      work: t('I built features for a staff portal and helped develop a hospital reception system. It issued tickets, displayed them on multiple screens and directed patients to the right department. I also maintained shared framework components and provided third-level support.',
        'Ich entwickelte Funktionen für ein Personalportal und arbeitete an einem Empfangssystem für Krankenhäuser. Es vergab Tickets, zeigte sie auf mehreren Bildschirmen an und leitete Patienten an die richtige Abteilung weiter. Außerdem pflegte ich gemeinsame Framework-Komponenten und unterstützte den Third-Level-Support.'),
      tools: 'Java, Quarkus, Kafka, Oracle, Angular, Kubernetes',
    },
    {
      company: 'FourEnergy', city: `Berlin · ${remote}`, dates: t('Feb – Aug 2024', 'Feb. – Aug. 2024'), years: '2024',
      title: 'IT-Consultant',
      work: t('I developed REST APIs, connected services through RabbitMQ and built Angular interfaces. I automated builds with Maven and Jenkins and managed deployment configuration and secrets with Helm and Vault.',
        'Ich entwickelte REST-APIs und Angular-Oberflächen und verband Dienste über RabbitMQ. Builds automatisierte ich mit Maven und Jenkins. Für die Verwaltung von Konfiguration und Zugangsdaten nutzte ich Helm und Vault.'),
      tools: 'Java 17, Spring Boot 3, Angular, Oracle, RabbitMQ, JUnit, Mockito, Jenkins, Helm, Vault',
    },
    {
      company: 'JITpay', city: 'Braunschweig', dates: t('Nov 2021 – Dec 2023', 'Nov. 2021 – Dez. 2023'), years: '2021–23',
      title: t('Full-stack developer', 'Fullstack-Entwickler'),
      work: t('I worked on fuel-card management and billing across an Angular frontend and three Kotlin services. I migrated the Java service for transactions and cards to Kotlin, integrated external providers through REST APIs and maintained delivery pipelines for AWS and Kubernetes.',
        'Ich entwickelte die Verwaltung und Abrechnung von Tankkarten mit einem Angular-Frontend und drei Kotlin-Diensten. Den Java-Dienst für Transaktionen und Karten migrierte ich zu Kotlin, band externe Anbieter über REST-APIs an und pflegte die Auslieferung nach AWS und Kubernetes.'),
      tools: 'Kotlin, Micronaut, Java, Spring Boot, Angular, Keycloak, AWS, Kubernetes, GitLab CI',
    },
    {
      company: 'CSTx Enterprise Solutions', city: 'Braunschweig', dates: t('May – Sep 2021', 'Mai – Sept. 2021'), years: '2021',
      title: t('Full-stack developer', 'Fullstack-Entwickler'),
      work: t('I designed and implemented a business application for invoice entry. A Spring Boot service read the ERP data, and WinAppDriver filled in forms in the existing Windows applications.',
        'Ich konzipierte und entwickelte eine Anwendung zur automatischen Rechnungserfassung. Ein Spring-Boot-Dienst las die ERP-Daten aus. WinAppDriver füllte damit Formulare in den vorhandenen Windows-Anwendungen aus.'),
      tools: 'Java 11, Spring Boot, Angular, SQL, WinAppDriver',
    },
    {
      company: 'CodeFrog', city: 'Braunschweig', dates: t('Jul 2017 – Apr 2021', 'Juli 2017 – Apr. 2021'), years: '2017–21',
      title: t('Intern, then backend & DevOps consultant', 'Praktikant, dann IT-Consultant für Backend & DevOps'),
      work: t('I started in testing with a 20-hour-a-week internship alongside my studies. In October 2018 I moved into consulting. I worked on the API gateway for mobile applications, refactored REST and SOAP interfaces, automated tests and deployments, and monitored the APIs.',
        'Während des Studiums begann ich mit einem Praktikum im Softwaretest mit 20 Stunden pro Woche. Im Oktober 2018 wechselte ich in die Beratung. Ich entwickelte das API-Gateway für mobile Anwendungen weiter, überarbeitete REST- und SOAP-Schnittstellen, automatisierte Tests und Deployments und überwachte die APIs.'),
      tools: 'Java, RxJava, Jenkins, Maven, Ansible, Nginx, Ruby, TYPO3',
    },
    {
      company: 'SoftDeCC Software', city: t('Munich', 'München'), dates: t('Oct 2015 – Aug 2016', 'Okt. 2015 – Aug. 2016'), years: '2015–16',
      title: t('Java development internship', 'Praktikum Java-Entwicklung'),
      work: t('During my university exchange in Munich, I worked on a Java application and its integration into an existing software platform. This was my first internship abroad.',
        'Während meines Austauschstudiums in München arbeitete ich an einer Java-Anwendung und ihrer Integration in eine bestehende Softwareplattform. Das war mein erstes Praktikum im Ausland.'),
      tools: 'Java, Spring, Spring Web Flow, JSP, Bootstrap',
    },
    {
      company: 'CAPGov', city: 'Rio de Janeiro', dates: t('Apr 2014 – Mar 2015', 'Apr. 2014 – März 2015'), years: '2014–15',
      title: t('Web development internship', 'Praktikum Webentwicklung'),
      work: t('In my first internship, I contributed to the Brazilian government’s PPA planning project. I worked with relational data and web-based charts.',
        'In meinem ersten Praktikum arbeitete ich am Planungsprojekt PPA der brasilianischen Regierung mit. Dabei beschäftigte ich mich mit relationalen Daten und ihrer Darstellung in Diagrammen im Web.'),
      tools: 'Hibernate, PostgreSQL, JSF, JBoss, Highcharts',
    },
  ];
}

export function education(t: Translate): string {
  const schools = [
    ['2012–18', 'Universidade Federal do Rio de Janeiro (UFRJ)', t('Bachelor’s degree in computer science. For a database project I modeled public datasets from Rio and built a web app to explore electronic invoices and property transfer tax by district.', 'Bachelor in Informatik. Für ein Datenbankprojekt modellierte ich öffentliche Daten aus Rio und entwickelte eine Webanwendung zur Auswertung von elektronischen Rechnungen und Grunderwerbsteuer nach Stadtviertel.')],
    ['2015–16', 'Technische Universität München', t('Computer science exchange. I took graduate-level classes and German language courses alongside my internship at SoftDeCC.', 'Austauschstudium in Informatik. Neben meinem Praktikum bei SoftDeCC besuchte ich Lehrveranstaltungen auf Masterniveau und Deutschkurse.')],
    ['2008–10', 'CEFET/RJ', t('Secondary school with a technical focus on computing. I studied data structures in Pascal, object-oriented programming in Java and C#, database design and web development.', 'Weiterführende Schule mit Schwerpunkt Informatik. Ich lernte Datenstrukturen in Pascal, objektorientierte Programmierung mit Java und C#, Datenbankmodellierung und Webentwicklung.')],
  ];
  return schools.map(([dates, school, detail]) => `<article><div>${dates}</div><div><h3>${school}</h3><p>${detail}</p></div></article>`).join('');
}
