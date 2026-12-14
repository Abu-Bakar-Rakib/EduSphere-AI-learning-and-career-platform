import urllib.request
import urllib.parse
import urllib.error
import json
import sys
import time
import uuid

BASE_URL = "http://127.0.0.1:8080/api"

def make_req(url, method="GET", data=None, headers=None):
    if headers is None:
        headers = {}
    body = None
    if data is not None:
        body = json.dumps(data).encode("utf-8")
        headers["Content-Type"] = "application/json"
    req = urllib.request.Request(url, data=body, headers=headers, method=method)
    try:
        with urllib.request.urlopen(req, timeout=10) as resp:
            content = resp.read()
            status = resp.status
            content_type = resp.headers.get("Content-Type", "")
            if "application/json" in content_type:
                res_data = json.loads(content.decode("utf-8"))
            else:
                res_data = content
            return status, res_data, resp.headers
    except urllib.error.HTTPError as e:
        err_content = e.read()
        try:
            err_data = json.loads(err_content.decode("utf-8"))
        except:
            err_data = err_content.decode("utf-8", errors="replace")
        return e.code, err_data, e.headers

def run_test(name, fn):
    try:
        fn()
        print(f"  [PASS] {name}", flush=True)
        return True
    except AssertionError as ae:
        print(f"  [FAIL] {name}: Assertion failed: {ae}", flush=True)
        return False
    except Exception as e:
        print(f"  [FAIL] {name}: Exception: {e}", flush=True)
        return False

