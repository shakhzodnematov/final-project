-- Sample records
-- Dates are relative to the import day, so the demo always has open tasks.

INSERT INTO admins (admin_id, password_hash) VALUES
  ('admin', '24096dab4a3b78f49f1ddb90b2bb86cb:a3e21ef1662497683e2a194fc277bfb8db7f1432d7071196dec2146d35f9fd23cf7e1ba1ebdb588b1862afd5da32a4abe1bb7ffe4eadea3735e547aea637e011');

INSERT INTO students (student_id, first_name, last_name, email, program, password_hash) VALUES
  ('S001', 'Ali', 'Karimov', 'ali.k@student.aiu.edu.my', 'Foundation in Computing', '2d85cd1b977667448d01be3b9d6785fa:29d6d72069fb49fd9e6b3e68205633e3485ab2f2705b92c015be42c61e24e3cee92621b23d4a1ec07ebef61f6bb594c362512bb0c25395103fcc290feb8711c9'),
  ('S002', 'Sarah', 'Ahmad', 'sarah.a@student.aiu.edu.my', 'Foundation in Computing', '695e7ee79bb452785ee08c413ae25e8c:d8380b77b9fb5125915ad6c6169e606c56dbcc5dd9f640213971d66a8ecf4e463a8b42561f2a7169c2ed8b744ee0f26c5829b8ccbc3c977bc8518d177b7dd8a9'),
  ('S003', 'Amir', 'Hassan', 'amir.h@student.aiu.edu.my', 'Foundation in Arts', '71097dd8daa862f0a9f710a7d570a1e2:de222db56b0c0778ce3d0cff0c41adcfe1f50826eeeff7c1b9b8298a4866f3bdb5226327a04e90ce80f9a60d4b50f909cc5394b60f3b03582884404dca5205c6'),
  ('S004', 'Nurul', 'Izzah', 'nurul.i@student.aiu.edu.my', 'Foundation in Computing', 'a41285d7d096c7b6585c23b0ea2516ac:a9b5f724411a92214adfe68931c56b8e75fb161b5da9fe8c2fb3a57a06928c4a8468eebbeb66aaf6bff49e9dc23cb74cef9aa7dce7fe9b9f37d3b2b5907c42c2'),
  ('S005', 'David', 'Tan', 'david.t@student.aiu.edu.my', 'Foundation in Science', '52e3bc35ff0ed4a4e096d9a6207e72c6:167c1a42ef7ffe579857bd5f57551fcd3fadd9532608bd7ce998bb11666af4b037ff9eb6d5454926d4d6dc6e6a7454e9ff1255bf9c62129b78ea7f52dd0c683d'),
  ('S006', 'Aziza', 'Yusupova', 'aziza.y@student.aiu.edu.my', 'Foundation in Computing', 'f47ed64546c6991e7c1bad5a2d99cedf:1bc3ebfab8ac8a7b671a2a2a57154a02996f535ff34bb0e78315cb6de07e3eee0efcf549dd2332ee25435f40338f0044d983be4318ea81dba30a23bccbd2701d'),
  ('S007', 'Omar', 'Farouk', 'omar.f@student.aiu.edu.my', 'Foundation in Science', '77492bccf4b53e4ac55dfd785f4038ae:174b44bc9ed350cb9bb384d31c4225346766c48a5f1b3eb46127b980eb4a5754073a00441903c2543cfa6fe476bcad92ab820ad46136adf7e51bc63c3c71bccf'),
  ('S008', 'Mei', 'Wong', 'mei.w@student.aiu.edu.my', 'Foundation in Arts', 'a44dce9805ba05e36eefecf260385b12:326973794dc5fb2c02424a3fac1e97554ddca0e1bade2108e08abc2f9a29161cb8722adc5c1d69577ae044031bb5a88c3283873a24d2a1b7a0a0c12d449189d9'),
  ('S009', 'Bekzod', 'Aliyev', 'bekzod.a@student.aiu.edu.my', 'Foundation in Computing', '7cc58d7b4592b560ddfc9f0c271192fa:f90563ca5162c5050e4c769dc453ec8415d819241b12d2c88b3064940e021c9958105acd9d48c729b9d91d33fb0f7d67770e6fcf40593f079ba61532487c818a'),
  ('S010', 'Fatima', 'Noor', 'fatima.n@student.aiu.edu.my', 'Foundation in Science', '5be0af23cbc5571043bdc7c6f1ab3f1d:7510ca5cfda99640abec99ddf88bcb4b3c68898abfdc3be8350c6fc0cbaf90065db697afb212ca24abbffee3647a1dfd147aa1aadf5eb459ea1a7f000cd3c815');

