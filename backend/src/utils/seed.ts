import { connectDB, disconnectDB } from '../config/db.js';
import { CareerRole } from '../models/CareerRole.js';
import { Skill } from '../models/Skill.js';
import { Job } from '../models/Job.js';
import { User } from '../models/User.js';

export async function seedDatabase() {
  console.log('[Seed] Checking and seeding database records...');

  // 1. Seed Career Roles
  const rolesCount = await CareerRole.countDocuments();
  if (rolesCount === 0) {
    const rolesData = [
      {
        title: 'Full-Stack Developer',
        slug: 'full-stack-developer',
        category: 'Software Engineering',
        description: 'Designs, implements, and maintains end-to-end web applications across modern user interfaces, server-side APIs, and database schemas.',
        averageSalaryRange: '₹7,50,000 - ₹18,00,000 PA',
        marketDemand: 'Very High',
        requiredSkills: [
          { skillName: 'React', minProficiency: 4, isCore: true, weight: 9 },
          { skillName: 'TypeScript', minProficiency: 4, isCore: true, weight: 8 },
          { skillName: 'Node.js', minProficiency: 4, isCore: true, weight: 9 },
          { skillName: 'Express', minProficiency: 3, isCore: true, weight: 7 },
          { skillName: 'MongoDB', minProficiency: 3, isCore: true, weight: 7 },
          { skillName: 'Data Structures & Algorithms', minProficiency: 3, isCore: true, weight: 8 },
          { skillName: 'Git & GitHub', minProficiency: 3, isCore: false, weight: 6 },
          { skillName: 'Docker', minProficiency: 2, isCore: false, weight: 5 },
        ],
        recommendedQualifications: [
          'B.Tech/B.E. in Computer Science, Information Technology, or related discipline',
          'Demonstrated portfolio of full-stack production-grade projects',
          'Proficiency with Git workflow and collaborative version control',
        ],
        typicalTasks: [
          'Build responsive and accessible UI components with modern CSS and state management',
          'Design RESTful and GraphQL endpoints with validation and error handling',
          'Model database entities, indexes, and transactions',
          'Implement automated unit and integration tests',
        ],
      },
      {
        title: 'Frontend Engineer',
        slug: 'frontend-engineer',
        category: 'Frontend Engineering',
        description: 'Specializes in crafting fluid, accessible, high-performance web and mobile web interfaces with precision typography and micro-interactions.',
        averageSalaryRange: '₹6,50,000 - ₹16,00,000 PA',
        marketDemand: 'High',
        requiredSkills: [
          { skillName: 'React', minProficiency: 5, isCore: true, weight: 10 },
          { skillName: 'TypeScript', minProficiency: 4, isCore: true, weight: 9 },
          { skillName: 'JavaScript', minProficiency: 5, isCore: true, weight: 9 },
          { skillName: 'Tailwind CSS', minProficiency: 4, isCore: true, weight: 8 },
          { skillName: 'Web Performance Optimization', minProficiency: 3, isCore: true, weight: 7 },
          { skillName: 'Data Structures & Algorithms', minProficiency: 3, isCore: false, weight: 6 },
        ],
        recommendedQualifications: [
          'B.Tech/B.E./B.Sc. in Computer Science or Design Computing',
          'Deep understanding of browser rendering pipelines, Web Vitals, and WCAG accessibility standards',
        ],
        typicalTasks: [
          'Translate Figma / UI design specifications into pixel-perfect components',
          'Optimize Largest Contentful Paint (LCP) and Cumulative Layout Shift (CLS)',
          'Manage complex client-side state caching with React Query or Redux',
        ],
      },
      {
        title: 'Backend & Cloud Engineer',
        slug: 'backend-cloud-engineer',
        category: 'Backend Engineering',
        description: 'Engineers fault-tolerant, horizontally scalable microservices, relational and document datastores, message queues, and cloud infrastructure.',
        averageSalaryRange: '₹8,00,000 - ₹20,00,000 PA',
        marketDemand: 'Very High',
        requiredSkills: [
          { skillName: 'Node.js', minProficiency: 4, isCore: true, weight: 9 },
          { skillName: 'Python', minProficiency: 3, isCore: false, weight: 7 },
          { skillName: 'PostgreSQL', minProficiency: 4, isCore: true, weight: 9 },
          { skillName: 'MongoDB', minProficiency: 3, isCore: true, weight: 7 },
          { skillName: 'System Design', minProficiency: 3, isCore: true, weight: 9 },
          { skillName: 'Docker', minProficiency: 3, isCore: true, weight: 7 },
          { skillName: 'AWS / Cloud Architecture', minProficiency: 3, isCore: true, weight: 8 },
          { skillName: 'Data Structures & Algorithms', minProficiency: 4, isCore: true, weight: 9 },
        ],
        recommendedQualifications: [
          'B.Tech/B.E. in Computer Science or related degree',
          'Hands-on experience with relational databases, indexing, and distributed caching',
        ],
        typicalTasks: [
          'Architect RESTful and gRPC microservice interfaces',
          'Profile database query plans and implement connection pooling',
          'Deploy containerized workloads to cloud clusters with automated CI/CD',
        ],
      },
      {
        title: 'Data Scientist & ML Engineer',
        slug: 'data-scientist-ml-engineer',
        category: 'Data Science & AI',
        description: 'Applies statistical modeling, exploratory data analysis, and machine learning pipelines to extract actionable insights and deploy predictive models.',
        averageSalaryRange: '₹8,50,000 - ₹22,00,000 PA',
        marketDemand: 'Very High',
        requiredSkills: [
          { skillName: 'Python', minProficiency: 5, isCore: true, weight: 10 },
          { skillName: 'Machine Learning', minProficiency: 4, isCore: true, weight: 9 },
          { skillName: 'Data Structures & Algorithms', minProficiency: 3, isCore: true, weight: 8 },
          { skillName: 'SQL', minProficiency: 4, isCore: true, weight: 8 },
          { skillName: 'Pandas & NumPy', minProficiency: 4, isCore: true, weight: 8 },
          { skillName: 'Deep Learning', minProficiency: 3, isCore: false, weight: 7 },
        ],
        recommendedQualifications: [
          'B.Tech/M.Tech in Computer Science, Data Science, Mathematics, or Statistics',
          'Proficiency with statistical hypothesis testing and feature engineering',
        ],
        typicalTasks: [
          'Clean, transform, and aggregate raw structured and unstructured datasets',
          'Train, evaluate, and tune supervised and unsupervised learning algorithms',
          'Expose trained models through containerized inference endpoints',
        ],
      },
      {
        title: 'DevOps & Site Reliability Engineer',
        slug: 'devops-sre',
        category: 'Infrastructure & Operations',
        description: 'Automates deployment pipelines, ensures 99.99% uptime, manages telemetry/observability, and enforces cloud infrastructure security.',
        averageSalaryRange: '₹7,50,000 - ₹19,00,000 PA',
        marketDemand: 'High',
        requiredSkills: [
          { skillName: 'Linux & Shell Scripting', minProficiency: 4, isCore: true, weight: 9 },
          { skillName: 'Docker', minProficiency: 4, isCore: true, weight: 9 },
          { skillName: 'Kubernetes', minProficiency: 3, isCore: true, weight: 8 },
          { skillName: 'CI/CD Pipelines', minProficiency: 4, isCore: true, weight: 9 },
          { skillName: 'AWS / Cloud Architecture', minProficiency: 3, isCore: true, weight: 8 },
          { skillName: 'Python', minProficiency: 3, isCore: false, weight: 6 },
        ],
        recommendedQualifications: [
          'Degree in Computer Engineering or Systems Administration',
          'Familiarity with Infrastructure as Code (Terraform) and Prometheus/Grafana monitoring',
        ],
        typicalTasks: [
          'Configure automated test and deployment pipelines in GitHub Actions',
          'Provision multi-region infrastructure using Terraform',
          'Maintain incident management, health alerts, and disaster recovery runs',
        ],
      },
    ];

    await CareerRole.insertMany(rolesData);
    console.log(`[Seed] Seeded ${rolesData.length} core career roles.`);
  }

  // 2. Seed Skills Taxonomy
  const skillsCount = await Skill.countDocuments();
  if (skillsCount === 0) {
    const skillsData = [
      {
        name: 'React',
        category: 'technical',
        description: 'Declarative component-driven frontend library for web interfaces.',
        learningResources: [
          { title: 'Official React Documentation & Interactive Tutorials', url: 'https://react.dev/learn', type: 'Official Docs', estimatedHours: 8 },
          { title: 'Deep dive into React Re-rendering & Memoization', url: 'https://react.dev/reference/react/memo', type: 'Guide', estimatedHours: 3 },
        ],
      },
      {
        name: 'TypeScript',
        category: 'technical',
        description: 'Strongly typed programming language that builds on JavaScript.',
        learningResources: [
          { title: 'TypeScript Handbook for Developers', url: 'https://www.typescriptlang.org/docs/handbook/intro.html', type: 'Official Docs', estimatedHours: 6 },
          { title: 'Generics and Advanced Type Narrowing Patterns', url: 'https://www.typescriptlang.org/docs/handbook/2/generics.html', type: 'Tutorial', estimatedHours: 4 },
        ],
      },
      {
        name: 'Node.js',
        category: 'technical',
        description: 'V8 JavaScript runtime engine for server-side architectures.',
        learningResources: [
          { title: 'Node.js Architecture and Event Loop Deep Dive', url: 'https://nodejs.org/en/learn/asynchronous-work/event-loop-timers-and-nexttick', type: 'Guide', estimatedHours: 5 },
          { title: 'Building Secure REST APIs with Node and Express', url: 'https://expressjs.com/en/starter/installing.html', type: 'Official Docs', estimatedHours: 4 },
        ],
      },
      {
        name: 'MongoDB',
        category: 'technical',
        description: 'Document-oriented NoSQL database system.',
        learningResources: [
          { title: 'MongoDB University: Data Modeling & Schema Design', url: 'https://learn.mongodb.com/', type: 'Course', estimatedHours: 6 },
          { title: 'Mongoose ODM Reference & Index Optimization', url: 'https://mongoosejs.com/docs/guide.html', type: 'Docs', estimatedHours: 4 },
        ],
      },
      {
        name: 'Data Structures & Algorithms',
        category: 'dsa',
        description: 'Core problem-solving: arrays, linked lists, trees, graphs, dynamic programming.',
        learningResources: [
          { title: 'NeetCode Roadmap & Curated Problem Sets', url: 'https://neetcode.io/roadmap', type: 'Practice Platform', estimatedHours: 20 },
          { title: 'MIT OpenCourseWare: Introduction to Algorithms', url: 'https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/', type: 'Course', estimatedHours: 15 },
        ],
      },
      {
        name: 'System Design',
        category: 'system_design',
        description: 'Architecting distributed systems, caching, message queues, and load balancing.',
        learningResources: [
          { title: 'System Design Primer (Donne Martin)', url: 'https://github.com/donnemartin/system-design-primer', type: 'Repository Guide', estimatedHours: 12 },
          { title: 'Database Indexing and B-Tree Mechanics', url: 'https://use-the-index-luke.com/', type: 'Guide', estimatedHours: 5 },
        ],
      },
      {
        name: 'Docker',
        category: 'tools_devops',
        description: 'Container virtualization platform for uniform development and production environments.',
        learningResources: [
          { title: 'Docker Official Get Started Tutorial', url: 'https://docs.docker.com/get-started/', type: 'Official Docs', estimatedHours: 4 },
          { title: 'Multi-stage Docker Builds for Node and React', url: 'https://docs.docker.com/build/building/multi-stage/', type: 'Guide', estimatedHours: 3 },
        ],
      },
    ];

    await Skill.insertMany(skillsData);
    console.log(`[Seed] Seeded ${skillsData.length} taxonomy skills.`);
  }

  // 3. Seed Realistic Verified Sample Jobs
  const jobsCount = await Job.countDocuments();
  if (jobsCount === 0) {
    const jobsData = [
      {
        title: 'Associate Software Engineer (2026 Batch)',
        company: 'CognitiveScale Systems',
        location: 'Bengaluru, Karnataka (Hybrid)',
        workplaceType: 'Hybrid',
        employmentType: 'Full-time',
        experienceLevel: 'Entry',
        description: 'We are hiring motivated fresh university graduates to join our Core Platform Engineering team. You will build user-facing components in React and TypeScript, develop REST APIs in Node.js, and participate in peer code reviews.',
        requiredSkills: ['React', 'TypeScript', 'Node.js', 'Data Structures & Algorithms'],
        salaryRange: '₹8,00,000 - ₹11,00,000 PA',
        deadline: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000),
        source: 'verified_seed',
        applicationUrl: 'https://careers.evoltrixa.edu/jobs/associates-2026',
      },
      {
        title: 'Graduate Frontend Developer',
        company: 'Razorpay Technologies',
        location: 'Bengaluru, Karnataka (On-site)',
        workplaceType: 'On-site',
        employmentType: 'Full-time',
        experienceLevel: 'Entry',
        description: 'Join the merchant dashboard engineering team to craft high-frequency payment interfaces. Deep proficiency in modern JavaScript/TypeScript, CSS layouts, and web performance is required.',
        requiredSkills: ['React', 'TypeScript', 'JavaScript', 'Tailwind CSS'],
        salaryRange: '₹9,50,000 - ₹14,00,000 PA',
        deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        source: 'verified_seed',
        applicationUrl: 'https://careers.evoltrixa.edu/jobs/frontend-grad-razorpay',
      },
      {
        title: 'Backend Engineer Intern',
        company: 'Postman',
        location: 'Bengaluru / Remote',
        workplaceType: 'Remote',
        employmentType: 'Internship',
        experienceLevel: 'Entry',
        description: '6-month pre-placement internship for final-year students. Build scalable API proxies and asynchronous workers using Node.js, Redis, and PostgreSQL.',
        requiredSkills: ['Node.js', 'Express', 'MongoDB', 'PostgreSQL', 'Docker'],
        salaryRange: '₹40,000 / month Stipend (PPO: ₹14 LPA)',
        deadline: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000),
        source: 'verified_seed',
        applicationUrl: 'https://careers.evoltrixa.edu/jobs/backend-intern-postman',
      },
      {
        title: 'Junior Cloud & DevOps Engineer',
        company: 'Freshworks Inc.',
        location: 'Chennai, Tamil Nadu (Hybrid)',
        workplaceType: 'Hybrid',
        employmentType: 'Full-time',
        experienceLevel: 'Entry',
        description: 'Manage automated deployment pipelines and cloud infrastructure for customer engagement platforms. Strong foundation in Linux, Docker, and shell scripting.',
        requiredSkills: ['Linux & Shell Scripting', 'Docker', 'CI/CD Pipelines', 'AWS / Cloud Architecture'],
        salaryRange: '₹7,50,000 - ₹10,50,000 PA',
        deadline: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000),
        source: 'verified_seed',
        applicationUrl: 'https://careers.evoltrixa.edu/jobs/devops-junior-freshworks',
      },
    ];

    await Job.insertMany(jobsData);
    console.log(`[Seed] Seeded ${jobsData.length} verified sample jobs.`);
  }

  // 4. Ensure Default Administrator Account exists
  const adminEmail = 'admin@evoltrixa.edu';
  const existingAdmin = await User.findOne({ email: adminEmail });
  if (!existingAdmin) {
    await User.create({
      email: adminEmail,
      password: 'AdminPassword@2026',
      role: 'admin',
      isVerified: true,
    });
    console.log(`[Seed] Created default administrator account (${adminEmail}).`);
  }

  console.log('[Seed] Seeding completed.');
}

// If executed directly via CLI
if (process.argv[1]?.includes('seed')) {
  connectDB()
    .then(seedDatabase)
    .then(() => {
      console.log('Seed finished successfully.');
      process.exit(0);
    })
    .catch((err) => {
      console.error('Seed failed:', err);
      process.exit(1);
    });
}
