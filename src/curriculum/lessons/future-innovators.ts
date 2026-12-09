import type { Lesson } from '@/types';
import { L, T, q } from '../templates';
import { lesson } from './builder';

const FI = 'future-innovators' as const;

export const FUTURE_INNOVATORS: Lesson[] = [
  /* ============ M1: Computer Science Foundations ============ */
  lesson({
    id: 'fi-01', track: FI, module: 'fi-1', title: ['Binary সংখ্যা', 'Binary Numbers'], minutes: 20, difficulty: 'medium',
    objectives: [['০ ও ১ দিয়ে সংখ্যা লেখা', 'Write numbers with 0s and 1s'], ['Bit ও byte বোঝা', 'Understand bits and bytes']],
    why: ['কম্পিউটারের ভেতরে সবকিছু — ছবি, গান, লেখা — শেষ পর্যন্ত ০ ও ১।', 'Inside a computer everything — pictures, music, text — is finally 0s and 1s.'],
    explain: ['Binary হলো ২ ভিত্তিক সংখ্যা। প্রতিটি ঘরের মান ডান থেকে ১, ২, ৪, ৮…। যেখানে ১ আছে সেই মানগুলো যোগ করলেই সংখ্যা। ১০১১ = ৮ + ২ + ১ = ১১। একটি ০/১ হলো এক bit; ৮ bit = ১ byte।', 'Binary is a base-2 system. Place values from the right are 1, 2, 4, 8… Add the values where there is a 1. 1011 = 8 + 2 + 1 = 11. One 0/1 is a bit; 8 bits make a byte.'],
    definition: 'A bit is a single 0 or 1. Binary is a number system that uses only 0 and 1.',
    realLife: ['বাতি জ্বলছে (১) অথবা নিভে আছে (০) — এক bit।', 'A light that is on (1) or off (0) is one bit.'],
    demo: [['💡', 'সুইচ: ১ = চালু, ০ = বন্ধ।', 'A switch: 1 = on, 0 = off.'], ['8 4 2 1', 'ঘরের মান: ৮, ৪, ২, ১।', 'Place values: 8, 4, 2, 1.'], ['1011', '৮+২+১ = ১১।', '8+2+1 = 11.']],
    activities: [
      T.binary({ id: 'fi-01-a1', role: 'explore', title: L('বিটের সুইচ', 'Bit switches'), prompt: L('সুইচ চালু-বন্ধ করে দেওয়া সংখ্যাটি বানাও।', 'Flip the switches to make each number.'), targets: [3, 6, 10], hints: [L('৮, ৪, ২, ১ থেকে কোনগুলো যোগ করলে লক্ষ্য মেলে?', 'Which of 8, 4, 2, 1 add up to the target?')] }),
      T.binary({ id: 'fi-01-a2', role: 'guided', difficulty: 'medium', title: L('বড় সংখ্যা', 'Bigger numbers'), prompt: L('এবার বড় সংখ্যাগুলো বানাও।', 'Now make the bigger numbers.'), targets: [13, 7, 15], hints: [L('১৩ = ৮ + ৪ + ১।', '13 = 8 + 4 + 1.')] }),
      T.choice({ id: 'fi-01-a3', role: 'independent', difficulty: 'medium', title: L('Binary পড়ি', 'Read binary'), prompt: L('binary 1101 = দশমিকে কত?', 'Binary 1101 equals what in decimal?'), options: [L('11', '11'), L('13', '13'), L('15', '15')], answers: [1], hints: [L('১০১১ আর ১১০১ আলাদা — ঘরের মান যোগ করো: ৮ + ৪ + ১।', 'Add the place values: 8 + 4 + 1.')], explain: L('৮ + ৪ + ১ = ১৩।', '8 + 4 + 1 = 13.') }),
    ],
    project: { title: ['আমার নামের binary', 'My age in binary'], brief: ['নিজের বয়স binary-তে লিখো এবং একজন বন্ধুকে বুঝিয়ে দাও।', 'Write your age in binary and explain it to a friend.'], steps: [['বয়স থেকে বড় ২-এর ঘাত বের করো।', 'Find the largest power of 2 not above your age.'], ['বাকিটা একইভাবে ভাঙো।', 'Break down the rest the same way.']] },
    quiz: [
      q('fi-01-q1', 'binary', ['১ byte = কত bit?', '1 byte = how many bits?'], ['4', '8', '16'], 1, ['১ byte = ৮ bit।', '1 byte is 8 bits.']),
      q('fi-01-q2', 'binary', ['binary 101 = ?', 'Binary 101 = ?'], ['3', '5', '7'], 1, ['৪ + ১ = ৫।', '4 + 1 = 5.']),
    ],
    summary: [['Binary শুধু ০ ও ১ ব্যবহার করে।', 'Binary uses only 0 and 1.'], ['ঘরের মান: ১, ২, ৪, ৮…', 'Place values: 1, 2, 4, 8…']],
    skills: ['binary'], tags: ['cs'],
  }),

  lesson({
    id: 'fi-02', track: FI, module: 'fi-1', title: ['ইন্টারনেট ও Client–Server', 'The Internet and Client–Server'], minutes: 20, difficulty: 'medium',
    objectives: [['ওয়েবপেজ আসার পথ ব্যাখ্যা', 'Explain how a page reaches you'], ['IP, DNS, HTTPS-এর অর্থ', 'Know IP, DNS and HTTPS']],
    why: ['প্রতিদিন ব্যবহার করা ইন্টারনেট কীভাবে কাজ করে জানলে নিরাপদে ব্যবহার করা যায়।', 'Knowing how the internet works helps you use it safely.'],
    explain: ['তোমার browser হলো client; যে কম্পিউটার ওয়েবসাইট রাখে সেটি server। ঠিকানা (যেমন example.com) DNS দিয়ে IP address-এ বদলায়। HTTPS মানে সংযোগ এনক্রিপ্ট করা — কিন্তু এর মানে এই নয় যে সাইটটি ভালো বা বিশ্বাসযোগ্য।', 'Your browser is the client; the computer that holds the site is the server. DNS turns a name (like example.com) into an IP address. HTTPS means the connection is encrypted — but it does NOT mean the site is good or trustworthy.'],
    definition: 'DNS translates website names into IP addresses.',
    realLife: ['DNS ফোনের কন্ট্যাক্ট লিস্টের মতো: নাম থেকে নম্বর খুঁজে দেয়।', 'DNS is like a phone contact list: it finds the number for a name.'],
    demo: [['💻', 'Client: তুমি অনুরোধ পাঠাও।', 'Client: you send a request.'], ['📖', 'DNS নাম থেকে IP বের করে।', 'DNS finds the IP from the name.'], ['🗄️', 'Server উত্তর পাঠায়।', 'The server replies.']],
    activities: [
      T.sequence({ id: 'fi-02-a1', role: 'explore', title: L('পেজ আসার পথ', 'The journey of a page'), prompt: L('ধাপগুলো সাজাও।', 'Put the steps in order.'), items: [L('ব্রাউজারে ঠিকানা লিখি', 'Type an address in the browser'), L('DNS নামকে IP address-এ বদলায়', 'DNS turns the name into an IP address'), L('ব্রাউজার server-এ অনুরোধ পাঠায়', 'The browser sends a request to the server'), L('Server HTML/CSS/JS ফেরত দেয়', 'The server returns HTML/CSS/JS'), L('ব্রাউজার পেজ দেখায়', 'The browser displays the page')], hints: [L('নাম থেকে ঠিকানা না জেনে অনুরোধ পাঠানো যায় না।', 'You cannot send a request before knowing the address.')] }),
      T.match({ id: 'fi-02-a2', role: 'guided', title: L('শব্দ মেলাও', 'Match the terms'), prompt: L('শব্দের সাথে অর্থ মেলাও।', 'Match each term with its meaning.'), pairs: [[L('IP address', 'IP address'), L('ডিভাইসের নেটওয়ার্ক ঠিকানা', 'The network address of a device')], [L('DNS', 'DNS'), L('নাম থেকে IP বের করে', 'Looks up the IP for a name')], [L('Server', 'Server'), L('ওয়েবসাইটের ফাইল রাখে ও পাঠায়', 'Stores and sends website files')], [L('HTTPS', 'HTTPS'), L('এনক্রিপ্ট করা সংযোগ', 'An encrypted connection')]], hints: [L('DNS = Domain Name System — "নাম"।', 'DNS = Domain Name System — it is about names.')] }),
      T.choice({ id: 'fi-02-a3', role: 'independent', difficulty: 'medium', title: L('HTTPS-এর তালা', 'The HTTPS padlock'), prompt: L('ঠিকানার পাশে তালা (HTTPS) থাকলে কী নিশ্চিত হয়?', 'The browser shows a padlock (HTTPS). What does it guarantee?'), options: [L('তোমার ও server-এর মাঝের সংযোগ এনক্রিপ্ট করা', 'The connection between you and the server is encrypted'), L('সাইটটি সম্পূর্ণ নিরাপদ ও সত্যি', 'The site is completely safe and honest'), L('ভাইরাস নেই', 'There are no viruses')], answers: [0], hints: [L('তালা শুধু "রাস্তা" সুরক্ষিত করে, গন্তব্য ভালো কি না বলে না।', 'The lock protects the road, not the destination.')], explain: L('প্রতারণার সাইটও HTTPS ব্যবহার করতে পারে।', 'Scam sites can use HTTPS too.') }),
    ],
    project: { title: ['ইন্টারনেটের পোস্টার', 'Internet poster'], brief: ['একটি পোস্টারে client, server, DNS ও HTTPS ছবি এঁকে বোঝাও।', 'Draw a poster explaining client, server, DNS and HTTPS.'], steps: [['চারটি শব্দ আঁকো।', 'Draw the four terms.'], ['তীর দিয়ে পথ দেখাও।', 'Show the path with arrows.']] },
    quiz: [
      q('fi-02-q1', 'internet', ['Client কে?', 'Who is the client?'], [['যে অনুরোধ পাঠায়', 'The one that requests'], ['যে ফাইল রাখে', 'The one that stores files'], ['রাউটার', 'The router']], 0, ['তোমার browser client।', 'Your browser is the client.']),
      q('fi-02-q2', 'internet', ['DNS কী করে?', 'What does DNS do?'], [['নাম থেকে IP বের করে', 'Finds an IP from a name'], ['ভাইরাস মুছে', 'Deletes viruses'], ['ছবি সংরক্ষণ করে', 'Saves pictures']], 0, ['DNS = ঠিকানার বই।', 'DNS is an address book.']),
    ],
    summary: [['Client অনুরোধ করে, server উত্তর দেয়।', 'Clients request, servers respond.'], ['HTTPS ≠ বিশ্বাসযোগ্য সাইট।', 'HTTPS ≠ trustworthy site.']],
    skills: ['internet', 'cyber-safety'], tags: ['cs'],
  }),

  /* ============ M2: Python ============ */
  lesson({
    id: 'fi-03', track: FI, module: 'fi-2', title: ['Python: Input ও Data Type', 'Python: Input and Data Types'], minutes: 20, difficulty: 'medium',
    objectives: [['input() দিয়ে তথ্য নেওয়া', 'Read data with input()'], ['str, int, float-এর পার্থক্য', 'Tell str, int and float apart']],
    why: ['প্রোগ্রাম ব্যবহারকারীর কাছ থেকে তথ্য নিয়ে হিসাব করে। কিন্তু input() সবসময় লেখা (str) দেয়!', 'Programs take input and calculate. But input() always gives text (str)!'],
    explain: ['input() সবসময় str (লেখা) ফেরত দেয়। সংখ্যা হিসাব করতে int(...) বা float(...) দিয়ে বদলাতে হয়। "4" + 1 ভুল (TypeError), কিন্তু int("4") + 1 = 5। ভাগ (/) সবসময় float দেয়: 7 / 2 = 3.5।', 'input() always returns text (str). To calculate you convert with int(...) or float(...). "4" + 1 is an error (TypeError) but int("4") + 1 = 5. Division (/) always gives a float: 7 / 2 = 3.5.'],
    definition: 'A data type tells Python what kind of value something is: str (text), int (whole number), float (decimal).',
    realLife: ['"১০" লেখা আর ১০ টাকা এক জিনিস নয়।', 'The text “10” and ten taka are not the same thing.'],
    demo: [['"4"', 'input() লেখা দেয়।', 'input() gives text.'], ['int()', 'সংখ্যায় বদলাই।', 'Convert to a number.'], ['5', 'এখন যোগ করা যায়।', 'Now we can add.']],
    activities: [
      T.pythonFill({ id: 'fi-03-a1', role: 'explore', title: L('লেখা থেকে সংখ্যা', 'Text to number'), prompt: L('input()-কে সংখ্যায় বদলাও যেন প্রোগ্রাম n + 1 ছাপায় (4 → 5)। ___ পূরণ করো।', 'Convert input() into a number so the program prints n + 1 (4 → 5). Fill ___.'),
        starter: 'n = ___(input())\nprint(n + 1)', solution: 'n = int(input())\nprint(n + 1)', tests: [{ inputs: ['4'], expected: '5' }, { inputs: ['9'], expected: '10' }], hints: [L('পূর্ণ সংখ্যার জন্য int ব্যবহার করো।', 'Use int for whole numbers.')], explain: L('float দিলে ৫.০ আসত, তাই int।', 'float would print 5.0, so int is right.') }),
      T.bug({ id: 'fi-03-a2', role: 'guided', title: L('Bug খুঁজি', 'Find the bug'), prompt: L('কোন লাইনে TypeError হবে?', 'Which line causes a TypeError?'), lines: ['age = input()', 'print(age + 1)'], bugLine: 1, bugWhy: L('age একটি লেখা (str); লেখার সাথে সংখ্যা যোগ করা যায় না।', 'age is text (str); you cannot add a number to text.'), fixes: ['print(int(age) + 1)', 'print(age + "1")', 'print(age - 1)'], correctFix: 0, hints: [L('input() কী ধরনের মান দেয়?', 'What type does input() return?')] }),
      T.pythonWrite({ id: 'fi-03-a3', role: 'independent', title: L('গড় বের করো', 'Find the average'), prompt: L('দুটি সংখ্যা input নাও এবং তাদের গড় ছাপাও। (/ চিহ্ন দাও — ফল float হবে, যেমন 3.5)', 'Read two numbers and print their average. Use / — the result is a float, e.g. 3.5.'),
        starter: 'a = int(input())\nb = int(input())\n', solution: 'a = int(input())\nb = int(input())\nprint((a + b) / 2)', tests: [{ inputs: ['3', '4'], expected: '3.5' }, { inputs: ['10', '20'], expected: '15.0' }], hints: [L('(a + b) / 2 — বন্ধনী ভুলো না।', 'Use (a + b) / 2 — do not forget the brackets.')] }),
    ],
    project: { title: ['Python Calculator', 'Python Calculator'], brief: ['দুটি সংখ্যা নিয়ে গড় বের করার প্রোগ্রাম বানাও।', 'Build a program that finds the average of two numbers.'], steps: [['দুটি input নাও।', 'Read two inputs.'], ['গড় ছাপাও।', 'Print the average.']], kind: 'in-app', activityId: 'fi-03-a3' },
    quiz: [
      q('fi-03-q1', 'python-input', ['input() কী ধরনের মান দেয়?', 'What type does input() return?'], ['int', 'str', 'float'], 1, ['input() সবসময় str।', 'input() always returns str.']),
      q('fi-03-q2', 'python-input', ['7 / 2 = ?', '7 / 2 = ?'], ['3', '3.5', '4'], 1, ['/ ভগ্নাংশ (float) দেয়।', '/ gives a float.']),
    ],
    summary: [['input() = str।', 'input() gives str.'], ['int()/float() রূপান্তর করে।', 'int()/float() convert.']],
    skills: ['python-input', 'python-basics'], tags: ['python'],
  }),

  lesson({
    id: 'fi-04', track: FI, module: 'fi-2', title: ['Python: List ও Dictionary', 'Python: Lists and Dictionaries'], minutes: 22, difficulty: 'advanced',
    objectives: [['List ও dictionary-র পার্থক্য', 'Tell lists and dictionaries apart'], ['তথ্য খুঁজে বের করা', 'Look up data']],
    why: ['বাস্তব প্রোগ্রামে অনেক তথ্য সংগঠিত রাখতে data structure লাগে।', 'Real programs keep data organised in data structures.'],
    explain: ['List ক্রমানুসারে মান রাখে (index দিয়ে)। Dictionary জোড়া রাখে: key → value, যেমন prices["banana"] = 10। কী দিয়ে মান খোঁজা খুব দ্রুত।', 'A list keeps values in order (by index). A dictionary keeps key → value pairs, e.g. prices["banana"] = 10. Looking up by key is very quick.'],
    definition: 'A dictionary stores key–value pairs.',
    realLife: ['অভিধান: শব্দ (key) → অর্থ (value)।', 'A dictionary book: word (key) → meaning (value).'],
    demo: [['📋', 'list: [10, 20, 30]।', 'list: [10, 20, 30].'], ['🗝️', 'dict: {"apple": 30}।', 'dict: {"apple": 30}.'], ['🔍', 'key দিয়ে value খুঁজি।', 'Find a value with its key.']],
    activities: [
      T.pythonWrite({ id: 'fi-04-a1', role: 'explore', difficulty: 'medium', title: L('দাম খুঁজি', 'Look up a price'), prompt: L('ব্যবহারকারী ফলের নাম লিখবে; তার দাম ছাপাও।', 'The user types a fruit; print its price.'),
        starter: 'prices = {"apple": 30, "banana": 10, "mango": 50}\nitem = input()\n', solution: 'prices = {"apple": 30, "banana": 10, "mango": 50}\nitem = input()\nprint(prices[item])', tests: [{ inputs: ['banana'], expected: '10' }, { inputs: ['mango'], expected: '50' }], hints: [L('prices["apple"] লিখলে ৩০ পাবে। কী-র জায়গায় variable বসাও।', 'prices["apple"] gives 30. Put the variable in place of the key.')] }),
      T.pythonWrite({ id: 'fi-04-a2', role: 'guided', difficulty: 'medium', title: L('কতগুলো ৫০-এর বেশি?', 'How many above 50?'), prompt: L('সংখ্যাগুলো পড়ে ৫০-এর বেশি কতগুলো আছে ছাপাও।', 'Read the numbers and print how many are above 50.'),
        starter: 'nums = [int(x) for x in input().split()]\n', solution: 'nums = [int(x) for x in input().split()]\ncount = 0\nfor n in nums:\n    if n > 50:\n        count += 1\nprint(count)', tests: [{ inputs: ['10 60 70 5'], expected: '2' }, { inputs: ['1 2'], expected: '0' }, { inputs: ['51 99 100'], expected: '3' }], mustContain: ['for'], hints: [L('count = 0 দিয়ে শুরু করো।', 'Start with count = 0.'), L('loop-এর ভেতরে if n > 50 হলে count += 1।', 'Inside the loop, if n > 50 then count += 1.')] }),
      T.predictChoice({ id: 'fi-04-a3', role: 'independent', difficulty: 'medium', title: L('Dictionary বাড়াই', 'Grow the dictionary'), prompt: L('কী ছাপা হবে?', 'What is printed?'), code: 'd = {"a": 1, "b": 2}\nd["c"] = 3\nprint(len(d))', options: ['2', '3', '6'], answer: '3', hints: [L('d["c"] = 3 নতুন জোড়া যোগ করে।', 'd["c"] = 3 adds a new pair.')] }),
    ],
    project: { title: ['Mini Phonebook', 'Mini Phonebook'], brief: ['একটি dictionary-তে ৩টি নাম-নম্বর (বানানো!) রাখো এবং নাম দিয়ে খুঁজে দেখাও। সত্যিকারের নম্বর ব্যবহার করো না।', 'Keep 3 name–number pairs (made up!) in a dictionary and look them up by name. Do not use real numbers.'], steps: [['dictionary বানাও।', 'Make a dictionary.'], ['input দিয়ে নাম নিয়ে খুঁজে ছাপাও।', 'Look up the name from input and print.']] },
    quiz: [
      q('fi-04-q1', 'python-data', ['Dictionary কী রাখে?', 'What does a dictionary store?'], [['key → value জোড়া', 'key → value pairs'], ['শুধু সংখ্যা', 'Only numbers'], ['শুধু ছবি', 'Only pictures']], 0, ['{key: value}', '{key: value}']),
      q('fi-04-q2', 'python-data', ['len([4, 5, 6]) = ?', 'len([4, 5, 6]) = ?'], ['2', '3', '6'], 1, ['len = আইটেমের সংখ্যা।', 'len counts the items.']),
    ],
    summary: [['List = ক্রমে মান।', 'List = ordered values.'], ['Dictionary = key → value।', 'Dictionary = key → value.']],
    skills: ['python-data', 'python-logic'], tags: ['python'],
  }),

  /* ============ M3: Algorithms ============ */
  lesson({
    id: 'fi-05', track: FI, module: 'fi-3', title: ['Searching ও Sorting', 'Searching and Sorting'], minutes: 25, difficulty: 'advanced',
    objectives: [['Linear ও binary search-এর পার্থক্য', 'Compare linear and binary search'], ['Bubble sort ধাপে ধাপে বোঝা', 'Follow bubble sort step by step']],
    why: ['একই কাজের জন্য ভালো algorithm অনেক দ্রুত হয়।', 'A better algorithm does the same job much faster.'],
    explain: ['Linear search একে একে সব দেখে। Binary search সাজানো তালিকার মাঝখান দেখে অর্ধেক বাদ দেয় — তাই খুব দ্রুত। Bubble sort পাশাপাশি দুটি তুলনা করে ভুল ক্রমে থাকলে অদলবদল (swap) করে।', 'Linear search checks one by one. Binary search looks at the middle of a SORTED list and throws away half each time — so it is very fast. Bubble sort compares neighbours and swaps them if they are in the wrong order.'],
    definition: 'Binary search finds an item in a sorted list by repeatedly halving the search range.',
    realLife: ['অভিধানে শব্দ খোঁজা — মাঝখান থেকে খুলে ডানে বা বামে যাই।', 'Looking up a word in a dictionary — open the middle and go left or right.'],
    demo: [['🔎', 'Linear: একে একে।', 'Linear: one by one.'], ['✂️', 'Binary: প্রতিবার অর্ধেক।', 'Binary: halve each time.'], ['🫧', 'Bubble sort: বড়টি শেষে ভেসে যায়।', 'Bubble sort: the biggest bubbles to the end.']],
    activities: [
      T.trace({ id: 'fi-05-a1', role: 'explore', difficulty: 'medium', title: L('Bubble sort-এর প্রথম পাস', 'First pass of bubble sort'), prompt: L('Next চেপে প্রতিটি তুলনা দেখো।', 'Press Next to watch each comparison.'),
        code: ['nums = [4, 2, 3, 1]', 'compare 4 and 2 → swap', 'compare 4 and 3 → swap', 'compare 4 and 1 → swap'],
        states: [{ nums: '[4, 2, 3, 1]' }, { nums: '[2, 4, 3, 1]' }, { nums: '[2, 3, 4, 1]' }, { nums: '[2, 3, 1, 4]' }],
        question: L('প্রথম পাসের পরে শেষে কোন সংখ্যা?', 'After the first pass, which number is at the end?'), options: [L('4', '4'), L('1', '1'), L('2', '2')], answer: 0, hints: [L('বড় সংখ্যা ডানে সরে যায়।', 'The biggest number moves right.')] }),
      T.sequence({ id: 'fi-05-a2', role: 'guided', difficulty: 'medium', title: L('Binary search ধাপ', 'Binary search steps'), prompt: L('১ থেকে ১৬ এর মধ্যে ১১ খুঁজছি। ধাপগুলো সাজাও।', 'We search for 11 in 1–16. Order the steps.'), items: [L('৮ দেখি → ১১ বড়, ডানে যাই', 'Check 8 → 11 is bigger, go right'), L('১২ দেখি → ১১ ছোট, বামে যাই', 'Check 12 → 11 is smaller, go left'), L('১০ দেখি → ১১ বড়, ডানে যাই', 'Check 10 → 11 is bigger, go right'), L('১১ দেখি → পেয়েছি!', 'Check 11 → found it!')], hints: [L('প্রতিবার পরিসরের মাঝখান দেখো।', 'Always check the middle of the remaining range.')] }),
      T.pythonWrite({ id: 'fi-05-a3', role: 'independent', difficulty: 'advanced', title: L('Linear search', 'Linear search'), prompt: L('তালিকায় target-এর index ছাপাও; না পেলে -1।', 'Print the index of target in the list, or -1 if it is missing.'),
        starter: 'nums = [int(x) for x in input().split()]\ntarget = int(input())\n', solution: 'nums = [int(x) for x in input().split()]\ntarget = int(input())\nresult = -1\nfor i in range(len(nums)):\n    if nums[i] == target:\n        result = i\n        break\nprint(result)',
        tests: [{ inputs: ['5 8 2 9', '2'], expected: '2' }, { inputs: ['5 8', '7'], expected: '-1' }, { inputs: ['3 3 3', '3'], expected: '0' }], mustContain: ['for'], hints: [L('result = -1 দিয়ে শুরু করো।', 'Start with result = -1.'), L('for i in range(len(nums)) দিয়ে index ঘোরো।', 'Loop over indices with range(len(nums)).')] }),
    ],
    project: { title: ['Sorting দেখাই', 'Show sorting'], brief: ['৫টি কার্ডে সংখ্যা লিখে বন্ধুকে bubble sort করে দেখাও।', 'Write 5 numbers on cards and show a friend a bubble sort.'], steps: [['কার্ড সাজাও।', 'Lay out the cards.'], ['পাশাপাশি তুলনা করে swap করো।', 'Compare neighbours and swap.']] },
    quiz: [
      q('fi-05-q1', 'algorithms-sorting', ['Binary search-এর শর্ত কী?', 'What does binary search require?'], [['তালিকা সাজানো থাকতে হবে', 'The list must be sorted'], ['তালিকায় শুধু জোড় সংখ্যা', 'Only even numbers'], ['কোনো শর্ত নেই', 'No condition']], 0, ['সাজানো না থাকলে অর্ধেক বাদ দেওয়া যায় না।', 'If unsorted you cannot discard half.']),
      q('fi-05-q2', 'algorithms-sorting', ['Bubble sort কী করে?', 'What does bubble sort do?'], [['পাশাপাশি তুলনা করে swap করে', 'Compares and swaps neighbours'], ['লিস্ট মুছে ফেলে', 'Deletes the list'], ['এলোমেলো করে', 'Shuffles it']], 0, ['বড় মান ডানে সরে।', 'Big values move right.']),
    ],
    summary: [['Binary search প্রতিবার অর্ধেক বাদ দেয়।', 'Binary search halves each step.'], ['Bubble sort swap করে সাজায়।', 'Bubble sort swaps to sort.']],
    skills: ['algorithms-sorting', 'algorithms'], tags: ['algorithms'],
  }),

  /* ============ M4: Web ============ */
  lesson({
    id: 'fi-06', track: FI, module: 'fi-4', title: ['Responsive Layout', 'Responsive Layout'], minutes: 25, difficulty: 'medium',
    objectives: [['Semantic HTML ব্যবহার', 'Use semantic HTML'], ['Media query দিয়ে মোবাইলের জন্য সাজানো', 'Use media queries for mobile']],
    why: ['বেশিরভাগ মানুষ ফোনে ওয়েবসাইট দেখে — তাই ছোট স্ক্রিনেও সুন্দর হতে হবে।', 'Most people browse on phones, so pages must look good on small screens.'],
    explain: ['Semantic tag (<header>, <nav>, <main>, <footer>) পাতার অংশগুলোর অর্থ বলে। @media (max-width: 600px) { … } লিখলে ছোট স্ক্রিনে আলাদা নিয়ম চলে। Playground-এ Mobile/Tablet/Desktop preview দিয়ে পরীক্ষা করো।', 'Semantic tags (<header>, <nav>, <main>, <footer>) tell what each part means. @media (max-width: 600px) { … } applies rules only on small screens. Test with the Mobile/Tablet/Desktop preview in the playground.'],
    definition: 'A media query applies CSS rules only when a condition, such as screen width, is true.',
    realLife: ['একই কাপড় ছোট-বড় সবার জন্য আলাদা মাপে কাটা হয়।', 'The same cloth is cut in different sizes for different people.'],
    demo: [['🖥️', 'বড় স্ক্রিনে পাশাপাশি।', 'Side by side on a big screen.'], ['📱', 'ছোট স্ক্রিনে একটার নিচে একটা।', 'Stacked on a small screen.'], ['📏', '@media দিয়ে পরিবর্তন।', '@media makes the switch.']],
    activities: [
      T.web({ id: 'fi-06-a1', role: 'explore', title: L('Semantic পাতা', 'A semantic page'), prompt: L('পাতাটিকে <header>, <nav>, <main> ও <footer> দিয়ে সাজাও।', 'Structure the page with <header>, <nav>, <main> and <footer>.'),
        html: '<h1>My Club</h1>\n<a href="#">Home</a>\n<p>Welcome to our coding club.</p>\n<p>© 2026</p>', editors: ['html'],
        checks: [{ label: L('<header> আছে', 'There is a <header>'), type: 'html-has', pattern: '<header[\\s>]' }, { label: L('<nav> আছে', 'There is a <nav>'), type: 'html-has', pattern: '<nav[\\s>]' }, { label: L('<main> আছে', 'There is a <main>'), type: 'html-has', pattern: '<main[\\s>]' }, { label: L('<footer> আছে', 'There is a <footer>'), type: 'html-has', pattern: '<footer[\\s>]' }],
        solution: { html: '<header><h1>My Club</h1></header>\n<nav><a href="#">Home</a></nav>\n<main><p>Welcome to our coding club.</p></main>\n<footer><p>© 2026</p></footer>' }, hints: [L('<h1> কে <header>-এর ভেতরে রাখো।', 'Wrap the <h1> in a <header>.'), L('প্রতিটি অংশ আলাদা tag-এ মুড়ে দাও।', 'Wrap each part in its own tag.')] }),
      T.webCss({ id: 'fi-06-a2', role: 'guided', difficulty: 'medium', title: L('মোবাইলে সাজাই', 'Adapt for mobile'), prompt: L('বড় স্ক্রিনে .row পাশাপাশি; ৬০০px-এর ছোট স্ক্রিনে একটার নিচে একটা হোক (flex-direction: column)।', 'On big screens .row is side by side; below 600px it should stack (flex-direction: column).'),
        html: '<div class="row">\n  <div class="card">A</div>\n  <div class="card">B</div>\n  <div class="card">C</div>\n</div>', css: '.row { display: flex; gap: 12px; }\n.card { background:#6366f1; color:#fff; padding:16px; border-radius:12px; flex:1; }\n',
        checks: [{ label: L('@media (max-width: …px) আছে', 'There is a @media (max-width: …px)'), type: 'css-has', pattern: '@media\\s*\\(\\s*max-width\\s*:\\s*\\d+px\\s*\\)' }, { label: L('ছোট স্ক্রিনে flex-direction: column', 'flex-direction: column on small screens'), type: 'css-has', pattern: '@media[^{]*\\{[\\s\\S]*flex-direction\\s*:\\s*column' }],
        solutionCss: '.row { display: flex; gap: 12px; }\n.card { background:#6366f1; color:#fff; padding:16px; border-radius:12px; flex:1; }\n@media (max-width: 600px) {\n  .row { flex-direction: column; }\n}', hints: [L('@media (max-width: 600px) { … } লিখো।', 'Write @media (max-width: 600px) { … }'), L('ভেতরে .row { flex-direction: column; }', 'Inside: .row { flex-direction: column; }')] }),
      T.choice({ id: 'fi-06-a3', role: 'independent', difficulty: 'medium', title: L('কোন ইউনিট?', 'Which unit?'), prompt: L('ছোট স্ক্রিনে কোন ছবির সেটিং সবচেয়ে ভালো মানায়?', 'Which image setting adapts best to small screens?'), options: [L('max-width: 100%', 'max-width: 100%'), L('width: 2000px', 'width: 2000px'), L('position: absolute', 'position: absolute')], answers: [0], hints: [L('স্ক্রিনের চেয়ে চওড়া হওয়া চলবে না।', 'It must never be wider than the screen.')] }),
    ],
    project: { title: ['Responsive Portfolio Page', 'Responsive Portfolio Page'], brief: ['নিজের পরিচয় নিয়ে একটি পাতা বানাও যা মোবাইল ও কম্পিউটার দুটোতেই ঠিক দেখায়।', 'Build an About-me page that looks right on both mobile and desktop.'], steps: [['Semantic tag দাও।', 'Use semantic tags.'], ['@media দিয়ে মোবাইলে সাজাও।', 'Adapt with @media.']], kind: 'in-app', activityId: 'fi-06-a2' },
    quiz: [
      q('fi-06-q1', 'web-layout', ['<nav> কীসের জন্য?', 'What is <nav> for?'], [['নেভিগেশন লিংক', 'Navigation links'], ['ছবি', 'Images'], ['ফুটার', 'Footer']], 0, ['nav = navigation।', 'nav means navigation.']),
      q('fi-06-q2', 'web-layout', ['@media কীসের জন্য?', 'What is @media for?'], [['শর্তসাপেক্ষ CSS (যেমন স্ক্রিনের মাপ)', 'Conditional CSS such as screen size'], ['ছবি বদলাতে', 'Changing images'], ['গান বাজাতে', 'Playing sounds']], 0, ['স্ক্রিনের মাপ অনুযায়ী নিয়ম।', 'Rules depend on screen size.']),
    ],
    summary: [['Semantic tag অর্থ দেয়।', 'Semantic tags give meaning.'], ['@media ছোট স্ক্রিনে বদলায়।', '@media adapts to small screens.']],
    skills: ['web-layout', 'html', 'css'], tags: ['web'],
  }),

  lesson({
    id: 'fi-07', track: FI, module: 'fi-4', title: ['JavaScript ও DOM', 'JavaScript and the DOM'], minutes: 25, difficulty: 'advanced',
    objectives: [['JavaScript-এ variable ও event', 'Use variables and events in JavaScript'], ['DOM বদলে পেজ পরিবর্তন', 'Change a page through the DOM']],
    why: ['JavaScript ওয়েবপেজকে প্রাণ দেয় — বোতামে ক্লিক করলে কিছু ঘটে।', 'JavaScript brings pages to life — clicking a button makes something happen.'],
    explain: ['DOM হলো পেজের উপাদানের গাছ। document.getElementById("msg") একটি উপাদান ধরে; .textContent = "…" দিয়ে লেখা বদলাই। addEventListener("click", কাজ) বোতামে ক্লিকের জন্য অপেক্ষা করে। (Preview-তে কোড নিরাপদ sandbox-এ চলে।)', 'The DOM is the tree of page elements. document.getElementById("msg") grabs one; .textContent = "…" changes its text. addEventListener("click", job) waits for a click. (Preview code runs in a safe sandbox.)'],
    definition: 'The DOM (Document Object Model) lets JavaScript read and change a web page.',
    realLife: ['দরজার ঘণ্টা (event) বাজলে কেউ দরজা খোলে (কাজ)।', 'A doorbell (event) rings and someone opens the door (action).'],
    demo: [['🖱️', 'Event: ক্লিক।', 'Event: a click.'], ['🧭', 'getElementById উপাদান ধরে।', 'getElementById grabs the element.'], ['✏️', 'textContent লেখা বদলায়।', 'textContent changes the text.']],
    activities: [
      T.predictChoice({ id: 'fi-07-a1', role: 'explore', difficulty: 'medium', title: L('JavaScript হিসাব', 'JavaScript maths'), prompt: L('console.log কী দেখাবে?', 'What does console.log show?'), codeLang: 'js', code: 'let x = 3;\nx = x + 2;\nconsole.log(x * 2);', options: ['6', '10', '5'], answer: '10', hints: [L('প্রথমে x = ৫ হয়।', 'First x becomes 5.')], explain: L('x = 5, তাই 5 × 2 = 10।', 'x is 5, so 5 × 2 = 10.') }),
      T.web({ id: 'fi-07-a2', role: 'guided', difficulty: 'medium', title: L('বোতাম ক্লিকে লেখা বদলাই', 'Change text on click'), prompt: L('বোতামে ক্লিক করলে শিরোনামের লেখা বদলে যাক। JS লিখে preview-তে ক্লিক করে দেখো!', 'Make the heading change when the button is clicked. Write the JS and click in the preview!'),
        html: '<h1 id="msg">Hello!</h1>\n<button id="btn">Click me</button>', js: '// এখানে JavaScript লেখো\n', editors: ['html', 'js'],
        checks: [{ label: L('উপাদান ধরা (getElementById/querySelector)', 'Selects an element (getElementById/querySelector)'), type: 'js-has', pattern: 'getElementById|querySelector' }, { label: L('click event শোনা', 'Listens for a click'), type: 'js-has', pattern: 'addEventListener\\s*\\(\\s*[\'"]click[\'"]|onclick' }, { label: L('লেখা বদলানো (textContent/innerText)', 'Changes text (textContent/innerText)'), type: 'js-has', pattern: 'textContent|innerText|innerHTML' }],
        solution: { js: 'const msg = document.getElementById("msg");\nconst btn = document.getElementById("btn");\nbtn.addEventListener("click", () => {\n  msg.textContent = "You clicked!";\n});' }, hints: [L('const msg = document.getElementById("msg");', 'const msg = document.getElementById("msg");'), L('btn.addEventListener("click", () => { … });', 'btn.addEventListener("click", () => { … });')], explain: L('এই পরীক্ষা কোড পড়ে যাচাই করে; ক্লিক করে নিজে ফলও দেখো।', 'This check reads your code; also click the button to see the real result.') }),
      T.bugWeb({ id: 'fi-07-a3', role: 'independent', lang: 'js', title: L('JS Bug', 'JS bug'), prompt: L('কোন লাইনে তুলনার ভুল আছে?', 'Which line has a comparison mistake?'), lines: ['let score = 10;', 'if (score = 10) {', '  console.log("Perfect!");', '}'], bugLine: 1, bugWhy: L('= মান বসায়; তুলনা করতে === (বা ==) লাগে।', '= assigns; to compare use === (or ==).'), fixes: ['if (score === 10) {', 'if (score =+ 10) {', 'if score === 10 {'], correctFix: 0, hints: [L('= আর === এক নয়।', '= and === are not the same.')] }),
    ],
    project: { title: ['Interactive Quiz App (শুরু)', 'Interactive Quiz App (starter)'], brief: ['বোতামে ক্লিক করলে প্রশ্ন বদলায় এমন একটি ছোট পাতা বানাও।', 'Build a small page where a button changes the question.'], steps: [['একটি প্রশ্ন দেখাও।', 'Show a question.'], ['বোতামে পরের প্রশ্ন দেখাও।', 'Show the next one on click.']], kind: 'in-app', activityId: 'fi-07-a2' },
    quiz: [
      q('fi-07-q1', 'javascript', ['DOM কী?', 'What is the DOM?'], [['পেজের উপাদানের গাছ', 'The tree of page elements'], ['একটি ডাটাবেস', 'A database'], ['একটি ছবি', 'A picture']], 0, ['JavaScript DOM দিয়ে পেজ বদলায়।', 'JavaScript changes the page via the DOM.']),
      q('fi-07-q2', 'javascript', ['addEventListener কী করে?', 'What does addEventListener do?'], [['ঘটনার জন্য অপেক্ষা করে', 'Waits for an event'], ['পেজ বন্ধ করে', 'Closes the page'], ['ফাইল মুছে', 'Deletes a file']], 0, ['ক্লিক হলে কাজ চালায়।', 'It runs code when a click happens.']),
    ],
    summary: [['DOM = পেজের গাছ।', 'DOM = the page tree.'], ['Event + DOM = ইন্টারঅ্যাকশন।', 'Event + DOM = interaction.']],
    skills: ['javascript', 'events'], tags: ['web'],
  }),

  /* ============ M5: AI ============ */
  lesson({
    id: 'fi-08', track: FI, module: 'fi-5', title: ['Machine Learning: Classification', 'Machine Learning: Classification'], minutes: 22, difficulty: 'medium',
    objectives: [['Training data ও label বোঝা', 'Understand training data and labels'], ['নিজে একটি ছোট classifier পরীক্ষা করা', 'Try a small classifier yourself']],
    why: ['ফোনের ছবি চেনা, স্প্যাম ফিল্টার — সবই ডাটা থেকে শেখা প্রোগ্রাম।', 'Photo recognition and spam filters are programs that learn from data.'],
    explain: ['Machine learning-এ আমরা নিয়ম হাতে লিখি না; অনেক উদাহরণ (training data) দেখিয়ে কম্পিউটারকে প্যাটার্ন শেখাই। প্রতিটি উদাহরণে একটি label থাকে (যেমন "ফল" বা "প্রাণী")। এই সিমুলেটর খুব সরল (nearest-neighbour) পদ্ধতি ব্যবহার করে — সত্যিকারের AI-এর মতো বিশাল নয়।', 'In machine learning we do not hand-write rules; we show many examples (training data) and the computer finds patterns. Each example has a label (such as “fruit” or “animal”). The simulator below uses a very simple nearest-neighbour idea — it is nothing like the huge real AI systems.'],
    definition: 'Classification means putting new data into a known category, using patterns learned from labelled examples.',
    realLife: ['অনেক আম ও কলা দেখে তুমি নতুন ফলটিও চিনতে পারো।', 'After seeing many mangoes and bananas you can recognise a new fruit.'],
    demo: [['📚', 'Training data: উদাহরণ + label।', 'Training data: examples + labels.'], ['🧠', 'প্যাটার্ন শেখা।', 'Learn the pattern.'], ['❓', 'নতুন জিনিস → ভবিষ্যদ্বাণী।', 'New item → a prediction.']],
    activities: [
      T.classify({ id: 'fi-08-a1', role: 'explore', title: L('ফল না প্রাণী?', 'Fruit or animal?'), prompt: L('প্রশিক্ষণ ডেটা দিয়ে classifier শেখাও, তারপর পরীক্ষা করো।', 'Train the classifier with examples, then test it.'), set: 'fruit-animal', hints: [L('বেশি ও বৈচিত্র্যময় উদাহরণ দিলে সঠিকতা বাড়ে।', 'More and varied examples improve accuracy.')] }),
      T.classify({ id: 'fi-08-a2', role: 'guided', difficulty: 'medium', title: L('বড় না ছোট?', 'Big or small?'), prompt: L('এবার অন্য একটি সেট দিয়ে চেষ্টা করো। কম উদাহরণ দিলে কী হয় দেখো।', 'Try another set. What happens if you give very few examples?'), set: 'big-small', hints: [L('প্রতিটি দলের কয়েকটি করে উদাহরণ দাও।', 'Give a few examples of each group.')] }),
      T.choice({ id: 'fi-08-a3', role: 'independent', difficulty: 'medium', title: L('ভুলের কারণ', 'Why the mistake?'), prompt: L('classifier শুধু আপেল দেখেছে। কলা দেখালে সে কী করবে?', 'A classifier only ever saw apples. What will it do with a banana?'), options: [L('সম্ভবত ভুল বলবে, কারণ সে কলা শেখেনি', 'Probably get it wrong — it never learned bananas'), L('ঠিক বলবে, AI সবকিছু জানে', 'Get it right — AI knows everything'), L('বন্ধ হয়ে যাবে', 'Shut down')], answers: [0], hints: [L('সে শুধু যা দেখেছে তা-ই শেখে।', 'It only learns from what it has seen.')] }),
    ],
    project: { title: ['AI Classification Simulator', 'AI Classification Simulator'], brief: ['নিজের training data দিয়ে একটি classifier ৮০%+ সঠিক বানাও এবং কেন সফল/ব্যর্থ হলো লিখে রাখো।', 'Train a classifier to 80%+ accuracy and write down why it worked or failed.'], steps: [['উদাহরণ যোগ করো।', 'Add examples.'], ['পরীক্ষা করে সঠিকতা দেখো।', 'Test and check accuracy.']], kind: 'in-app', activityId: 'fi-08-a1' },
    quiz: [
      q('fi-08-q1', 'machine-learning', ['Training data কী?', 'What is training data?'], [['label সহ উদাহরণ', 'Labelled examples'], ['একটি পাসওয়ার্ড', 'A password'], ['কোনো ছবি নয়', 'Not pictures']], 0, ['উদাহরণ দেখেই শেখা।', 'Learning comes from examples.']),
      q('fi-08-q2', 'machine-learning', ['ডেটা কম বা একপেশে হলে কী হয়?', 'What if the data is small or one-sided?'], [['ভুল বেশি হয়', 'More mistakes'], ['কিছুই হয় না', 'Nothing'], ['সবসময় নিখুঁত', 'Always perfect']], 0, ['ভালো ডেটা = ভালো ফল।', 'Better data gives better results.']),
    ],
    summary: [['ML উদাহরণ থেকে শেখে।', 'ML learns from examples.'], ['ডেটার মান ফলাফল ঠিক করে।', 'Data quality decides results.']],
    skills: ['machine-learning'], tags: ['ai'],
  }),

  lesson({
    id: 'fi-09', track: FI, module: 'fi-5', title: ['AI-এর সীমাবদ্ধতা ও দায়িত্ব', 'AI Limits and Responsibility'], minutes: 20, difficulty: 'medium',
    objectives: [['AI ভুল করতে পারে তা বোঝা', 'Understand that AI can be wrong'], ['পক্ষপাত ও গোপনীয়তা বিবেচনা', 'Consider bias and privacy']],
    why: ['AI সহায়ক, কিন্তু সবসময় সঠিক নয়। দায়িত্বের সাথে ব্যবহার করা শেখা জরুরি।', 'AI is helpful but not always right. Using it responsibly matters.'],
    explain: ['বড় ভাষা-মডেল (যেমন চ্যাট AI) বিশ্বাসযোগ্য শোনালেও ভুল তথ্য বানাতে পারে (hallucination)। প্রশিক্ষণের ডেটায় পক্ষপাত থাকলে ফলেও থাকে। AI-কে ব্যক্তিগত তথ্য (নাম-ঠিকানা-পাসওয়ার্ড) দিও না। গুরুত্বপূর্ণ তথ্য সবসময় নির্ভরযোগ্য উৎসে যাচাই করো।', 'Large language models (chat AIs) can sound confident and still make things up (hallucination). If the training data is biased, the results can be biased. Never give an AI private details (name, address, passwords). Always check important facts in a reliable source.'],
    definition: 'AI bias happens when an AI treats some people or things unfairly because of problems in its data or design.',
    realLife: ['বন্ধু আত্মবিশ্বাসের সাথে ভুল পথ বলতে পারে — তাই দুইবার যাচাই করি।', 'A friend can confidently give the wrong way, so we double-check.'],
    demo: [['🤖', 'AI আত্মবিশ্বাসী শোনায়।', 'AI sounds confident.'], ['⚠️', 'কিন্তু ভুল হতে পারে।', 'But it can be wrong.'], ['✅', 'আমি যাচাই করি।', 'I verify.']],
    activities: [
      T.scenario({ id: 'fi-09-a1', role: 'explore', title: L('AI-র উত্তর', 'The AI answer'), prompt: L('কী করা উচিত?', 'What should you do?'), hints: [L('কোন তথ্য আসলে ঠিক তা কীভাবে জানবে?','How can you know which fact is really true?')], scenario: L('একটি চ্যাট AI বলল: "বাংলাদেশের রাজধানী চট্টগ্রাম।" তুমি স্কুলের প্রকল্পে এটি লিখবে ভাবছ।', 'A chat AI says: “The capital of Bangladesh is Chattogram.” You were about to put it in a school project.'), options: [L('বই বা নির্ভরযোগ্য সাইটে যাচাই করব', 'Check a book or reliable website'), L('যেমন আছে লিখে দেব', 'Copy it as is'), L('AI-কে আবার একই প্রশ্ন করে বিশ্বাস করব', 'Ask the AI again and trust it')], answers: [0], why: [L('গুরুত্বপূর্ণ তথ্য সবসময় যাচাই করো — রাজধানী ঢাকা।', 'Always verify important facts — the capital is Dhaka.')] }),
      T.scenario({ id: 'fi-09-a2', role: 'guided', title: L('ব্যক্তিগত তথ্য', 'Private information'), prompt: L('কোনটি নিরাপদ?', 'Which is safe?'), hints: [L('ব্যক্তিগত তথ্য কখনো অনলাইনে দিতে নেই।','Private details should never go online.')], scenario: L('একটি AI অ্যাপ তোমার বাসার ঠিকানা ও ফোন নম্বর চাইছে "ভালো উত্তর দেওয়ার জন্য"।', 'An AI app asks for your home address and phone number “to give better answers”.'), options: [L('দেব না; বড়দের জিজ্ঞেস করব', 'Not share; ask a trusted adult'), L('দিয়ে দেব', 'Share them'), L('বন্ধুর নম্বর দেব', 'Share a friend’s number')], answers: [0], why: [L('ব্যক্তিগত তথ্য কখনো অনলাইনে দিও না।', 'Never share private details online.')] }),
      T.sort({ id: 'fi-09-a3', role: 'independent', difficulty: 'medium', title: L('AI-র ভালো ও ঝুঁকির ব্যবহার', 'Good and risky uses'), prompt: L('কোনগুলো ভালো ব্যবহার আর কোনগুলো ঝুঁকিপূর্ণ?', 'Which are good uses and which are risky?'), buckets: [L('ভালো ব্যবহার', 'Good use'), L('ঝুঁকিপূর্ণ', 'Risky')], items: [{ label: L('নতুন বিষয় সহজ করে বুঝে নেওয়া (পরে যাচাই করে)', 'Getting a topic explained simply (then verifying)'), bucket: 0 }, { label: L('বাড়ির কাজ AI-কে দিয়ে করিয়ে নিজের নামে জমা', 'Submitting AI-made homework as your own'), bucket: 1 }, { label: L('ছবি-তথ্যসহ পাসওয়ার্ড AI-কে দেওয়া', 'Giving an AI your password or private photos'), bucket: 1 }, { label: L('নিজের লেখা প্রোগ্রামের ভুল খুঁজতে সাহায্য নেওয়া', 'Getting help finding a bug in your own program'), bucket: 0 }], hints: [L('ভাবো: তুমি কি নিজে শিখছ আর তথ্য সুরক্ষিত?', 'Ask: are you still learning, and is your data safe?')] }),
    ],
    project: { title: ['AI ব্যবহারের নিয়ম', 'My AI rules'], brief: ['AI ব্যবহারের জন্য নিজের ৫টি নিয়ম লিখো।', 'Write 5 personal rules for using AI.'], steps: [['যাচাইয়ের নিয়ম।', 'A rule about checking facts.'], ['গোপনীয়তার নিয়ম।', 'A rule about privacy.']] },
    quiz: [
      q('fi-09-q1', 'ai-responsible', ['Hallucination কী?', 'What is hallucination?'], [['AI আত্মবিশ্বাসে ভুল তথ্য বানানো', 'An AI confidently making up wrong information'], ['AI ঘুমিয়ে পড়া', 'An AI falling asleep'], ['ছবি আঁকা', 'Drawing a picture']], 0, ['তাই যাচাই করা দরকার।', 'That is why we verify.']),
      q('fi-09-q2', 'ai-responsible', ['AI-কে কোনটি দেওয়া উচিত নয়?', 'What should you never give an AI?'], [['পাসওয়ার্ড ও ঠিকানা', 'Passwords and address'], ['একটি গণিতের প্রশ্ন', 'A maths question'], ['একটি রান্নার প্রশ্ন', 'A cooking question']], 0, ['ব্যক্তিগত তথ্য গোপন রাখো।', 'Keep private data private.']),
    ],
    summary: [['AI ভুল করতে পারে — যাচাই করো।', 'AI can be wrong — verify.'], ['ব্যক্তিগত তথ্য দিও না।', 'Do not share private data.']],
    skills: ['ai-responsible', 'cyber-safety'], tags: ['ai'],
  }),

  /* ============ M6: Cybersecurity ============ */
  lesson({
    id: 'fi-10', track: FI, module: 'fi-6', title: ['Cyber Safety', 'Cyber Safety'], minutes: 22, difficulty: 'medium',
    objectives: [['শক্ত পাসওয়ার্ড চেনা', 'Recognise strong passwords'], ['Phishing ও অচেনা মানুষ চেনা', 'Spot phishing and strangers']],
    why: ['অনলাইনে নিজেকে ও পরিবারকে নিরাপদ রাখা সবার দায়িত্ব।', 'Keeping yourself and your family safe online is everyone’s job.'],
    explain: ['শক্ত পাসওয়ার্ড লম্বা হয় ও কয়েকটি অক্ষর-সংখ্যা-চিহ্ন মেশানো থাকে; নিজের নাম বা জন্মদিন নয়। কখনো কারো সাথে পাসওয়ার্ড ভাগ করবে না। Phishing হলো ভুয়া বার্তা যা তোমাকে লিংকে ক্লিক বা তথ্য দিতে প্রলুব্ধ করে। সন্দেহ হলে থামো, ক্লিক করো না, বড়দের বলো।', 'A strong password is long and mixes letters, numbers and symbols — not your name or birthday. Never share passwords. Phishing is a fake message that tricks you into clicking or giving information. If unsure: stop, do not click, tell an adult.'],
    definition: 'Phishing is a trick that uses fake messages to steal information.',
    realLife: ['অচেনা কেউ দরজায় এসে চাবি চাইলে তুমি দাও না — অনলাইনেও একই।', 'You would not hand your key to a stranger at the door — same online.'],
    demo: [['🔑', 'পাসওয়ার্ড = বাড়ির চাবি।', 'A password is your house key.'], ['🎣', 'Phishing = টোপ।', 'Phishing is bait.'], ['🛑', 'থামো — ক্লিক নয় — বড়দের বলো।', 'Stop — do not click — tell an adult.']],
    activities: [
      T.sort({ id: 'fi-10-a1', role: 'explore', title: L('শক্ত না দুর্বল?', 'Strong or weak?'), prompt: L('পাসওয়ার্ডের ধরন ভাগ করো। (এগুলো নমুনা — আসল পাসওয়ার্ড কাউকে বলো না)', 'Sort the password styles. (These are samples — never reveal real passwords.)'), buckets: [L('শক্ত', 'Strong'), L('দুর্বল', 'Weak')], items: [{ label: L('123456', '123456'), bucket: 1 }, { label: L('MyDogLikes#Rain42!', 'MyDogLikes#Rain42!'), bucket: 0 }, { label: L('password', 'password'), bucket: 1 }, { label: L('Tr33-Mango$Kite9', 'Tr33-Mango$Kite9'), bucket: 0 }, { label: L('নিজের জন্মদিন', 'Your own birthday'), bucket: 1 }], hints: [L('লম্বা + মিশ্রিত + অনুমান করা কঠিন।', 'Long + mixed + hard to guess.')] }),
      T.scenario({ id: 'fi-10-a2', role: 'guided', title: L('ভুয়া বার্তা', 'A fake message'), prompt: L('তুমি কী করবে?', 'What will you do?'), hints: [L('তাড়াহুড়া আর বিনামূল্যের পুরস্কার — সন্দেহজনক!','Urgency and a free prize — suspicious!')], scenario: L('একটি মেসেজ: "অভিনন্দন! তুমি ফোন জিতেছ! এখনই লিংকে ক্লিক করে পাসওয়ার্ড দাও!"', 'A message: “Congratulations! You won a phone! Click the link and enter your password now!”'), options: [L('ক্লিক করব না; বড়দের দেখাব', 'Not click; show an adult'), L('লিংকে ক্লিক করব', 'Click the link'), L('বন্ধুদের ফরওয়ার্ড করব', 'Forward it to friends')], answers: [0], why: [L('তাড়াহুড়া ও পুরস্কারের লোভ phishing-এর লক্ষণ।', 'Urgency and prize bait are phishing signs.')] }),
      T.scenario({ id: 'fi-10-a3', role: 'independent', title: L('অচেনা বন্ধু', 'An unknown “friend”'), prompt: L('কী করা ঠিক?', 'What is right?'), hints: [L('"কাউকে বলো না" কেন বলছে?','Why would someone say “do not tell anyone”?')], scenario: L('অনলাইন গেমে একজন অচেনা মানুষ তোমার ছবি ও স্কুলের নাম চাইছে এবং বলছে "কাউকে বলো না"।', 'In an online game a stranger asks for your photo and school name and says “do not tell anyone”.'), options: [L('উত্তর দেব না, ব্লক করব ও বড়দের জানাব', 'Do not reply, block them and tell an adult'), L('ছবি পাঠাব', 'Send a photo'), L('স্কুলের নাম বলব', 'Tell them the school name')], answers: [0], why: [L('"কাউকে বলো না" — এটি বিপদের সংকেত।', '“Do not tell anyone” is a danger sign.')] }),
    ],
    project: { title: ['Cyber Safety Poster', 'Cyber Safety Poster'], brief: ['পরিবারের জন্য ৫টি অনলাইন নিরাপত্তা নিয়মের পোস্টার বানাও।', 'Make a poster of 5 online safety rules for your family.'], steps: [['পাসওয়ার্ডের নিয়ম।', 'A password rule.'], ['Phishing সম্পর্কে সতর্কতা।', 'A phishing warning.']] },
    quiz: [
      q('fi-10-q1', 'cyber-safety', ['কোনটি শক্ত পাসওয়ার্ড?', 'Which is the strongest password?'], ['12345', 'MyDogLikes#Rain42!', 'rafi2015'], 1, ['লম্বা ও মিশ্রিত।', 'Long and mixed.']),
      q('fi-10-q2', 'cyber-safety', ['সন্দেহজনক লিংক পেলে প্রথমে কী করবে?', 'First step when you get a suspicious link?'], [['ক্লিক না করে বড়দের বলো', 'Do not click; tell an adult'], ['ক্লিক করো', 'Click it'], ['ফরওয়ার্ড করো', 'Forward it']], 0, ['থামো, ভাবো, বলো।', 'Stop, think, tell.']),
    ],
    summary: [['শক্ত পাসওয়ার্ড লম্বা ও মিশ্রিত।', 'Strong passwords are long and mixed.'], ['সন্দেহ হলে ক্লিক নয়।', 'If unsure, do not click.']],
    skills: ['cyber-safety', 'safe-tech'], tags: ['cyber'],
  }),

  /* ============ M7: Data ============ */
  lesson({
    id: 'fi-11', track: FI, module: 'fi-7', title: ['SQL ও ডেটাবেস', 'SQL and Databases'], minutes: 28, difficulty: 'advanced',
    objectives: [['SELECT, WHERE, GROUP BY', 'SELECT, WHERE, GROUP BY'], ['UPDATE দিয়ে ডেটা বদলানো', 'Change data with UPDATE']],
    why: ['অ্যাপ ও ওয়েবসাইট তাদের তথ্য ডেটাবেসে রাখে; SQL দিয়ে সেখান থেকে প্রশ্ন করা যায়।', 'Apps and websites keep their data in databases; SQL lets you ask questions of it.'],
    explain: ['Database table-এ সারি (row) ও কলাম (column) থাকে। SELECT কলাম বাছে, WHERE সারি ছাঁকে, GROUP BY দল করে গণনা করে। UPDATE বিদ্যমান তথ্য বদলায়। এখানে SQL সত্যিই তোমার browser-এ (SQLite WebAssembly) চলে — তোমার ডেটা কোথাও যায় না।', 'A table has rows and columns. SELECT picks columns, WHERE filters rows, GROUP BY groups and counts. UPDATE changes existing data. Here SQL really runs inside your browser (SQLite WebAssembly) — nothing leaves your device.'],
    definition: 'SQL (Structured Query Language) is the language used to ask questions of a database.',
    realLife: ['স্কুলের নম্বরের খাতায় সারি = ছাত্র, কলাম = বিষয়।', 'In a school mark book, rows are students and columns are subjects.'],
    demo: [['🗃️', 'Table: সারি ও কলাম।', 'A table: rows and columns.'], ['🔍', 'SELECT … WHERE …', 'SELECT … WHERE …'], ['✏️', 'UPDATE: তথ্য সংশোধন।', 'UPDATE: correct data.']],
    activities: [
      T.sql({ id: 'fi-11-a1', role: 'explore', difficulty: 'easy', title: L('কলাম বাছাই', 'Pick columns'), prompt: L('students টেবিল থেকে শুধু name ও marks দেখাও।', 'From the students table show only name and marks.'), dataset: 'school', starter: 'SELECT * FROM students;', solution: 'SELECT name, marks FROM students', hints: [L('* এর জায়গায় কলামের নাম লেখো।', 'Replace * with the column names.')] }),
      T.sql({ id: 'fi-11-a2', role: 'guided', difficulty: 'medium', title: L('ছাঁকনি', 'Filter rows'), prompt: L('যাদের marks ৮০-এর বেশি তাদের name দেখাও।', 'Show the name of students whose marks are above 80.'), dataset: 'school', starter: 'SELECT name FROM students\n', solution: 'SELECT name FROM students WHERE marks > 80', hints: [L('WHERE marks > 80', 'WHERE marks > 80')] }),
      T.sql({ id: 'fi-11-a3', role: 'independent', difficulty: 'advanced', title: L('দল করে গণনা', 'Group and count'), prompt: L('shop ডেটায় প্রতিটি category-তে কয়টি পণ্য আছে দেখাও (category, count)।', 'In the shop data show how many products each category has (category, count).'), dataset: 'shop', starter: 'SELECT category, COUNT(*) FROM products\n', solution: 'SELECT category, COUNT(*) FROM products GROUP BY category', hints: [L('GROUP BY category যোগ করো।', 'Add GROUP BY category.')] }),
      T.sqlModify({ id: 'fi-11-a4', role: 'independent', title: L('তথ্য সংশোধন', 'Correct the data'), prompt: L('Fahim-এর marks ৬০ করো (UPDATE ব্যবহার করে — WHERE ভুলো না!)।', 'Set Fahim’s marks to 60 using UPDATE — do not forget WHERE!'), dataset: 'school', starter: 'UPDATE students SET marks = 60', solution: "UPDATE students SET marks = 60 WHERE name = 'Fahim'", verify: 'SELECT name, marks FROM students ORDER BY id', hints: [L("WHERE name = 'Fahim' যোগ করো।", "Add WHERE name = 'Fahim'."), L('WHERE ছাড়া সবার marks বদলে যাবে!', 'Without WHERE everyone changes!')] }),
    ],
    project: { title: ['Student Database Explorer', 'Student Database Explorer'], brief: ['SQL Lab-এ নিজে ৩টি প্রশ্ন বানিয়ে উত্তর বের করো (সর্বোচ্চ নম্বর, গড়, শহর অনুযায়ী গণনা)।', 'In the SQL Lab write 3 questions of your own (highest marks, average, count per city).'], steps: [['ORDER BY দিয়ে সর্বোচ্চ বের করো।', 'Use ORDER BY to find the top.'], ['GROUP BY দিয়ে গণনা।', 'Count with GROUP BY.']], kind: 'in-app', activityId: 'fi-11-a3' },
    quiz: [
      q('fi-11-q1', 'sql', ['কোনটি সারি ছাঁকে?', 'Which filters rows?'], ['SELECT', 'WHERE', 'GROUP BY'], 1, ['WHERE শর্ত দেয়।', 'WHERE gives the condition.']),
      q('fi-11-q2', 'sql', ['WHERE ছাড়া UPDATE করলে কী হয়?', 'What if you UPDATE without WHERE?'], [['সব সারি বদলে যায়', 'Every row changes'], ['কিছুই না', 'Nothing'], ['একটি সারি বদলায়', 'One row changes']], 0, ['খুব সাবধান!', 'Be very careful!']),
    ],
    summary: [['SELECT … FROM … WHERE …', 'SELECT … FROM … WHERE …'], ['UPDATE-এ WHERE অবশ্যই।', 'Always use WHERE with UPDATE.']],
    skills: ['sql'], tags: ['data'],
  }),

  /* ============ M8: Robotics ============ */
  lesson({
    id: 'fi-12', track: FI, module: 'fi-8', title: ['Robotics ও IoT Simulation', 'Robotics and IoT Simulation'], minutes: 22, difficulty: 'medium',
    objectives: [['Sensor ও actuator-এর পার্থক্য', 'Tell sensors from actuators'], ['নিয়ম লিখে simulation চালানো', 'Write rules and run simulations']],
    why: ['স্মার্ট বাড়ি, গাড়ি ও রোবট সবাই সেন্সর পড়ে নিয়ম অনুযায়ী কাজ করে।', 'Smart homes, cars and robots read sensors and act on rules.'],
    explain: ['Sensor পরিবেশ থেকে তথ্য নেয় (তাপ, আলো, দূরত্ব)। Actuator কাজ করে (পাম্প, মোটর, বাতি)। নিয়ম: IF সেন্সর-মান শর্ত THEN actuator। IoT = ইন্টারনেটে যুক্ত ডিভাইস। এখানে সবকিছু browser-এর simulation — কোনো হার্ডওয়্যার লাগে না।', 'A sensor reads the world (heat, light, distance). An actuator acts (pump, motor, light). A rule is: IF sensor value condition THEN actuator. IoT means internet-connected devices. Everything here is a browser simulation — no hardware needed.'],
    definition: 'A sensor measures something; an actuator does something.',
    realLife: ['ফ্যান: তাপমাত্রা সেন্সর + মোটর।', 'A smart fan: temperature sensor + motor.'],
    demo: [['👁️', 'সেন্সর পড়ে।', 'The sensor reads.'], ['🧠', 'নিয়ম সিদ্ধান্ত নেয়।', 'The rule decides.'], ['⚙️', 'Actuator কাজ করে।', 'The actuator acts.']],
    activities: [
      T.rules({ id: 'fi-12-a1', role: 'explore', difficulty: 'easy', title: L('গাছে পানি', 'Plant watering'), prompt: L('মাটি কত % শুকনো হলে পাম্প চালু হবে? নিয়ম বানিয়ে পরীক্ষা করো।', 'At what soil moisture should the pump start? Build the rule and test.'), sim: 'plant', hints: [L('শুকনো মাটি ১০–৩০%; ভেজা ৫৫%+। মাঝামাঝি সীমা বাছো।', 'Dry is 10–30%, wet 55%+. Pick a limit in between.')] }),
      T.rules({ id: 'fi-12-a2', role: 'guided', title: L('স্মার্ট ট্রাফিক', 'Smart traffic'), prompt: L('কয়টির বেশি গাড়ি হলে সবুজ আলো?', 'Green for more than how many cars?'), sim: 'traffic', hints: [L('২টি গাড়িতে লাল, ৮টিতে সবুজ — মাঝামাঝি।', '2 cars → red, 8 cars → green — somewhere between.')] }),
      T.rules({ id: 'fi-12-a3', role: 'independent', title: L('বাধা এড়ানো রোবট', 'Obstacle robot'), prompt: L('দূরত্ব কত cm-এর কম হলে রোবট থামবে?', 'Stop when the distance is less than how many cm?'), sim: 'obstacle', hints: [L('১৫ cm-এ থামতে হবে, ৬০ cm-এ চলতে পারে।', 'Must stop at 15 cm, can go at 60 cm.')] }),
    ],
    project: { title: ['Smart Plant Watering Simulator', 'Smart Plant Watering Simulator'], brief: ['গাছে পানি দেওয়ার নিয়ম বানিয়ে সব পরিস্থিতিতে সঠিক করো এবং ব্যাখ্যা লিখো।', 'Build the plant-watering rule so every situation is right, and write your explanation.'], steps: [['নিয়ম বানাও।', 'Build the rule.'], ['সব পরিস্থিতি পরীক্ষা করো।', 'Test every situation.']], kind: 'in-app', activityId: 'fi-12-a1' },
    quiz: [
      q('fi-12-q1', 'robotics', ['কোনটি actuator?', 'Which is an actuator?'], [['তাপমাত্রা সেন্সর', 'Temperature sensor'], ['পানির পাম্প', 'Water pump'], ['আলো সেন্সর', 'Light sensor']], 1, ['actuator কাজ করে।', 'An actuator performs an action.']),
      q('fi-12-q2', 'robotics', ['IoT মানে?', 'What does IoT mean?'], [['ইন্টারনেটে যুক্ত ডিভাইস', 'Internet-connected devices'], ['একটি game', 'A game'], ['একটি ভাষা', 'A language']], 0, ['Internet of Things।', 'Internet of Things.']),
    ],
    summary: [['Sensor পড়ে, actuator কাজ করে।', 'Sensors read, actuators act.'], ['নিয়ম = IF শর্ত THEN কাজ।', 'Rule = IF condition THEN action.']],
    skills: ['robotics', 'conditions'], tags: ['robotics'],
  }),
];