INSERT INTO lecturers (lecturer_id, first_name, last_name, email, password_hash) VALUES
  ('L001', 'Syaza', 'Lyana', 'syaza.lyana@lecturer.example', '00c21ff416f5e41c7cb443285f59c9d3:cf0a30b00a07d473fb5b7e89ef6694635b3445c974f5480190b477847f47c7695d931eba281e3ea1af1cb5438f48505c101082309d4ca3dfaaac95607b362bbf'),
  ('L002', 'Ahmad', 'Zaki', 'ahmad.zaki@aiu.edu.my', '7ec191d52ee4b372d623c3b64fc25d59:40824bcef050e95d4b4505e77c85294ba142b35d9b095f4186b8651d5adb38c423e7abc648593fde48e0f344e6847ba1d4af487751e852730d7f036185096851'),
  ('L003', 'Siti', 'Aminah', 'siti.aminah@aiu.edu.my', '6a0903d5c0859960e5971b6e0fc35022:fc8fb1a8d00a2d50042f6c7399e4eced3fe795321ca32b3640a157bdb3e3e928c53e3e6dc014a3106773d988a601f3ccba78fefd66301fbe574a2675be5c90aa'),
  ('L004', 'John', 'Lim', 'john.lim@aiu.edu.my', 'ee0837221dd824d74ca0cc627c963796:0f61e1649001c98b46b35b7d91a61cf7e73a525b5eca9bb539de742a27628ddc5bae1d3481ac4259c3d57a42e46e2e147a7ac8022c08d481c9016f6ab711b735'),
  ('L005', 'Farah', 'Nadia', 'farah.nadia@aiu.edu.my', 'e31708fcce496fe607d6ffe2a2a956cf:ef16625b6990ed5d407880bd846f432d0c736f26acebf472de1f5f7c64b33ec2e32cff8571789465896c91cf8801ca0ddc2d14e24ed7d007333654b6ee724e0d');

INSERT INTO courses (course_id, title, lecturer_id) VALUES
  (1, 'Introduction to Web Programming', 'L001'),
  (2, 'Mobile App Development', 'L002'),
  (3, 'Introduction to Database', 'L001'),
  (4, 'Software Engineering', 'L004'),
  (5, 'Python Programming', 'L003'),
  (6, 'Data Analytics', 'L005');

INSERT INTO enrollments (student_id, course_id) VALUES
  ('S001', 1),
  ('S002', 1),
  ('S003', 1),
  ('S004', 1),
  ('S005', 1),
  ('S006', 2),
  ('S007', 2),
  ('S008', 2),
  ('S009', 2),
  ('S010', 2),
  ('S001', 3),
  ('S003', 3),
  ('S005', 3),
  ('S007', 3),
  ('S009', 3),
  ('S002', 4),
  ('S005', 4),
  ('S006', 4),
  ('S008', 4),
  ('S010', 4),
  ('S001', 5),
  ('S004', 5),
  ('S006', 5),
  ('S007', 5),
  ('S010', 5),
  ('S003', 6),
  ('S004', 6),
  ('S005', 6),
  ('S008', 6),
  ('S009', 6);