def test_full_flow():
    print("==================================================")
    print("STARTING FULL END-TO-END PROJECT VERIFICATION")
    print("==================================================")

    results = []

    # 1. Test Backend Root & Categories
    def test_root_and_categories():
        status, body, _ = make_req("http://127.0.0.1:8080/")
        assert status == 200, f"Expected 200 got {status}"
        assert b"EduSphere LMS" in body, "Expected EduSphere LMS in root HTML"

        status, cats, _ = make_req(f"{BASE_URL}/courses/categories")
        assert status == 200, f"Expected 200 got {status}"
        assert isinstance(cats, list) and len(cats) > 0, "Categories list should not be empty"

    results.append(run_test("1. Root HTML Landing & Categories API", test_root_and_categories))

    # 2. Test Auth - Check Email
    def test_check_email():
        status, res, _ = make_req(f"{BASE_URL}/auth/check-email?email=admin@lms.com")
        assert status == 200
        assert res is True, "admin@lms.com should exist"

        status_fake, res_fake, _ = make_req(f"{BASE_URL}/auth/check-email?email=nonexistent_xyz@lms.com")
        assert status_fake == 200
        assert res_fake is False, "nonexistent email should return false"

    results.append(run_test("2. Auth Check Email API", test_check_email))

    # 3. Test Admin Login
    admin_token = None
    def test_admin_login():
        nonlocal admin_token
        status, data, _ = make_req(f"{BASE_URL}/auth/login", method="POST", data={
            "email": "admin@lms.com",
            "password": "admin123",
            "role": "ADMIN"
        })
        assert status == 200, f"Admin login failed: {data}"
        assert "token" in data
        assert data["role"] == "ADMIN"
        admin_token = data["token"]

    results.append(run_test("3. Admin Login & JWT Generation", test_admin_login))

    # 4. Test Admin Dashboard
    def test_admin_dashboard():
        headers = {"Authorization": f"Bearer {admin_token}"}
        status, data, _ = make_req(f"{BASE_URL}/admin/dashboard", headers=headers)
        assert status == 200, f"Dashboard failed: {data}"
        assert "totalStudents" in data
        assert "totalTeachers" in data
        assert "totalCourses" in data
        assert "totalRevenue" in data

    results.append(run_test("4. Admin Dashboard Metrics", test_admin_dashboard))

    # 5. Test Admin Teachers and Students Listing
    def test_admin_lists():
        headers = {"Authorization": f"Bearer {admin_token}"}
        s_t, res_t, _ = make_req(f"{BASE_URL}/admin/teachers", headers=headers)
        assert s_t == 200
        assert "content" in res_t

        s_s, res_s, _ = make_req(f"{BASE_URL}/admin/students", headers=headers)
        assert s_s == 200
        assert "content" in res_s

    results.append(run_test("5. Admin Teachers & Students Pagination", test_admin_lists))

    # 6. Test Teacher Registration & Login
    teacher_email = "prof_e2e_tester@lms.com"
    teacher_token = None
    teacher_id = None
    def test_teacher_auth():
        nonlocal teacher_token, teacher_id
        make_req(f"{BASE_URL}/auth/register", method="POST", data={
            "name": "Prof. Test Instructor",
            "email": teacher_email,
            "password": "Password123!",
            "role": "TEACHER"
        })
        status, data, _ = make_req(f"{BASE_URL}/auth/login", method="POST", data={
            "email": teacher_email,
            "password": "Password123!",
            "role": "TEACHER"
        })
        assert status == 200, f"Teacher login failed: {data}"
        teacher_token = data["token"]
        teacher_id = data["id"]
        assert teacher_token is not None

    results.append(run_test("6. Teacher Registration & Login", test_teacher_auth))

    # 7. Test Teacher Profile & Experience
    def test_teacher_profile():
        headers = {"Authorization": f"Bearer {teacher_token}"}
        s, _, _ = make_req(f"{BASE_URL}/teacher/profile/me", headers=headers)
        assert s == 200

        s_up, _, _ = make_req(f"{BASE_URL}/teacher/profile", method="POST", data={
            "headline": "Senior Software Architect & Educator",
            "bio": "15+ years experience in Full-Stack Python and React systems."
        }, headers=headers)
        assert s_up == 200

        s_exp, _, _ = make_req(f"{BASE_URL}/teacher/experience", method="POST", data={
            "title": "Principal Engineer",
            "company": "Tech Corp",
            "duration": "2018-2024"
        }, headers=headers)
        assert s_exp in [200, 201]

    results.append(run_test("7. Teacher Profile & Experience Management", test_teacher_profile))

    # 8. Test Teacher Course Creation & Lecture Addition
    course_id = None
    lecture_id = None
    def test_course_creation():
        nonlocal course_id, lecture_id
        headers = {"Authorization": f"Bearer {teacher_token}"}
        s_c, c_data, _ = make_req(f"{BASE_URL}/teacher/courses", method="POST", data={
            "title": "Automated Testing E2E Course",
            "description": "Learn all testing paradigms in modern stacks",
            "price": 29.99,
            "category": "Web Development",
            "published": True
        }, headers=headers)
        assert s_c in [200, 201], f"Course creation failed: {c_data}"
        course_id = c_data.get("courseId") or c_data.get("id")
        assert course_id is not None

        # Add lecture
        s_lec, lec_data, _ = make_req(f"{BASE_URL}/teacher/courses/{course_id}/lectures", method="POST", data={
            "title": "Lecture 1: Intro to End-to-End Testing",
            "video_url": "https://www.youtube.com/watch?v=sample",
            "duration": 360,
            "lecture_order": 0
        }, headers=headers)
        assert s_lec in [200, 201], f"Lecture creation failed: {lec_data}"
        lecture_id = lec_data.get("id") or lec_data.get("lectureId")
        assert lecture_id is not None

    results.append(run_test("8. Teacher Course & Lecture Creation", test_course_creation))

    # 9. Test Teacher Quiz Creation
    quiz_id = None
    def test_quiz_creation():
        nonlocal quiz_id
        headers = {"Authorization": f"Bearer {teacher_token}"}
        s, data, _ = make_req(f"{BASE_URL}/quizzes/manage/{course_id}", method="POST", data={
            "title": "Module 1 Mastery Quiz",
            "timeLimit": 20,
            "questions": [
                {
                    "questionText": "What does E2E stand for?",
                    "optionA": "End to End",
                    "optionB": "Edge to Edge",
                    "optionC": "Error to Error",
                    "optionD": "Enter to Exit",
                    "correctAnswer": "A",
                    "questionType": "MCQ"
                },
                {
                    "questionText": "Is React a frontend UI library?",
                    "optionA": "Yes",
                    "optionB": "No",
                    "correctAnswer": "A",
                    "questionType": "TF"
                }
            ]
        }, headers=headers)
        assert s == 200, f"Quiz save failed: {data}"
        quiz_id = data.get("quizId")

    results.append(run_test("9. Teacher Quiz Creation & Question Configuration", test_quiz_creation))

    # 10. Test Public Courses Filter & Course Details
    def test_public_courses():
        s, data, _ = make_req(f"{BASE_URL}/courses/filter?search=Automated")
        assert s == 200
        assert data["totalElements"] >= 1
        found = any(c.get("courseId") == course_id or c.get("id") == course_id for c in data["content"])
        assert found, f"Created course {course_id} should appear in search"

        s_det, det_data, _ = make_req(f"{BASE_URL}/courses/{course_id}")
        assert s_det == 200
        assert det_data["title"] == "Automated Testing E2E Course"
        assert len(det_data["lectures"]) >= 1

    results.append(run_test("10. Public Course Search, Filter & Detail Views", test_public_courses))

    # 11. Test Student Registration & Login
    student_email = "alice_student_e2e@lms.com"
    student_token = None
    student_id = None
    def test_student_auth():
        nonlocal student_token, student_id
        make_req(f"{BASE_URL}/auth/register", method="POST", data={
            "name": "Alice Student",
            "email": student_email,
            "password": "Password123!",
            "role": "STUDENT"
        })
        s, data, _ = make_req(f"{BASE_URL}/auth/login", method="POST", data={
            "email": student_email,
            "password": "Password123!",
            "role": "STUDENT"
        })
        assert s == 200, f"Student login failed: {data}"
        student_token = data["token"]
        student_id = data["id"]
        assert student_token is not None

    results.append(run_test("11. Student Registration & Login", test_student_auth))

    # 12. Test Student Wishlist (Toggle, Check, List)
    def test_wishlist():
        headers = {"Authorization": f"Bearer {student_token}"}
        s_tog, r_toggle, _ = make_req(f"{BASE_URL}/wishlist/toggle/{course_id}", method="POST", headers=headers)
        assert s_tog == 200
        assert r_toggle.get("wishlisted") is True

        s_chk, r_check, _ = make_req(f"{BASE_URL}/wishlist/check/{course_id}", headers=headers)
        assert s_chk == 200
        assert r_check.get("wishlisted") is True

        s_lst, r_list, _ = make_req(f"{BASE_URL}/wishlist", headers=headers)
        assert s_lst == 200
        assert any(c.get("id") == course_id or c.get("courseId") == course_id for c in r_list)

    results.append(run_test("12. Student Wishlist Toggle & Verification", test_wishlist))

    # 13. Test Student Enrollment & Payment Confirmation
    def test_student_enrollment():
        headers = {"Authorization": f"Bearer {student_token}"}
        s_en, _, _ = make_req(f"{BASE_URL}/student/enrollments/{course_id}", method="POST", headers=headers)
        assert s_en in [200, 201]

        s_conf, _, _ = make_req(f"{BASE_URL}/student/enrollments/{course_id}/confirm", method="POST", data={
            "paymentMethod": "STRIPE_CARD",
            "transactionId": "TX_TEST_998877"
        }, headers=headers)
        assert s_conf == 200

        s_stat, res_stat, _ = make_req(f"{BASE_URL}/student/enrollments/{course_id}/status", headers=headers)
        assert s_stat == 200
        assert res_stat.get("enrolled") is True
        assert res_stat.get("status") == "ACTIVE"

    results.append(run_test("13. Student Course Enrollment & Payment Confirmation", test_student_enrollment))

    # 14. Test Student Lecture Progress & Completion
    def test_lecture_completion():
        headers = {"Authorization": f"Bearer {student_token}"}
        s_comp, _, _ = make_req(f"{BASE_URL}/student/course/lecture/{lecture_id}/complete", method="POST", headers=headers)
        assert s_comp == 200

        s_prog, prog, _ = make_req(f"{BASE_URL}/student/course/progress/{course_id}", headers=headers)
        assert s_prog == 200
        assert prog["completedLectures"] >= 1
        assert prog["completed"] is True or prog["percentage"] >= 100

    results.append(run_test("14. Student Lecture Completion & Progress Tracking", test_lecture_completion))

    # 15. Test Student Quiz Taking & Automatic Scoring
    def test_quiz_taking():
        headers = {"Authorization": f"Bearer {student_token}"}
        s_q, q_data, _ = make_req(f"{BASE_URL}/quizzes/course/{course_id}", headers=headers)
        assert s_q == 200
        questions = q_data["questions"]
        assert len(questions) >= 2

        answers = {str(q["id"]): "A" for q in questions}
        s_sub, sub_data, _ = make_req(f"{BASE_URL}/quizzes/submit", method="POST", data={
            "courseId": course_id,
            "answers": answers
        }, headers=headers)
        assert s_sub == 200
        assert sub_data["score"] == 100.0
        assert sub_data["passed"] is True

        s_res, r_res, _ = make_req(f"{BASE_URL}/quizzes/result/{course_id}", headers=headers)
        assert s_res == 200
        assert r_res["score"] == 100.0

    results.append(run_test("15. Student Quiz Submission & 100% Score Calculation", test_quiz_taking))

    # 16. Test Course Completion Certificate PDF Generation
    cert_code = None
    def test_certificate_pdf():
        nonlocal cert_code
        headers = {"Authorization": f"Bearer {student_token}"}
        s_pdf, content, hdrs = make_req(f"{BASE_URL}/student/certificates/{course_id}/download", headers=headers)
        assert s_pdf == 200
        assert hdrs.get("Content-Type") == "application/pdf"
        assert len(content) > 100
        assert content.startswith(b"%PDF"), "Response must be a valid PDF binary"

        s_info, c_info, _ = make_req(f"{BASE_URL}/student/certificates/{course_id}", headers=headers)
        if s_info == 200:
            cert_code = c_info.get("certificate_code") or c_info.get("certificateCode") or c_info.get("code")

    results.append(run_test("16. Course Completion PDF Certificate Generation (ReportLab)", test_certificate_pdf))

    # 17. Test Course Reviews (Add & View)
    def test_reviews():
        headers = {"Authorization": f"Bearer {student_token}"}
        s_add, _, _ = make_req(f"{BASE_URL}/reviews", method="POST", data={
            "courseId": course_id,
            "rating": 5,
            "comment": "Outstanding course! The Django and React stack is blazing fast."
        }, headers=headers)
        assert s_add in [200, 201]

        s_list, reviews, _ = make_req(f"{BASE_URL}/reviews/course/{course_id}")
        assert s_list == 200
        assert len(reviews) >= 1
        assert reviews[0]["rating"] == 5

    results.append(run_test("17. Course Reviews & Rating Calculations", test_reviews))

    # 18. Test User Settings (Dark Mode, Preferences, Verification)
    def test_user_settings():
        headers = {"Authorization": f"Bearer {student_token}"}
        s_pref, data, _ = make_req(f"{BASE_URL}/user/preferences", method="PUT", data={
            "darkMode": True,
            "emailNotifications": True
        }, headers=headers)
        assert s_pref == 200
        assert data.get("darkMode") is True

    results.append(run_test("18. User Settings & Preferences (Dark Mode)", test_user_settings))

    # 19. Test AI Career Advisor Chat
    def test_ai_advisor():
        headers = {"Authorization": f"Bearer {student_token}"}
        s_ai, ai_data, _ = make_req(f"{BASE_URL}/ai/chat", method="POST", data={
            "message": "Can you recommend a course on automated testing?"
        }, headers=headers)
        assert s_ai == 200
        assert "reply" in ai_data
        assert "actionType" in ai_data
        print(f"       AI Response: {ai_data['reply'][:60]}... (Action: {ai_data['actionType']})")

    results.append(run_test("19. AI Assistant Recommendation & Deep Navigation", test_ai_advisor))

    # 20. Test Teacher Dashboard & Revenue Tracking
    def test_teacher_revenue():
        headers = {"Authorization": f"Bearer {teacher_token}"}
        s_dash, t_dash, _ = make_req(f"{BASE_URL}/teacher/dashboard", headers=headers)
        assert s_dash == 200, f"Dashboard failed: {t_dash}"
        assert t_dash["totalCourses"] >= 1, f"totalCourses: {t_dash}"
        assert t_dash["totalEarnings"] >= 29.99, f"totalEarnings: {t_dash}"

        s_w, res_w, _ = make_req(f"{BASE_URL}/revenue/withdraw", method="POST", data={
            "amount": 25.00,
            "method": "IBAN_DE89370400440532013000"
        }, headers=headers)
        assert s_w in [200, 201], f"Withdrawal failed: {res_w}"

    results.append(run_test("20. Teacher Financials & Withdrawal Request", test_teacher_revenue))

    # 21. Test Public Certificate Verification & Registry API
    def test_certificate_verification():
        assert cert_code is not None, "A valid cert_code must have been generated"
        # Public call without any auth headers
        s_ver, ver_data, _ = make_req(f"{BASE_URL}/certificates/verify/{cert_code}")
        assert s_ver == 200, f"Public verification failed: {ver_data}"
        assert ver_data["isValid"] is True
        assert ver_data["certificateCode"] == cert_code
        assert "studentName" in ver_data
        assert "courseTitle" in ver_data
        assert "downloadUrl" in ver_data

        # Negative test: invalid certificate code must return 404
        s_inv, inv_data, _ = make_req(f"{BASE_URL}/certificates/verify/INVALID-FAKE-CODE-999")
        assert s_inv == 404, f"Invalid code should return 404: {inv_data}"
        assert inv_data.get("isValid") is False

    results.append(run_test("21. Public Certificate Verification & Registry API", test_certificate_verification))

    # 22. Test Lecture Interactive Q&A Discussions & Timestamped Notes
    def test_interactive_learning():
        s_headers = {"Authorization": f"Bearer {student_token}"}
        t_headers = {"Authorization": f"Bearer {teacher_token}"}

        # Student posts question
        s_d, d_data, _ = make_req(f"{BASE_URL}/courses/{course_id}/discussions", method="POST", data={
            "lectureId": lecture_id,
            "title": "How to optimize Python generators?",
            "content": "Can you explain memory consumption when streaming large collections?"
        }, headers=s_headers)
        assert s_d in [200, 201], f"Question creation failed: {d_data}"
        d_id = d_data["id"]

        # Teacher posts reply
        s_rep, rep_data, _ = make_req(f"{BASE_URL}/courses/discussions/{d_id}/replies", method="POST", data={
            "content": "Generators yield items lazily one-by-one, maintaining O(1) memory footprint."
        }, headers=t_headers)
        assert s_rep in [200, 201], f"Reply failed: {rep_data}"
        assert rep_data["isInstructor"] is True

        # Toggle resolved
        s_res, res_data, _ = make_req(f"{BASE_URL}/courses/discussions/{d_id}/resolve", method="POST", headers=s_headers)
        assert s_res == 200
        assert res_data["resolved"] is True

        # Student creates timestamped note at 75 seconds (01:15)
        s_n, n_data, _ = make_req(f"{BASE_URL}/courses/lectures/{lecture_id}/notes", method="POST", data={
            "timestampSeconds": 75,
            "content": "Crucial concept: generator expressions vs list comprehensions"
        }, headers=s_headers)
        assert s_n in [200, 201], f"Note creation failed: {n_data}"
        note_id = n_data["id"]
        assert n_data["timestampFormatted"] == "01:15"

        # Student lists notes
        s_nl, nl_data, _ = make_req(f"{BASE_URL}/courses/lectures/{lecture_id}/notes", headers=s_headers)
        assert s_nl == 200
        assert len(nl_data) >= 1
        assert any(n["id"] == note_id for n in nl_data)

        # Student deletes note
        s_del, _, _ = make_req(f"{BASE_URL}/courses/notes/{note_id}", method="DELETE", headers=s_headers)
        assert s_del in [200, 204]

    results.append(run_test("22. Lecture Interactive Q&A Discussions & Timestamped Notes", test_interactive_learning))

    # 23. Test Student Gamification Engine (Streaks, Heatmap & Badges)
    def test_gamification_engine():
        headers = {"Authorization": f"Bearer {student_token}"}
        s_g, g_data, _ = make_req(f"{BASE_URL}/student/gamification/summary", headers=headers)
        assert s_g == 200, f"Gamification summary failed: {g_data}"
        assert "currentStreak" in g_data
        assert "badges" in g_data
        assert len(g_data["badges"]) >= 1
        assert "heatmap" in g_data
        # Verify unlocked badges include at least First Step or Knowledge Seeker
        unlocked = [b["key"] for b in g_data["badges"] if b["unlocked"]]
        assert len(unlocked) >= 1, f"Expected unlocked badges, got {unlocked}"

    results.append(run_test("23. Student Gamification Engine (Streaks, Heatmap & Badges)", test_gamification_engine))

    # 24. Test Promotional Coupon System & Checkout Discount Calculation
    def test_coupons():
        headers = {"Authorization": f"Bearer {admin_token}"}
        coupon_code = f"DISC50_{int(time.time())}"
        s_c, c_data, _ = make_req(f"{BASE_URL}/payments/coupons", method="POST", data={
            "code": coupon_code,
            "discountPercent": 50,
            "maxUses": 100,
            "courseId": course_id
        }, headers=headers)
        assert s_c in [200, 201], f"Coupon creation failed: {c_data}"

        # Student validates coupon
        s_val, val_data, _ = make_req(f"{BASE_URL}/payments/coupons/validate", method="POST", data={
            "code": coupon_code,
            "courseId": course_id
        }, headers={"Authorization": f"Bearer {student_token}"})
        assert s_val == 200, f"Coupon validation failed: {val_data}"
        assert val_data["valid"] is True
        assert val_data["discountType"] == "PERCENT"
        assert val_data["discountValue"] == 50
        assert abs(val_data["discountedPrice"] - 15.0) <= 0.05, f"discountedPrice: {val_data['discountedPrice']}"

        # Invalid coupon negative test
        s_inv, inv_data, _ = make_req(f"{BASE_URL}/payments/coupons/validate", method="POST", data={
            "code": "TOTALLY_FAKE_CODE_000",
            "courseId": course_id
        }, headers={"Authorization": f"Bearer {student_token}"})
        assert s_inv == 404, f"Invalid coupon returned {s_inv}: {inv_data}"
        assert "error" in inv_data

    results.append(run_test("24. Promotional Coupon System & Checkout Discount Calculation", test_coupons))

    # 25. Test AI Lecture Co-Pilot & In-Video Concept Explainer
    def test_lecture_copilot():
        s_sum, sum_data, _ = make_req(f"{BASE_URL}/ai/lecture-copilot", method="POST", data={
            "courseId": course_id,
            "lectureId": lecture_id,
            "action": "SUMMARY"
        })
        assert s_sum == 200, f"AI summary failed: {sum_data}"
        assert "summary" in sum_data
        assert "takeaways" in sum_data
        assert len(sum_data["takeaways"]) >= 1

        s_exp, exp_data, _ = make_req(f"{BASE_URL}/ai/lecture-copilot", method="POST", data={
            "courseId": course_id,
            "lectureId": lecture_id,
            "action": "EXPLAIN",
            "query": "How does clean code improve maintainability?"
        })
        assert s_exp == 200, f"AI explainer failed: {exp_data}"
        assert "explanation" in exp_data

        s_fc, fc_data, _ = make_req(f"{BASE_URL}/ai/lecture-copilot", method="POST", data={
            "courseId": course_id,
            "lectureId": lecture_id,
            "action": "FLASHCARDS"
        })
        assert s_fc == 200, f"AI flashcards failed: {fc_data}"
        assert "flashcards" in fc_data
        assert len(fc_data["flashcards"]) >= 1

    results.append(run_test("25. AI Lecture Co-Pilot, Explainer & Study Flashcards", test_lecture_copilot))

    # 26. Test AI Course Architect & Automated Quiz Generator
    def test_ai_architect():
        s_cur, cur_data, _ = make_req(f"{BASE_URL}/ai/generate-curriculum", method="POST", data={
            "topic": "Microservices with FastAPI and Docker",
            "level": "Intermediate",
            "targetAudience": "Backend Engineers"
        })
        assert s_cur == 200, f"AI curriculum generation failed: {cur_data}"
        assert "title" in cur_data
        assert "lectures" in cur_data
        assert len(cur_data["lectures"]) >= 4

        s_qz, qz_data, _ = make_req(f"{BASE_URL}/ai/generate-quiz", method="POST", data={
            "courseId": course_id,
            "numQuestions": 5
        })
        assert s_qz == 200, f"AI quiz generation failed: {qz_data}"
        assert "questions" in qz_data
        assert len(qz_data["questions"]) == 5
        assert "options" in qz_data["questions"][0]
        assert "correct_option" in qz_data["questions"][0]

    results.append(run_test("26. AI Course Architect Syllabus & Quiz Generation", test_ai_architect))

    # 27. Test AI Skill-Gap Analysis & Ollama Status
    def test_ai_skill_gap():
        s_gap, gap_data, _ = make_req(f"{BASE_URL}/ai/skill-gap-analysis", method="POST", data={
            "targetRole": "Full-Stack Engineer"
        }, headers={"Authorization": f"Bearer {student_token}"})
        assert s_gap == 200, f"AI skill-gap analysis failed: {gap_data}"
        assert "readinessPercentage" in gap_data
        assert "acquiredSkills" in gap_data
        assert "missingSkills" in gap_data
        assert "recommendedCourses" in gap_data

        s_st, st_data, _ = make_req(f"{BASE_URL}/ai/ollama-status")
        assert s_st == 200, f"Ollama status failed: {st_data}"
        assert "available" in st_data
        assert "model" in st_data

    results.append(run_test("27. AI Skill-Gap Analysis & Local Ollama Status", test_ai_skill_gap))

    # Teardown: Clean up test course so it never pollutes the live catalog

    if course_id:
        try:
            make_req(f"{BASE_URL}/teacher/courses/{course_id}", method="DELETE", headers={"Authorization": f"Bearer {teacher_token}"})
        except Exception:
            pass

    print("==================================================")
    passed_count = sum(1 for r in results if r)
    total_count = len(results)
    print(f"VERIFICATION SUMMARY: {passed_count}/{total_count} TESTS PASSED")
    print("==================================================")
    if passed_count != total_count:
        sys.exit(1)

if __name__ == "__main__":
    test_full_flow()
