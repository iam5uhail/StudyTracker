// Complete 6-Month Java Full Stack Developer Syllabus (Smart Programming by Deepak Panwar)
// 62 Modules • 541 Topics • 7 Projects • 181 Days (01 Jan 2027 – 30 Jun 2027)

export const COURSE_START_DATE = "2027-01-01";
export const COURSE_END_DATE = "2027-06-30";
export const COURSE_TOTAL_DAYS = 181;

export const TRACK_CATEGORIES = [
  { id: 'core-java', name: 'Core Java', shortName: 'Core Java', color: 'amber', description: 'Fundamentals, OOP, Exceptions, Arrays, Strings, Multithreading, I/O, Collections & Java 8' },
  { id: 'dsa', name: 'DSA & LeetCode', shortName: 'DSA', color: 'violet', description: 'Algorithms, Arrays, Two Pointers, Sliding Window, Linked List, Stack, Queue, Hashing, Recursion, Trees, Trie, Graph & DP' },
  { id: 'frontend', name: 'Frontend', shortName: 'Frontend', color: 'sky', description: 'HTML5, XML, CSS3, Responsive Design, JavaScript, jQuery, Bootstrap & AJAX' },
  { id: 'advance-java', name: 'Advance Java', shortName: 'Adv. Java', color: 'orange', description: 'MySQL setup, Servlets, Filters, Session Management, JSP & MVC Design Pattern' },
  { id: 'spring-boot', name: 'Spring & Spring Boot', shortName: 'Spring Boot', color: 'emerald', description: 'Spring Core, AOP, MVC, Spring Boot, Thymeleaf, Security (OAuth2/JWT), Microservices & REST APIs' },
  { id: 'database', name: 'Database & ORM', shortName: 'DB & ORM', color: 'cyan', description: 'SQL, JDBC, Spring JDBC, DAO Pattern, Hibernate, JPA & Spring Data JPA' },
  { id: 'tools', name: 'Tools & Servers', shortName: 'Tools', color: 'slate', description: 'Networking Basics, Apache Tomcat Server, Maven Build Tool & Java IDEs' },
  { id: 'projects', name: '7 Real-World Projects', shortName: 'Projects', color: 'rose', description: 'Console Games, TicTacToe, Bank App, Notepad Editor, Job Portal, Education CRM & GitHub Portfolio' }
];

export const COURSE_MONTHS = [
  { id: 'month-1', monthNum: 1, label: 'Month 1 • Jan 2027', shortLabel: 'Jan 2027', startDay: 1, endDay: 31, focus: 'Core Java Basics, Control Flow, OOP & Mini Projects' },
  { id: 'month-2', monthNum: 2, label: 'Month 2 • Feb 2027', shortLabel: 'Feb 2027', startDay: 32, endDay: 59, focus: 'Multithreading, I/O, Collections, Java 8 & DSA Foundations' },
  { id: 'month-3', monthNum: 3, label: 'Month 3 • Mar 2027', shortLabel: 'Mar 2027', startDay: 60, endDay: 90, focus: 'DSA Strings, Linked List, Stack, Queue, Hashing, Recursion & Trees' },
  { id: 'month-4', monthNum: 4, label: 'Month 4 • Apr 2027', shortLabel: 'Apr 2027', startDay: 91, endDay: 120, focus: 'Graphs, DP, Frontend (HTML/CSS/JS/Bootstrap), Servlets, JSP & Spring Core' },
  { id: 'month-5', monthNum: 5, label: 'Month 5 • May 2027', shortLabel: 'May 2027', startDay: 121, endDay: 151, focus: 'Spring MVC, Spring Boot, Security, Microservices, REST APIs, SQL & JDBC' },
  { id: 'month-6', monthNum: 6, label: 'Month 6 • Jun 2027', shortLabel: 'Jun 2027', startDay: 152, endDay: 181, focus: 'Hibernate, JPA, Tools, Job Portal, Education CRM & GitHub Hosting' }
];