INSERT INTO assignments (assignment_id, course_id, title, instructions, due_date, created_at) VALUES
  (1, 1, 'Interactive website', 'Build a website with at least four pages, a working form and a responsive layout. Submit your source files and a link to the live site.', CURRENT_DATE - 60, NOW() - INTERVAL '95 days'),
  (2, 2, 'Mobile app prototype', 'Design and build a small mobile app that solves one everyday problem. Submit the project files and a link to the repository or demo.', CURRENT_DATE - 55, NOW() - INTERVAL '90 days'),
  (3, 3, 'Database-driven system', 'Design a normalised database with at least five tables and build pages to add, view, edit and delete records.', CURRENT_DATE - 50, NOW() - INTERVAL '88 days'),
  (4, 4, 'Team software product', 'Choose a real user group, write the requirements and deliver a working first version with tests.', CURRENT_DATE - 45, NOW() - INTERVAL '85 days'),
  (5, 5, 'Python mini project', 'Write a Python program that reads data, processes it and shows a useful result. Include a short user guide.', CURRENT_DATE - 58, NOW() - INTERVAL '92 days'),
  (6, 6, 'Data analysis report', 'Choose an open dataset, clean it and present your findings with at least four charts.', CURRENT_DATE - 52, NOW() - INTERVAL '90 days'),
  (7, 1, 'Final web project', 'Build a complete website and database with login, search and full record management. Reserve your topic first.', CURRENT_DATE + 30, NOW() - INTERVAL '6 days'),
  (8, 2, 'Final mobile project', 'Build a mobile app with saved data and at least five screens. Reserve your topic first.', CURRENT_DATE + 35, NOW() - INTERVAL '5 days'),
  (9, 3, 'Final database project', 'Design and build an information system for an organisation you know. Include the ERD and data dictionary.', CURRENT_DATE + 28, NOW() - INTERVAL '4 days'),
  (10, 4, 'Final software project', 'Plan, build and test a complete application. Submit the code, test report and user guide.', CURRENT_DATE + 40, NOW() - INTERVAL '3 days'),
  (11, 5, 'Final Python project', 'Build a program with a graphical or web interface that uses at least one external library.', CURRENT_DATE + 25, NOW() - INTERVAL '2 days'),
  (12, 6, 'Final analytics project', 'Answer one question that matters to a local community, using real data and a dashboard.', CURRENT_DATE + 33, NOW() - INTERVAL '1 days');

