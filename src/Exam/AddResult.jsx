
import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import {
  BookOpen,
  GraduationCap,
  Users,
  ClipboardList,
  Save,
  Award,
  Search,
  CheckCircle,
  AlertCircle,
} from "lucide-react";

const SERVER =
  "https://team-collaboration-tool-server.vercel.app";

export default function AddResult() {
  const [exams, setExams] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [students, setStudents] = useState([]);
  const [results, setResults] = useState([]);

  const [saving, setSaving] = useState(false);
  const [loadingStudents, setLoadingStudents] = useState(false);
  const [loadingExams, setLoadingExams] = useState(true);

  const [selectedExam, setSelectedExam] = useState("");
  const [selectedClass, setSelectedClass] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

  const exam = exams.find((e) => e._id === selectedExam);

  const isSubjectExam =
    exam?.examScope === "Subject Exam";

  useEffect(() => {
    loadExam();
    loadSubjects();
  }, []);

  useEffect(() => {
    if (selectedClass) {
      loadStudents();
    } else {
      setStudents([]);
    }
  }, [selectedClass]);

  useEffect(() => {
    setResults([]);
  }, [selectedClass, selectedExam]);

  const loadExam = async () => {
    try {
      setLoadingExams(true);
      const res = await axios.get(`${SERVER}/exams`);
      setExams(res.data);
    } catch (error) {
      toast.error("Failed to load examinations");
    } finally {
      setLoadingExams(false);
    }
  };

  const loadSubjects = async () => {
    try {
      const res = await axios.get(`${SERVER}/subjects`);
      setSubjects(res.data);
    } catch (error) {
      toast.error("Failed to load subjects");
    }
  };

  const loadStudents = async () => {
    try {
      setLoadingStudents(true);

      const res = await axios.get(`${SERVER}/students`);

      setStudents(
        res.data.filter(
          (student) =>
            String(student.className) === String(selectedClass)
        )
      );
    } catch (error) {
      toast.error("Failed to load students");
      setStudents([]);
    } finally {
      setLoadingStudents(false);
    }
  };

const classSubjects = useMemo(() => {
  if (!exam || !selectedClass) return [];

  // Subject Exam
  if (isSubjectExam) {
    return exam.subject
      ? [
          {
            subjectName: exam.subject,
            totalMarks: exam.totalMarks || 100,
            passMarks: exam.passMarks || 33,
          },
        ]
      : [];
  }

  // Full Exam: get subjects from selected exam
  const classConfig = exam.classConfigurations?.find(
    (item) =>
      String(item.className) === String(selectedClass)
  );

  if (classConfig?.subjects?.length) {
    return classConfig.subjects
      .map((item) => ({
        subjectName:
          typeof item === "string"
            ? item
            : item.subjectName,
        totalMarks:
          typeof item === "string"
            ? 100
            : Number(item.totalMarks || 100),
        passMarks:
          typeof item === "string"
            ? 33
            : Number(item.passMarks ?? 33),
      }))
      .filter((item) => item.subjectName);
  }

  return (
    subjects.find(
      (item) =>
        String(item.className) === String(selectedClass)
    )?.subjects || []
  ).map((item) => ({
    subjectName:
      typeof item === "string" ? item : item.subjectName,
    totalMarks: 100,
    passMarks: 33,
  }));
}, [exam, selectedClass, isSubjectExam, subjects]);

useEffect(() => {
  if (!students.length || !classSubjects.length) {
    setResults([]);
    return;
  }

  setResults(
    students.map((student) => ({
  studentId: student._id,
  studentRoll: student.roll,
  studentName: student.studentName,
  registration: student.registration,

      marks: classSubjects.map((subject) => ({
        subject: subject.subjectName,
        totalMarks: subject.totalMarks,
        passMarks: subject.passMarks,
        marks: "",
      })),
    }))
  );
}, [students, classSubjects]);

  const calculateTotal = (marks) =>
    marks.reduce(
      (sum, item) => sum + Number(item.marks || 0),
      0
    );

  const calculateAverage = (marks) => {
    if (!marks.length) return 0;

    return (
      calculateTotal(marks) / marks.length
    ).toFixed(2);
  };

 const getSubjectGrade = (marks, totalMarks) => {
  const percentage =
    (Number(marks) / Number(totalMarks)) * 100;

  if (percentage >= 80) return { grade: "A+", gpa: 5 };
  if (percentage >= 70) return { grade: "A", gpa: 4 };
  if (percentage >= 60) return { grade: "A-", gpa: 3.5 };
  if (percentage >= 50) return { grade: "B", gpa: 3 };
  if (percentage >= 40) return { grade: "C", gpa: 2 };
  if (percentage >= 33) return { grade: "D", gpa: 1 };

  return { grade: "F", gpa: 0 };
};

  const getFinalGrade = (gpa) => {
    if (gpa >= 5) return "A+";
    if (gpa >= 4) return "A";
    if (gpa >= 3.5) return "A-";
    if (gpa >= 3) return "B";
    if (gpa >= 2) return "C";
    if (gpa >= 1) return "D";
    return "F";
  };

  const calculateFinalResult = (studentSubjects) => {
    if (!studentSubjects.length) {
      return {
        subjects: [],
        finalGpa: 0,
        status: "Fail",
      };
    }

    const updatedSubjects = studentSubjects.map((item) => {
      const result = getSubjectGrade(
  item.marks,
  item.totalMarks
);

      return {
        ...item,
        grade: result.grade,
        gpa: result.gpa,
      };
    });

    const hasFail = updatedSubjects.some(
  (item) =>
    Number(item.marks) < Number(item.passMarks)
);

    const totalGpa = updatedSubjects.reduce(
      (sum, item) => sum + item.gpa,
      0
    );

    const finalGpa = hasFail
      ? 0
      : Number(
          (totalGpa / updatedSubjects.length).toFixed(2)
        );

    return {
      subjects: updatedSubjects,
      finalGpa,
      status: hasFail ? "Fail" : "Pass",
    };
  };

  const calculateDivision = (average) => {
    if (average >= 80) return "Star";
    if (average >= 70) return "First";
    if (average >= 60) return "Second";
    if (average >= 50) return "Third";
    return "Fail";
  };

  const failedSubjects = (studentSubjects) =>
  studentSubjects.filter(
    (item) =>
      Number(item.marks) < Number(item.passMarks)
  ).length;

  const passPercentage = (studentSubjects) => {
  if (!studentSubjects.length) return "0.00";

  const passed = studentSubjects.filter(
    (item) =>
      Number(item.marks) >= Number(item.passMarks)
  ).length;

  return (
    (passed / studentSubjects.length) * 100
  ).toFixed(2);
};

  const highestSubjectMarks = (studentSubjects) =>
    Math.max(
      ...studentSubjects.map((item) =>
        Number(item.marks)
      )
    );

 const handleMarkChange = (
  studentIndex,
  subjectIndex,
  value
) => {
  const subject = results[studentIndex]?.marks[subjectIndex];

  if (!subject) return;

  if (
    value !== "" &&
    (
      !Number.isFinite(Number(value)) ||
      Number(value) < 0 ||
      Number(value) > subject.totalMarks
    )
  ) {
    return;
  }

  setResults((previous) =>
    previous.map((student, index) =>
      index === studentIndex
        ? {
            ...student,
            marks: student.marks.map((item, subIndex) =>
              subIndex === subjectIndex
                ? { ...item, marks: value }
                : item
            ),
          }
        : student
    )
  );
};

  const allMarksFilled =
    results.length > 0 &&
    results.every((student) =>
      student.marks.every(
        (subject) => subject.marks !== ""
      )
    );

  const allMarksValid = results.every((student) =>
  student.marks.every(
    (subject) =>
      subject.marks !== "" &&
      Number.isFinite(Number(subject.marks)) &&
      Number(subject.marks) >= 0 &&
      Number(subject.marks) <= Number(subject.totalMarks)
  )
);

  const availableExams = exams.filter((item) => {
  if (!selectedClass) return true;

  const configuredClasses =
    item.classConfigurations?.map((config) =>
      String(config.className)
    ) || [];

  const existingClasses =
    item.classes?.map((cls) => String(cls)) || [];

  return (
    configuredClasses.includes(String(selectedClass)) ||
    existingClasses.includes(String(selectedClass))
  );
});

  const filteredResults = results
    .map((student, index) => ({
      ...student,
      originalIndex: index,
    }))
    .filter((student) =>
      student.studentName
        ?.toLowerCase()
        .includes(searchTerm.toLowerCase())
    );

  const completedStudents = results.filter((student) =>
    student.marks.every(
      (subject) => subject.marks !== ""
    )
  ).length;

  const handleSave = async () => {
    if (!selectedExam) {
      return toast.error("Please select an examination");
    }

    if (!selectedClass) {
      return toast.error("Please select a class");
    }

    if (!results.length) {
      return toast.error("No students available");
    }

    if (!allMarksFilled || !allMarksValid) {
      return toast.error("Please enter valid marks for every student");
    }

    try {
      setSaving(true);

      const exists = await axios.get(
        `${SERVER}/results/check`,
        {
          params: {
            examId: selectedExam,
            className: selectedClass,
          },
        }
      );

      if (exists.data.exists) {
        toast.error(
          "Results already published for this class."
        );
        return;
      }

      const payload = results
        .map((student) => {
          const total = calculateTotal(student.marks);

          const average = Number(
            calculateAverage(student.marks)
          );

          const finalResult = calculateFinalResult(
            student.marks
          );

          const division = isSubjectExam
            ? null
            : calculateDivision(average);

          const failCount = failedSubjects(student.marks);

          const percentage = isSubjectExam
            ? null
            : passPercentage(student.marks);

          const highestMarks = highestSubjectMarks(
            student.marks
          );

          return {
            examId: selectedExam,
            examName: exam.examName,
            examScope: exam.examScope,
            subject: exam.subject || null,
            className: selectedClass,
            studentId: student.studentId,
studentRoll: student.studentRoll,
studentName: student.studentName,
subjects: finalResult.subjects,
registration: student.registration,
            year: exam.year,
            total,
            average,
            grade: getFinalGrade(finalResult.finalGpa),
            gpa: finalResult.finalGpa,
            status: finalResult.status,
            division,
            failedSubjects: failCount,
            passPercentage: percentage,
            highestSubjectMarks: highestMarks,
            createdAt: new Date(),
          };
        })
        .sort((a, b) => b.total - a.total)
        .map((student, index) => ({
          ...student,
          meritPosition: index + 1,
          topper: index === 0,
        }));

      await axios.post(`${SERVER}/results`, payload);

      toast.success("Results saved successfully!");

      setResults([]);
      setStudents([]);
      setSelectedExam("");
      setSelectedClass("");
      setSearchTerm("");
    } catch (error) {
      console.error(error);

      toast.error(
        error.response?.data?.message ||
          "Failed to save results"
      );
    } finally {
      setSaving(false);
    }
  };

  const selectedExamName = exam?.examName || "No exam selected";

  return (
    <div className="min-h-screen bg-base-200/50 p-3 sm:p-5 lg:p-8">
      <div className="max-w-[1600px] mx-auto space-y-7">

        {/* HEADER */}

        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-700 via-blue-700 to-cyan-600 p-6 sm:p-9 text-white shadow-xl">
          <div className="absolute -right-12 -top-20 h-64 w-64 rounded-full bg-white/10" />
          <div className="absolute -bottom-24 right-44 h-64 w-64 rounded-full bg-white/10" />

          <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-5">
            <div>
              <div className="flex items-center gap-2 text-blue-100 mb-3">
                <GraduationCap size={22} />
                <span className="text-sm font-semibold tracking-wider uppercase">
                  Academic Management
                </span>
              </div>

              <h1 className="text-3xl sm:text-4xl font-extrabold">
                Examination Results
              </h1>

              <p className="text-blue-100 mt-3 max-w-xl">
                Manage student marks, calculate GPA and publish
                examination results from one place.
              </p>
            </div>

            <div className="bg-white/15 backdrop-blur-md border border-white/20 rounded-2xl p-5 min-w-[180px]">
              <p className="text-sm text-blue-100">
                Academic Year
              </p>
              <p className="text-3xl font-bold mt-1">
                {exam?.year || new Date().getFullYear()}
              </p>
              <p className="text-xs text-blue-100 mt-1">
                Result Management
              </p>
            </div>
          </div>
        </div>

        {/* SELECTION SECTION */}

        <div className="bg-base-100 rounded-3xl shadow-sm border border-base-300/70 p-5 sm:p-7">
          <div className="flex items-center gap-3 mb-6">
            <div className="bg-primary/10 text-primary p-3 rounded-xl">
              <ClipboardList size={23} />
            </div>

            <div>
              <h2 className="text-xl font-bold">
                Examination Setup
              </h2>
              <p className="text-sm text-base-content/60">
                Select class and examination to enter marks.
              </p>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-5">
            <div>
              <label className="label font-semibold">
                <span className="label-text">
                  Select Class
                </span>
              </label>

              <select
                className="select select-bordered w-full h-14 rounded-xl"
                value={selectedClass}
                onChange={(e) => {
                  setSelectedClass(e.target.value);
                  setSelectedExam("");
                }}
              >
                <option value="">Choose a class</option>

                {[1,2,3,4,5,6,7,8,9,10].map((cls) => (
                  <option key={cls} value={String(cls)}>
                    Class {cls}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="label font-semibold">
                <span className="label-text">
                  Select Examination
                </span>
              </label>

              <select
                className="select select-bordered w-full h-14 rounded-xl"
                value={selectedExam}
                onChange={(e) => setSelectedExam(e.target.value)}
                disabled={!selectedClass || loadingExams}
              >
                <option value="">
                  {loadingExams
                    ? "Loading examinations..."
                    : "Choose an examination"}
                </option>

                {availableExams.map((item) => (
                  <option key={item._id} value={item._id}>
                    {item.examName}
                    {item.examScope === "Subject Exam"
                      ? ` - ${item.subject}`
                      : " - Full Exam"}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {exam && (
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <span className="badge badge-primary badge-lg gap-2 py-4">
                <BookOpen size={15} />
                {selectedExamName}
              </span>

              <span className="badge badge-outline badge-lg py-4">
                {isSubjectExam ? "Subject Exam" : "Full Examination"}
              </span>

              <span className="badge badge-outline badge-lg py-4">
                Class {selectedClass}
              </span>
            </div>
          )}
        </div>

        {/* STATISTICS */}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">

          <div className="bg-base-100 border border-base-300/70 rounded-2xl p-5 shadow-sm">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-sm text-base-content/60">
                  Total Students
                </p>
                <h2 className="text-3xl font-extrabold mt-2">
                  {students.length}
                </h2>
              </div>

              <div className="bg-blue-500/10 text-blue-500 p-4 rounded-2xl">
                <Users size={27} />
              </div>
            </div>
            <p className="text-xs text-base-content/50 mt-3">
              Students in selected class
            </p>
          </div>

          <div className="bg-base-100 border border-base-300/70 rounded-2xl p-5 shadow-sm">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-sm text-base-content/60">
                  Total Subjects
                </p>
                <h2 className="text-3xl font-extrabold mt-2">
                  {classSubjects.length}
                </h2>
              </div>

              <div className="bg-purple-500/10 text-purple-500 p-4 rounded-2xl">
                <BookOpen size={27} />
              </div>
            </div>
            <p className="text-xs text-base-content/50 mt-3">
              Subjects for this examination
            </p>
          </div>

          <div className="bg-base-100 border border-base-300/70 rounded-2xl p-5 shadow-sm">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-sm text-base-content/60">
                  Completed
                </p>
                <h2 className="text-3xl font-extrabold mt-2 text-success">
                  {completedStudents}
                </h2>
              </div>

              <div className="bg-success/10 text-success p-4 rounded-2xl">
                <CheckCircle size={27} />
              </div>
            </div>
            <p className="text-xs text-base-content/50 mt-3">
              Students with all marks entered
            </p>
          </div>

          <div className="bg-base-100 border border-base-300/70 rounded-2xl p-5 shadow-sm">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-sm text-base-content/60">
                  Remaining
                </p>
                <h2 className="text-3xl font-extrabold mt-2 text-warning">
                  {Math.max(students.length - completedStudents, 0)}
                </h2>
              </div>

              <div className="bg-warning/10 text-warning p-4 rounded-2xl">
                <AlertCircle size={27} />
              </div>
            </div>
            <p className="text-xs text-base-content/50 mt-3">
              Students awaiting marks
            </p>
          </div>
        </div>

        {/* MARKS ENTRY */}

        <div className="bg-base-100 rounded-3xl border border-base-300/70 shadow-sm overflow-hidden">

          <div className="p-5 sm:p-7 border-b border-base-300/70">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
              <div>
                <div className="flex items-center gap-3">
                  <div className="bg-success/10 text-success p-3 rounded-xl">
                    <Award size={23} />
                  </div>

                  <div>
                    <h2 className="text-xl font-bold">
                      Student Marks Entry
                    </h2>
                    <p className="text-sm text-base-content/60">
                      Enter marks for each subject.
                    </p>
                  </div>
                </div>
              </div>

              <div className="relative w-full lg:w-72">
                <Search
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-base-content/40"
                />

                <input
                  type="text"
                  placeholder="Search student..."
                  className="input input-bordered w-full pl-11 rounded-xl"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  disabled={!results.length}
                />
              </div>
            </div>
          </div>

          {loadingStudents ? (
            <div className="py-20 text-center">
              <span className="loading loading-spinner loading-lg text-primary" />
              <p className="mt-4 text-base-content/60">
                Loading students...
              </p>
            </div>
          ) : !selectedClass ? (
            <div className="py-20 text-center px-5">
              <GraduationCap
                size={55}
                className="mx-auto text-base-content/20"
              />
              <h3 className="text-lg font-bold mt-4">
                Select a Class First
              </h3>
              <p className="text-base-content/50 mt-2">
                Choose a class and examination to start entering marks.
              </p>
            </div>
          ) : !selectedExam ? (
            <div className="py-20 text-center px-5">
              <BookOpen
                size={55}
                className="mx-auto text-base-content/20"
              />
              <h3 className="text-lg font-bold mt-4">
                Select an Examination
              </h3>
              <p className="text-base-content/50 mt-2">
                Select an examination for Class {selectedClass}.
              </p>
            </div>
          ) : !classSubjects.length ? (
            <div className="py-20 text-center px-5">
              <AlertCircle
                size={50}
                className="mx-auto text-warning"
              />
              <h3 className="text-lg font-bold mt-4">
                No Subjects Found
              </h3>
              <p className="text-base-content/50 mt-2">
                Please configure subjects for this class before entering marks.
              </p>
            </div>
          ) : !students.length ? (
            <div className="py-20 text-center px-5">
              <Users
                size={50}
                className="mx-auto text-base-content/20"
              />
              <h3 className="text-lg font-bold mt-4">
                No Students Found
              </h3>
              <p className="text-base-content/50 mt-2">
                No students are registered in Class {selectedClass}.
              </p>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="table table-zebra min-w-max">
                  <thead>
                    <tr className="bg-base-200 text-base-content">
                      <th className="sticky left-0 z-20 bg-base-200">
                        #
                      </th>

                      <th className="sticky left-10 z-20 bg-base-200 min-w-[190px]">
                        Student Name
                      </th>

                      {classSubjects.map((subject) => (
  <th
    key={subject.subjectName}
    className="text-center min-w-[125px]"
  >
    {subject.subjectName}

    <span className="block text-xs font-normal opacity-60">
      Total: {subject.totalMarks}
    </span>

    <span className="block text-xs font-normal text-success">
      Pass: {subject.passMarks}
    </span>
  </th>
))}

                      <th className="text-center">Total</th>

                      {!isSubjectExam && (
                        <th className="text-center">Average</th>
                      )}

                      <th className="text-center">GPA</th>
                      <th className="text-center">Grade</th>
                      <th className="text-center">Status</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredResults.map((student, index) => {
                      const finalResult = calculateFinalResult(
                        student.marks
                      );

                      const total = calculateTotal(student.marks);
                      const average = calculateAverage(student.marks);

                      return (
                        <tr key={student.studentId}>
                          <td className="sticky left-0 z-10 bg-base-100 font-semibold">
                            {student.originalIndex + 1}
                          </td>

                          <td className="sticky left-10 z-10 bg-base-100">
                            <p className="font-bold">
                              {student.studentName}
                            </p>
                            <p className="text-xs text-base-content/50">
  Roll: {student.studentRoll || "N/A"}
</p>

<p className="text-xs text-base-content/50">
  Registration: {student.registration || "N/A"}
</p>
                          </td>

                          {student.marks.map((subject, subjectIndex) => (
                            <td key={subject.subject} className="text-center">
                              <input
  type="number"
  min="0"
  max={subject.totalMarks}
  placeholder="0"
  className="input input-bordered input-sm w-24 text-center font-semibold"
  value={subject.marks}
  onChange={(e) =>
    handleMarkChange(
      student.originalIndex,
      subjectIndex,
      e.target.value
    )
  }
/>
                            </td>
                          ))}

                          <td className="text-center font-extrabold text-primary">
                            {total}
                          </td>

                          {!isSubjectExam && (
                            <td className="text-center font-semibold">
                              {average}
                            </td>
                          )}

                          <td className="text-center font-bold">
                            {finalResult.finalGpa.toFixed(2)}
                          </td>

                          <td className="text-center">
                            <span className="badge badge-outline font-bold">
                              {getFinalGrade(finalResult.finalGpa)}
                            </span>
                          </td>

                          <td className="text-center">
                            <span
                              className={`badge ${
                                finalResult.status === "Pass"
                                  ? "badge-success"
                                  : "badge-error"
                              }`}
                            >
                              {finalResult.status}
                            </span>
                          </td>
                        </tr>
                      );
                    })}

                    {!filteredResults.length && (
                      <tr>
                        <td
                          colSpan={classSubjects.length + 7}
                          className="text-center py-10 text-base-content/50"
                        >
                          No matching students found.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* TABLE FOOTER */}

              <div className="p-5 sm:p-6 border-t border-base-300/70 flex flex-col sm:flex-row justify-between gap-4">
                <div>
                  <p className="font-semibold">
                    Marks Entry Progress
                  </p>

                  <div className="flex items-center gap-3 mt-2">
                    <progress
                      className="progress progress-success w-48"
                      value={students.length ? completedStudents : 0}
                      max={students.length || 1}
                    />

                    <span className="text-sm font-semibold">
                      {students.length
                        ? Math.round(
                            (completedStudents / students.length) * 100
                          )
                        : 0}
                      %
                    </span>
                  </div>
                </div>

                <button
                  onClick={handleSave}
                  disabled={
                    saving ||
                    loadingStudents ||
                    !allMarksFilled ||
                    !allMarksValid ||
                    !results.length
                  }
                  className="btn btn-success btn-lg rounded-xl px-8"
                >
                  {saving ? (
                    <>
                      <span className="loading loading-spinner loading-sm" />
                      Saving Results...
                    </>
                  ) : (
                    <>
                      <Save size={20} />
                      Publish All Results
                    </>
                  )}
                </button>
              </div>
            </>
          )}
        </div>

        <p className="text-center text-xs text-base-content/40 pb-4">
          Examination Result Management System
        </p>
      </div>
    </div>
  );
}
