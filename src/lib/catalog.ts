export type Subject = {
  slug: string;
  name: string;
  description: string;
  image: string;
  color: string;
  icon: string;
};

export type Lesson = {
  id: string;
  title: string;
  duration: string;
  description: string;
  takeaways: string[];
  video?: { source: string; captions: string };
  /** Extra study files attached by an admin. */
  files?: { name: string; url: string }[];
};

export type CourseSection = {
  title: string;
  lessons: Lesson[];
};

export type Course = {
  slug: string;
  subjectSlug: string;
  title: string;
  description: string;
  cover: string;
  rating: number;
  reviews: string;
  duration: string;
  lessonCount: number;
  price: number;
  sections: CourseSection[];
  outcomes: string[];
  instructor: string;
};

export const subjects: Subject[] = [
  { slug: "ielts", name: "IELTS", description: "Comprehensive IELTS preparation for Listening, Reading, Writing and Speaking", image: "/home/ielts.jpg", color: "#fdf0f5", icon: "ielts" },
  { slug: "pte", name: "PTE", description: "Comprehensive PTE Academic preparation for Speaking, Writing, Reading and Listening", image: "/home/ielts.jpg", color: "#fdf0f5", icon: "pte" },
  { slug: "hsc", name: "HSC", description: "Comprehensive HSC preparation in Mathematics, Physics, Chemistry, Biology, English and more", image: "/home/hsc.jpg", color: "#e1f5fc", icon: "hsc" },
  { slug: "mathematics", name: "University STEM", description: "University-level courses in Calculus, Algebra, Statistics, Discrete Mathematics and Linear Algebra", image: "/home/mathematics.jpg", color: "#e5f8f3", icon: "mathematics" },
  { slug: "robotics", name: "AI & Robotics", description: "Explore Artificial Intelligence, Programming, Robotics and Computer Science", image: "/home/robotics.jpg", color: "#f0ebfd", icon: "robotics" },
  { slug: "business", name: "AI for Business", description: "Explore AI tools, business automation and data-driven decision-making", image: "/home/robotics.jpg", color: "#e8f0fe", icon: "business" },
  { slug: "engineering", name: "Engineering & Technology", description: "Practical courses in CCTV, alarm systems, intercom systems and smart home automation", image: "/catalog/engineering-short-courses-neon.png", color: "#1887ec", icon: "engineering" },
  { slug: "citizenship", name: "Australian Citizenship", description: "Comprehensive preparation for the Australian citizenship test, covering Australian values, history, government and laws", image: "/home/citizenship.jpg", color: "#fdf8e7", icon: "citizenship" },
];

/** Short line shown under each course cover, so cards in different categories do not all say the same thing. */
export const subjectTaglines: Record<string, string> = {
  ielts: "Individual Course",
  pte: "Individual Course",
  hsc: "Built for Your HSC Goals",
  mathematics: "Build Strong Foundations",
  robotics: "Learn by Building",
  business: "Put AI to Work",
  engineering: "Practical, Real-World Skills",
  citizenship: "Complete at Your Own Pace",
};

function lesson(id: string, title: string, duration: string, description: string, takeaways: string[]): Lesson {
  return { id, title, duration, description, takeaways };
}