INSERT INTO projects (project_id, title, title_key, description, student_id, lecturer_id, assignment_id, project_link, file_name, file_path, reserved_at, submission_date) VALUES
  (1, 'Weather App', 'weather', 'Shows the current weather and a five-day forecast for any city, with temperature, wind and humidity.', 'S001', 'L001', 1, 'https://example.com/projects/weather-app', 'weather-app.txt', 'demo-submission.txt', NOW() - INTERVAL '92 days', NOW() - INTERVAL '62 days'),
  (2, 'Recipe Finder', 'finder recipe', 'Suggests recipes based on the ingredients a user has at home and saves favourites.', 'S002', 'L001', 1, 'https://example.com/projects/recipe-finder', 'recipe-finder.txt', 'demo-submission.txt', NOW() - INTERVAL '92 days', NOW() - INTERVAL '63 days'),
  (3, 'Online Bookstore', 'bookstore', 'A shop for second-hand textbooks with categories, a basket and an order history page.', 'S003', 'L001', 1, 'https://example.com/projects/online-bookstore', 'online-bookstore.txt', 'demo-submission.txt', NOW() - INTERVAL '92 days', NOW() - INTERVAL '64 days'),
  (4, 'Portfolio Builder', 'builder portfolio', 'Lets students create a personal portfolio page from a form and share it by link.', 'S004', 'L001', 1, 'https://example.com/projects/portfolio-builder', 'portfolio-builder.txt', 'demo-submission.txt', NOW() - INTERVAL '92 days', NOW() - INTERVAL '65 days'),
  (5, 'Habit Tracker', 'habit tracker', 'Records daily habits, shows streaks and sends a reminder when a habit is missed.', 'S006', 'L002', 2, 'https://example.com/projects/habit-tracker', 'habit-tracker.txt', 'demo-submission.txt', NOW() - INTERVAL '87 days', NOW() - INTERVAL '56 days'),
  (6, 'Blood Donor Finder', 'blood donor finder', 'Connects hospitals with nearby blood donors by blood type and availability.', 'S007', 'L002', 2, 'https://example.com/projects/blood-donor-finder', 'blood-donor-finder.txt', 'demo-submission.txt', NOW() - INTERVAL '87 days', NOW() - INTERVAL '57 days'),
  (7, 'Expense Tracker', 'expense tracker', 'Records spending by category and shows monthly totals against a budget.', 'S008', 'L002', 2, 'https://example.com/projects/expense-tracker', 'expense-tracker.txt', 'demo-submission.txt', NOW() - INTERVAL '87 days', NOW() - INTERVAL '58 days'),
  (8, 'Quran Reading Planner', 'planner quran reading', 'Splits reading goals into daily portions and tracks progress through the month.', 'S009', 'L002', 2, 'https://example.com/projects/quran-reading-planner', 'quran-reading-planner.txt', 'demo-submission.txt', NOW() - INTERVAL '87 days', NOW() - INTERVAL '53 days'),
  (9, 'Smart Campus Navigation', 'campus navigation smart', 'Mobile web app for the campus map that helps new students find classrooms and offices.', 'S001', 'L001', 3, 'https://example.com/projects/smart-campus-navigation', 'smart-campus-navigation.txt', 'demo-submission.txt', NOW() - INTERVAL '85 days', NOW() - INTERVAL '55 days'),
  (10, 'Student Attendance Portal', 'attendance portal student', 'QR code attendance system that records who is present in each class.', 'S003', 'L001', 3, 'https://example.com/projects/student-attendance-portal', 'student-attendance-portal.txt', 'demo-submission.txt', NOW() - INTERVAL '85 days', NOW() - INTERVAL '51 days'),
  (11, 'Car Rental System', 'car rental', 'Tracks vehicles, customers, rental periods and late return fees.', 'S005', 'L001', 3, 'https://example.com/projects/car-rental-system', 'car-rental-system.txt', 'demo-submission.txt', NOW() - INTERVAL '85 days', NOW() - INTERVAL '52 days'),
  (12, 'Clinic Medicine Inventory', 'clinic inventory medicine', 'Records medicine stock, suppliers and expiry dates, and lists items that are running low.', 'S007', 'L001', 3, 'https://example.com/projects/clinic-medicine-inventory', 'clinic-medicine-inventory.txt', 'demo-submission.txt', NOW() - INTERVAL '85 days', NOW() - INTERVAL '53 days'),
  (13, 'Hostel Room Booking', 'booking hostel room', 'Students request hostel rooms and staff approve or reject each request.', 'S002', 'L004', 4, 'https://example.com/projects/hostel-room-booking', 'hostel-room-booking.txt', 'demo-submission.txt', NOW() - INTERVAL '82 days', NOW() - INTERVAL '49 days'),
  (14, 'Hostel Maintenance System', 'hostel maintenance', 'Online complaint and repair tracker for hostel rooms and shared areas.', 'S005', 'L004', 4, 'https://example.com/projects/hostel-maintenance-system', 'hostel-maintenance-system.txt', 'demo-submission.txt', NOW() - INTERVAL '82 days', NOW() - INTERVAL '50 days'),
  (15, 'Lost and Found Portal', 'and found lost portal', 'People report lost or found items on campus and get matched by category and place.', 'S006', 'L004', 4, 'https://example.com/projects/lost-and-found-portal', 'lost-and-found-portal.txt', 'demo-submission.txt', NOW() - INTERVAL '82 days', NOW() - INTERVAL '46 days'),
  (16, 'Food Delivery System', 'delivery food', 'Connects campus cafeterias with students, from menu to order status.', 'S008', 'L004', 4, 'https://example.com/projects/food-delivery-system', 'food-delivery-system.txt', 'demo-submission.txt', NOW() - INTERVAL '82 days', NOW() - INTERVAL '43 days'),
  (17, 'Password Strength Checker', 'checker password strength', 'Scores a password, explains its weak points and suggests how to improve it.', 'S001', 'L003', 5, 'https://example.com/projects/password-strength-checker', 'password-strength-checker.txt', 'demo-submission.txt', NOW() - INTERVAL '89 days', NOW() - INTERVAL '61 days'),
  (18, 'AI Study Planner', 'ai planner study', 'Task and exam schedule planner that suggests what to study each day.', 'S004', 'L003', 5, 'https://example.com/projects/ai-study-planner', 'ai-study-planner.txt', 'demo-submission.txt', NOW() - INTERVAL '89 days', NOW() - INTERVAL '62 days'),
  (19, 'Quiz Game', 'game quiz', 'A multiple-choice quiz with timed questions, difficulty levels and a high score table.', 'S006', 'L003', 5, 'https://example.com/projects/quiz-game', 'quiz-game.txt', 'demo-submission.txt', NOW() - INTERVAL '89 days', NOW() - INTERVAL '63 days'),
  (20, 'Currency Converter', 'converter currency', 'Converts amounts between currencies using daily exchange rates and keeps a history.', 'S007', 'L003', 5, 'https://example.com/projects/currency-converter', 'currency-converter.txt', 'demo-submission.txt', NOW() - INTERVAL '89 days', NOW() - INTERVAL '59 days'),
  (21, 'Air Quality Analysis', 'air analysis quality', 'Compares air pollution levels across cities and seasons and highlights the worst months.', 'S003', 'L005', 6, 'https://example.com/projects/air-quality-analysis', 'air-quality-analysis.txt', 'demo-submission.txt', NOW() - INTERVAL '87 days', NOW() - INTERVAL '54 days'),
  (22, 'Football Match Statistics', 'football match statistics', 'Explores goals, possession and home advantage across five league seasons.', 'S004', 'L005', 6, 'https://example.com/projects/football-match-statistics', 'football-match-statistics.txt', 'demo-submission.txt', NOW() - INTERVAL '87 days', NOW() - INTERVAL '55 days'),
  (23, 'Student Performance Study', 'performance student study', 'Examines how attendance and study hours relate to exam results.', 'S005', 'L005', 6, 'https://example.com/projects/student-performance-study', 'student-performance-study.txt', 'demo-submission.txt', NOW() - INTERVAL '87 days', NOW() - INTERVAL '56 days'),
  (24, 'House Price Trends', 'house price trends', 'Shows how size, district and age affect house prices, using public listings.', 'S008', 'L005', 6, 'https://example.com/projects/house-price-trends', 'house-price-trends.txt', 'demo-submission.txt', NOW() - INTERVAL '87 days', NOW() - INTERVAL '57 days'),
  (25, 'Volunteer Matching Website', 'matching volunteer', 'Matches volunteers with local charities by skills, interests and free time.', 'S002', 'L001', 7, 'https://example.com/projects/volunteer-matching-website', 'volunteer-matching-website.txt', 'demo-submission.txt', NOW() - INTERVAL '1 days', NOW() - INTERVAL '1 days'),
  (26, 'School Bus Tracker', 'bus school tracker', 'Manages bus routes, drivers and pupils, and shows parents the expected arrival time.', 'S005', 'L001', 9, 'https://example.com/projects/school-bus-tracker', 'school-bus-tracker.txt', 'demo-submission.txt', NOW() - INTERVAL '1 days', NOW() - INTERVAL '1 days'),
  (27, 'Plant Care Reminder', 'care plant reminder', 'Stores house plants and reminds the owner when each one needs water or light.', 'S009', 'L002', 8, NULL, NULL, NULL, NOW() - INTERVAL '1 days', NULL),
  (28, 'Resume Generator', 'generator resume', 'Creates a formatted resume from a short form and exports it as a PDF file.', 'S010', 'L003', 11, NULL, NULL, NULL, NOW() - INTERVAL '1 days', NULL);

