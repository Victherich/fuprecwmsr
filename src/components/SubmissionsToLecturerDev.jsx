import React, { useEffect, useState, useContext } from "react";
import styled from "styled-components";
import axios from "axios";
import { Context } from "./Context";
import Swal from "sweetalert2";
import EssayMarkingModal from "./EssayMarkingModal";
import Fill_inMarkingModal from "./Fill_inMarkingModal";

// === Styled Components ===
const Container = styled.div`
  max-width: 1000px;
  margin: 40px auto;
  padding: 30px;
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 3px 15px rgba(51, 40, 40, 0.1);
`;

const Title = styled.h2`
  text-align: center;
  color: green;
  margin-bottom: 30px;
  font-weight: 800;
`;

const SubmissionCard = styled.div`
  background: #f7f7f7;
  border-left: 6px solid #2ecc71;
  margin-bottom: 20px;
  padding: 20px;
  border-radius: 8px;
  transition: transform 0.2s ease;
  &:hover {
    transform: translateY(-3px);
  }
`;

const StudentInfo = styled.p`
  color: #333;
  margin: 6px 0;
  font-size: 0.95rem;
`;

const FileLink = styled.a`
  display: inline-block;
  margin-top: 10px;
  color: #0077b6;
  text-decoration: none;
  font-weight: bold;
  &:hover {
    text-decoration: underline;
  }
`;

const Message = styled.p`
  text-align: center;
  color: #777;
`;

const MarkButton = styled.button`
  background: #2ecc71;
  color: #fff;
  border: none;
  padding: 7px 14px;
  border-radius: 6px;
  font-size: 0.9rem;
  margin-top: 10px;
  cursor: pointer;
  &:hover {
    background: #27ae60;
  }
`;

// === Modal Styles ===
const ModalOverlay = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
`;

const ModalContent = styled.div`
  background: #fff;
  padding: 25px 30px;
  border-radius: 12px;
  width: 90%;
  max-width: 400px;
  box-shadow: 0 5px 25px rgba(0, 0, 0, 0.3);
  animation: fadeIn 0.2s ease-in-out;
`;

const ModalTitle = styled.h3`
  margin-bottom: 20px;
  text-align: center;
  color: #2ecc71;
`;

const ScoreInput = styled.input`
  padding: 10px 14px;
  width: 100%;
  border: 1px solid #ccc;
  border-radius: 6px;
  margin-bottom: 20px;
  font-size: 1rem;
  outline: none;
  &:focus {
    border-color: #2ecc71;
  }
`;

const ModalActions = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: 10px;
`;

const Button = styled.button`
  background: ${(props) => (props.cancel ? "#ccc" : "#2ecc71")};
  color: ${(props) => (props.cancel ? "#000" : "#fff")};
  border: none;
  padding: 8px 14px;
  border-radius: 6px;
  cursor: pointer;
  &:hover {
    background: ${(props) => (props.cancel ? "#aaa" : "#27ae60")};
  }
`;

const FilterBar = styled.div`
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
  margin-bottom: 20px;
  align-items: center;
`;

const FilterSelect = styled.select`
  padding: 8px 10px;
  border: 1px solid #ccc;
  border-radius: 6px;
  font-size: 0.9rem;
  outline: none;
  background: #fff;
  transition: all 0.2s ease;
  cursor: pointer;

  &:focus {
    border-color: #2ecc71;
    box-shadow: 0 0 4px rgba(46, 204, 113, 0.4);
  }
`;

const FilterInput = styled.input`
  width: 300px;
  padding: 8px 10px;
  border: 1px solid #ccc;
  border-radius: 6px;
  font-size: 0.8rem;
  outline: none;
  transition: all 0.2s ease;

  &:focus {
    border-color: #2ecc71;
    box-shadow: 0 0 4px rgba(46, 204, 113, 0.4);
  }

  &::placeholder {
    color: #aaa;
  }
`;

const ClearButton = styled.button`
  background: #e74c3c;
  color: #fff;
  border: none;
  border-radius: 6px;
  padding: 6px 12px;
  font-size: 0.9rem;
  cursor: pointer;
  transition: background 0.2s ease;
  margin-bottom: 20px;

  &:hover {
    background: #c0392b;
  }
`;

const SubmissionTitle = styled.h3`
  margin: 0;
  color: #0a4d24;
`;

