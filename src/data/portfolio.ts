import scenicBackdropImg from '../assets/images/scenic_alpine_backdrop_1798609960708.jpg';

export type SkillCategory =
  | 'all'
  | 'languages'
  | 'frontend'
  | 'backend'
  | 'ai'
  | 'data'
  | 'tools';

export interface SkillGroup {
  id: Exclude<SkillCategory, 'all'>;
  label: string;
  shortLabel: string;
  description: string;
  skills: string[];
}

export interface GraphNodeInfo {
  id: string;
  label: string;
  stage: string;
  role: string;
  detail: string;
  color: string;
  position: [number, number, number];
  size: number;
  connections: string[];
}

export interface CertificationItem {
  id: string;
  title: string;
  issuer: string;
  year: string;
  date: string;
  category: 'AI & LLM' | 'Development' | 'Programs & Workshops';
  fileUrl: string;
  fileType: 'image' | 'pdf';
  previewImage: string;
  credentialId?: string;
  note?: string;
  verifyUrl?: string;
}

export interface HackathonItem {
  title: string;
  subtitle?: string;
  date: string;
}

export interface MetricItem {
  value: string;
  label: string;
  context: string;
}

export const SCENIC_BACKDROP_URL = scenicBackdropImg;

export const PROFILE = {
  name: 'Dhruv Sharma',
  shortRole: 'B.Tech CSE (AI & ML) · Dayananda Sagar University',
  headline: 'Building hybrid GraphRAG systems & AI-powered applications.',
  location: 'Bengaluru, Karnataka, India',
  phone: '+91 99026 47779',
  phoneHref: 'tel:+919902647779',
  email: 'dhruv2006dhruv@gmail.com',
  linkedinUrl: 'https://www.linkedin.com/in/dhruv-sharma-8194a5380',
  linkedinDisplay: 'linkedin.com/in/dhruv-sharma-8194a5380',
  githubUrl: 'https://github.com/dhruvcore19',
  githubDisplay: 'github.com/dhruvcore19',
  resumePath: '/assets/aistudio/Dhruv_Sharma_resume_7bbe9f40.pdf',
  summary:
    'Second-year B.Tech Computer Science (AI & ML) student with a 9.33 CGPA and hands-on experience building and deploying AI-powered applications. Focused on LLM retrieval, hybrid GraphRAG, knowledge graphs, document intelligence, backend APIs, and full-stack development. Built and deployed LexGraph AI, a legal-compliance research system that combines vector and keyword retrieval with graph traversal to produce multi-hop answers supported by page-level PDF citations. Seeking technical internship opportunities to contribute to practical software and AI systems.',
  focusAreas: [
    'LLM Retrieval',
    'Hybrid GraphRAG',
    'Knowledge Graphs',
    'Document Intelligence',
    'Backend APIs',
    'Full-Stack Development',
  ],
};

export const EDUCATION = {
  institution: 'Dayananda Sagar University',
  location: 'Bengaluru, Karnataka',
  degree: 'B.Tech, Computer Science & Engineering (AI & ML)',
  standing: '2nd Year, 3rd Semester',
  cgpa: '9.33',
  graduationYear: '2029',
};

export const SKILL_GROUPS: SkillGroup[] = [
  {
    id: 'languages',
    label: 'Programming Languages',
    shortLabel: 'Languages',
    description: 'Core languages used across backend services, AI pipelines, and web applications.',
    skills: ['Python', 'Java', 'JavaScript', 'TypeScript', 'C'],
  },
  {
    id: 'frontend',
    label: 'Frontend',
    shortLabel: 'Frontend',
    description: 'Modern component-based web interfaces and responsive styling.',
    skills: ['React', 'Vite', 'Tailwind CSS', 'HTML', 'CSS'],
  },
  {
    id: 'backend',
    label: 'Backend & APIs',
    shortLabel: 'Backend',
    description: 'Service endpoints, retrieval orchestration, and client-server integration.',
    skills: ['FastAPI', 'REST API design and integration'],
  },
  {
    id: 'ai',
    label: 'AI & LLM Engineering',
    shortLabel: 'AI & LLM',
    description: 'Hybrid retrieval, reranking, graph-grounded reasoning, and LLM SDKs.',
    skills: [
      'GraphRAG',
      'Retrieval-Augmented Generation (RAG)',
      'Knowledge graphs',
      'Vector search',
      'Text embeddings',
      'BM25',
      'Reciprocal Rank Fusion',
      'Cross-encoder reranking',
      'Google GenAI SDK',
      'FastEmbed',
    ],
  },
  {
    id: 'data',
    label: 'Document & Data Processing',
    shortLabel: 'Documents',
    description: 'Extracting, segmenting, and indexing structured legal PDFs for retrieval.',
    skills: [
      'Document parsing',
      'PDF processing',
      'PyMuPDF',
      'Semantic retrieval',
      'Chunking',
    ],
  },
  {
    id: 'tools',
    label: 'Databases & Tools',
    shortLabel: 'Databases & Tools',
    description: 'Vector stores, graph databases, version control, and cloud deployment.',
    skills: ['Qdrant', 'Neo4j AuraDB', 'Git', 'GitHub', 'Vercel'],
  },
];

