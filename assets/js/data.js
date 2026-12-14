/* data.js: the lists on this site (publications, talks, news, students, grants).
   Edit this file to update the site; the pages read it when they load.

   Conventions
   - authors: write names as they appear on the CV. "MR Schwob" is set in bold
     automatically. Wrap a student's name in underscores to underline it:
     "_S Vrh_".
   - themes: any of st (spatio-temporal), lg (landscape genomics),
     coda (compositional data), eco (populations and environment), early.
   - selected: true puts a publication on the home page.
   - links: any labels you like, in the order they should appear.
   - status: "in review" for submitted work or "preprint" for work that is
     posted but not yet submitted; leave it out once published.
   - news dates are "YYYY-MM"; the home page shows the six most recent.
   Keep a comma after every entry. If a list stops appearing, check this file
   for a missing comma or quotation mark. */

window.SITE = {
  themes: {
    st: "Spatio-Temporal",
    lg: "Landscape Genomics",
    coda: "Compositional Data",
    eco: "Populations and Environment",
    early: "Earlier Work"
  },

  publications: [
    {
      type: "book",
      year: 2025,
      authors: "MR Schwob, Y Duan, B Cantoni, B Flores-López, SG Walker",
      title: "Exercises in Statistical Reasoning",
      venue: "Chapman & Hall/CRC",
      links: {
        "Publisher": "https://www.routledge.com/Exercises-in-Statistical-Reasoning/RSchwob-Duan-Cantoni-Flores-Lopez-GWalker/p/book/9781032784861",
        "Review in The American Statistician": "https://www.tandfonline.com/doi/full/10.1080/00031305.2026.2695123"
      },
      themes: []
    },
    {
      year: 2026,
      status: "in review",
      authors: "MR Schwob, NM Calzada, JJ Van Ee, D Gamba, RA Nelson, ML Vahsen, PB Adler, JR Lasky, MB Hooten",
      title: "Dyadic flow models for nonstationary gene flow in landscape genomics",
      venue: "",
      links: {
        "Preprint": "https://arxiv.org/abs/2512.19035",
        "Code": "https://github.com/michaelschwob/nonstationary-dyadic-flow-models"
      },
      themes: ["lg", "st"],
      selected: true
    },
    {
      year: 2026,
      status: "in review",
      authors: "_S Vrh_, G Ripa, C Nuñez-Penichet, MR Schwob, DM Wald, JN Barney, W Booth, RD Cooper",
      title: "Bridgeheads as crucibles of invasion: A conceptual framework for classifying and leveraging barriers",
      venue: "",
      links: {},
      themes: ["eco"]
    },
    {
      year: 2026,
      status: "in review",
      authors: "G Ripa, JL Reid, M Mims, MR Schwob, S Endriss, JN Barney",
      title: "Plant invasion and stream restoration drive seasonal soundscapes",
      venue: "",
      links: {},
      themes: ["eco"]
    },
    {
      year: 2026,
      status: "in review",
      authors: "ME Lofton, MR Schwob, MD Bell, CM Clark, E Felker-Quinn, RQ Thomas",
      title: "Contrasting effects of short- versus long-term responses to nitrogen deposition in U.S. tree species",
      venue: "",
      links: {},
      themes: ["eco"]
    },
    {
      year: 2026,
      status: "preprint",
      authors: "MR Schwob, J Datta",
      title: "Composition as direction: An active-set ray-based model for sparse high-dimensional compositional data",
      venue: "",
      links: {
        "Preprint": "https://arxiv.org/abs/2606.28738"
      },
      themes: ["coda"]
    },
    {
      year: 2025,
      authors: "MR Schwob, MB Hooten, NM Calzada, TH Keitt",
      title: "Spatial hyperspheric models for compositional data",
      venue: "Annals of Applied Statistics",
      links: {
        "Preprint": "https://arxiv.org/abs/2410.03648",
        "Code": "https://github.com/michaelschwob/Spatial-Hyperspheric-Models"
      },
      themes: ["coda", "st"],
      selected: true
    },
    {
      year: 2024,
      authors: "MR Schwob, MB Hooten, V Narasimhan",
      title: "Composite dyadic models for spatio-temporal data",
      venue: "Biometrics",
      links: {
        "Preprint": "https://arxiv.org/abs/2311.01341",
        "Code": "https://github.com/michaelschwob/composite-dyadic-models"
      },
      award: "2024 ASA ENVR Student Paper Competition, honorable mention",
      themes: ["st", "lg"],
      selected: true
    },
    {
      year: 2024,
      authors: "MB Hooten, MR Schwob, DS Johnson, JS Ivan",
      title: "Geostatistical capture-recapture models",
      venue: "Spatial Statistics",
      links: {
        "Paper": "https://doi.org/10.1016/j.spasta.2024.100817",
        "Preprint": "https://arxiv.org/abs/2305.04141"
      },
      themes: ["eco", "st"]
    },
    {
      year: 2023,
      authors: "MR Schwob, MB Hooten, T McDevitt-Galles",
      title: "Dynamic population models with temporal preferential sampling to infer phenology",
      venue: "Journal of Agricultural, Biological, and Environmental Statistics",
      links: {
        "Paper": "https://link.springer.com/article/10.1007/s13253-023-00552-3"
      },
      award: "2023 ISBA EnviBayes Student Paper Competition, winner",
      themes: ["st", "eco"],
      selected: true
    },
    {
      year: 2023,
      authors: "MB Hooten, MR Schwob, DS Johnson, JS Ivan",
      title: "Multistage hierarchical capture-recapture models",
      venue: "Environmetrics",
      links: {
        "Paper": "https://onlinelibrary.wiley.com/doi/abs/10.1002/env.2799"
      },
      themes: ["eco"]
    },
    {
      year: 2021,
      authors: "MR Schwob, P Shiue, R Venkat",
      title: "Novel theorems and algorithms relating to the Collatz conjecture",
      venue: "International Journal of Mathematics and Mathematical Sciences",
      links: {
        "Paper": "https://www.hindawi.com/journals/ijmms/2021/5754439/"
      },
      themes: ["early"]
    },
    {
      year: 2021,
      authors: "R Venkat, MR Schwob",
      title: "Novel sequences of palindromic primes in various bases",
      venue: "International Journal of Advanced Research in Computer Science",
      links: {
        "Paper": "https://web.s.ebscohost.com/abstract?direct=true&profile=ehost&scope=site&authtype=crawler&jrnl=09765697&AN=149997303&h=2fCbNzMVPna%2bo9CpRkDoJxRo1W0zlYh9H%2fswS3McQiOp11IfMdLPBmkO%2bDmiIu4aHI6P30YK1ru94Fh8IadkFg%3d%3d&crl=c&resultNs=AdminWebAuth&resultLocal=ErrCrlNotAuth&crlhashurl=login.aspx%3fdirect%3dtrue%26profile%3dehost%26scope%3dsite%26authtype%3dcrawler%26jrnl%3d09765697%26AN%3d149997303"
      },
      themes: ["early"]
    },
    {
      year: 2020,
      authors: "MB Hooten, C Wikle, MR Schwob",
      title: "Statistical implementations of agent-based demographic models",
      venue: "International Statistical Review",
      links: {
        "Paper": "https://onlinelibrary.wiley.com/doi/abs/10.1111/insr.12399"
      },
      themes: ["st", "eco"]
    },
    {
      year: 2020,
      authors: "MR Schwob, A Dempsey, F Zhan, J Zhan, A Mehmood",
      title: "Robust multimodal heartbeat detection using hybrid neural networks",
      venue: "IEEE Access",
      links: {
        "Paper": "https://ieeexplore.ieee.org/abstract/document/9078797"
      },
      themes: ["early"]
    },
    {
      year: 2019,
      authors: "MR Schwob, J Zhan, A Dempsey",
      title: "Modeling cell communication with time-dependent signaling hypergraphs",
      venue: "IEEE/ACM Transactions on Computational Biology and Bioinformatics",
      links: {
        "Paper": "https://ieeexplore.ieee.org/abstract/document/8812888"
      },
      themes: ["early"]
    },
    {
      year: 2019,
      authors: "A Hart, B Smith, S Smith, E Sales, J Hernandez-Camargo, Y Mayor Garcia, F Zhan, L Griswold, B Dunkelberger, MR Schwob, S Chaudhry, J Zhan, L Gewali, P Oh",
      title: "Resolving intravoxel white matter structures in the human brain using regularized regression and clustering",
      venue: "Journal of Big Data",
      links: {
        "Paper": "https://link.springer.com/article/10.1186/s40537-019-0223-2"
      },
      themes: ["early"]
    }
  ],

  /* presenter: leave out when Michael presented; otherwise give the presenter.
     video: a link to a recording, if there is one */
  talks: [
    { date: "2026-12", title: "Composition as direction: An active-set ray-based model for sparse high-dimensional compositional data", where: "LACSC-TIES-EnviBayes-EnvrASA Joint Conference, Mexico City, Mexico" },
    { date: "2026-10", title: "Mechanism-level Bayesian inference for latent Gaussian models: A scalable framework for spatial flow", where: "Fall Technical Conference, Charlotte, NC", video: "https://www.youtube.com/watch?v=rqLiEvonQTY&list=PL6K1rIq-gfFQOA1ROQXnABjdi-OJQRdju" },
    { date: "2026-08", title: "Dyadic models for nonstationary gene flow in landscape genomics", where: "Joint Statistical Meetings, Boston, MA" },
    { date: "2026-08", title: "Bayesian dyadic hierarchical model for linguistic data", where: "Joint Statistical Meetings, Boston, MA", presenter: "A Ross" },
    { date: "2026-07", title: "Corridors and barriers to invasion: Nonstationary gene flow in cheatgrass", where: "Ecological Society of America Annual Meeting, Salt Lake City, UT", video: "https://www.youtube.com/watch?v=zDjTz3VA1oA&list=PL6K1rIq-gfFQOA1ROQXnABjdi-OJQRdju&index=3" },
    { date: "2026-06", title: "Bayesian hierarchical models for dependent ecological data", where: "ISBA World Meeting, Nagoya, Japan", award: "Savage Award for Applied Methodology, honorable mention", video: "https://www.youtube.com/watch?v=NJ6HBfWvLMs&list=PL6K1rIq-gfFQOA1ROQXnABjdi-OJQRdju&index=2" },
    { date: "2026-04", title: "Multi-scale predictive modeling of gene drive technologies for brown tree snake eradication", where: "DARPA GUARDIAN, Arlington, VA", presenter: "H Rogers" },
    { date: "2026-03", title: "Spatio-temporal models in landscape genomics", where: "Center for the Mathematics of Biosystems, Resource Ecology Focus Session, Blacksburg, VA" },
    { date: "2026-03", title: "Spatio-temporal models for nonstationary gene flow in invasive species", where: "Invasive Species Research Symposium, Blacksburg, VA" },
    { date: "2025-12", title: "Spatial hyperspheric modeling for bioacoustic data", where: "Computational and Methodological Statistics, London, UK" },
    { date: "2025-10", title: "Effects of antecedent vs. short-term nitrogen deposition on tree growth", where: "Critical Loads of Atmospheric Deposition Meeting, National Park Service", presenter: "M Lofton" },
    { date: "2025-08", title: "Spatial hyperspheric models for compositional data", where: "Joint Statistical Meetings, Nashville, TN" },
    { date: "2025-03", title: "GWAS + landscape genomics: A unified framework for improved learning", where: "BromeCast Annual Meeting, Fort Collins, CO" },
    { date: "2024-08", title: "Composite dyadic models for spatio-temporal data", where: "Joint Statistical Meetings, Portland, OR" },
    { date: "2023-11", title: "Statistical implementations of demographic agent-based models", where: "The Wildlife Society Annual Conference, Louisville, KY", presenter: "MB Hooten" },
    { date: "2023-08", title: "Dynamic population models with temporal preferential sampling to infer phenology", where: "EnviBayes Workshop on Complex Environmental Data, Fort Collins, CO" },
    { date: "2023-07", title: "Spatio-temporal mechanism discovery with composite likelihoods", where: "Spatial Statistics 2023: Climate and the Environment, Boulder, CO" },
    { date: "2023-07", title: "Geostatistical capture-recapture models", where: "Spatial Statistics 2023: Climate and the Environment, Boulder, CO", presenter: "MB Hooten" },
    { date: "2023-06", title: "Geostatistical capture-recapture models", where: "International Indian Statistical Association Conference, Golden, CO", presenter: "MB Hooten" },
    { date: "2023-05", title: "Geostatistical capture-recapture models", where: "Conference on Applied Statistics in Agriculture and Natural Resources, Purdue University", presenter: "MB Hooten" },
    { date: "2022-08", title: "Mechanistic modeling for population dynamics with temporal preferential sampling", where: "Joint Statistical Meetings, Washington, DC" },
    { date: "2022-05", title: "Recursive computing strategies inspire new model specifications", where: "Conference on Applied Statistics in Agriculture and Natural Resources, Utah State University", presenter: "MB Hooten" },
    { date: "2020-08", title: "Statistical implementations of demographic agent-based models", where: "Joint Statistical Meetings, Philadelphia, PA", presenter: "MB Hooten" },
    { date: "2019-08", title: "Robust multimodal heartbeat detection using hybrid neural networks", where: "Autonomy Technology Research, AFRL, Dayton, OH" },
    { date: "2018-11", title: "Mapping neural pathways using statistical theory", where: "Honors and Research Symposium, Las Vegas, NV" },
    { date: "2018-10", title: "Resolving intravoxel white matter with Bayesian statistics", where: "ASA Nevada Annual Research Symposium, Las Vegas, NV" }
  ],

  /* text may contain simple links written as [label](https://...) */
  news: [
    { date: "2026-12", text: "Invited talk on our [active-set ray-based model](https://arxiv.org/abs/2606.28738) for sparse high-dimensional compositional data at the LACSC-TIES-EnviBayes-EnvrASA Joint Conference in Mexico City." },
    { date: "2026-10", text: "Talk on mechanism-level Bayesian inference for latent Gaussian models at the Fall Technical Conference in Charlotte, North Carolina." },
    { date: "2026-08", text: "Talk on dyadic flow models for nonstationary gene flow at the Joint Statistical Meetings in Boston." },
    { date: "2026-06", text: "The dissertation received an honorable mention for the Savage Award for Applied Methodology from the International Society for Bayesian Analysis and was presented at the ISBA World Meeting in Nagoya, Japan." },
    { date: "2026-06", text: "[The American Statistician](https://www.tandfonline.com/doi/full/10.1080/00031305.2026.2695123) published a review of our textbook, Exercises in Statistical Reasoning." },
    { date: "2025-12", text: "Our paper on dyadic flow models for nonstationary gene flow in landscape genomics is available as a [preprint](https://arxiv.org/abs/2512.19035)." },
    { date: "2025-11", text: "Seed funding from the Invasive Species Collaborative, with Esra Buyuktahtakin Toy, to connect landscape genomics with operations research for invasive species response ([department article](https://www.stat.vt.edu/index/news/michael-schwob-wins-2025-2026-invasive-species-collaborative-fac.html))." },
    { date: "2025-08", text: "Joined the [Department of Statistics](https://www.stat.vt.edu/) at Virginia Tech as an assistant professor." },
    { date: "2025-05", text: "Ph.D. in Statistics from the University of Texas at Austin." },
    { date: "2025-04", text: "Chapman & Hall/CRC published our textbook, [Exercises in Statistical Reasoning](https://www.routledge.com/Exercises-in-Statistical-Reasoning/RSchwob-Duan-Cantoni-Flores-Lopez-GWalker/p/book/9781032784861)." }
  ],

  /* level places each student under Graduate, Undergraduate, or Former
     Students; program is optional; completed is the year that a student
     finished the degree; topic is the short description under each name */
  students: [
    { name: "Becky Catlett", level: "graduate", program: "Ph.D., Statistics", role: "Advisor",
      topic: "Grizzly bear scavenging of ungulate carcasses in Yellowstone National Park." },
    { name: "Andy Greene", level: "graduate", program: "Ph.D., Statistics", role: "Co-advisor with Chris Franck",
      topic: "Spatio-temporal compositional methods for political science data." },
    { name: "Dylan Steberg", level: "graduate", program: "Ph.D., Statistics", role: "Committee member",
      topic: "Bayesian spatial models of violent crime in Austin, Texas." },
    { name: "Sophia Vrh", level: "graduate", program: "Ph.D., Plant and Environmental Sciences", role: "Committee member",
      topic: "Feral pony populations in Grayson Highlands State Park." },
    { name: "Charlie Keglovitz", level: "undergraduate", program: "CMDA and Mathematics", role: "Research mentor",
      topic: "Helping write a sparse, high-dimensional compositional data review." },
    { name: "Sichang Wang", level: "undergraduate", program: "CMDA", role: "Research mentor",
      topic: "Helping develop an R package for dyadic models of gene flow." },
    { name: "Becky Catlett", level: "former", program: "M.S., Statistics", completed: 2026, role: "Advisor",
      topic: "Grizzly bear scavenging of ungulate carcasses in Yellowstone National Park." },
    { name: "Jacob Gareis", level: "former", program: "M.S., Statistics", completed: 2026, role: "Committee member",
      topic: "High-dimensional and sparse compositional data analysis." }
  ],

  /* places on the globe on the home page. lat and lon are in degrees; extent
     (optional) is the radius in degrees of a study that spans a region, drawn
     when the place is selected. Each work has the year in which it began or
     first appeared; with names collaborators for the place or for one work.
     The timeline runs from the earliest year here to the latest, and within a
     year the globe visits places in this order. */
  places: [
    { name: "Notre Dame Environmental Research Center, Michigan", lat: 46.23, lon: -89.54, with: "Mevin Hooten and Travis McDevitt-Galles", works: [
      { year: 2023, text: "Dynamic population models of mosquito phenology that account for temporal preferential sampling." } ] },
    { name: "Central Colorado", lat: 38.85, lon: -106.45, with: "Mevin Hooten, Devin Johnson, and Jacob Ivan", works: [
      { year: 2024, text: "Geostatistical capture-recapture models of snowshoe hare space use." } ] },
    { name: "Europe", lat: 49.0, lon: 11.0, extent: 14, with: "Mevin Hooten and Vagheesh Narasimhan", works: [
      { year: 2024, text: "Composite dyadic models of human movement in Bronze Age Europe, using ancient DNA." } ] },
    { name: "Northeastern United States", lat: 42.6, lon: -73.6, extent: 5, with: "Mevin Hooten, Nicholas Calzada, and Timothy Keitt", works: [
      { year: 2025, text: "Spatial hyperspheric models of classified bioacoustic signals of the downy woodpecker." } ] },
    { name: "Yellowstone National Park", lat: 44.6, lon: -110.5, with: "Becky Catlett", works: [
      { year: 2026, text: "Grizzly bear scavenging of ungulate carcasses." } ] },
    { name: "Contiguous United States", lat: 39.5, lon: -98.6, extent: 17, with: "Mary Lofton and Quinn Thomas", works: [
      { year: 2025, text: "Short- and long-term responses of U.S. tree species to nitrogen deposition." },
      { year: 2026, text: "How sulfur and carbon dioxide deposition affect the forests of national parks." } ] },
    { name: "Western United States", lat: 41.0, lon: -117.5, extent: 9, with: "collaborators in the BromeCast network", works: [
      { year: 2025, text: "Dyadic flow models of nonstationary gene flow in invasive cheatgrass." } ] },
    { name: "Chesapeake Bay watershed, Maryland", lat: 39.15, lon: -76.75, with: "Gabrielle Ripa and Jacob Barney", works: [
      { year: 2026, text: "How plant invasion and stream restoration shape seasonal soundscapes." } ] },
    { name: "United Kingdom", lat: 53.0, lon: -1.8, extent: 4, with: "Andy Greene and Chris Franck", works: [
      { year: 2026, text: "Spatio-temporal compositional models of UK general elections." } ] },
    { name: "Central and southern Africa", lat: -8, lon: 25, extent: 22, with: "A Ross, R Grollemund, L Zhang, and W Wright", works: [
      { year: 2026, text: "Bayesian dyadic hierarchical models for the Bantu language family." } ] },
    { name: "Guam", lat: 13.45, lon: 144.79, with: "Haldre Rogers, Tyler Kartzinel, Tom Miller, Evan Fricke, Jo\u00e3o Vitor Messeder, and Claudia Nu\u00f1ez-Penichet", works: [
      { year: 2026, text: "Ecological hypergraphs of species interactions for the management of multiple species." } ] }
  ],

  grants: [
    { sponsor: "National Park Service", number: "462803", title: "Modeling sulfur and carbon dioxide deposition in America's forests", role: "Co-PI with Quinn Thomas", years: "2026-2027", amount: "$186,883" },
    { sponsor: "SERDP", number: "RC26-0811", title: "Process-based models for multi-species management: Incorporating demography, connectivity, and species interactions", role: "Co-PI with Haldre Rogers", years: "2026-2031", amount: "$2,001,171" },
    { sponsor: "Virginia Tech College of Science", number: "", title: "New Faculty Mentoring Grant", role: "PI", years: "2026-2027", amount: "$1,500" },
    { sponsor: "Virginia Tech Invasive Species Collaborative", number: "", title: "Mapping and managing invasive spread: A landscape genomics-operations research framework for invasive species response", role: "Co-PI with Esra Buyuktahtakin Toy", years: "2025-2026", amount: "$5,000" }
  ]
};