INSERT INTO evaluations (project_id, lecturer_id, score, feedback, evaluation_date) VALUES
  (1, 'L001', 88, 'Clean layout and reliable search. Add a message for cities that are not found.', NOW() - INTERVAL '54 days'),
  (2, 'L001', 81, 'Good idea and useful filters. The mobile layout needs more spacing.', NOW() - INTERVAL '54 days'),
  (3, 'L001', 92, 'Complete and well organised. The order flow is easy to follow.', NOW() - INTERVAL '54 days'),
  (4, 'L001', 76, 'Works well. Validate the image links before saving.', NOW() - INTERVAL '54 days'),
  (5, 'L002', 85, 'Strong prototype. The streak calendar is very clear.', NOW() - INTERVAL '49 days'),
  (6, 'L002', 90, 'Solves a real problem. Tested with real users, which is excellent.', NOW() - INTERVAL '49 days'),
  (7, 'L002', 79, 'Useful app. Currency formatting is inconsistent on two screens.', NOW() - INTERVAL '49 days'),
  (8, 'L002', 87, 'Thoughtful design and simple navigation.', NOW() - INTERVAL '49 days'),
  (9, 'L001', 88, 'Great database structure and clean UI.', NOW() - INTERVAL '44 days'),
  (10, 'L001', 85, 'Good concept, needs minor bug fixes.', NOW() - INTERVAL '44 days'),
  (11, 'L001', 78, 'Correct design. Two columns should be NOT NULL.', NOW() - INTERVAL '44 days'),
  (12, 'L001', 89, 'The low stock query is well written.', NOW() - INTERVAL '44 days'),
  (13, 'L004', 86, 'Clear requirements and a good approval process.', NOW() - INTERVAL '39 days'),
  (14, 'L004', 87, 'User-friendly interface, solid backend.', NOW() - INTERVAL '39 days'),
  (15, 'L004', 80, 'Helpful product. Matching could use dates as well.', NOW() - INTERVAL '39 days'),
  (16, 'L004', 74, 'The main flow works. Error handling is missing in the order step.', NOW() - INTERVAL '39 days'),
  (17, 'L003', 82, 'Well explained results. Add unit tests for edge cases.', NOW() - INTERVAL '52 days'),
  (18, 'L003', 90, 'Very innovative and well documented.', NOW() - INTERVAL '52 days'),
  (19, 'L003', 77, 'Fun to use. Load the questions from a file instead of the code.', NOW() - INTERVAL '52 days'),
  (20, 'L003', 84, 'Accurate and simple. Handle the case with no internet connection.', NOW() - INTERVAL '52 days'),
  (21, 'L005', 90, 'Very clear charts and careful conclusions.', NOW() - INTERVAL '46 days'),
  (22, 'L005', 85, 'Interesting question. Label the axes on the third chart.', NOW() - INTERVAL '46 days'),
  (23, 'L005', 93, 'Excellent data cleaning and honest limits.', NOW() - INTERVAL '46 days'),
  (24, 'L005', 79, 'Good start. Explain how outliers were removed.', NOW() - INTERVAL '46 days');