export const LEXGRAPH_PROJECT = {
  id: 'lexgraph-ai',
  title: 'LexGraph AI',
  fullTitle: 'LexGraph AI - Hybrid GraphRAG Legal Compliance System',
  year: '2026',
  categoryLabel: 'FEATURED PROJECT · HYBRID GRAPHRAG · 2026',
  tagline:
    'A deployed legal-compliance research assistant combining vector search, keyword search, cross-encoder reranking, and 1–2 hop knowledge-graph traversal for verifiable multi-hop answers.',
  githubUrl: 'https://github.com/dhruvcore19/Graphrag-compliance',
  githubDisplay: 'github.com/dhruvcore19/Graphrag-compliance',
  liveDemoUrl: 'https://lexgraphai.vercel.app',
  liveDemoDisplay: 'lexgraphai.vercel.app',
  technologies: [
    'Python',
    'FastAPI',
    'React',
    'TypeScript',
    'Qdrant',
    'FastEmbed',
    'Neo4j AuraDB',
    'Gemini',
    'PyMuPDF',
    'Vercel',
  ],
  problem:
    'Questions spanning multiple legal documents and parties expose a key limitation of vector-only RAG: missed cross-document relationships and obligations.',
  solution:
    'Designed and deployed a hybrid GraphRAG legal-compliance assistant that pairs Qdrant dense vector search and BM25 keyword retrieval with Reciprocal Rank Fusion, cross-encoder reranking, and 1–2 hop Neo4j AuraDB traversal—returning multi-hop answers backed by verifiable page-level PDF citations.',
  architectureStages: [
    {
      step: '01',
      title: 'Document Ingestion & Chunking',
      tech: 'PyMuPDF · 308-chunk seed dataset',
      detail: 'Parses legal PDFs and segments clauses while preserving source page metadata for inline citations.',
    },
    {
      step: '02',
      title: 'Hybrid Retrieval & Fusion',
      tech: 'Qdrant · FastEmbed · BM25 · RRF',
      detail: 'Combines dense vector similarity with BM25 lexical matching and merges candidate rankings via Reciprocal Rank Fusion.',
    },
    {
      step: '03',
      title: 'Cross-Encoder Reranking',
      tech: 'Cross-Encoder · Lazy ONNX loading',
      detail: 'Scores fused candidates to promote the most relevant evidence while keeping deployment lean with lazy loading and fallback handling.',
    },
    {
      step: '04',
      title: 'Multi-Hop Graph Traversal',
      tech: 'Neo4j AuraDB · 1–2 hop traversal',
      detail: 'Connects parties, entities, and contractual obligations across separate documents beyond single-chunk vector lookup.',
    },
    {
      step: '05',
      title: 'Grounded Answer & Evidence UI',
      tech: 'Gemini · FastAPI · React · Vercel',
      detail: 'Generates answers with verifiable inline PDF page citations alongside interactive 2D/3D knowledge-graph views, protected by WAF rate limiting.',
    },
  ],
  features: [
    'Hybrid retrieval pipeline: Qdrant dense vector search + BM25 + Reciprocal Rank Fusion',
    'Cross-encoder reranking to select high-relevance evidence before generation',
    '1–2 hop Neo4j AuraDB traversal linking entities and obligations across documents',
    'Verifiable answers with inline, page-level PDF citations',
    'Interactive 2D/3D knowledge-graph views for exploring connected evidence',
    'Deployed on Vercel with 308-chunk seed dataset, lazy ONNX loading, fallback handling, and WAF rate limiting',
  ],
  metrics: [
    {
      value: '1.000',
      label: 'Faithfulness',
      context: 'Evaluated on 12 CUAD queries',
    },
    {
      value: '1.000',
      label: 'Multi-Hop Page Coverage',
      context: 'Evaluated on 12 CUAD queries',
    },
    {
      value: '0.889',
      label: 'Context Recall',
      context: 'Evaluated on 12 CUAD queries',
    },
    {
      value: '308',
      label: 'Seed Dataset Chunks',
      context: 'Deployed on Vercel with lazy ONNX loading',
    },
  ] as MetricItem[],
  evaluationSummary:
    'Evaluated on 12 CUAD queries, recording 1.000 faithfulness, 1.000 multi-hop page coverage, and 0.889 context recall.',
};

