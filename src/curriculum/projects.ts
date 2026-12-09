import type { Project } from '@/types';
import { L, Ls } from './templates';

/**
 * Open-ended creative projects for the Project Gallery. Each one opens a playground with a starter, can be saved
 * locally, exported as a file and "marked done" by the student (web/python projects also run simple checks).
 */
export const PROJECTS: Project[] = [
  {
    id: 'p-profile', trackId: 'young-creators', env: 'web', skills: ['html', 'css'], tags: ['web'],
    title: L('Personal Profile Website', 'Personal Profile Website'),
    brief: L('নিজের নাম, বয়স, শখ ও প্রিয় রং নিয়ে একটি প্রোফাইল পাতা। (ঠিকানা, ফোন নম্বর বা স্কুলের নাম লিখো না।)', 'A profile page with your name, age, hobbies and favourite colour. (Do not add your address, phone number or school name.)'),
    steps: Ls(['<h1>-এ নিজের নাম লেখো।', 'Put your name in <h1>.'], ['<ul> দিয়ে ৩টি শখ লেখো।', 'List 3 hobbies with <ul>.'], ['CSS দিয়ে রং ও ফন্ট দাও।', 'Add colours and fonts with CSS.']),
    starter: { html: '<h1>Hi, I am …</h1>\n<p>About me:</p>\n<ul>\n  <li>Hobby 1</li>\n</ul>', css: 'body { font-family: sans-serif; padding: 16px; }\nh1 { color: #4f46e5; }' },
    checks: [{ label: L('একটি <h1> আছে', 'There is an <h1>'), type: 'text-in-tag', tag: 'h1', pattern: '\\S{2,}' }, { label: L('কমপক্ষে ৩টি <li>', 'At least 3 <li>'), type: 'html-has', pattern: '(<li[\\s>][\\s\\S]*){3}' }, { label: L('CSS-এ color আছে', 'CSS sets a colour'), type: 'css-prop', prop: 'color', pattern: '\\S+' }],
  },
  {
    id: 'p-birthday', trackId: 'young-creators', env: 'web', skills: ['html', 'css'], tags: ['web'],
    title: L('Digital Birthday Card', 'Digital Birthday Card'),
    brief: L('বন্ধুর জন্য একটি রঙিন জন্মদিনের কার্ড বানাও।', 'Make a colourful birthday card for a friend.'),
    steps: Ls(['শিরোনাম ও শুভেচ্ছা লেখো।', 'Write a title and a wish.'], ['background ও কার্ডের বক্স সাজাও।', 'Style the background and card box.'], ['একটি emoji যোগ করো 🎉', 'Add an emoji 🎉']),
    starter: { html: '<div class="card">\n  <h1>Hello!</h1>\n  <p>Write your wish here…</p>\n</div>', css: 'body { display:grid; place-items:center; min-height:100vh; margin:0; font-family:sans-serif; }\n.card { padding:24px; border-radius:20px; text-align:center; }\n/* background রং ও h1 color যোগ করো / add a background and an h1 colour */' },
    checks: [{ label: L('"Birthday" লেখা আছে', 'Mentions “Birthday”'), type: 'text-in-tag', tag: 'h1', pattern: 'birthday' }, { label: L('background আছে', 'Has a background'), type: 'css-prop', prop: 'background(-color)?', pattern: '\\S+' }],
  },
  {
    id: 'p-school-site', trackId: 'young-creators', env: 'web', skills: ['html', 'css'], tags: ['web'],
    title: L('Simple School Information Website', 'Simple School Information Website'),
    brief: L('একটি কাল্পনিক স্কুলের তথ্য-পাতা: নাম, ক্লাসের তালিকা, নিয়ম ও লিংক।', 'An information page for an imaginary school: name, list of classes, rules and a link.'),
    steps: Ls(['<header> ও <main> ব্যবহার করো।', 'Use <header> and <main>.'], ['ক্লাসের তালিকা বানাও।', 'Make a list of classes.'], ['একটি লিংক যোগ করো।', 'Add a link.']),
    starter: { html: '<header><h1>My School</h1></header>\n<main>\n  <h2>Classes</h2>\n  <ul><li>Class 1</li></ul>\n</main>', css: 'header { background:#4f46e5; color:white; padding:16px; }\nmain { padding:16px; font-family:sans-serif; }' },
    checks: [{ label: L('<header> আছে', 'Has <header>'), type: 'html-has', pattern: '<header[\\s>]' }, { label: L('<main> আছে', 'Has <main>'), type: 'html-has', pattern: '<main[\\s>]' }, { label: L('কমপক্ষে ৩টি <li>', 'At least 3 <li>'), type: 'html-has', pattern: '(<li[\\s>][\\s\\S]*){3}' }],
  },
  {
    id: 'p-responsive', trackId: 'future-innovators', env: 'web', skills: ['web-layout', 'css'], tags: ['web'],
    title: L('Responsive Portfolio Page', 'Responsive Portfolio Page'),
    brief: L('মোবাইল ও ডেস্কটপ দুটিতেই ভালো দেখায় এমন portfolio পাতা। Mobile / Tablet / Desktop preview দিয়ে পরীক্ষা করো।', 'A portfolio page that looks good on mobile and desktop. Test it with the Mobile / Tablet / Desktop preview.'),
    steps: Ls(['Semantic tag ব্যবহার করো।', 'Use semantic tags.'], ['Flexbox দিয়ে কার্ড সাজাও।', 'Lay out cards with Flexbox.'], ['@media দিয়ে ছোট স্ক্রিনে সাজাও।', 'Adapt small screens with @media.']),
    starter: { html: '<header><h1>My Portfolio</h1></header>\n<main class="row">\n  <section class="card"><h2>Project 1</h2><p>Describe it.</p></section>\n  <section class="card"><h2>Project 2</h2><p>Describe it.</p></section>\n  <section class="card"><h2>Project 3</h2><p>Describe it.</p></section>\n</main>\n<footer><p>Made by me</p></footer>', css: 'body { font-family:sans-serif; margin:0; }\nheader,footer { background:#1e1b4b; color:white; padding:16px; }\n.row { display:flex; gap:12px; padding:16px; }\n.card { flex:1; background:#eef2ff; padding:16px; border-radius:12px; }\n' },
    checks: [{ label: L('@media আছে', 'Has @media'), type: 'css-has', pattern: '@media\\s*\\(\\s*max-width' }, { label: L('Flexbox আছে', 'Uses flex'), type: 'css-has', pattern: 'display\\s*:\\s*flex' }, { label: L('Semantic tag', 'Semantic tags'), type: 'html-has', pattern: '<(header|main|footer|nav)[\\s>]' }],
  },
  {
    id: 'p-quiz-js', trackId: 'future-innovators', env: 'web', skills: ['javascript', 'html'], tags: ['web'],
    title: L('Interactive Quiz App', 'Interactive Quiz App'),
    brief: L('বোতামে ক্লিক করে উত্তর বাছাই করলে "ঠিক!" বা "আবার চেষ্টা করো" দেখায় এমন একটি quiz।', 'A quiz where clicking an answer shows “Correct!” or “Try again”.'),
    steps: Ls(['একটি প্রশ্ন ও দুটি বোতাম দাও।', 'Add a question and two buttons.'], ['JS দিয়ে click শুনো।', 'Listen for clicks with JS.'], ['ফল দেখাও।', 'Show the result.']),
    starter: { html: '<h2>2 + 3 = ?</h2>\n<button id="a">4</button>\n<button id="b">5</button>\n<p id="result"></p>', css: 'body{font-family:sans-serif;padding:16px} button{font-size:20px;margin:4px;padding:8px 16px}', js: 'const result = document.getElementById("result");\n// এখানে code লেখো / write your code here\n' },
    checks: [{ label: L('click event আছে', 'Has a click event'), type: 'js-has', pattern: 'addEventListener\\s*\\(\\s*[\'"]click|onclick' }, { label: L('লেখা বদলায়', 'Changes text'), type: 'js-has', pattern: 'textContent|innerText|innerHTML' }],
  },
  {
    id: 'p-guess', trackId: 'young-creators', env: 'python', skills: ['python-basics', 'python-logic'], tags: ['python'],
    title: L('Python Number Guessing Game', 'Python Number Guessing Game'),
    brief: L('গোপন সংখ্যা অনুমানের game — "Too small / Too big / You win!"। Inputs বক্সে অনুমান লিখো।', 'A secret-number game: “Too small / Too big / You win!”. Type guesses in the Inputs box.'),
    steps: Ls(['গোপন সংখ্যা variable-এ রাখো।', 'Keep the secret in a variable.'], ['if/elif/else দাও।', 'Add if/elif/else.'], ['loop দিয়ে একাধিক চেষ্টা।', 'Allow several tries with a loop.']),
    starter: { python: 'secret = 7\nfor attempt in range(3):\n    guess = int(input("Guess: "))\n    if guess == secret:\n        print("You win!")\n        break\n    elif guess < secret:\n        print("Too small")\n    else:\n        print("Too big")\n' },
    pythonMustContain: ['input', 'if'],
  },
  {
    id: 'p-calculator', trackId: 'future-innovators', env: 'python', skills: ['python-input', 'python-basics'], tags: ['python'],
    title: L('Python Calculator', 'Python Calculator'),
    brief: L('দুটি সংখ্যা ও একটি চিহ্ন (+ - * /) নিয়ে ফল ছাপাও।', 'Read two numbers and an operator (+ - * /) and print the result.'),
    steps: Ls(['দুটি সংখ্যা input নাও (float)।', 'Read two numbers (float).'], ['চিহ্ন অনুযায়ী if/elif।', 'Use if/elif for the operator.'], ['০ দিয়ে ভাগ সামলাও।', 'Handle division by zero.']),
    starter: { python: 'a = float(input())\nop = input()\nb = float(input())\nif op == "+":\n    print(a + b)\n# elif দিয়ে বাকিগুলো যোগ করো\n' },
    pythonMustContain: ['input', 'if'],
  },
  {
    id: 'p-results', trackId: 'future-innovators', env: 'python', skills: ['python-data', 'python-functions'], tags: ['python'],
    title: L('Student Result Calculator', 'Student Result Calculator'),
    brief: L('কয়েকটি নম্বর নিয়ে মোট, গড় ও grade ছাপাও।', 'Read some marks and print the total, average and a grade.'),
    steps: Ls(['নম্বরগুলো list-এ রাখো।', 'Keep marks in a list.'], ['sum ও len দিয়ে গড়।', 'Average with sum and len.'], ['function দিয়ে grade বের করো।', 'Write a grade function.']),
    starter: { python: 'marks = [int(x) for x in input().split()]\ntotal = sum(marks)\naverage = total / len(marks)\nprint("Total:", total)\nprint("Average:", average)\n' },
    pythonMustContain: ['input', 'sum'],
  },
  {
    id: 'p-maze', trackId: 'junior-explorers', env: 'blocks', skills: ['loops', 'conditions', 'algorithms'], tags: ['loops'],
    title: L('Maze Escape Designer', 'Maze Escape Designer'),
    brief: L('Block দিয়ে এমন একটি program বানাও যা robot-কে গোলকধাঁধা থেকে বের করে আনে। সবচেয়ে কম block-এর চেষ্টা করো!', 'Build a block program that gets the robot out of the maze. Try to use as few blocks as you can!'),
    steps: Ls(['পথ ভালো করে দেখো।', 'Study the path.'], ['repeat দিয়ে ছোট করো।', 'Shorten it with repeat.']),
    starter: { grid: ['#######', '#S....#', '#####.#', '#G....#', '#######'], blocks: [] },
  },
  {
    id: 'p-sql-explorer', trackId: 'future-innovators', env: 'sql', skills: ['sql'], tags: ['data'],
    title: L('Student Database Explorer', 'Student Database Explorer'),
    brief: L('students টেবিলে নিজের ৩টি প্রশ্ন বানাও: সর্বোচ্চ নম্বর, শহরভিত্তিক গড়, ৯০+ নম্বরের তালিকা।', 'Ask the students table three questions of your own: highest marks, average per city, list of 90+ scores.'),
    steps: Ls(['ORDER BY দিয়ে সর্বোচ্চ।', 'Highest with ORDER BY.'], ['GROUP BY দিয়ে গড়।', 'Average with GROUP BY.']),
    starter: { sql: '-- students(id, name, class, city, marks)\nSELECT city, AVG(marks) FROM students GROUP BY city;' },
  },
  {
    id: 'p-plant-sim', trackId: 'future-innovators', env: 'sim', skills: ['robotics', 'conditions'], tags: ['robotics'],
    title: L('Smart Plant Watering Simulator', 'Smart Plant Watering Simulator'),
    brief: L('সব পরিস্থিতিতে ঠিকভাবে পানি দেয় এমন নিয়ম বানাও।', 'Build a rule that waters correctly in every situation.'),
    steps: Ls(['মাটির আর্দ্রতা পড়ো।', 'Read the soil moisture.'], ['সীমা বাছো।', 'Pick the limit.']),
    starter: {},
  },
  {
    id: 'p-classifier', trackId: 'future-innovators', env: 'sim', skills: ['machine-learning'], tags: ['ai'],
    title: L('AI Image Classification Demonstration', 'AI Classification Demonstration'),
    brief: L('নিজের training data দিয়ে একটি ছোট classifier ৮০%+ সঠিক বানাও। (এটি simulation — বাস্তব AI-এর মতো বিশাল নয়।)', 'Train a tiny classifier to 80%+ accuracy. (This is a simulation — not like huge real AI systems.)'),
    steps: Ls(['উদাহরণ যোগ করো।', 'Add examples.'], ['পরীক্ষা করো।', 'Test it.']),
    starter: {},
  },
];
