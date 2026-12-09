import type { Module, Track } from '@/types';
import { L, Ls } from './templates';

/**
 * The four learning paths and their modules. Module `topics` are the planned scope (kept in English technical
 * vocabulary); the lessons in ./lessons implement a first, fully interactive slice of each module.
 */
export const TRACKS: Track[] = [
  {
    id: 'little-thinkers',
    name: L('Little Thinkers', 'Little Thinkers'),
    tagline: L('খেলতে খেলতে ভাবতে শিখি', 'Think while you play'),
    ageRange: '5–7',
    ageMin: 5,
    ageMax: 7,
    grades: L('প্রাক-প্রাথমিক, নার্সারি, কেজি ও প্রাথমিকের শুরু', 'Pre-primary, Nursery, KG and early primary'),
    emoji: '🐣',
    color: 'orange',
    summary: L(
      'কিবোর্ড ছাড়াই নির্দেশ, ধারা (pattern) আর যুক্তি শেখো। বড় ছবি, সহজ কথা আর শোনার সুবিধা নিয়ে গল্প ও ছোট animation বানাও।',
      'Learn instructions, patterns and logic without typing. Big pictures, simple words and listening support help you build small stories and animations.'
    ),
    objectives: Ls(
      ['প্যাটার্ন ও ধারাবাহিকতা বোঝা', 'Understand patterns and sequences'],
      ['ধাপে ধাপে নির্দেশ অনুসরণ করা', 'Follow step-by-step instructions'],
      ['কারণ ও ফলাফল চেনা', 'Recognise cause and effect'],
      ['সহজ গল্প ও animation বানানো', 'Create simple stories and animations']
    ),
    outcome: L(
      'শিশু নির্দেশ ও ধারাবাহিকতা ব্যাখ্যা করতে পারে এবং সহজ animated গল্প ও interactive project বানাতে পারে।',
      'The child can explain basic instructions and sequences and create simple animated stories and interactive projects.'
    ),
    moduleIds: ['lt-1', 'lt-2', 'lt-3', 'lt-4', 'lt-5'],
    style: L('বড় ছবি • ছোট বাক্য • শোনার বোতাম • কম পড়া', 'Big pictures • short sentences • listen buttons • little reading'),
  },
  {
    id: 'junior-explorers',
    name: L('Junior Explorers', 'Junior Explorers'),
    tagline: L('Block দিয়ে game ও animation বানাই', 'Build games and animations with blocks'),
    ageRange: '7–9',
    ageMin: 7,
    ageMax: 9,
    grades: L('প্রাথমিক ১ম–৩য় শ্রেণি', 'Primary Classes 1–3'),
    emoji: '🧭',
    color: 'blue',
    summary: L(
      'Loop, condition, variable আর event শিখে game বানাও। ভুল (bug) খুঁজে ঠিক করার অভ্যাস গড়ো।',
      'Learn loops, conditions, variables and events, then build games. Practise finding and fixing bugs.'
    ),
    objectives: Ls(
      ['Block-ভিত্তিক coding বোঝা', 'Understand block-based coding'],
      ['Loop, event, condition ও variable ব্যবহার', 'Use loops, events, conditions and variables'],
      ['Animation ও game বানানো', 'Build animations and games'],
      ['Debugging শেখা', 'Learn debugging']
    ),
    outcome: L(
      'শিক্ষার্থী block-ভিত্তিক programming-এর মূল ধারণা বুঝে নিজের game ও animation বানাতে পারে।',
      'The student understands the core ideas of block programming and can create their own games and animations.'
    ),
    moduleIds: ['je-1', 'je-2', 'je-3', 'je-4', 'je-5'],
    style: L('Drag-and-drop • game-ভিত্তিক • ছোট challenge', 'Drag-and-drop • game-based • small challenges'),
  },
  {
    id: 'young-creators',
    name: L('Young Creators', 'Young Creators'),
    tagline: L('Algorithm থেকে ওয়েবসাইট ও Python', 'From algorithms to websites and Python'),
    ageRange: '9–12',
    ageMin: 9,
    ageMax: 12,
    grades: L('প্রাথমিক ৪র্থ–৫ম ও জুনিয়র সেকেন্ডারির শুরু', 'Primary Classes 4–5 and junior-secondary entry'),
    emoji: '🎨',
    color: 'purple',
    summary: L(
      'Flowchart ও pseudocode দিয়ে চিন্তা করো, তারপর HTML, CSS ও Python-এ নিজের project বানাও।',
      'Think with flowcharts and pseudocode, then build your own projects with HTML, CSS and Python.'
    ),
    objectives: Ls(
      ['Algorithm ও pseudocode বোঝা', 'Understand algorithms and pseudocode'],
      ['HTML ও CSS দিয়ে ওয়েবপেজ বানানো', 'Build web pages with HTML and CSS'],
      ['সহজ Python প্রোগ্রাম লেখা', 'Write simple Python programs'],
      ['স্বাধীনভাবে ছোট project সম্পন্ন করা', 'Complete small projects independently']
    ),
    outcome: L(
      'শিক্ষার্থী নিজে Scratch project বানাতে, প্রাথমিক HTML/CSS বুঝতে এবং সহজ Python প্রোগ্রাম লিখতে পারে।',
      'The student can create independent Scratch-style projects, understand basic HTML/CSS and write simple Python programs.'
    ),
    moduleIds: ['yc-1', 'yc-2', 'yc-3', 'yc-4', 'yc-5', 'yc-6'],
    style: L('Code editor • live preview • project-ভিত্তিক', 'Code editor • live preview • project-based'),
  },
  {
    id: 'future-innovators',
    name: L('Future Innovators', 'Future Innovators'),
    tagline: L('Programming, web, AI ও security — বাস্তব দক্ষতা', 'Programming, web, AI and security — real skills'),
    ageRange: '12–16',
    ageMin: 12,
    ageMax: 16,
    grades: L('ষষ্ঠ–দশম শ্রেণি', 'Classes 6–10'),
    emoji: '🚀',
    color: 'indigo',
    summary: L(
      'Computer science-এর ভিত্তি, Python, web, AI literacy, cybersecurity, SQL ও robotics simulation — সব নিজের হাতে চালিয়ে শেখো এবং portfolio বানাও।',
      'Computer science foundations, Python, web, AI literacy, cybersecurity, SQL and robotics simulations — learn by running real code and build a portfolio.'
    ),
    objectives: Ls(
      ['বাস্তব programming ও web development', 'Real programming and web development'],
      ['AI কীভাবে কাজ করে তা simulation-এ বোঝা', 'See how AI works through simulations'],
      ['নিরাপদ ডিজিটাল নাগরিক হওয়া', 'Be a safe digital citizen'],
      ['Project-এর portfolio তৈরি', 'Build a portfolio of projects']
    ),
    outcome: L(
      'শিক্ষার্থীর programming, web, AI, data, cybersecurity ও computational thinking-এ বাস্তব ধারণা থাকে এবং শেষে একটি project portfolio থাকে।',
      'The student has practical understanding of programming, web, AI, data, cybersecurity and computational thinking, and finishes with a portfolio of projects.'
    ),
    moduleIds: ['fi-1', 'fi-2', 'fi-3', 'fi-4', 'fi-5', 'fi-6', 'fi-7', 'fi-8', 'fi-9'],
    style: L('সত্যিকারের code • simulation • project portfolio', 'Real code • simulations • project portfolio'),
  },
];