// Conceptual architectural graph of the LexGraph AI pipeline described on the resume
export const LEXGRAPH_GRAPH_NODES: GraphNodeInfo[] = [
  {
    id: 'pymupdf',
    label: 'PyMuPDF Parser',
    stage: '01 · INGESTION',
    role: 'Document Intelligence',
    detail: 'Extracts text and page metadata into the 308-chunk seed dataset for page-level citations.',
    color: '#004231',
    position: [-3.2, 0.2, 0.6],
    size: 0.42,
    connections: ['qdrant', 'bm25', 'neo4j'],
  },
  {
    id: 'qdrant',
    label: 'Qdrant Vector Search',
    stage: '02 · RETRIEVAL',
    role: 'Dense Semantic Search',
    detail: 'Queries FastEmbed text embeddings to surface semantically related clauses.',
    color: '#780026',
    position: [-1.4, 1.5, 0.9],
    size: 0.42,
    connections: ['rrf'],
  },
  {
    id: 'bm25',
    label: 'BM25 Keyword',
    stage: '02 · RETRIEVAL',
    role: 'Lexical Matching',
    detail: 'Captures exact legal terminology, party names, and clause references.',
    color: '#456818',
    position: [-1.4, -1.1, 0.8],
    size: 0.38,
    connections: ['rrf'],
  },
  {
    id: 'rrf',
    label: 'Reciprocal Rank Fusion',
    stage: '02 · FUSION',
    role: 'Rank Merging',
    detail: 'Fuses Qdrant dense vector and BM25 rankings into a unified candidate set.',
    color: '#9F1239',
    position: [0.3, 0.35, 1.2],
    size: 0.4,
    connections: ['reranker'],
  },
  {
    id: 'reranker',
    label: 'Cross-Encoder',
    stage: '03 · RERANKING',
    role: 'Evidence Selection',
    detail: 'Reranks fused candidates with lazy ONNX loading and fallback handling.',
    color: '#780026',
    position: [1.85, 0.95, 0.2],
    size: 0.42,
    connections: ['gemini'],
  },
  {
    id: 'neo4j',
    label: 'Neo4j AuraDB',
    stage: '04 · GRAPH',
    role: '1–2 Hop Traversal',
    detail: 'Traverses entities, parties, and obligations across documents to recover multi-hop links.',
    color: '#456818',
    position: [0.2, -0.95, -1.25],
    size: 0.5,
    connections: ['party', 'obligation', 'gemini'],
  },
  {
    id: 'party',
    label: 'Entity / Party',
    stage: 'GRAPH NODE',
    role: 'Cross-Doc Link',
    detail: 'Links named contracting parties across separate agreements in Neo4j AuraDB.',
    color: '#496D1C',
    position: [-1.15, -0.35, -2.1],
    size: 0.27,
    connections: ['obligation'],
  },
  {
    id: 'obligation',
    label: 'Obligation Clause',
    stage: 'GRAPH NODE',
    role: '2-Hop Context',
    detail: 'Connects duties and compliance constraints surfaced during 1–2 hop traversal.',
    color: '#005C45',
    position: [1.35, -1.5, -1.9],
    size: 0.27,
    connections: ['citations'],
  },
  {
    id: 'gemini',
    label: 'Gemini + FastAPI',
    stage: '05 · SYNTHESIS',
    role: 'Answer Generation',
    detail: 'Synthesizes reranked evidence and graph context through the FastAPI backend.',
    color: '#780026',
    position: [2.75, -0.25, -0.45],
    size: 0.48,
    connections: ['citations'],
  },
  {
    id: 'citations',
    label: 'PDF Page Citations',
    stage: '05 · OUTPUT',
    role: 'Verifiable Evidence',
    detail: 'Presents inline page-level PDF citations and interactive 2D/3D graph views.',
    color: '#004231',
    position: [3.65, -0.75, 0.95],
    size: 0.4,
    connections: [],
  },
];

