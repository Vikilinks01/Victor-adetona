/* ==========================================================================
   Case-study content (from the Figma frames: Riskoff Cleaning, Path OS,
   Handy Helpa, Dircas, Designed by Jey).
   Block types:
     panel  — one full-width image            { src, w, h, alt }
     pair   — two images side by side (637 / 907)
     gif    — animated logo panel (Designed by Jey)
     text   — label (optional) + paragraphs; wrap text in <span class="w"> for white
   ========================================================================== */
window.PROJECTS = [
  {
    slug: 'riskoff',
    title: 'Riskoff Cleaning',
    meta: [
      ['Project type', 'Visual Identity Design'],
      ['Year', 'July, 2025'],
      ['Deliverables', 'Visual branding, Motion, Pitch Deck Presentation'],
      ['Sector', 'Cleaning & Hospitality Management']
    ],
    blocks: [
      { type: 'panel', src: 'assets/cases/riskoff/01.jpg?v=2', video: 'assets/cases/riskoff/01.mp4?v=2', w: 1568, h: 667, alt: 'Riskoff Cleaning logo on a soft blue background' },
      { type: 'text', label: 'Introduction', body: [
        '<span class="w">In a service industry where customers invite a business into their homes, offices, or other personal and professional spaces, trust is an important part of the buying decision.</span>',
        'The branding project focuses on establishing a recognizable visual identity for <span class="w">Riskoff Cleaning</span>, one that reflects the company\'s service offering while helping it present itself as a credible and professional cleaning brand. The project considers how the brand should be perceived, how its visual elements should work together, and how the identity can be applied consistently across different customer touchpoints.',
        'The logo idea came from combining the letter “R” and the shining symbol to'
      ] },
      { type: 'panel', src: 'assets/cases/riskoff/02.jpg?v=2', w: 1568, h: 803, alt: 'Cleaner vacuuming a living room in Riskoff uniform' },
      { type: 'text', label: 'The Logo', body: [
        '<span class="w">The Riskoff Cleaning logo features a bold, abstract geometric symbol built around curved forms. The design creates a distinctive visual mark combining the letter “R” and the cleaning symbol, that feels modern, fluid, and professional.</span>',
        'The central white space creates a sense of openness and balance, while the rounded shapes suggest flow, movement, and continuity. These qualities can be associated with the process of cleaning and restoring order to a space. Rather than relying on literal cleaning tools or familiar sparkle symbols, the abstract approach gives the brand a more distinctive and contemporary identity.'
      ] },
      { type: 'panel', src: 'assets/cases/riskoff/03.jpg?v=2', w: 1568, h: 928, alt: 'Logo construction: R plus sparkle' },
      { type: 'pair', items: [
        { src: 'assets/cases/riskoff/04a.jpg?v=2', video: 'assets/cases/riskoff/04a.mp4?v=2', w: 643, h: 931, alt: 'Riskoff staff portrait with cleaning supplies' },
        { src: 'assets/cases/riskoff/04b.jpg?v=2', w: 907, h: 928, alt: 'Riskoff symbol construction grid' }
      ] },
      { type: 'panel', src: 'assets/cases/riskoff/05.jpg?v=2', w: 1568, h: 928, alt: 'Branded Riskoff waste bin' },
      { type: 'panel', src: 'assets/cases/riskoff/06.jpg?v=2', w: 1568, h: 928, alt: 'Riskoff “Cleaning in progress” door hanger' },
      { type: 'text', body: [
        '<span class="w">My approach focused on translating the brand\'s identity into a clear and consistent visual system. Through thoughtful decisions around logo design, typography, colour, and visual composition, the aim was to create an identity that reflected the brand\'s intended positioning and remained practical across different applications.</span>',
        'The identity was developed to provide a consistent foundation for how Riskoff Cleaning presents itself. The logo and supporting visual elements work together to establish brand recognition and create a professional appearance across relevant marketing and business materials.'
      ] },
      { type: 'panel', src: 'assets/cases/riskoff/07.jpg?v=2', video: 'assets/cases/riskoff/07.mp4?v=2', w: 1568, h: 928, alt: 'Riskoff pitch deck slides' },
      { type: 'text', label: 'The Outcome', body: [
        'The branding project focuses on establishing a recognizable visual identity for <span class="w">Riskoff Cleaning</span>, one that reflects the company\'s service offering while helping it present itself as a credible and professional cleaning brand. The project considers how the brand should be perceived, how its visual elements should work together, and how the identity can be applied consistently across different customer touchpoints.'
      ] },
      { type: 'panel', src: 'assets/cases/riskoff/08.jpg?v=2', video: 'assets/cases/riskoff/08.mp4?v=2', w: 1568, h: 1151, alt: 'Riskoff brand bento: typography, colours and applications' },
      { type: 'text', about: true, label: 'About Riskoff Cleaning', body: [
        'Riskoff Cleaning is a cleaning company that needed a visual identity to communicate professionalism, cleanliness, and reliability.'
      ] }
    ],
    prev: { title: 'Hybrid Frontier', href: 'works.html' },
    next: { title: 'Path OS', href: 'project.html?p=path-os' }
  },

  {
    slug: 'path-os',
    title: 'Path OS',
    meta: [
      ['Project type', 'Branding'],
      ['Year', 'June, 2026'],
      ['Deliverables', 'Branding'],
      ['Sector', 'Tech, Career Management']
    ],
    blocks: [
      { type: 'panel', src: 'assets/cases/path-os/01.jpg?v=2', video: 'assets/cases/path-os/01.mp4?v=2', w: 1568, h: 667, alt: 'Path OS logo' },
      { type: 'text', label: 'The Story We Tell', body: [
        '<span class="w">Somewhere right now, a young person in Accra or Nairobi or Abuja has just finished a coding course. They can build a to-do app. They understand loops and functions and maybe even a bit of React. They are, by every technical measure, ready." This is the moment Path OS was built for.</span>',
        'Path OS is an AI Powered platform that helps users discover the right tech path through AI mapping, match mentors, courses and communities, build portfolios, offer continuous values post learning through job boards and event. Path OS is a central operating system for career navigation and real progress.'
      ] },
      { type: 'panel', src: 'assets/cases/path-os/02.jpg?v=2', w: 1568, h: 803, alt: 'Path OS brand imagery' },
      { type: 'pair', items: [
        { src: 'assets/cases/path-os/03a.jpg?v=2', w: 637, h: 928, alt: 'Path OS application' },
        { src: 'assets/cases/path-os/03b.jpg?v=2', w: 907, h: 928, alt: 'Path OS application' }
      ] },
      { type: 'panel', src: 'assets/cases/path-os/04.jpg?v=2', w: 1568, h: 928, alt: 'Path OS brand application' },
      { type: 'panel', src: 'assets/cases/path-os/05.jpg?v=2', video: 'assets/cases/path-os/05.mp4?v=2', w: 1568, h: 928, alt: 'Path OS brand pages' },
      { type: 'text', body: [
        '<span class="w">We believe the hardest part of a tech career isn\'t learning to code, design, or analyse data — it\'s knowing what to do with that skill once you have it.</span>',
        'So we built the operating system that picks up exactly where the course leaves off: an AI guide that maps out a personal path, a community that replaces isolation with belonging, mentors who\'ve walked the road before, and a steady stream of real opportunities that turn potential into a paycheque.'
      ] },
      { type: 'panel', src: 'assets/cases/path-os/06.jpg?v=2', w: 1568, h: 1151, alt: 'Path OS brand bento' },
      { type: 'text', about: true, label: 'About Path OS', body: [
        'Path OS uses AI career mapping to help a user figure out where they actually fit in tech, based on their interests, skills, and goals replacing guesswork with a guided starting point. It integrates with the tools learners already use to help them build living portfolios that prove their skills to employers and collaborators.'
      ] }
    ],
    prev: { title: 'Riskoff Cleaning', href: 'project.html?p=riskoff' },
    next: { title: 'Handy Helpa', href: 'project.html?p=handy-helpa' }
  },

  {
    slug: 'handy-helpa',
    title: 'Handy Helpa',
    meta: [
      ['Project type', 'Branding, Brand Strategy'],
      ['Year', 'November, 2025'],
      ['Deliverables', 'Brand Identity Design, Strategy'],
      ['Sector', 'Service Hiring']
    ],
    blocks: [
      { type: 'panel', src: 'assets/cases/handy-helpa/01.jpg?v=2', w: 1568, h: 667, alt: 'Handy Helpa logo' },
      { type: 'text', label: 'About them', body: [
        '<span class="w">Handy Helpa’s messaging expresses confidence, trust, and empowerment in a way that feels modern, human, and distinctly African. The brand speaks with clarity and assurance, positioning itself as the easiest and safest way to get skilled work done anywhere in Africa.</span> Every message reinforces that both clients and workers deserve reliability clients deserve professionals they can trust, and workers deserve fair opportunities and guaranteed earnings.',
        'Handy Helpa communicates a future where anyone with a skill can thrive and anyone needing help can find the right person in minutes. The brand consistently emphasizes trust through verified workers and escrow payments; speed through intelligent matching and instant hiring; and empowerment by giving workers digital identity, income stability, and professional tools.'
      ] },
      { type: 'panel', src: 'assets/cases/handy-helpa/02.jpg?v=2', w: 1568, h: 803, alt: 'Handy Helpa brand pattern' },
      { type: 'panel', src: 'assets/cases/handy-helpa/03.jpg?v=2', w: 1568, h: 1244, alt: 'Handy Helpa brand system' },
      { type: 'panel', src: 'assets/cases/handy-helpa/04.jpg?v=2', w: 1568, h: 803, alt: 'Handy Helpa tote bag mockup' },
      { type: 'text', body: [
        '<span class="w">At its heart, the messaging expresses a simple idea: whatever you need done, Handy Helpa connects you to the right hands — skilled, verified, and ready to deliver with confidence.</span>'
      ] },
      { type: 'pair', items: [
        { src: 'assets/cases/handy-helpa/05a.jpg?v=2', w: 637, h: 928, alt: 'Handy Helpa application' },
        { src: 'assets/cases/handy-helpa/05b.jpg?v=2', w: 907, h: 928, alt: 'Handy Helpa application' }
      ] },
      { type: 'panel', src: 'assets/cases/handy-helpa/06.jpg?v=2', w: 1568, h: 928, alt: 'Handy Helpa brand application' },
      { type: 'panel', src: 'assets/cases/handy-helpa/07.jpg?v=2', video: 'assets/cases/handy-helpa/07.mp4?v=2', w: 1568, h: 928, alt: 'Handy Helpa brand pages' },
      { type: 'panel', src: 'assets/cases/handy-helpa/08.jpg?v=2', w: 1568, h: 1151, alt: 'Handy Helpa brand bento' },
      { type: 'text', about: true, label: 'About Handy Helpa', body: [
        'Handy Helpa is building Africa’s most trusted network of skilled workers, a system where talent is valued, clients feel safe, and every job strengthens a community. We connect people who need quality work with professionals who are ready to deliver. Simple, secure, and dependable, Handy Helpa empowers everyone to get things done with confidence.'
      ] }
    ],
    prev: { title: 'Path OS', href: 'project.html?p=path-os' },
    next: { title: 'Dircas', href: 'project.html?p=dircas' }
  },

  {
    slug: 'dircas',
    title: 'Dircas',
    meta: [
      ['Project type', 'Branding'],
      ['Year', 'July, 2024'],
      ['Deliverables', 'Branding, Illustration'],
      ['Sector', 'Mental Health, Healthtech']
    ],
    blocks: [
      { type: 'panel', src: 'assets/cases/dircas/01.jpg?v=2', w: 1568, h: 667, alt: 'Dircas brand bento' },
      { type: 'text', label: 'What we stand for', body: [
        '<span class="w">Dircas is a mental-health technology platform designed for healthcare professionals, using AI to help streamline treatment planning while making communication between patients and healthcare providers easier.</span>',
        'The design approach for Dircas centers on warmth, empathy, and accessibility. Our visual identity aims to break the stigma surrounding mental health by using soft, calming color palettes (such as pastels and neutral tones), organic shapes, and clear, friendly typography, clear and friendly illustrations to communicate the brand across all channels.'
      ] },
      { type: 'panel', src: 'assets/cases/dircas/02.jpg?v=2', w: 1568, h: 803, alt: 'Dircas logo sketches' },
      { type: 'panel', src: 'assets/cases/dircas/03.jpg?v=2', w: 1568, h: 928, alt: 'Dircas illustration sketches' },
      { type: 'panel', src: 'assets/cases/dircas/04.jpg?v=2', w: 1568, h: 981, alt: 'Dircas sign-in screen' },
      { type: 'pair', items: [
        { src: 'assets/cases/dircas/05a.jpg?v=2', w: 637, h: 928, alt: 'Dircas mobile app mockup' },
        { src: 'assets/cases/dircas/05b.jpg?v=2', w: 907, h: 928, alt: 'Dircas illustration' }
      ] },
      { type: 'text', body: [
        '<span class="w">I delivered the core identity system, supporting visual assets, illustrations, and applications across the product experience and landing page.</span>',
        'The project reinforced the importance of designing a brand as a complete system rather than treating the logo as the main deliverable. I also learned how much stronger a healthcare technology brand can become when its visual language balances credibility with warmth and human connection.'
      ] },
      { type: 'panel', src: 'assets/cases/dircas/06.jpg?v=2', w: 1568, h: 1151, alt: 'Dircas stationery' },
      { type: 'text', about: true, label: 'About Dircas', body: [
        'Dircas creates a platform for everyone seeking help where there isn’t and ensures follow ups and your wellness being number 1 priority.'
      ] }
    ],
    prev: { title: 'Handy Helpa', href: 'project.html?p=handy-helpa' },
    next: { title: 'Designed by Jey', href: 'project.html?p=designed-by-jey' }
  },

  {
    slug: 'designed-by-jey',
    title: 'Designed by Jey',
    meta: [
      ['Project type', 'Branding'],
      ['Year', 'March, 2025'],
      ['Deliverables', 'Branding, Visual Identity Design'],
      ['Sector', 'Building Construction, Interior Design']
    ],
    blocks: [
      { type: 'gif', src: 'assets/gallery/g04-logo-animation.gif?v=2', alt: 'Designed by Jey logo animation' },
      { type: 'text', label: 'Introduction', body: [
        '<span class="w">Designed by Jey is an interior design and construction brand that transforms ordinary spaces into timeless works of art. With a refined approach to spatial design, architecture, and aesthetics, they specialize in interior and exterior design, construction and renovations, custom furniture and bedding, project management, space planning, and finishing and detailing.</span>',
        'Every project at Designed by Jey begins with a deep understanding of the client’s vision. They don’t just create spaces they craft experiences that are beautiful, functional, and deeply personal. Whether it\'s redesigning a home, constructing a new structure, or crafting bespoke furniture, we bring a cohesive blend of creativity, precision, and craftsmanship to every detail. The brand is made up of visionary designers, skilled artisans, and dedicated project managers who collaborate seamlessly to deliver projects that are on time, within budget, and beyond expectations. From concept to completion, Designed by Jey ensures every surface speaks style, and every corner tells a story.'
      ] },
      { type: 'panel', src: 'assets/cases/jey/02.jpg?v=2', w: 1568, h: 803, alt: 'Worker in a Designed by Jey branded jacket' },
      { type: 'panel', src: 'assets/cases/jey/03.jpg?v=2', w: 1568, h: 928, alt: 'Designed by Jey logo construction' },
      { type: 'text', label: 'The Logo', body: [
        '<span class="w">The DESIGNED BY JEY logo is a clean, modern wordmark that reflects the brand’s refined approach to design and construction. Emphasizing clarity, confidence, and sophistication, the logo was carefully crafted to visually communicate the brand’s values and personality.</span>'
      ] },
      { type: 'panel', src: 'assets/cases/jey/04.jpg?v=2', w: 1568, h: 981, alt: 'Designed by Jey street poster' },
      { type: 'pair', items: [
        { src: 'assets/cases/jey/05a.jpg?v=2', w: 637, h: 928, alt: 'Designed by Jey paper tube packaging' },
        { src: 'assets/cases/jey/05b.jpg?v=2', w: 907, h: 928, alt: 'Designed by Jey construction branding' }
      ] },
      { type: 'panel', src: 'assets/cases/jey/06.jpg?v=2', w: 1568, h: 1151, alt: 'Designed by Jey brand guidelines' },
      { type: 'panel', src: 'assets/cases/jey/07.jpg?v=2', w: 1568, h: 1002, alt: 'Designed by Jey website design' },
      { type: 'panel', src: 'assets/cases/jey/08.jpg?v=2', w: 1568, h: 720, alt: 'Designed by Jey brand strips' },
      { type: 'text', body: [
        '<span class="w">The word “JEY” is intentionally made more prominent, serving as the anchor of the identity. It stands as a signature that is bold, personal, and creative, symbolizing the visionary mind behind every project. This visual hierarchy reinforces JEY as both the creative force and the brand name clients remember.</span>'
      ] }
    ],
    prev: { title: 'Dircas', href: 'project.html?p=dircas' },
    next: { title: 'Hybrid Frontier', href: 'works.html' }
  }
];