const m = (id: string, trackId: Module['trackId'], bn: string, en: string, difficulty: Module['difficulty'], topics: string[], outcomes: [string, string][], comingSoon?: boolean): Module => ({
  id, trackId, title: L(bn, en), difficulty, topics, outcomes: outcomes.map(([a, b]) => L(a, b)), comingSoon,
});

export const MODULES: Module[] = [
  /* ---------------- Little Thinkers ---------------- */
  m('lt-1', 'little-thinkers', 'কম্পিউটারের সাথে পরিচয়', 'Meet the Computer', 'easy',
    ['What is a computer?', 'Computer, tablet and smartphone', 'Input and output', 'Mouse, keyboard and touchscreen', 'Hardware and software', 'Safe technology habits'],
    [['কম্পিউটার ও ডিভাইস চিনতে পারা', 'Recognise computers and devices'], ['Input ও output আলাদা করা', 'Tell input from output'], ['নিরাপদ ব্যবহারের অভ্যাস', 'Use technology safely']]),
  m('lt-2', 'little-thinkers', 'Programmer-এর মতো ভাবি', 'Think Like a Programmer', 'easy',
    ['Following instructions', 'Left, right, forward and backward', 'Step-by-step instructions', 'Ordering activities', 'Pattern recognition', 'Finding the missing step', 'Cause and effect'],
    [['ধাপগুলো ঠিক ক্রমে সাজানো', 'Put steps in the right order'], ['ডান-বাম-সামনে-পেছন বোঝা', 'Understand left, right, forward, backward'], ['প্যাটার্ন ও হারানো ধাপ খোঁজা', 'Find patterns and missing steps']]),
  m('lt-3', 'little-thinkers', 'Unplugged Coding', 'Unplugged Coding', 'easy',
    ['Human robot activity', 'Draw a path using instructions', 'Guide a character through a maze', 'Arrange instruction cards', 'Identify incorrect instructions', 'Repeat actions using simple patterns'],
    [['Robot-কে নির্দেশ দিয়ে পথ দেখানো', 'Guide a robot with instructions'], ['ভুল নির্দেশ ধরা', 'Spot a wrong instruction'], ['Repeat দিয়ে সংক্ষেপে বলা', 'Say it shorter with repeat']]),
  m('lt-4', 'little-thinkers', 'ScratchJr পরিচিতি', 'Introduction to ScratchJr', 'easy',
    ['Characters and backgrounds', 'Motion blocks', 'Start and stop', 'Sequence blocks', 'Sound and speech', 'Simple animation', 'Interactive storytelling'],
    [['Character ও motion block বোঝা', 'Understand characters and motion blocks'], ['ছোট গল্পের ধাপ সাজানো', 'Plan a short story in steps']]),
  m('lt-5', 'little-thinkers', 'প্রথম ছোট Project', 'First Mini Projects', 'easy',
    ['My First Story', 'Make a Character Walk', 'Dancing Character', 'Animal Story', 'Traffic Light Animation', 'My First Interactive Game'],
    [['নিজের প্রথম গল্প/animation বানানো', 'Make your first story or animation']]),

  /* ---------------- Junior Explorers ---------------- */
  m('je-1', 'junior-explorers', 'Computational Thinking', 'Computational Thinking', 'easy',
    ['Decomposition', 'Pattern recognition', 'Abstraction', 'Algorithms', 'Sequence', 'Logical instructions'],
    [['বড় সমস্যাকে ছোট ভাগ করা', 'Break a big problem into parts'], ['প্যাটার্ন ও abstraction বোঝা', 'See patterns and abstraction']]),
  m('je-2', 'junior-explorers', 'Scratch পরিচিতি', 'Introduction to Scratch', 'easy',
    ['Scratch interface', 'Sprites', 'Stage and backgrounds', 'Motion blocks', 'Looks blocks', 'Sound blocks', 'Events', 'Coordinates', 'Starting and stopping a project'],
    [['Sprite, stage ও coordinates বোঝা', 'Understand sprites, the stage and coordinates'], ['Event দিয়ে project চালু করা', 'Start a project with events']]),
  m('je-3', 'junior-explorers', 'Programming Logic', 'Programming Logic', 'medium',
    ['Sequence', 'Repeat loops', 'Forever loops', 'If conditions', 'If/else', 'Events and broadcasting', 'Variables', 'Operators', 'Random numbers'],
    [['Loop ও condition ব্যবহার', 'Use loops and conditions'], ['Variable ও random সংখ্যা বোঝা', 'Understand variables and random numbers'], ['Event ও broadcast বোঝা', 'Understand events and broadcast']]),
  m('je-4', 'junior-explorers', 'Game Development', 'Game Development', 'medium',
    ['Keyboard-controlled characters', 'Score systems', 'Timer', 'Collision detection', 'Game levels', 'Winning and losing conditions', 'Simple game physics'],
    [['Score ও collision-ওয়ালা game পরিকল্পনা', 'Plan a game with score and collision'], ['জেতা-হারার শর্ত লেখা', 'Write winning and losing rules']]),
  m('je-5', 'junior-explorers', 'Debugging ও সৃজনশীলতা', 'Debugging and Creativity', 'medium',
    ['Find the bug', 'Fix incorrect instructions', 'Improve game performance', 'Add sound effects', 'Customize characters', 'Improve game design'],
    [['Bug খুঁজে ঠিক করা', 'Find and fix bugs'], ['Game আরও ভালো করার ধারণা', 'Improve a game design']]),

  /* ---------------- Young Creators ---------------- */
  m('yc-1', 'young-creators', 'Advanced Computational Thinking', 'Advanced Computational Thinking', 'medium',
    ['Problem decomposition', 'Algorithms', 'Flowcharts', 'Pseudocode', 'Logical operators', 'Nested conditions', 'Nested loops', 'Debugging strategies', 'Basic computational efficiency'],
    [['Flowchart ও pseudocode পড়া ও লেখা', 'Read and write flowcharts and pseudocode'], ['Nested loop ও condition বোঝা', 'Understand nested loops and conditions']]),
  m('yc-2', 'young-creators', 'Advanced Scratch', 'Advanced Scratch Programming', 'medium',
    ['Advanced variables', 'Lists', 'Cloning', 'Broadcast messages', 'Custom blocks', 'Multiple sprites', 'Game state', 'Advanced collision detection', 'Interactive simulations'],
    [['List ও clone-এর ধারণা', 'Grasp lists and clones'], ['Custom block দিয়ে code ছোট করা', 'Shorten code with custom blocks']]),
  m('yc-3', 'young-creators', 'HTML মৌলিক', 'HTML Fundamentals', 'easy',
    ['What is a website?', 'How websites work', 'HTML document structure', 'Headings and paragraphs', 'Images', 'Links', 'Lists', 'Tables', 'Forms', 'Semantic HTML'],
    [['HTML দিয়ে ওয়েবপেজ গঠন করা', 'Structure a web page with HTML'], ['Heading, list, link ও form ব্যবহার', 'Use headings, lists, links and forms']]),
  m('yc-4', 'young-creators', 'CSS মৌলিক', 'CSS Fundamentals', 'easy',
    ['Colors', 'Backgrounds', 'Fonts', 'Borders', 'Spacing', 'Box model', 'Layout', 'Flexbox introduction', 'Responsive design fundamentals'],
    [['CSS দিয়ে রং, ফন্ট ও spacing ঠিক করা', 'Style colours, fonts and spacing'], ['Box model ও Flexbox-এর ধারণা', 'Understand the box model and Flexbox']]),
  m('yc-5', 'young-creators', 'Python পরিচিতি', 'Python Introduction', 'medium',
    ['What is Python?', 'print()', 'Variables', 'Data types', 'Input and output', 'Operators', 'Conditions', 'Loops', 'Functions', 'Lists', 'Simple problem-solving'],
    [['সহজ Python প্রোগ্রাম লিখে চালানো', 'Write and run simple Python programs'], ['Condition, loop, function ও list ব্যবহার', 'Use conditions, loops, functions and lists']]),
  m('yc-6', 'young-creators', 'সৃজনশীল Project', 'Creative Projects', 'medium',
    ['Personal Profile Website', 'Digital Birthday Card', 'Interactive Quiz', 'Calculator', 'Python Number Guessing Game', 'Turtle Drawing', 'Story Generator', 'Simple School Information Website'],
    [['নিজের project পরিকল্পনা ও সম্পন্ন করা', 'Plan and finish your own project']]),

  /* ---------------- Future Innovators ---------------- */
  m('fi-1', 'future-innovators', 'Computer Science Fundamentals', 'Computer Science Fundamentals', 'medium',
    ['Computer systems', 'Hardware and software', 'Operating systems', 'Binary numbers', 'Data representation', 'Internet fundamentals', 'Client and server concepts', 'Problem-solving methodology', 'Algorithms', 'Flowcharts', 'Pseudocode', 'Debugging'],
    [['Binary সংখ্যা পড়া ও লেখা', 'Read and write binary numbers'], ['Client-server model ব্যাখ্যা করা', 'Explain the client-server model']]),
  m('fi-2', 'future-innovators', 'Python — Beginner', 'Python Programming — Beginner', 'medium',
    ['Variables and data types', 'Input and output', 'Type conversion', 'Arithmetic, comparison and logical operators', 'Conditional statements', 'For loops', 'While loops', 'Break and continue', 'Functions', 'Strings', 'Lists', 'Tuples', 'Dictionaries', 'Sets', 'Basic error handling'],
    [['Input/type conversion সহ প্রোগ্রাম লেখা', 'Write programs with input and type conversion'], ['List ও dictionary ব্যবহার', 'Use lists and dictionaries']]),
  m('fi-3', 'future-innovators', 'Python — Intermediate', 'Python Programming — Intermediate', 'advanced',
    ['Modular programming', 'File handling', 'Exception handling', 'Nested data structures', 'Basic recursion', 'Object-oriented programming introduction', 'Classes and objects', 'Basic algorithms', 'Searching', 'Sorting', 'Time complexity introduction'],
    [['Searching ও sorting algorithm বোঝা', 'Understand searching and sorting algorithms']]),
  m('fi-4', 'future-innovators', 'Web Development', 'Web Development', 'medium',
    ['Semantic HTML', 'Forms and tables', 'Accessibility', 'CSS selectors and box model', 'Flexbox and Grid', 'Responsive design', 'Transitions and animations', 'JavaScript variables, functions, arrays, objects', 'DOM manipulation and events', 'Form validation', 'LocalStorage', 'Basic API concepts'],
    [['Responsive layout বানানো', 'Build a responsive layout'], ['JavaScript দিয়ে page interactive করা', 'Make a page interactive with JavaScript']]),
  m('fi-5', 'future-innovators', 'AI ও Machine Learning Literacy', 'AI and Machine Learning Literacy', 'medium',
    ['What is AI?', 'AI vs traditional programming', 'Machine learning', 'Training data, labels and features', 'Classification', 'Image and speech recognition concepts', 'Recommendation systems', 'Generative AI and LLMs', 'Prompt engineering fundamentals', 'Hallucinations and limitations', 'Bias and fairness', 'Responsible AI use'],
    [['Training data কীভাবে prediction বদলায় তা দেখা', 'See how training data changes predictions'], ['AI-এর সীমাবদ্ধতা ও পক্ষপাত বোঝা', 'Understand AI limits and bias']]),
  m('fi-6', 'future-innovators', 'Cybersecurity ও Digital Citizenship', 'Cybersecurity and Digital Citizenship', 'easy',
    ['Strong passwords', 'Phishing awareness', 'Safe browsing', 'Personal information protection', 'Digital footprints', 'Online privacy', 'Cyberbullying awareness', 'Safe downloads', 'Two-factor authentication', 'Responsible technology use'],
    [['Phishing ও দুর্বল password চেনা', 'Spot phishing and weak passwords'], ['নিরাপদ সিদ্ধান্ত নেওয়া', 'Make safe decisions online']]),
  m('fi-7', 'future-innovators', 'Data ও Database', 'Data and Database Fundamentals', 'medium',
    ['What is data?', 'Structured and unstructured data', 'Tables, rows and columns', 'Primary key', 'SELECT', 'WHERE', 'ORDER BY', 'INSERT', 'UPDATE', 'DELETE', 'Basic data visualization'],
    [['SELECT, WHERE ও ORDER BY লেখা', 'Write SELECT, WHERE and ORDER BY queries']]),
  m('fi-8', 'future-innovators', 'Robotics ও IoT', 'Robotics and IoT Concepts', 'medium',
    ['What is robotics?', 'Sensors and actuators', 'Input and output', 'Conditional behavior', 'Smart home concepts', 'IoT architecture', 'Traffic light simulation', 'Obstacle detection simulation', 'Automated plant watering simulation'],
    [['Sensor-ভিত্তিক নিয়ম (rule) লেখা', 'Write sensor-based rules']]),
  m('fi-9', 'future-innovators', 'Project ও Portfolio', 'Project Development and Portfolio', 'advanced',
    ['Personal Portfolio Website', 'School Management Mini Website', 'Online Quiz Application', 'Expense Tracker', 'Weather Dashboard (sample data)', 'Python Calculator', 'Number Guessing Game', 'Student Result Calculator', 'Simple Data Analysis Project', 'AI Image Classification Demonstration', 'Smart Traffic Light Simulation', 'Cybersecurity Awareness Quiz'],
    [['প্রতিটি ক্ষেত্র থেকে অন্তত একটি project সম্পন্ন করা', 'Finish at least one project from each area']], true),
];