// === Main Component ===
const SubmissionsToLecturerDev = ({ lecturerId }) => {
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedSubmission, setSelectedSubmission] = useState(null);
  const [score, setScore] = useState("");
  const [saving, setSaving] = useState(false);
  const { categories = [], courses = [], api_url } = useContext(Context);
  const [lecturer, setLecturer] = useState({});

  const [filterCourse, setFilterCourse] = useState("");
  const [filterCategory, setFilterCategory] = useState("");
  const [filterStudent, setFilterStudent] = useState("");
  const [filterStatus, setFilterStatus] = useState(""); // "marked" or "unmarked"

  const [activeEssay, setActiveEssay] = useState(null);
  const [activeFill_in, setActiveFill_in] = useState(null);

  const fetchSubmissions = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await axios.post(
        `${api_url}/get_all_submissions.php`,
        { lecturer_id: lecturerId },
        { headers: { "Cache-Control": "no-cache" } }
      );
      if (response.data.success) {
        setSubmissions(response.data.submissions || []);
      } else {
        setError(response.data.error || "Failed to load submissions.");
      }
    } catch (err) {
      setError("Error fetching submissions.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSubmissions();
  }, [api_url]);

  const getCategoryInfo = (id) => {
    const category = categories.find((c) => Number(c.id) === Number(id));
    return category ? category.name : `Category ${id}`;
  };

  const getCourseInfo = (courseId) => {
    const course = courses.find((c) => Number(c.id) === Number(courseId));
    return course
      ? `${course.code} - ${course.title} (ID: ${courseId})`
      : `Course ID: ${courseId ?? "—"}`;
  };

  const openModal = (submission) => {
    setSelectedSubmission(submission);
    setScore(
      submission.score !== null && submission.score !== undefined
        ? String(submission.score)
        : ""
    );
  };

  const closeModal = () => {
    setSelectedSubmission(null);
    setScore("");
  };

  const saveScore = async () => {
    if (score === "" || score === null || score === undefined) {
      return alert("Please enter a score first.");
    }
    const numericScore = parseFloat(score);
    if (Number.isNaN(numericScore) || numericScore < 0 || numericScore > 100) {
      return alert("Score must be between 0 and 100.");
    }

    setSaving(true);
    try {
      const response = await axios.post(`${api_url}/mark_submission.php`, {
        submission_id: selectedSubmission.submission_id,
        lecturer_id: lecturerId,
        score: numericScore,
      });

      if (response.data.success) {
        Swal.fire({ text: "Score saved successfully!", icon: "success" });
        setSubmissions((prev) =>
          prev.map((s) =>
            s.submission_id === selectedSubmission.submission_id
              ? { ...s, score: numericScore, marked_by: lecturerId }
              : s
          )
        );
        closeModal();
        fetchSubmissions();
      } else {
        Swal.fire({ text: response.data.error || "Could not save score." });
      }
    } catch (err) {
      Swal.fire({ text: "Network error while saving score." });
    } finally {
      setSaving(false);
    }
  };

  // Fetch lecturer details by ID and cache results
  const getLecturerName = async (id) => {
    if (!id) return "—";
    if (lecturer[id]) return lecturer[id];

    try {
      const res = await axios.get(
        `${api_url}/get_lecturer_by_id.php?id=${id}`
      );
      if (res.data.success && res.data.user?.name) {
        setLecturer((prev) => ({ ...prev, [id]: res.data.user.name }));
        return res.data.user.name;
      }
      return "Unknown Lecturer";
    } catch (err) {
      console.error("Error fetching lecturer:", err);
      return "Error";
    }
  };

  useEffect(() => {
    submissions.forEach((sub) => {
      if (
        sub.marked_by &&
        Number(sub.marked_by) !== 0 &&
        !lecturer[sub.marked_by]
      ) {
        getLecturerName(sub.marked_by);
      }
    });
  }, [submissions]);

  const filteredSubmissions = submissions.filter((sub) => {
    const matchesCourse =
      !filterCourse || Number(sub.course_id) === Number(filterCourse);
    const matchesCategory =
      !filterCategory || Number(sub.category_id) === Number(filterCategory);
    const matchesStudent =
      !filterStudent ||
      sub.student_name?.toLowerCase().includes(filterStudent.toLowerCase()) ||
      sub.admission_number?.toLowerCase().includes(filterStudent.toLowerCase()) ||
      String(sub.student_id ?? "").includes(filterStudent.trim());
    const isMarked =
      sub.score !== null && sub.score !== undefined && sub.score !== "";
    const matchesStatus =
      !filterStatus ||
      (filterStatus === "marked" && isMarked) ||
      (filterStatus === "unmarked" && !isMarked);

    return matchesCourse && matchesCategory && matchesStudent && matchesStatus;
  });

  return (
    <Container>
      <Title>Student Submissions (All Courses) ({submissions.length})</Title>

      {loading && <Message>Loading...</Message>}
      {error && <Message>{error}</Message>}

      <FilterBar>
        <FilterSelect
          value={filterCourse}
          onChange={(e) => setFilterCourse(e.target.value)}
        >
          <option value="">All Courses</option>
          {courses.map((c) => (
            <option key={c.id} value={c.id}>
              {c.code} - {c.title} (ID: {c.id})
            </option>
          ))}
        </FilterSelect>

        <FilterSelect
          value={filterCategory}
          onChange={(e) => setFilterCategory(e.target.value)}
        >
          <option value="">All Categories</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
            </option>
          ))}
        </FilterSelect>

        <FilterInput
          type="text"
          placeholder="Search student by name, admission no, or ID..."
          value={filterStudent}
          onChange={(e) => setFilterStudent(e.target.value)}
        />

        <FilterSelect
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
        >
          <option value="">All</option>
          <option value="marked">Marked</option>
          <option value="unmarked">Unmarked</option>
        </FilterSelect>
      </FilterBar>

      {(filterCourse || filterCategory || filterStudent || filterStatus) && (
        <ClearButton
          onClick={() => {
            setFilterCourse("");
            setFilterCategory("");
            setFilterStudent("");
            setFilterStatus("");
          }}
        >
          Clear Filters
        </ClearButton>
      )}

      {!loading && !error && filteredSubmissions.length === 0 && (
        <Message>No submissions found.</Message>
      )}

      {filteredSubmissions.map((sub, i) => {
        const hasScore =
          sub.score !== null && sub.score !== undefined && sub.score !== "";

        return (
          <SubmissionCard key={sub.submission_id ?? i}>
            <SubmissionTitle>
              {getCategoryInfo(sub.category_id)}{" "}
              {sub.exam_type ? <span>- ({sub.exam_type})</span> : ""}
            </SubmissionTitle>
               <StudentInfo>
              <strong>Submission ID:</strong> {sub.submission_id ?? "—"}
            </StudentInfo>
            <StudentInfo>
              <strong>Exam ID:</strong> {sub.exam_id ?? "—"}
            </StudentInfo>
            <StudentInfo>
              <strong>Student ID:</strong> {sub.student_id ?? "—"}
            </StudentInfo>
            <StudentInfo>
              <strong>Student:</strong> {sub.student_name} ({sub.admission_number})
            </StudentInfo>
            <StudentInfo>
              <strong>Email:</strong> {sub.student_email}
            </StudentInfo>
            <StudentInfo>
              <strong>Course ID:</strong> {sub.course_id ?? "—"}
            </StudentInfo>

             <StudentInfo>
              <strong>Semester ID:</strong> {sub.semester_id ?? "—"}
            </StudentInfo>
            <StudentInfo>
              <strong>Course:</strong> {getCourseInfo(sub.course_id)}
            </StudentInfo>
            <StudentInfo>
              <strong>Score:</strong> {hasScore ? `${sub.score}` : "Not marked"}
            </StudentInfo>
            <StudentInfo>
              {Number(sub.marked_by) === 0 ? (
                <>
                  <strong>Marked by: </strong> System
                </>
              ) : (
                <>
                  <strong>Marked by:</strong>{" "}
                  {lecturer[sub?.marked_by] || "Not marked..."}
                </>
              )}
            </StudentInfo>

            {sub.file_url && (
              <FileLink
                href={sub.file_url}
                target="_blank"
                rel="noopener noreferrer"
              >
                📥 Download Submission
              </FileLink>
            )}
            <br />

            {sub.exam_type !== "objective" &&
              sub.exam_type !== "essay" &&
              sub.exam_type !== "fill_in" && (
                <MarkButton onClick={() => openModal(sub)}>
                  Mark / Edit Score
                </MarkButton>
              )}

            {sub.exam_type === "essay" && (
              <MarkButton onClick={() => setActiveEssay(sub)}>
                Mark / Review Essay Exam
              </MarkButton>
            )}

            {/* {sub.exam_type === "fill_in" && (
              <MarkButton onClick={() => setActiveFill_in(sub)}>
                Mark / Review Fill_in Exam
              </MarkButton>
            )} */}
          </SubmissionCard>
        );
      })}

      {selectedSubmission && (
        <ModalOverlay>
          <ModalContent>
            <ModalTitle>Mark Submission</ModalTitle>
            <p>
              <strong>{selectedSubmission.student_name}</strong> (
              {selectedSubmission.admission_number})
            </p>
            <p>
              <strong>Student ID:</strong> {selectedSubmission.student_id ?? "—"} |{" "}
              <strong>Course ID:</strong> {selectedSubmission.course_id ?? "—"} |{" "}
              <strong>Exam ID:</strong> {selectedSubmission.exam_id ?? "—"}
            </p>
            <p>{getCategoryInfo(selectedSubmission.category_id)}</p>
            <ScoreInput
              type="number"
              min="0"
              max="100"
              placeholder="Enter score (0–100)"
              value={score}
              onChange={(e) => setScore(e.target.value)}
            />
            <ModalActions>
              <Button cancel onClick={closeModal}>
                Cancel
              </Button>
              <Button onClick={saveScore} disabled={saving}>
                {saving ? "Saving..." : "Save Score"}
              </Button>
            </ModalActions>
          </ModalContent>
        </ModalOverlay>
      )}

      {activeEssay && (
        <EssayMarkingModal
          submission={activeEssay}
          lecturerId={lecturerId}
          onClose={() => setActiveEssay(null)}
          onSaved={fetchSubmissions}
        />
      )}

      {activeFill_in && (
        <Fill_inMarkingModal
          submission={activeFill_in}
          lecturerId={lecturerId}
          onClose={() => setActiveFill_in(null)}
          onSaved={fetchSubmissions}
        />
      )}
    </Container>
  );
};

export default SubmissionsToLecturerDev;