export const SYLLABUS_MODULES = [
  {
    id: 'mod-01',
    moduleNum: 1,
    title: 'Core Java - Java Fundamentals',
    categoryId: 'core-java',
    isProject: false,
    topics: [
      'Java Introduction, Edition, History, Uses, Features',
      'Java Software Installation & JDK Architecture',
      'Java First Program (Modern & Traditional); Run Java Program',
      'Java main() Method Different Syntaxes',
      'How Java Works Internally',
      'JVM Deep Architecture',
      'Java Programs (Modern Approach)'
    ]
  },
  {
    id: 'mod-02',
    moduleNum: 2,
    title: 'Core Java - Programming Language Terms & Fundamentals',
    categoryId: 'core-java',
    isProject: false,
    topics: [
      'Data Types, Variables, Literals',
      'Wrapper Classes, Boxing & Unboxing',
      'Type Casting (Widening & Narrowing)',
      'Character Encoding Standards, Number System',
      'Operators',
      'Separators, Keywords; Identifiers; Java Naming Conventions',
      'Take User Input (3 Different Ways)'
    ]
  },
  {
    id: 'mod-03',
    moduleNum: 3,
    title: 'Core Java - Control Statements',
    categoryId: 'core-java',
    isProject: false,
    topics: [
      'Selection Statements (if, if-else, if-else-if, switch)',
      'Selection Statements Tasks',
      'Iteration Or Looping Statements - Part 1 (for loop)',
      'Iteration Or Looping Statements - Part 2 (while, do-while loop)',
      'Iteration Or Looping Statements Tasks',
      'Jump Statements (break, continue & return)',
      'Control Statements Programs',
      'Nested for loop Concept',
      'Star Pattern Programs -1',
      'Star Pattern Programs -2',
      'Numbers Pattern Programs',
      'Character Pattern Programs'
    ]
  },
  {
    id: 'mod-04',
    moduleNum: 4,
    title: 'Console Based Games (Project 1)',
    categoryId: 'projects',
    isProject: true,
    topics: [
      'Guess The Number Game',
      'Rock Scissor Paper Game'
    ]
  },
  {
    id: 'mod-05',
    moduleNum: 5,
    title: 'Core Java - Object Oriented Programming (OOP)',
    categoryId: 'core-java',
    isProject: false,
    topics: [
      'Programming Paradigm Deep Explanation',
      'Class, Objects & Methods',
      'Development Best Practices',
      "OOP's Task 1",
      'Types of Classes & Methods',
      'Object Creation & Memory Management',
      'Constructors (Types & Use in Projects)',
      'Access Modifiers (private, default, protected, public)',
      'Packages (Pre-defined & User-defined Packages)',
      'Modules (System & User-Defined Modules); Package vs Modules',
      'Encapsulation; POJO Class; Java Bean Class',
      'Relationship Between Java Classes - Part 1 (IS-A or Inheritance)',
      'Relationship Between Java Classes - Part 2 (HAS-A or Association); Aggregation & Composition',
      'Relationship Between Java Classes - Part 3 (USES-A or Dependency)',
      'Tightly & Loosely Coupled Classes',
      'Polymorphism (Method Overloading & Method Overriding)',
      'Covariant Return Types; Automatic Type Promotion; Upcasting & Downcasting',
      'Abstraction (Abstract Classes & Interfaces)',
      'Use of Interfaces in Project Development',
      '"final" Keyword; Immutable Class',
      '"this" & "super" Keyword',
      'Static Variables & Static Methods',
      'Static Blocks & Instance Blocks',
      'Nested Classes (Inner Class & Static Nested Class)',
      'Utility & Helper Class',
      'Enum, Record & Singleton Classes'
    ]
  },
  {
    id: 'mod-06',
    moduleNum: 6,
    title: 'Core Java - GUI Programming (AWT & Swing)',
    categoryId: 'core-java',
    isProject: false,
    topics: [
      'AWT & Swing Frame Design',
      'Event Handling in AWT'
    ]
  },
  {
    id: 'mod-07',
    moduleNum: 7,
    title: 'GUI Based Game (Project 2)',
    categoryId: 'projects',
    isProject: true,
    topics: [
      'TicTacToe Game'
    ]
  },
  {
    id: 'mod-08',
    moduleNum: 8,
    title: 'Core Java - Exception Handling',
    categoryId: 'core-java',
    isProject: false,
    topics: [
      'Error & Exception (Checked & Unchecked)',
      'Internal Working of Exception',
      'Try-Catch Block; Different Ways to Print Exception',
      'Multiple Catch Blocks; Multi-Catch Block',
      'Finally Block; Try-with-Resource',
      '"throw" & "throws" Keyword',
      'Custom Exception Classes (User Defined Exception Classes)'
    ]
  },
  {
    id: 'mod-09',
    moduleNum: 9,
    title: 'Console Based Application (Bank App) (Project 3)',
    categoryId: 'projects',
    isProject: true,
    topics: [
      'Bank App (Part 1) - Create System Architecture',
      'Bank App (Part 2) - Admin Panel',
      'Bank App (Part 3) - Customer Panel with Exception Handling'
    ]
  },
  {
    id: 'mod-10',
    moduleNum: 10,
    title: 'Core Java - Arrays + Logical Questions',
    categoryId: 'core-java',
    isProject: false,
    topics: [
      'Array Introduction; Features; Advantages & Disadvantages',
      'Single Dimensional Array (1D Array)',
      '1D Array Operations (Part 1)',
      '1D Array Operations (Part 2)',
      '1D Array Programs (Part 1)',
      '1D Array Programs (Part 2)',
      '1D Array Programs (Part 3)',
      '1D Array Programs (Part 4)',
      'Multi Dimensional Array (2D Array)',
      'Matrix Array; Jagged Array; Anonymous Array',
      '2D & Matrix Array Programs',
      'Higher Dimensional Arrays (3D, 4D etc Arrays)',
      'Arrays Class (Utility Class)'
    ]
  },
  {
    id: 'mod-11',
    moduleNum: 11,
    title: 'Core Java - String; StringBuffer & StringBuilder',
    categoryId: 'core-java',
    isProject: false,
    topics: [
      'String Introduction',
      'String Constant Pool (SCP); String Object & Immutability',
      'String Class; Constructors & Methods',
      'StringBuffer & StringBuilder Classes',
      'String Programs (Part 1)',
      'String Programs (Part 2)'
    ]
  },
  {
    id: 'mod-12',
    moduleNum: 12,
    title: 'Core Java - Multithreading & Synchronization',
    categoryId: 'core-java',
    isProject: false,
    topics: [
      'Multithreading Introduction',
      'Thread Creation - Using Runnable Interface (Part 1); Multithreading Case Studies',
      'Thread Creation - Using Thread Class (Part 2); Thread Life Cycle',
      'Thread Class Methods (Part 1)',
      'Thread Class Methods (Part 2)',
      'Thread Class Methods (Part 3)',
      'Synchronization (Part 1)',
      'Synchronization (Part 2)',
      'Synchronization (Part 3)',
      'ThreadGroup Class; Thread-Pool Framework',
      'Callable & Future Interface; ThreadLocal Class'
    ]
  },
  {
    id: 'mod-13',
    moduleNum: 13,
    title: 'Core Java - Java Input / Output & Serialization',
    categoryId: 'core-java',
    isProject: false,
    topics: [
      'Java IO Introduction',
      'Byte Stream Classes & Explanation',
      'Character Stream Classes & Explanation',
      'Dynamic Input Approach',
      'File Handling With Programs',
      'Serialization, Deserialization & Externalization'
    ]
  },
  {
    id: 'mod-14',
    moduleNum: 14,
    title: 'GUI Based Application (Notepad Editor) (Project 4)',
    categoryId: 'projects',
    isProject: true,
    topics: [
      'Notepad Editor - Designing',
      'Notepad Editor - Backend'
    ]
  },
  {
    id: 'mod-15',
    moduleNum: 15,
    title: 'Core Java - Collections Framework & Generics',
    categoryId: 'core-java',
    isProject: false,
    topics: [
      'Introduction To Collections Framework',
      'Collection (Interface)',
      'List (Interface) & ArrayList (Class) - Part 1',
      'ArrayList (Class) - Part 2',
      'LinkedList (Class)',
      'Vector (Legacy Class)',
      'Stack (Legacy Class)',
      'Cursors in Collection (Enumeration, Iterator & ListIterator)',
      'Set (Interface) & HashSet (Class)',
      'LinkedHashSet (Class), SortedSet & NavigableSet (Interfaces)',
      'TreeSet (Class)',
      'Comparable & Comparator (Interfaces)',
      'Queue (Interface); PriorityQueue (Class); Deque & ArrayDeque (Class)',
      'Abstract Design Pattern & Map (Interface)',
      'Entry (Interface) & HashMap (Class)',
      'LinkedHashMap, IdentityHashMap & WeakHashMap (Classes)',
      'SortedMap, NavigableMap (Interfaces); TreeMap (Class)',
      'Hashtable (Legacy Class); Working of Hashtable & HashMap',
      'Dictionary, Properties & Concurrent Collections',
      'Generics'
    ]
  },
  {
    id: 'mod-16',
    moduleNum: 16,
    title: 'Core Java - Functional Programming (Java 8 Features)',
    categoryId: 'core-java',
    isProject: false,
    topics: [
      'Default & Static Methods In Interface; Functional Interfaces',
      'Lambda Functions',
      'Predicate, Function, Consumer, Supplier (Functional Interfaces)',
      'Stream API',
      'Method Reference & Constructor Reference',
      'Date & Time API'
    ]
  },
  {
    id: 'mod-17',
    moduleNum: 17,
    title: 'DSA - Foundation (Basics of Algorithm)',
    categoryId: 'dsa',
    isProject: false,
    topics: [
      'DSA Introduction; Types of Data Structures; Use of DSA',
      'Function Expression [ f(n) ] with Examples',
      'Simplified Function Expression (Rules); Growth Function Graph',
      'Asymptotic Notations - Big O, Big Ω, Big Θ',
      'Algorithm Analysis (Time & Space Complexity)'
    ]
  },
  {
    id: 'mod-18',
    moduleNum: 18,
    title: 'DSA - Arrays + Problem Solving Questions',
    categoryId: 'dsa',
    isProject: false,
    topics: [
      'Array Introduction; Array Memory Concept',
      'Single Dimensional (1D) Array (Declare, Create & Initialize)',
      'Array Operations - Part 1 (Traversal, Insertion, Updation)',
      'Array Operations - Part 2 (Deletion, Searching, Sorting)',
      'Iterative & Brute Force Approach + Logical Problems',
      'Iterative Approach Programs (Part 1)',
      'Iterative Approach Programs (Part 2)',
      'Brute Force Approach Programs (Part 1)',
      'Brute Force Approach Programs (Part 2)',
      'Searching (Binary) & Sorting (Selection, Insertion) Algorithms',
      'Multi-Dimensional (2D) Array (Declaration, Creation, Initialize & Traverse)',
      'Matrix Array; Jagged Array; Anonymous Array',
      'Multi-Dimensional Array Programs',
      'Higher Dimensional Arrays (3D, 4D, 5D ... Array)'
    ]
  },
  {
    id: 'mod-19',
    moduleNum: 19,
    title: 'DSA - Two Pointers Technique + LeetCode Questions',
    categoryId: 'dsa',
    isProject: false,
    topics: [
      'Two Pointers Technique + Problem Solving Questions',
      'LeetCode Questions (Part 1) - Same Direction',
      'LeetCode Questions (Part 2) - Opposite Direction',
      'LeetCode Questions (Part 3) - Mixed Types'
    ]
  },
  {
    id: 'mod-20',
    moduleNum: 20,
    title: 'DSA - Sliding Window + LeetCode Questions',
    categoryId: 'dsa',
    isProject: false,
    topics: [
      'Sliding Window introduction + Problem Solving Questions',
      'LeetCode Questions (Part 1) - Fixed Size Sliding Window',
      'LeetCode Questions (Part 2) - Variable Size'
    ]
  },
  {
    id: 'mod-21',
    moduleNum: 21,
    title: "DSA - Kadane's Algorithm + LeetCode Questions",
    categoryId: 'dsa',
    isProject: false,
    topics: [
      "Kadane's Algorithm (Part 1) + Problem Solving Questions",
      "Kadane's Algorithm (Part 2) + Problem Solving Questions",
      'LeetCode Questions (Part 1)',
      'Circular Array; LeetCode Questions (Part 2)',
      'LeetCode Questions (Part 3)'
    ]
  },
  {
    id: 'mod-22',
    moduleNum: 22,
    title: 'DSA - Prefix & Suffix Technique + LeetCode Questions',
    categoryId: 'dsa',
    isProject: false,
    topics: [
      'Prefix & Suffix Technique (Part 1)',
      'XOR (Exclusive OR) + Rules + Logical Questions',
      'Prefix & Suffix Technique (Part 2)',
      'LeetCode Questions (Part 1) - Range Sum Problems',
      'LeetCode Questions (Part 2) - Range Sum Problems 2D Array',
      'LeetCode Questions (Part 3) - Subarray Sum Problems',
      'LeetCode Questions (Part 4)'
    ]
  },
  {
    id: 'mod-23',
    moduleNum: 23,
    title: 'DSA - Infosys Placement Discussion',
    categoryId: 'dsa',
    isProject: false,
    topics: [
      'Infosys Interview Discussion'
    ]
  },
  {
    id: 'mod-24',
    moduleNum: 24,
    title: 'DSA - Strings + LeetCode Questions',
    categoryId: 'dsa',
    isProject: false,
    topics: [
      'String Introduction',
      'String Constant Pool (SCP); String Object & Immutability',
      'String Class Constructors & Methods',
      'StringBuffer & StringBuilder Class',
      'String Programs (Part 1)',
      'String Programs (Part 2)',
      'LeetCode Questions (Part 1)',
      'LeetCode Questions (Part 2)',
      'LeetCode Questions (Part 3)',
      'KMP (Knuth-Morris-Pratt) Algorithm'
    ]
  },
  {
    id: 'mod-25',
    moduleNum: 25,
    title: 'DSA - Dynamic Arrays (Array List & Vector) + LeetCode Questions',
    categoryId: 'dsa',
    isProject: false,
    topics: [
      'Dynamic Array Introduction & Its Working',
      'Dynamic Array Implementation (Part 1)',
      'Dynamic Array Implementation (Part 2)',
      'Dynamic Array (Array List) LeetCode Questions',
      'Vector Introduction'
    ]
  },
  {
    id: 'mod-26',
    moduleNum: 26,
    title: 'DSA - Linked List + LeetCode Questions',
    categoryId: 'dsa',
    isProject: false,
    topics: [
      'Linked List Introduction',
      'Singly Linked List (SLL) Introduction; SLL Implementation (Part 1)',
      'Singly Linked List (SLL) Implementation (Part 2)',
      'Singly Linked List (SLL) Implementation (Part 3)',
      'Doubly Linked List (DLL) Introduction; DLL Implementation (Part 1)',
      'Doubly Linked List (DLL) Implementation (Part 2)',
      'Circular Singly Linked List (CSLL) Introduction; CSLL Implementation (Part 1)',
      'Circular Singly Linked List (CSLL) Implementation (Part 2)',
      'Circular Doubly Linked List (CDLL) Introduction; CDLL Implementation (Part 1)',
      'Circular Doubly Linked List (CDLL) Implementation (Part 2)',
      'LeetCode Questions (Part 1)',
      'LeetCode Questions (Part 2)',
      'Fast & Slow Pointers Technique + LeetCode Questions'
    ]
  },
  {
    id: 'mod-27',
    moduleNum: 27,
    title: 'DSA - Stack + LeetCode Questions',
    categoryId: 'dsa',
    isProject: false,
    topics: [
      'Stack Introduction; Stack Implementation in Java Collections',
      'Stack using Arrays',
      'Stack using Array List',
      'Stack using Linked List',
      'LeetCode Questions (Part 1)',
      'LeetCode Questions (Part 2)',
      'Monotonic Stack: LeetCode Questions'
    ]
  },
  {
    id: 'mod-28',
    moduleNum: 28,
    title: 'DSA - Queue + LeetCode Questions',
    categoryId: 'dsa',
    isProject: false,
    topics: [
      'Queue & Simple Queue Implementation',
      'Circular Queue (Part 1)',
      'Circular Queue (Part 2)',
      'Deque - Part 1 (using Circular Array)',
      'Deque - Part 2 (Task Completed)',
      'Deque - Part 3 (using Doubly Linked List)',
      'Priority Queue - Introduction',
      'Priority Queue - Implementation (Part 1)',
      'Priority Queue - Implementation (Part 2)',
      'LeetCode Questions (Part 1)',
      'LeetCode Questions (Part 2)',
      'LeetCode Questions (Part 3)'
    ]
  },
  {
    id: 'mod-29',
    moduleNum: 29,
    title: 'DSA - Hashing Data Structures + LeetCode Questions',
    categoryId: 'dsa',
    isProject: false,
    topics: [
      'Map, Entry, HashMap Introduction & Programs',
      'HashMap Task (Billing System) Part 1',
      'HashMap Task (Billing System) Part 2',
      'HashMap Programs - 1',
      'HashMap Programs - 2',
      'HashMap Programs - 3',
      'HashMap Programs - 4',
      'HashMap Programs - 5',
      'Set & HashSet',
      'HashSet Programs',
      'Hashing Terminologies (Hash Code, Hash Value, Hash Function)',
      'hashCode() method Deep Explanation',
      'Hashing technique (Hashing, Compression, Collision Handling)',
      'LeetCode Questions (Part 1)',
      'LeetCode Questions (Part 2)'
    ]
  },
  {
    id: 'mod-30',
    moduleNum: 30,
    title: 'DSA - Recursion + Problem Solving Questions',
    categoryId: 'dsa',
    isProject: false,
    topics: [
      'Recursion Deep Introduction with Programs',
      'Tail & Non-Tail Recursion (Head & Non-Head) with Programs',
      'Direct & Indirect Recursion with Programs; Dice Coin Game',
      'Linear & Tree Recursion',
      'Recursion Problem Solving Questions'
    ]
  },
  {
    id: 'mod-31',
    moduleNum: 31,
    title: 'DSA - Tree (Binary Tree; BST, AVL Tree) + LeetCode Questions',
    categoryId: 'dsa',
    isProject: false,
    topics: [
      'Tree Introduction; Binary Tree (BT) Introduction',
      'Binary Tree Implementation (Part 1)',
      'Binary Tree Implementation (Part 2)',
      'Binary Tree Traversal (Inorder, Preorder, Postorder)',
      'Binary Tree Traversal (Level Order)',
      'Min & Max in BST',
      'Lowest Common Ancestor (LCA)',
      'Problem Solving Questions (BST)',
      'AVL (Self Balancing Tree) Introduction',
      'AVL Rotations (Left Rotation, Right Rotation, LR & RL Rotation)',
      'AVL Tree Implementation',
      'Rebalancing Process',
      'Problem Solving Questions (AVL)'
    ]
  },
  {
    id: 'mod-32',
    moduleNum: 32,
    title: 'DSA - Trie + Problem Solving',
    categoryId: 'dsa',
    isProject: false,
    topics: [
      'Trie Introduction',
      'Prefix Tree',
      'Trie Implementation',
      'Applications of Trie (Auto-complete, Dictionary Search, Prefix Matching)',
      'Problem Solving Questions'
    ]
  },
  {
    id: 'mod-33',
    moduleNum: 33,
    title: 'DSA - Graph + Problem Solving',
    categoryId: 'dsa',
    isProject: false,
    topics: [
      'Graph Introduction',
      'Types of Graph (Directed, Undirected, Weighted & Unweighted Graph)',
      'Graph Representation (Adjacency Matrix & Adjacency List)',
      'Graph Traversal Techniques (BFS - Breadth First Search & DFS - Depth First Search)',
      'Graph Implementation',
      'Problem Solving Questions'
    ]
  },
  {
    id: 'mod-34',
    moduleNum: 34,
    title: 'DSA - Dynamic Programming + Problem Solving',
    categoryId: 'dsa',
    isProject: false,
    topics: [
      'DP Introduction',
      'Memoization (Top-Down)',
      'Tabulation (Bottom-Up)',
      'Problem Solving Questions'
    ]
  },
  {
    id: 'mod-35',
    moduleNum: 35,
    title: 'HTML, XML & CSS',
    categoryId: 'frontend',
    isProject: false,
    topics: [
      'HTML Introduction & Tags',
      'XML (Extensible Markup Language)',
      'CSS (Part 1)',
      'CSS (Part 2)',
      'CSS (Part 3), Simple HTML, CSS Web Template',
      'CSS (Part 4); HTML 5',
      'Responsive Web Template in HTML 5 & CSS (Part 1)',
      'Responsive Web Template in HTML 5 & CSS (Part 2)'
    ]
  },
  {
    id: 'mod-36',
    moduleNum: 36,
    title: 'JavaScript',
    categoryId: 'frontend',
    isProject: false,
    topics: [
      'JavaScript (Part 1) - Introduction',
      'JavaScript (Part 2) - Functions, BOM, DOM',
      'JavaScript (Part 3) - Events',
      'JavaScript (Part 4) - RegEx & Form Validation'
    ]
  },
  {
    id: 'mod-37',
    moduleNum: 37,
    title: 'jQuery, Bootstrap & AJAX',
    categoryId: 'frontend',
    isProject: false,
    topics: [
      'jQuery (Part 1) - Introduction & Programs',
      'jQuery (Part 2) - Programs & Animations',
      'jQuery (Part 3) - Gallery & Sliders',
      'Bootstrap (Part 1) - Introduction & Layout Classes',
      'Bootstrap (Part 2) - Bootstrap Templates & Other Classes',
      'Bootstrap (Part 3) - Bootstrap CSS Components',
      'Bootstrap (Part 4) - Bootstrap JS Components',
      'AJAX Introduction & Programs'
    ]
  },
  {
    id: 'mod-38',
    moduleNum: 38,
    title: 'Advance Java Introduction',
    categoryId: 'advance-java',
    isProject: false,
    topics: [
      'Advance Java Syllabus',
      'How Big is Advance Java (Introduction)',
      "Software's Installation",
      'Download & Install MySQL 8'
    ]
  },
  {
    id: 'mod-39',
    moduleNum: 39,
    title: 'Servlets',
    categoryId: 'advance-java',
    isProject: false,
    topics: [
      'Java EE Introduction; CGI, Servlet & JSP Introduction',
      'Servlet Introduction; Create Servlets & Servlet Life Cycle',
      'HttpServlet Hierarchy',
      'Deployment Descriptor File (web.xml)',
      'Create First Servlet App; Deploy war File',
      'Servlet Deep Flow Explanation',
      'Servlet Program using IDE (Netbeans & Eclipse)',
      'Request Object (HttpServletRequest & HttpServletResponse)',
      'Http Methods; Difference between GET & POST',
      'ServletContext & ServletConfig Object',
      'Servlet Communication with Browser, Web Components & Applets',
      'sendRedirect() vs RequestDispatcher',
      'Session Management - HttpSession & HttpSession Internal Working',
      'Session Management - Cookies, URL-Rewriting & Hidden Form Field',
      'Annotations in Servlets (& Java)',
      'Servlet Filters',
      'Send e-mail in Java (Java Mail API)'
    ]
  },
  {
    id: 'mod-40',
    moduleNum: 40,
    title: 'JSP (Java Server Pages)',
    categoryId: 'advance-java',
    isProject: false,
    topics: [
      'Introduction to JSP; Servlets & JSP Comparison',
      'Lifecycle of JSP & Backend Working',
      "Create JSP in IDE's & JSP Tags Categories",
      'JSP Scripting Tags (Scripting, Declarative & Expression Tag)',
      'JSP Directive Tags (Page Directive Attributes, Include & Taglib Directive Tag)',
      'JSP Implicit Objects; JSP Scopes',
      'JSP Standard Action Tags (Part 1)',
      'JSP Standard Action Tags (Part 2)',
      'JSP Custom Action Tags',
      'Expression Language (EL); JSTL',
      'MVC Design Pattern'
    ]
  },
  {
    id: 'mod-41',
    moduleNum: 41,
    title: 'Spring Core Module',
    categoryId: 'spring-boot',
    isProject: false,
    topics: [
      'Advance Java Terminologies',
      'Spring Introduction; Spring Container; POJO & JavaBean Class',
      'Spring First Program; Bean Factory & Application Context',
      '"id" and "name" attribute; Java Configuration Files',
      '@Component; Bean Scope',
      'Bean Life Cycle Deep Explanation (Part 1)',
      'Bean Life Cycle Deep Explanation (Part 2)',
      'Properties Configuration using XML, Java & Annotations',
      'Properties Configuration using XML (constructor-arg tag)',
      'Dependency Injection (DI); Setter Method DI & Constructor DI',
      'P-Namespace and C-Namespace; DI using Java Config File',
      'Autowiring Introduction; XML Based Autowiring',
      'Autowiring using Annotations',
      'Other Topics - Global Attributes, Bean Inheritance, Abstract Bean, Profiling, Nested Beans, Method Replacer',
      'Bean Validations',
      'Logging Explanation; Logging using "Java Logging API"',
      'Logging using "Log4j"; Logging in Spring',
      'Internationalization & Localization',
      'SpEL (Spring Expression Language)'
    ]
  },
  {
    id: 'mod-42',
    moduleNum: 42,
    title: 'Spring AOP Module',
    categoryId: 'spring-boot',
    isProject: false,
    topics: [
      'AOP Introduction',
      'AOP Terminologies',
      'AOP Implementation using XML Configuration DTD Based',
      'AOP Implementation using XML Configuration XSD Based',
      'AOP Implementation using Java & Annotations'
    ]
  },
  {
    id: 'mod-43',
    moduleNum: 43,
    title: 'Spring WEB-MVC Module',
    categoryId: 'spring-boot',
    isProject: false,
    topics: [
      'Spring WEB & WEB-MVC Introduction',
      'Spring WEB & WEB-MVC Architecture',
      'Steps to create Spring WEB-MVC Program',
      '@Controller, Handler Methods, @RequestMapping etc',
      'Data Transfer in Controllers (Model & ModelAndView)',
      'HttpSession & @SessionAttributes',
      'Spring Form Tag Library; @ModelAttribute',
      'Spring Form Validations',
      'Error & Exception Handling',
      'Spring MVC Tiles',
      'Upload Files (Image, PDF, Word etc)',
      'Download Files (Image, PDF, Word etc)',
      'Internationalization in Web App',
      'Spring MVC Program using Java Configurations'
    ]
  },
  {
    id: 'mod-44',
    moduleNum: 44,
    title: 'Spring Boot Core',
    categoryId: 'spring-boot',
    isProject: false,
    topics: [
      'Spring Boot Introduction',
      'Spring Boot Program Deep Explanation',
      'Install STS Tool in Eclipse and Create Spring Boot Project',
      'Download & Install STS IDE and Create Spring Boot Project',
      'Spring Initializr',
      'Auto Configurations in Spring Boot; Starters with Dependencies',
      'Dependency Management; POM and BOM; Application Properties',
      'Spring Boot Basic Programs',
      'Logging Deep Explanation',
      'Logging using "Java Logging API"',
      'Java Logging API - Task',
      '"SLF4J" - Logging Facade',
      'Logging using "Logback"',
      'Spring Boot Logging'
    ]
  },
  {
    id: 'mod-45',
    moduleNum: 45,
    title: 'Spring Boot AOP',
    categoryId: 'spring-boot',
    isProject: false,
    topics: [
      'AOP Introduction',
      'AOP Terminologies',
      'AOP Programs in Spring Boot'
    ]
  },
  {
    id: 'mod-46',
    moduleNum: 46,
    title: 'Spring Boot WEB-MVC & Thymeleaf',
    categoryId: 'spring-boot',
    isProject: false,
    topics: [
      'Spring WEB & WEB-MVC Introduction & Architecture',
      'Spring WEB-MVC Components Deep Explanation',
      'Steps to create Spring WEB-MVC Program',
      'Controller, Handler Methods, HTTP Request Method Annotations',
      'Data Transfer in Controllers (Model & ModelAndView)',
      'HttpSession & @SessionAttributes',
      'Spring Form Tag Library; @ModelAttribute',
      'Spring Form Validations',
      'Spring Error & Exception Handling',
      'Thymeleaf Introduction',
      'Thymeleaf Installation',
      'Thymeleaf Practical - 1',
      'Thymeleaf Practical - 2',
      'Thymeleaf Practical - 2 (Array Problem Solved)'
    ]
  },
  {
    id: 'mod-47',
    moduleNum: 47,
    title: 'Spring & Spring Boot Security',
    categoryId: 'spring-boot',
    isProject: false,
    topics: [
      'Spring Security Introduction & Flow Explanation',
      'Spring Security Classes & Interfaces',
      'Spring Security Programs using XML & Java (Authentication & Authorization)',
      'In-Memory & Web Based Authentication Programs',
      'Form-based Authentication',
      'Database (ORM) Authentication',
      'O-Auth 2.0 Deep Explanation',
      'O-Auth 2.0 Program (Generate Token)',
      'Open ID Connect (Sign In With Google)',
      'JWT (JSON Web Token) Introduction',
      'JWT Program Explanation'
    ]
  },
  {
    id: 'mod-48',
    moduleNum: 48,
    title: 'Spring Boot Microservices',
    categoryId: 'spring-boot',
    isProject: false,
    topics: [
      'Microservices Introduction & Programs',
      'Microservices Architecture & Deep Explanation',
      'API Gateway (Spring Cloud Gateway) Program; YAML File',
      'Service Discovery Server (Eureka) Program',
      'API Gateway & Service Discovery Server Program'
    ]
  },
  {
    id: 'mod-49',
    moduleNum: 49,
    title: 'Spring Boot RESTful Web Services (API)',
    categoryId: 'spring-boot',
    isProject: false,
    topics: [
      'API & Web Services Deep Explanation',
      'SOAP vs REST; RESTful Web Services Introduction and Programs',
      'RESTful Web Service Annotations',
      'RESTful Web Service CRUD Operations',
      'RESTful Web Service Response Handling (ResponseEntity & Optional)',
      'Error & Exception Handling in RESTful Web service',
      'Jackson Introduction; Data Binding Programs',
      'Streaming API & Tree Model Programs',
      'Jackson Annotations',
      'Read Online API in Spring Boot Web App',
      'Pagination'
    ]
  },
  {
    id: 'mod-50',
    moduleNum: 50,
    title: 'SQL (Structured Query Language)',
    categoryId: 'database',
    isProject: false,
    topics: [
      'Database Introduction; Download & Install MySQL',
      'SQL Introduction & SQL Commands',
      'SQL (Part 1) - SQL Introduction & DDL',
      'SQL (Part 2) - DML & Stored Procedures',
      'SQL (Part 3) - DQL'
    ]
  },
  {
    id: 'mod-51',
    moduleNum: 51,
    title: 'JDBC (Java Database Connectivity)',
    categoryId: 'database',
    isProject: false,
    topics: [
      'JDBC Prerequisite Core Java (Part 1)',
      'JDBC Prerequisite Core Java (Part 2)',
      'JDBC Prerequisite Core Java (Part 3)',
      'JDBC Introduction & Working of JDBC',
      'What is Driver & Types; Develop JDBC Application',
      'JDBC Types 1, 2, 3 & 4 Driver',
      'JDBC Practical in Netbeans & Eclipse with MySQL',
      'JDBC Practical in Netbeans & Eclipse with Oracle',
      'Explanation of Class.forName()',
      'JDBC API',
      'Deep Working of Java Application & Database',
      'JDBC CRUD Operations (Insert, Update, Delete, Select); ResultSet Working',
      'Difference between executeQuery(), executeUpdate(), and execute()',
      'JDBC Development Approach',
      'Statement vs PreparedStatement; PreparedStatement Deep Working & Programs',
      'CallableStatement & Stored Procedures',
      'Stored Functions',
      'ResultSet Types Explanation (Theory)',
      'ResultSet Types Explanation (Practical)',
      'Database Connection Approaches (Part 1)',
      'Database Connection Approaches (Part 2)',
      'Database Transaction Management (Part 1)',
      'Database Transaction Management (Part 2)',
      'Database Transaction Management (Part 3)',
      'Database Transaction Management (Part 4)',
      'Batch Updation & SQL Injection Attack',
      'Metadata AND SQL Date, Time & Timestamp',
      'BLOB & CLOB (Insert image and file in DB)',
      'DataSource',
      'Connection Pooling (Part 1)',
      'Connection Pooling (Part 2)',
      'RowSets (Part 1)',
      'RowSets (Part 2)',
      'RowSets (Part 3) & RowId'
    ]
  },
  {
    id: 'mod-52',
    moduleNum: 52,
    title: 'Spring & Spring Boot with JDBC; DAO Design Pattern',
    categoryId: 'database',
    isProject: false,
    topics: [
      'Spring Boot with JDBC Introduction; DataSource',
      'JdbcTemplate; CRUD Operations (Insert, Update, Delete, Select)',
      'Plain-JDBC vs Spring-JDBC',
      'NamedParameterJdbcTemplate',
      'Batch Updates in Spring Boot',
      'Connection Pooling in Spring Boot',
      'Design Pattern Introduction; DAO Design Pattern',
      'Spring Boot JDBC - DAO; CRUD Operations'
    ]
  },
  {
    id: 'mod-53',
    moduleNum: 53,
    title: 'Hibernate (ORM - 1)',
    categoryId: 'database',
    isProject: false,
    topics: [
      'ORM (Object Relational Mapping); Data Persistency',
      'Hibernate Introduction & Its Architecture',
      'Hibernate Program (Using XML Mapping)',
      'Hibernate Program (Using Annotations Mapping)',
      'Hibernate Auto-Increment',
      'Hibernate CRUD Operations',
      'Spring Boot with Hibernate'
    ]
  },
  {
    id: 'mod-54',
    moduleNum: 54,
    title: 'JPA (ORM - 2)',
    categoryId: 'database',
    isProject: false,
    topics: [
      'JPA Introduction',
      'Java Persistence API Classes & Interfaces',
      'JPA CRUD Operations',
      'JPQL (Java Persistence Query Language)',
      'Named Queries in JPA',
      'Native SQL Queries in JPA',
      'Spring Boot with JPA'
    ]
  },
  {
    id: 'mod-55',
    moduleNum: 55,
    title: 'Spring Data JPA',
    categoryId: 'database',
    isProject: false,
    topics: [
      'Spring Data JPA Introduction',
      'Spring Boot with Spring Data JPA Practical 1 - Core CRUD Operations',
      'Spring Boot with Spring Data JPA Practical 2 - Query Methods'
    ]
  },
  {
    id: 'mod-56',
    moduleNum: 56,
    title: 'Client & Server Architecture (Basics of Computer Network)',
    categoryId: 'tools',
    isProject: false,
    topics: [
      'Client & Server Communication',
      'URI, URL, URN & Protocol',
      'Web & Application Servers; Containers',
      'Web Application Introduction'
    ]
  },
  {
    id: 'mod-57',
    moduleNum: 57,
    title: 'Server (Apache Tomcat)',
    categoryId: 'tools',
    isProject: false,
    topics: [
      'Apache Tomcat Server (Deep Explanation)',
      'Tomcat Server Internal Working & Explanation',
      'Deploy war File on Server'
    ]
  },
  {
    id: 'mod-58',
    moduleNum: 58,
    title: 'MAVEN (Build Tool)',
    categoryId: 'tools',
    isProject: false,
    topics: [
      'Maven Deep Explanation',
      'Purpose and benefits of using Maven',
      'POM File',
      'Maven using CMD',
      'Maven Project in Eclipse'
    ]
  },
  {
    id: 'mod-59',
    moduleNum: 59,
    title: "IDE's & Development Tools",
    categoryId: 'tools',
    isProject: false,
    topics: [
      'IntelliJ IDEA, Eclipse & Netbeans IDE',
      'STS (Spring Tool Suite)',
      'Download & Install Visual Studio Code',
      'Download & Install MySQL 8'
    ]
  },
  {
    id: 'mod-60',
    moduleNum: 60,
    title: 'Job Portal (Servlet, JSP, JDBC & AJAX) (Project 5)',
    categoryId: 'projects',
    isProject: true,
    topics: [
      'Create Documentation & Index Page',
      'Create register.jsp and Register Backend code',
      'Client Side Validations & Login',
      'RegEx Validation, Database & Server Side Validations',
      'User Profile, Edit Profile & Logout',
      'User Profile; Add & Display Education Details',
      'User Profile; Edit Education & Add Experiences',
      'Edit Experience & JDBC Developer Coding',
      'JDBC Developers Coding; Delete Education & Experience Details',
      'Upload Profile Pic',
      'Upload Resume, Download Resume, Resume Builder',
      'Resume Builder; Create PDF in Java',
      'Resume Builder, Set Table & Image in PDF File',
      'Post Jobs & Display Job Details',
      'Apply Jobs, View My Applied Jobs & Delete Applied Jobs',
      'AJAX Introduction; Search Job using AJAX',
      'Search Jobs & login with Cookies',
      'Companies, About Us, Contact Us',
      'Contact Us, Setting Cookies, Thank You Mail'
    ]
  },
  {
    id: 'mod-61',
    moduleNum: 61,
    title: 'Education CRM (Spring Boot, Thymeleaf & Spring Data JPA) (Project 6)',
    categoryId: 'projects',
    isProject: true,
    topics: [
      'Education CRM Project Requirements & Documentation',
      'User Modules Designing - 1 (Index, Login, Register Page)',
      'User Modules Designing - 2 (Profile & MyEnrollments Page)',
      'Admin Modules Designing - Login & Profile Page',
      'User Module Backend - 1 (Login & Register)',
      'User Module Backend - 2 (Client & Server Side Validations)',
      'User Module Backend - 3 (Get Course Details From Database)',
      'User Module Backend - 4 (Payment Gateway Integration)',
      'User Module Backend - 5 (Store Purchased Course in Database)',
      'User Module Backend - 6 (Generate Order Id and Store in Database)',
      'User Module Backend - 7 (Get All Logged In User Purchased Course)',
      'Admin Module Backend - 1 (Login, Profile, Add & View Courses)',
      'Admin Module Backend - 2 (Edit & Delete Courses)',
      'Admin Module Backend - 3 (Pagination)',
      'Admin Module Backend - 4 (Employee Management); Task 1',
      'Employee Module Backend - 1 (Task 1 Completed)',
      'Employee Module Backend - 2 (Sell Course)',
      'Employee Module Backend - 3 (Task Completed)',
      'Employee Module Backend - 4 (New Inquiry)',
      'Employee Module Backend - 5 (Inquiry Management)',
      'Employee Module Backend - 6 (Follow Ups)',
      'Admin Module Backend - 5 (Employee Sales Information)',
      'Admin Module Backend - 6 (Dashboard Graphs & Charts)',
      'Admin Module Backend - 7 (Customer Management & Feedback)'
    ]
  },
  {
    id: 'mod-62',
    moduleNum: 62,
    title: 'Git & GitHub (With Minor Project & Hosting) (Project 7)',
    categoryId: 'projects',
    isProject: true,
    topics: [
      'Git & GitHub Introduction',
      'Git Commands',
      'Git Branch & Merge Commands',
      'GitHub Copilot; Resume Portfolio Project',
      'Host Website on GitHub'
    ]
  }
];

export function buildFlattenedSyllabusTopics(getNoteFn) {
  const flat = [];
  let topicCounter = 1;

  SYLLABUS_MODULES.forEach((mod) => {
    mod.topics.forEach((topicTitle, idxInModule) => {
      const topicNum = topicCounter++;
      const matchedNote = typeof getNoteFn === 'function' ? getNoteFn(topicNum, { title: topicTitle, num: topicNum }) : '';
      flat.push({
        id: `fs-t${topicNum}`,
        type: 'java',
        topicNum,
        num: topicNum,
        title: topicTitle,
        moduleId: mod.id,
        moduleNum: mod.moduleNum,
        moduleTitle: mod.title,
        moduleTopicIndex: idxInModule + 1,
        moduleTopicCount: mod.topics.length,
        categoryId: mod.categoryId,
        isProject: Boolean(mod.isProject),
        completed: false,
        completedDate: null,
        notes: matchedNote || ''
      });
    });
  });

  return flat;
}
