-- Additional seed questions for classes 10 down to 5
-- Difficulty scale: 1 (easy) .. 5 (hard)

INSERT INTO questions (class, subject, difficulty, question, choices, answer) VALUES
(10,'Math',5,'Evaluate the infinite series sum_{n=1}^\'infty\' 1/n^2.','NULL','pi^2/6'),
(10,'Math',5,'If x,y,z are real numbers satisfying x+y+z=3 and x^2+y^2+z^2=5, find x^3+y^3+z^3.','NULL','7'),
(10,'Physics',5,'A convex lens produces a real inverted image 30 cm from the lens for an object placed 20 cm from the lens. Find the focal length and magnification.','NULL','f=60cm, magnification=-1.5'),
(10,'Chemistry',5,'Balance the redox reaction in acidic medium: MnO4^- + Fe^{2+} -> Mn^{2+} + Fe^{3+}.','NULL','MnO4^- + 5Fe^{2+} + 8H^+ -> Mn^{2+} + 5Fe^{3+} + 4H2O'),
(10,'Biology',5,'Explain the process of transcription and translation in protein synthesis, highlighting the roles of mRNA, tRNA and ribosomes.','NULL','Detailed molecular process with codon-anticodon matching and peptide bond formation'),

(9,'Math',4,'Find all integers x such that x^2 + x + 1 is divisible by 7.','NULL','x ≡ 2,4 (mod 7)'),
(9,'Physics',4,'Derive the expression for centripetal force for a body of mass m moving with speed v in a circle of radius r.','NULL','F = m v^2 / r'),
(9,'Chemistry',4,'Describe the difference between ionic and covalent bonding with examples and properties.','NULL','Ionic: transfer of electrons (e.g., NaCl); Covalent: sharing (e.g., H2O)'),

(8,'Math',3,'A quadratic equation ax^2+bx+c=0 has a repeated root. Show the condition on a,b,c.','NULL','Discriminant b^2-4ac = 0'),
(8,'Science',3,'State and explain Newton\'s three laws of motion with one example each.','NULL','First: inertia; Second: F=ma; Third: action-reaction'),
(8,'English',3,'Write a short analysis (4-5 lines) of a given poem focusing on imagery and theme.','NULL','Answer varies; look for imagery, tone, theme'),

(7,'Math',2,'The perimeter of a rectangle is 30 cm and its length is twice its breadth. Find length and breadth.','NULL','length=10 cm, breadth=5 cm'),
(7,'Science',2,'Explain the water cycle (evaporation, condensation, precipitation) briefly.','NULL','Evaporation -> condensation -> precipitation -> collection'),
(7,'English',2,'Correct the sentence: "She don\'t like apples."','NULL','She doesn\'t like apples.'),

(6,'Math',2,'Solve: 4x - 7 = 13.','NULL','x=5'),
(6,'Science',2,'What is photosynthesis? Write the word equation.','NULL','Plants convert carbon dioxide + water -> glucose + oxygen (using sunlight)'),
(6,'English',2,'Give a synonym for "happy" and use it in a sentence.','NULL','joyful; She felt joyful after the exam.'),

(5,'Math',1,'Add: 67 + 28.','NULL','95'),
(5,'Science',1,'Name two primary colours of light.','NULL','Red, Green (Blue is third)'),
(5,'English',1,'Fill in the blank: "The cat is ___ the mat." (on/in)','NULL','on');