const aiSections: CourseSection[] = [
  {
    title: "Getting Started",
    lessons: [
      lesson("introduction", "Introduction to AI & ML", "8:20", "Artificial intelligence describes systems that perform tasks such as classifying images or planning routes. Machine learning is one way to build those systems: a model learns patterns from examples and applies them to new inputs.", ["Explain how AI, machine learning and deep learning relate", "Recognise a real-world application", "Identify the input and output of a simple model"]),
      lesson("what-is-machine-learning", "What is Machine Learning?", "16:25", "A model can learn to identify spam by comparing example messages with their labels. After training, evaluate it on messages it has never seen before.", ["Describe a feature and a label", "Separate training examples from test examples"]),
      lesson("types-of-machine-learning", "Types of Machine Learning", "15:05", "Compare supervised learning with labelled examples, unsupervised learning with unlabelled data, and reinforcement learning with feedback from actions.", ["Match a task to a learning approach", "Distinguish labels from rewards"]),
      lesson("setup", "Setting Up Your Environment", "15:10", "Set up a Python environment, start a notebook and inspect a small dataset before training a model.", ["Check the shape of a dataset", "Run a reproducible notebook"]),
    ],
  },
  {
    title: "Neural Networks",
    lessons: [
      lesson("neural-networks", "Introduction to Neural Networks", "55:00", "A neural network combines weighted inputs across layers to transform raw features into useful predictions.", ["Identify input, hidden and output layers", "Explain the role of a weight"]),
      lesson("neurons-and-layers", "Understanding Neurons and Layers", "60:00", "Follow a single input through two layers and see how each layer builds on the previous representation.", ["Trace a forward pass", "Distinguish weights from biases"]),
      lesson("training-neural-networks", "Training Neural Networks", "85:00", "A loss function measures prediction error. Gradient-based training adjusts the weights to reduce that error.", ["Describe the loss function", "Explain what a learning rate controls"]),
      lesson("activation-functions", "Activation Functions", "75:00", "Activation functions let layers model nonlinear relationships. Compare when ReLU and sigmoid are useful.", ["Describe why nonlinearity matters", "Choose an activation for a simple task"]),
    ],
  },
  {
    title: "Machine Learning Models",
    lessons: [
      lesson("supervised-learning", "Supervised Learning", "45:00", "Train a model to predict labelled outcomes. Compare classification and regression with examples.", ["Choose between classification and regression", "Explain why evaluation uses held-out data"]),
      lesson("unsupervised-learning", "Unsupervised Learning", "50:00", "Explore how clustering groups similar observations without target labels.", ["Describe a clustering use case", "Explain how feature scales affect similarity"]),
      lesson("model-evaluation", "Model Training and Evaluation", "57:00", "Use validation data to select a model and a test set to estimate its performance on new examples.", ["Recognise overfitting", "Choose a metric that fits the task"]),
      lesson("applications", "Real-World AI Applications", "48:00", "Review a practical workflow for building and monitoring an AI feature from problem definition through deployment.", ["Define a measurable success criterion", "Identify risks from biased training data"]),
    ],
  },
];

const flagship: Course = {
  slug: "introduction-to-ai-and-ml",
  subjectSlug: "robotics",
  title: "Introduction to Artificial Intelligence & ML",
  description: "Learn the fundamentals of AI, neural networks and machine learning. Explore key algorithms, train simple models and apply them to real-world problems.",
  cover: "/catalog/ai-network.jpg",
  rating: 4.9,
  reviews: "1.2k",
  duration: "8h 50m",
  lessonCount: 12,
  price: 149,
  sections: aiSections,
  outcomes: [
    "Understand the basics of AI and machine learning",
    "Explore key algorithms and concepts",
    "Learn how neural networks work",
    "Work with real datasets and visualisation",
    "Build simple ML models from scratch",
    "Apply ML to real-world problems",
  ],
  instructor: "Dr. Alex Carter",
};

type Sample = Omit<Course, "duration" | "lessonCount" | "sections" | "outcomes" | "instructor"> & {
  topic: string;
};

function sampleCourse({ topic, ...sample }: Sample): Course {
  return {
    ...sample,
    duration: "10m",
    lessonCount: 1,
    instructor: "SI Tutor Team",
    outcomes: [topic],
    sections: [{ title: "Getting Started", lessons: [
      lesson("introduction", "Introduction", "10:00", sample.description, [topic]),
    ] }],
  };
}