export const HACKATHONS: HackathonItem[] = [
  {
    title: 'Code Clash DSU Hackathon',
    date: 'April 2026',
  },
  {
    title: 'Project Viksit Bharat 2026 - National-Level Innovation Hackathon',
    subtitle: 'Frontend Arena (Unstop)',
    date: 'Aug 2026',
  },
];

export const CERTIFICATIONS: CertificationItem[] = [
  {
    id: 'git-training',
    title: 'Git Training',
    issuer: 'Simplilearn SkillUP',
    year: '2026',
    date: '25 Dec 2026',
    category: 'Development',
    fileUrl: '/assets/aistudio/git___github_certificate_d35dd57f.jpg',
    fileType: 'image',
    previewImage: '/assets/aistudio/git___github_certificate_d35dd57f.jpg',
    credentialId: '11209657',
    note: 'Online course completion certificate.',
  },
  {
    id: 'my-2027-make-it-happen',
    title: 'My 2027: Make It Happen Night',
    issuer: 'Google Student Ambassador Program',
    year: '2026',
    date: '16 Dec 2026',
    category: 'Programs & Workshops',
    fileUrl: '/assets/aistudio/Dhruv_Sharma_Certificate_d0f6edb8.pdf',
    fileType: 'pdf',
    previewImage: '/assets/aistudio/Dhruv_Sharma_Certificate_page-0001_12da8ec0.jpg',
    note: 'Product Trial exploring Gemini, Nano Banana, and Lyria.',
  },
  {
    id: 'everyday-ai-concepts',
    title: 'Everyday AI Concepts',
    issuer: 'LinkedIn Learning',
    year: '2026',
    date: '12 Nov 2026',
    category: 'AI & LLM',
    fileUrl: '/assets/aistudio/CertificateOfCompletion_Everyday_AI_Concepts__1__7a6df7c9.pdf',
    fileType: 'pdf',
    previewImage: '/assets/cert-previews/everyday_ai_concepts.jpg',
    credentialId: '7780923c0b5e3b596d98c09ea4a9201035442955d70b640e4b33828e9aa738b7',
    note: '49 minutes · AI Literacy, Artificial Intelligence (AI), Responsible AI.',
  },
  {
    id: 'generative-ai-partnership',
    title: 'Generative AI: From Prompts to Partnership',
    issuer: 'LinkedIn Learning',
    year: '2026',
    date: '08 Nov 2026',
    category: 'AI & LLM',
    fileUrl: '/assets/aistudio/CertificateOfCompletion_Generative_AI_From_Prompts_to_Partnership__1__6cdd99d1.pdf',
    fileType: 'pdf',
    previewImage: '/assets/cert-previews/generative_ai_partnership.jpg',
    credentialId: '44bc21af542730f3bc166d29d23ae14c9854224d11db7effc41e05ef609063a4',
    note: '54 minutes · AI Literacy, Artificial Intelligence (AI), Generative AI.',
  },
  {
    id: 'java-basic',
    title: 'Java (Basic)',
    issuer: 'HackerRank',
    year: '2026',
    date: '04 Nov 2026',
    category: 'Development',
    fileUrl: '/assets/aistudio/java_basic_certificate__14d23736.jpg',
    fileType: 'image',
    previewImage: '/assets/aistudio/java_basic_certificate__14d23736.jpg',
    credentialId: '0875891A0CC5',
    note: 'Passed the HackerRank Java (Basic) skill certification test.',
  },
  {
    id: 'intro-to-llms',
    title: 'Introduction to Large Language Models',
    issuer: 'Google Cloud',
    year: '2026',
    date: '03 Nov 2026',
    category: 'AI & LLM',
    fileUrl: '/assets/aistudio/LLM_google_badge_b3bfc44d.pdf',
    fileType: 'pdf',
    previewImage: '/assets/cert-previews/llm_google_badge.jpg',
    note: 'Google Cloud completion badge.',
  },
  {
    id: 'advanced-prompt-engineering',
    title: 'Advanced Prompt Engineering with ChatGPT',
    issuer: 'upGrad',
    year: '2026',
    date: '20 Jun 2026',
    category: 'AI & LLM',
    fileUrl: '/assets/aistudio/Advanced_prompt_Engineering_19691a61.pdf',
    fileType: 'pdf',
    previewImage: '/assets/cert-previews/advanced_prompt_engineering.jpg',
    credentialId: 'RINXsBTF8OLt16zf',
    note: 'Upgrad Education Private Limited.',
  },
  {
    id: 'programming-in-c',
    title: 'Programming in C',
    issuer: 'Infosys Springboard',
    year: '2026',
    date: '24 Mar 2026',
    category: 'Development',
    fileUrl: '/assets/aistudio/CPPS_COURSE_b5f47b54.pdf',
    fileType: 'pdf',
    previewImage: '/assets/cert-previews/programming_in_c.jpg',
    verifyUrl: 'https://verify.onwingspan.com',
    note: 'Course completion certificate awarded by Infosys Springboard.',
  },
  {
    id: 'symbolic-math-matlab',
    title: 'Introduction to Symbolic Math with MATLAB',
    issuer: 'MathWorks Training Services',
    year: '2026',
    date: '24 Mar 2026',
    category: 'Development',
    fileUrl: '/assets/aistudio/Matlab_10dcbe07.pdf',
    fileType: 'pdf',
    previewImage: '/assets/cert-previews/symbolic_math_matlab.jpg',
    note: 'Completed 100% of the self-paced training course.',
  },
  {
    id: 'chemtalk-dsu',
    title: 'ChemTalk and Fun Activities',
    issuer: 'DSU · ChemFun Club',
    year: '2026',
    date: '18 Feb 2026',
    category: 'Programs & Workshops',
    fileUrl: '/assets/aistudio/ChemFun_certificate_186ba4f0.jpeg',
    fileType: 'image',
    previewImage: '/assets/aistudio/ChemFun_certificate_186ba4f0.jpeg',
    note: 'Certificate for participation · School of Engineering, Dayananda Sagar University.',
  },
  {
    id: 'css-with-ai',
    title: 'CSS with AI',
    issuer: 'Unstop',
    year: '2026',
    date: '2026',
    category: 'Development',
    fileUrl: '/assets/aistudio/CSS_AI_5b456559.pdf',
    fileType: 'pdf',
    previewImage: '/assets/cert-previews/css_with_ai.jpg',
    note: 'Course completion certificate provided by Unstop.',
  },
  {
    id: 'python-fundamentals',
    title: 'Python Fundamentals',
    issuer: 'Infosys Springboard',
    year: '2025',
    date: '21 Nov 2025',
    category: 'Development',
    fileUrl: '/assets/aistudio/OOPS_certificate_faedb659.pdf',
    fileType: 'pdf',
    previewImage: '/assets/cert-previews/python_fundamentals.jpg',
    verifyUrl: 'https://verify.onwingspan.com',
    note: 'Issued 22 Nov 2025 · Infosys Springboard.',
  },
  {
    id: 'matlab-onramp',
    title: 'MATLAB Onramp',
    issuer: 'MathWorks Training Services',
    year: '2025',
    date: '23 Oct 2025',
    category: 'Development',
    fileUrl: '/assets/aistudio/MATLAB_certificate_72c6c537.pdf',
    fileType: 'pdf',
    previewImage: '/assets/cert-previews/matlab_onramp.jpg',
    note: 'Completed 100% of the self-paced training course.',
  },
  {
    id: 'gemini-masterclass',
    title: 'Gemini Masterclass: Prompt Engineering Workshop',
    issuer: 'Google Student Ambassador Program',
    year: '2025',
    date: '14 Oct 2025',
    category: 'Programs & Workshops',
    fileUrl: '/assets/aistudio/DHRUV_SHARMA_d679f011.pdf',
    fileType: 'pdf',
    previewImage: '/assets/cert-previews/gemini_masterclass.jpg',
    note: 'Prompt Engineering Workshop at Dayananda Sagar University.',
  },
];