-- Students have already opened every past task
INSERT INTO assignment_views (student_id, assignment_id)
SELECT e.student_id, a.assignment_id
FROM enrollments e
JOIN assignments a ON a.course_id = e.course_id
WHERE a.due_date < CURRENT_DATE
   OR EXISTS (SELECT 1 FROM projects p WHERE p.assignment_id = a.assignment_id AND p.student_id = e.student_id);

-- Notifications for tasks nobody has opened yet and for work that waits for a grade
INSERT INTO notifications (student_id, type, assignment_id, created_at)
SELECT en.student_id, 'task', a.assignment_id, a.created_at
FROM assignments a
JOIN enrollments en ON en.course_id = a.course_id
LEFT JOIN assignment_views v ON v.assignment_id = a.assignment_id AND v.student_id = en.student_id
WHERE v.student_id IS NULL AND a.due_date >= CURRENT_DATE;

INSERT INTO notifications (lecturer_id, type, assignment_id, project_id, created_at)
SELECT p.lecturer_id, 'submission', p.assignment_id, p.project_id, p.submission_date
FROM projects p
LEFT JOIN evaluations ev ON ev.project_id = p.project_id
WHERE p.submission_date IS NOT NULL AND ev.evaluation_id IS NULL;

-- The rows above have fixed numbers, so tell PostgreSQL where to continue.
SELECT setval(pg_get_serial_sequence('courses', 'course_id'), MAX(course_id)) FROM courses;
SELECT setval(pg_get_serial_sequence('assignments', 'assignment_id'), MAX(assignment_id)) FROM assignments;
SELECT setval(pg_get_serial_sequence('projects', 'project_id'), MAX(project_id)) FROM projects;