export const courses: Course[] = [
  flagship,
  sampleCourse({ slug: "robotics-101", subjectSlug: "robotics", title: "Robotics 101: Building Your First Autonomous Car", description: "Explore how sensors, microcontrollers and motors work together in a small autonomous vehicle.", cover: "/catalog/robotics-board.jpg", rating: 4.7, reviews: "850", price: 199, topic: "Connect sensor readings to steering and motor control" }),
  sampleCourse({ slug: "python-for-beginners", subjectSlug: "robotics", title: "Python for Beginners: From Scripting to Apps", description: "Start with Python variables, functions and loops, then put them together in a small script.", cover: "/catalog/python-code.jpg", rating: 5, reviews: "2.4k", price: 99, topic: "Write a reusable function and call it from a script" }),
  sampleCourse({ slug: "internet-of-things", subjectSlug: "robotics", title: "Internet of Things (IoT) Masterclass", description: "Follow a reading from a connected sensor through an embedded device to a dashboard.", cover: "/catalog/internet-of-things.jpg", rating: 4.8, reviews: "340", price: 149, topic: "Trace how sensor data moves across an IoT system" }),
  sampleCourse({ slug: "cybersecurity-essentials", subjectSlug: "robotics", title: "Cybersecurity Essentials for Robotics", description: "Identify common entry points in networked robots and examine how authentication helps protect them.", cover: "/catalog/cybersecurity.jpg", rating: 4.9, reviews: "512", price: 149, topic: "Identify where a robot system needs access controls" }),
  sampleCourse({ slug: "ethics-in-ai", subjectSlug: "robotics", title: "Ethics in Artificial Intelligence", description: "Consider how training data, deployment choices and feedback shape the effects of an AI system.", cover: "/catalog/ai-ethics.jpg", rating: 5, reviews: "120", price: 99, topic: "Recognise a potential fairness issue in a model" }),
  sampleCourse({ slug: "advanced-linear-algebra", subjectSlug: "robotics", title: "Advanced Linear Algebra for Engineers", description: "Work through how matrices and vectors represent transformations in engineering.", cover: "/catalog/linear-algebra.jpg", rating: 4, reviews: "92", price: 129, topic: "Use a matrix to represent a transformation" }),
  sampleCourse({ slug: "control-systems", subjectSlug: "robotics", title: "Control Systems & Mechatronics", description: "Explore how a feedback loop helps a machine track a target position or speed.", cover: "/catalog/control-systems.jpg", rating: 4.9, reviews: "430", price: 199, topic: "Identify the set point, sensor and controller in a feedback loop" }),
  sampleCourse({ slug: "vr-and-ar", subjectSlug: "robotics", title: "Introduction to VR & AR Technology", description: "Compare immersive virtual environments with digital objects placed into a view of the real world.", cover: "/catalog/virtual-reality.jpg", rating: 4.6, reviews: "210", price: 129, topic: "Explain the role of tracking in VR and AR" }),
  sampleCourse({ slug: "cctv-security-camera", subjectSlug: "engineering", title: "CCTV Security Camera Systems", description: "Learn camera placement, recording basics and safe installation practices for a small monitoring setup.", cover: "/catalog/cctv-security-camera-cover-v3.webp", rating: 0, reviews: "0", price: 99, topic: "Plan camera coverage for a small property" }),
  sampleCourse({ slug: "alarm-system", subjectSlug: "engineering", title: "Alarm Systems", description: "Explore sensors, control panels and alert workflows in a practical alarm installation.", cover: "/catalog/alarm-system-cover.png", rating: 0, reviews: "0", price: 99, topic: "Map sensors to zones and test an alert flow" }),
  sampleCourse({ slug: "intercom-system", subjectSlug: "engineering", title: "Intercom Systems", description: "Understand video intercom components, wiring concepts and visitor communication workflows.", cover: "/catalog/intercom-system-cover.png", rating: 0, reviews: "0", price: 99, topic: "Identify the parts of a basic video intercom setup" }),
  sampleCourse({ slug: "smart-home-automation", subjectSlug: "engineering", title: "Smart Home Automation", description: "Connect smart devices, design simple routines and consider reliability and privacy at home.", cover: "/catalog/smart-home-automation-cover.png", rating: 0, reviews: "0", price: 99, topic: "Design a simple sensor-triggered home routine" }),
  sampleCourse({ slug: "hsc-mathematics", subjectSlug: "hsc", title: "HSC Mathematics Advanced", description: "Review function notation, interpret graphs and connect their shapes to equations.", cover: "/catalog/hsc-math-1.jpg", rating: 4.9, reviews: "48", price: 79, topic: "Connect the roots of a quadratic to its graph" }),
  sampleCourse({ slug: "university-calculus", subjectSlug: "mathematics", title: "University Calculus Essentials", description: "Explore derivatives as rates of change and interpret them on a graph.", cover: "/catalog/university-stem/university-calculus-essentials.jpeg", rating: 4.9, reviews: "24", price: 99, topic: "Interpret the sign of a derivative on an interval" }),
  sampleCourse({ slug: "citizenship-preparation", subjectSlug: "citizenship", title: "Australian Citizenship Test Preparation", description: "Organise your study around government, rights and responsibilities, and Australian values.", cover: "/home/citizenship.jpg", rating: 4.8, reviews: "31", price: 29, topic: "Distinguish study topics and identify areas for review" }),
  sampleCourse({ slug: "hsc-physics", subjectSlug: "hsc", title: "HSC Physics", description: "Study motion, forces and energy with worked examples.", cover: "/catalog/hsc-physics-1.jpg", rating: 0, reviews: "0", price: 79, topic: "Apply Newton’s laws to a simple motion problem" }),
  sampleCourse({ slug: "hsc-chemistry", subjectSlug: "hsc", title: "HSC Chemistry", description: "Explore chemical reactions, equilibrium and quantitative chemistry.", cover: "/catalog/hsc-chemistry-1.jpg", rating: 0, reviews: "0", price: 79, topic: "Balance an equation and calculate reaction quantities" }),
  sampleCourse({ slug: "hsc-biology", subjectSlug: "hsc", title: "HSC Biology", description: "Explore cells, inheritance and the way living systems respond to change.", cover: "/catalog/hsc-biology-1.jpg", rating: 0, reviews: "0", price: 79, topic: "Explain how genetic information passes between generations" }),
  sampleCourse({ slug: "hsc-english-standard", subjectSlug: "hsc", title: "HSC English Standard", description: "Develop close reading and evidence-based writing for text analysis.", cover: "/catalog/CoursesList/HSC/IMG-20261226-WA0005.jpg", rating: 0, reviews: "0", price: 79, topic: "Build a claim using evidence from a text" }),
  sampleCourse({ slug: "hsc-english-advanced", subjectSlug: "hsc", title: "HSC English Advanced", description: "Analyse texts in depth and write sophisticated, well-argued responses.", cover: "/catalog/CoursesList/HSC/IMG-20261226-WA0008.jpg", rating: 0, reviews: "0", price: 79, topic: "Develop a sustained argument across a set of texts" }),
  sampleCourse({ slug: "hsc-mathematics-standard-2", subjectSlug: "hsc", title: "HSC Mathematics Standard 2", description: "Build confidence with algebra, measurement, financial maths and statistics.", cover: "/catalog/CoursesList/HSC/IMG-20261226-WA0007.jpg", rating: 0, reviews: "0", price: 79, topic: "Apply formulas to everyday measurement and finance problems" }),
  sampleCourse({ slug: "hsc-business-studies", subjectSlug: "hsc", title: "HSC Business Studies", description: "Explore business operations, marketing, finance and human resources.", cover: "/catalog/CoursesList/HSC/IMG-20261226-WA0006.jpg", rating: 0, reviews: "0", price: 79, topic: "Explain how businesses plan, market and manage people" }),
  sampleCourse({ slug: "ielts-listening", subjectSlug: "ielts", title: "IELTS Listening", description: "Practise identifying key information in conversations and short talks.", cover: "/catalog/ielts-listening-course-card.jpeg", rating: 0, reviews: "0", price: 59, topic: "Predict the type of answer before listening" }),
  sampleCourse({ slug: "ielts-reading", subjectSlug: "ielts", title: "IELTS Reading", description: "Practise skimming, scanning and locating evidence in passages.", cover: "/catalog/ielts-reading-course-card.jpeg", rating: 0, reviews: "0", price: 59, topic: "Identify evidence for an answer in a passage" }),
  sampleCourse({ slug: "ielts-writing", subjectSlug: "ielts", title: "IELTS Writing", description: "Learn to structure a response with clear points and examples.", cover: "/catalog/ielts-writing-course-card.jpeg", rating: 0, reviews: "0", price: 59, topic: "Plan a coherent response to a writing prompt" }),
  sampleCourse({ slug: "ielts-speaking", subjectSlug: "ielts", title: "IELTS Speaking", description: "Practise answering a question with a clear point, a reason and a short example.", cover: "/catalog/ielts-speaking-course-card.jpeg", rating: 4.8, reviews: "36", price: 59, topic: "Develop an answer using a specific example" }),
  sampleCourse({ slug: "ai-for-business", subjectSlug: "business", title: "AI for Business", description: "Apply AI tools to marketing, operations and decision-making in a small business.", cover: "/catalog/ai-ethics.jpg", rating: 0, reviews: "0", price: 199, topic: "Identify a business task that AI can improve" }),
  sampleCourse({ slug: "pte-listening", subjectSlug: "pte", title: "PTE Listening", description: "Practise the PTE listening task types, from summarising spoken text to highlighting incorrect words.", cover: "/catalog/pte-listen-1.jpg", rating: 0, reviews: "0", price: 59, topic: "Recognise each PTE listening task type and its scoring focus" }),
  sampleCourse({ slug: "pte-reading", subjectSlug: "pte", title: "PTE Reading", description: "Practise PTE reading tasks such as fill in the blanks and re-order paragraphs.", cover: "/catalog/pte-reading-1.jpg", rating: 0, reviews: "0", price: 59, topic: "Use context clues to complete and order a passage" }),
  sampleCourse({ slug: "pte-writing", subjectSlug: "pte", title: "PTE Writing", description: "Learn to summarise a text and structure a PTE essay with clear points and examples.", cover: "/catalog/pte-writing-1.jpg", rating: 0, reviews: "0", price: 59, topic: "Plan a coherent PTE essay and a one-sentence summary" }),
  sampleCourse({ slug: "pte-speaking", subjectSlug: "pte", title: "PTE Speaking", description: "Practise read aloud, repeat sentence, describe image and retell lecture.", cover: "/catalog/pte-speaking-1.jpg", rating: 0, reviews: "0", price: 59, topic: "Deliver a fluent response to a describe image task" }),
  sampleCourse({ slug: "linear-algebra", subjectSlug: "mathematics", title: "Linear Algebra Essentials", description: "Explore vectors, matrices and systems of equations.", cover: "/catalog/university-stem/university-linear-algebra-essentials.jpeg", rating: 0, reviews: "0", price: 99, topic: "Represent a linear system using a matrix" }),
  sampleCourse({ slug: "statistics", subjectSlug: "mathematics", title: "Probability & Statistics", description: "Learn probability, summarise data and interpret variability.", cover: "/catalog/university-stem/university-probability-statistics-essentials.jpeg", rating: 0, reviews: "0", price: 99, topic: "Compare distributions using centre and spread, and calculate simple probabilities" }),
  sampleCourse({ slug: "discrete-mathematics", subjectSlug: "mathematics", title: "Discrete Mathematics", description: "Study sets, logic and basic graph theory.", cover: "/catalog/university-stem/university-discrete-mathematics-essentials.jpeg", rating: 0, reviews: "0", price: 99, topic: "Represent a relationship as a graph" }),
  sampleCourse({ slug: "university-mathematics-fundamentals", subjectSlug: "mathematics", title: "University Mathematics Fundamentals", description: "Revise the core algebra, functions and proof skills you need for first-year university mathematics.", cover: "/catalog/university-stem/university-mathematics-essentials.jpeg", rating: 0, reviews: "0", price: 99, topic: "Manipulate functions and write a short proof" }),
  sampleCourse({ slug: "engineering-mathematics", subjectSlug: "mathematics", title: "Engineering Mathematics", description: "Apply calculus, differential equations and linear algebra to engineering problems.", cover: "/catalog/university-stem/engineering-mathematics-essentials.jpeg", rating: 0, reviews: "0", price: 99, topic: "Model a simple engineering system with a differential equation" }),
];

export function getSubject(slug: string) {
  return subjects.find((subject) => subject.slug === slug);
}

export function getCourse(slug: string) {
  return courses.find((course) => course.slug === slug);
}

export function getCoursesBySubject(slug: string) {
  return courses.filter((course) => course.subjectSlug === slug);
}


export function formatCoursePrice(price: number) {
  return new Intl.NumberFormat("en-AU", { style: "currency", currency: "AUD", maximumFractionDigits: 0 }).format(price) + " AUD";
}
