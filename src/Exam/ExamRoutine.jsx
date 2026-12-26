
import { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import {
  CalendarDays,
  Clock,
  BookOpen,
  MapPin,
  User,
  Trash2,
  Plus,
  ClipboardList,
  GraduationCap,
  Search,
  CalendarCheck,
  AlertCircle,
} from "lucide-react";

const SERVER = "https://team-collaboration-tool-server.vercel.app";

const initialForm = {
  className: "",
  subject: "",
  examDate: "",
  startTime: "",
  endTime: "",
  room: "",
  invigilator: "",
};

export default function ExamRoutine() {

  const [students, setStudents] = useState([]);
const [classStudents, setClassStudents] = useState([]);
const [studentsLoading, setStudentsLoading] = useState(false);
const [selectedStudentIds, setSelectedStudentIds] = useState([]);
  const [exams, setExams] = useState([]);
  const [selectedExam, setSelectedExam] = useState("");
  const [classSubjects, setClassSubjects] = useState([]);
  const [routine, setRoutine] = useState([]);
  const [formData, setFormData] = useState(initialForm);

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    fetchExams();
  }, []);

  useEffect(() => {
    if (selectedExam) {
      fetchRoutine();
    } else {
      setRoutine([]);
    }
  }, [selectedExam]);

  const fetchExams = async () => {
    try {
      const res = await axios.get(`${SERVER}/exams`);
      setExams(res.data);
    } catch (err) {
      console.error(err);
      toast.error("Failed to load exams");
    }
  };

  
const fetchRoutine = async () => {
  try {
    setLoading(true);

    console.log("Selected Exam:", selectedExam);

    const res = await axios.get(
      `${SERVER}/exam-routines/${selectedExam}`
    );

    console.log("Routine Response:", res.data);

    setRoutine(Array.isArray(res.data) ? res.data : []);
  } catch (err) {
    console.error("Routine Fetch Error:", err.response?.data || err);
    setRoutine([]);
    toast.error("Failed to load exam routine");
  } finally {
    setLoading(false);
  }
};


  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!selectedExam) {
      return toast.error("Please select an exam");
    }
    if (!formData.className) {
  return toast.error("Please select a class");
}
if (selectedStudentIds.length === 0) {
  return toast.error("Please select at least one student");
}

    if (!formData.subject.trim()) {
      return toast.error("Subject is required");
    }

    if (!formData.examDate) {
      return toast.error("Please select exam date");
    }

    if (!formData.startTime || !formData.endTime) {
      return toast.error("Please select exam time");
    }

    if (formData.startTime >= formData.endTime) {
      return toast.error("End time must be after start time");
    }

    try {
      setSaving(true);

      await axios.post(`${SERVER}/exam-routines`, {
  examId: selectedExam,
  examName: selectedExamData?.examName || "",
  ...formData,
  studentIds: selectedStudentIds,
});

      toast.success("Exam routine added successfully!");
      setFormData(initialForm);
setSelectedStudentIds([]);
setClassSubjects([]);
setClassStudents([]);
      await fetchRoutine();
    } catch (err) {
      console.error(err);
      toast.error(
        err.response?.data?.message || "Failed to add routine"
      );
    } finally {
      setSaving(false);
    }
  };

  const deleteRoutine = async (id) => {
    if (!window.confirm("Are you sure you want to delete this routine?")) {
      return;
    }

    try {
      setDeletingId(id);

      await axios.delete(`${SERVER}/exam-routines/${id}`);

      toast.success("Routine deleted successfully!");
      await fetchRoutine();
    } catch (err) {
      console.error(err);
      toast.error(
        err.response?.data?.message || "Delete failed"
      );
    } finally {
      setDeletingId(null);
    }
  };

  const selectedExamData = exams.find(
    (exam) => exam._id === selectedExam
  );
  // Get classes configured for the selected examination
const handleClassChange = (className) => {
  const selectedClassConfig =
    selectedExamData?.classConfigurations?.find(
      (config) =>
        String(config.className) === String(className)
    );

  const subjects = selectedClassConfig?.subjects || [];

  const subjectNames = subjects
    .map((subject) =>
      typeof subject === "string"
        ? subject
        : subject.subjectName
    )
    .filter(Boolean);

  setClassSubjects(subjectNames);
  setClassStudents([]);
  setSelectedStudentIds([]);

  setFormData((prev) => ({
    ...prev,
    className,
    subject: "",
  }));
};

const handleStudentSelection = (studentId) => {
  setSelectedStudentIds((prev) =>
    prev.includes(studentId)
      ? prev.filter((id) => id !== studentId)
      : [...prev, studentId]
  );
};

// Load active students when a class is selected
useEffect(() => {
  const fetchStudents = async () => {
    if (!formData.className) {
      setClassStudents([]);
      return;
    }

    try {
      setStudentsLoading(true);

      const res = await axios.get(`${SERVER}/students/active`);

      const studentData = Array.isArray(res.data)
        ? res.data
        : res.data.students || [];

      setStudents(studentData);

      const filteredStudents = studentData.filter(
        (student) =>
          String(student.className) === String(formData.className)
      );

      setClassStudents(filteredStudents);
    } catch (error) {
      console.error("Student loading error:", error);
      setClassStudents([]);
      toast.error("Failed to load students");
    } finally {
      setStudentsLoading(false);
    }
  };

  fetchStudents();
}, [formData.className]);

  const formatDate = (date) => {
    if (!date) return "Not set";

    return new Date(date + "T00:00:00").toLocaleDateString(
      "en-GB",
      {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }
    );
  };

  const totalRoutines = routine.length;

  return (
    <div className="min-h-screen bg-slate-50 p-3 sm:p-5 lg:p-8">
      <div className="max-w-7xl mx-auto space-y-7">

        {/* Header */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-700 via-blue-700 to-cyan-600 p-6 sm:p-9 text-white shadow-xl">
          <div className="absolute -right-12 -top-16 h-64 w-64 rounded-full bg-white/10" />
          <div className="absolute -bottom-24 right-48 h-64 w-64 rounded-full bg-white/10" />

          <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-5">
            <div>
              <div className="flex items-center gap-2 text-blue-100 mb-3">
                <GraduationCap size={21} />
                <span className="text-sm font-semibold tracking-wider uppercase">
                  Academic Management
                </span>
              </div>

              <h1 className="text-3xl sm:text-4xl font-extrabold">
                Exam Routine
              </h1>

              <p className="text-blue-100 mt-2 max-w-xl text-sm sm:text-base">
                Create, organize and manage examination schedules
                from one place.
              </p>
            </div>

            <div className="flex items-center gap-3 rounded-2xl bg-white/15 border border-white/20 backdrop-blur-md px-5 py-4">
              <div className="bg-white/20 rounded-xl p-3">
                <CalendarCheck size={28} />
              </div>
              <div>
                <p className="text-blue-100 text-xs font-medium">
                  Total Schedules
                </p>
                <p className="text-3xl font-bold">
                  {totalRoutines}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Exam Selection */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 sm:p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="bg-indigo-50 text-indigo-600 p-3 rounded-xl">
              <Search size={22} />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-800">
                Select Examination
              </h2>
              <p className="text-sm text-slate-500">
                Choose an examination to manage its routine.
              </p>
            </div>
          </div>

          <select
            className="w-full max-w-xl h-12 px-4 rounded-xl border border-slate-300 bg-slate-50 text-slate-700 font-medium outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 transition"
            value={selectedExam}
            onChange={(e) => {
  setSelectedExam(e.target.value);
  setFormData(initialForm);
  setClassStudents([]);
  setClassSubjects([]);
  setSelectedStudentIds([]);
}}
          >
            <option value="">Choose an examination</option>

            {exams.map((exam) => (
              <option key={exam._id} value={exam._id}>
                {exam.examName} ({exam.year})
              </option>
            ))}
          </select>

          {selectedExamData && (
            <div className="mt-4 flex items-center gap-2 text-sm text-indigo-700 bg-indigo-50 border border-indigo-100 rounded-xl px-4 py-3">
              <GraduationCap size={18} />
              <span>
                Selected: <strong>{selectedExamData.examName}</strong>
                {" "}({selectedExamData.year})
              </span>
            </div>
          )}
        </div>

        {/* Add Routine Form */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="border-b border-slate-100 px-5 sm:px-6 py-5 flex items-center gap-3">
            <div className="bg-emerald-50 text-emerald-600 p-3 rounded-xl">
              <Plus size={22} />
            </div>

            <div>
              <h2 className="text-lg font-bold text-slate-800">
                Add New Routine
              </h2>
              <p className="text-sm text-slate-500">
                Enter the examination schedule details below.
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="p-5 sm:p-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
{/* Exam Name */}
<div>
  <label className="block text-sm font-semibold text-slate-700 mb-2">
    Exam Name
  </label>

  <input
    type="text"
    value={selectedExamData?.examName || ""}
    readOnly
    className="w-full h-12 px-4 rounded-xl border border-slate-200 bg-slate-100 text-slate-600"
    placeholder="Select an examination first"
  />
</div>

{/* Class Name */}
<div>
  <label className="block text-sm font-semibold text-slate-700 mb-2">
    Class Name *
  </label>

  <select
  value={formData.className || ""}
  onChange={(e) => handleClassChange(e.target.value)}
  className="select select-bordered w-full"
>
  <option value="">Select Class</option>

  {selectedExamData?.classConfigurations?.map((config) => (
    <option
      key={config.className}
      value={config.className}
    >
      Class {config.className}
    </option>
  ))}
</select>
</div>
              {/* Subject */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Subject Name *
                </label>
                <div className="relative">
                  <BookOpen
                    size={18}
                    className="absolute left-3 top-3.5 text-slate-400"
                  />
                  <select
  name="subject"
  value={formData.subject || ""}
  onChange={(e) =>
    setFormData((prev) => ({
      ...prev,
      subject: e.target.value,
    }))
  }
  className="select select-bordered w-full"
  disabled={!classSubjects.length}
>
  <option value="">Select Subject</option>

  {classSubjects.map((subject, index) => (
    <option key={index} value={subject}>
      {subject}
    </option>
  ))}
</select>
                </div>
              </div>

              {/* Date */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Examination Date *
                </label>
                <div className="relative">
                  <CalendarDays
                    size={18}
                    className="absolute left-3 top-3.5 text-slate-400"
                  />
                  <input
                    type="date"
                    name="examDate"
                    className="w-full h-12 pl-10 pr-3 rounded-xl border border-slate-200 bg-slate-50 outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 transition"
                    value={formData.examDate}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              {/* Start Time */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Start Time *
                </label>
                <div className="relative">
                  <Clock
                    size={18}
                    className="absolute left-3 top-3.5 text-slate-400"
                  />
                  <input
                    type="time"
                    name="startTime"
                    className="w-full h-12 pl-10 pr-3 rounded-xl border border-slate-200 bg-slate-50 outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 transition"
                    value={formData.startTime}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              {/* End Time */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  End Time *
                </label>
                <div className="relative">
                  <Clock
                    size={18}
                    className="absolute left-3 top-3.5 text-slate-400"
                  />
                  <input
                    type="time"
                    name="endTime"
                    className="w-full h-12 pl-10 pr-3 rounded-xl border border-slate-200 bg-slate-50 outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 transition"
                    value={formData.endTime}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              {/* Classwise Student List */}
{/* Classwise Student Selection */}
{formData.className && (
  <div className="mt-6 lg:col-span-3 border border-indigo-100 rounded-2xl overflow-hidden">
    <div className="bg-indigo-50 px-5 py-4 flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3">
      <div>
        <h3 className="font-bold text-indigo-800">
          Select Students – Class {formData.className}
        </h3>
        <p className="text-sm text-indigo-600">
          Select the students who should receive this exam routine.
        </p>
      </div>

      <div className="flex gap-2">
        <span className="bg-white text-indigo-700 px-3 py-1.5 rounded-full text-sm font-bold">
          {classStudents.length} Students
        </span>

        <span className="bg-indigo-600 text-white px-3 py-1.5 rounded-full text-sm font-bold">
          {selectedStudentIds.length} Selected
        </span>
      </div>
    </div>

    {studentsLoading ? (
      <div className="p-6 text-center">
        Loading students...
      </div>
    ) : classStudents.length === 0 ? (
      <div className="p-6 text-center text-slate-500">
        No active students found in this class.
      </div>
    ) : (
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-slate-50">
            <tr>
              <th className="p-3 text-left">Select</th>
              <th className="p-3 text-left">#</th>
              <th className="p-3 text-left">Student Name</th>
              <th className="p-3 text-left">Roll</th>
              <th className="p-3 text-left">Registration</th>
            </tr>
          </thead>

          <tbody>
            {classStudents.map((student, index) => (
              <tr
                key={student._id}
                className={`border-t transition ${
                  selectedStudentIds.includes(student._id)
                    ? "bg-indigo-50"
                    : "hover:bg-slate-50"
                }`}
              >
                <td className="p-3">
                  <input
                    type="checkbox"
                    className="checkbox checkbox-primary"
                    checked={selectedStudentIds.includes(student._id)}
                    onChange={() =>
                      handleStudentSelection(student._id)
                    }
                  />
                </td>

                <td className="p-3">{index + 1}</td>

                <td className="p-3 font-semibold text-slate-700">
                  {student.studentName}
                </td>

                <td className="p-3">
                  {student.roll || student.studentRoll || "—"}
                </td>

                <td className="p-3">
                  {student.registration || "—"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )}
  </div>
)}

              {/* Room */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Room Number
                </label>
                <div className="relative">
                  <MapPin
                    size={18}
                    className="absolute left-3 top-3.5 text-slate-400"
                  />
                  <input
                    type="text"
                    name="room"
                    placeholder="e.g. Room 101"
                    className="w-full h-12 pl-10 pr-4 rounded-xl border border-slate-200 bg-slate-50 outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 transition"
                    value={formData.room}
                    onChange={handleChange}
                  />
                </div>
              </div>

              {/* Invigilator */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Invigilator Name
                </label>
                <div className="relative">
                  <User
                    size={18}
                    className="absolute left-3 top-3.5 text-slate-400"
                  />
                  <input
                    type="text"
                    name="invigilator"
                    placeholder="Enter teacher name"
                    className="w-full h-12 pl-10 pr-4 rounded-xl border border-slate-200 bg-slate-50 outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 transition"
                    value={formData.invigilator}
                    onChange={handleChange}
                  />
                </div>
              </div>
            </div>

            <div className="mt-6 flex flex-col sm:flex-row gap-3">
              <button
                type="submit"
                disabled={saving || !selectedExam}
                className="inline-flex items-center justify-center gap-2 px-7 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-blue-600 text-white font-bold shadow-lg shadow-indigo-200 hover:shadow-xl hover:from-indigo-700 hover:to-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Plus size={19} />
                {saving ? "Saving..." : "Save Exam Routine"}
              </button>

              <button
  type="button"
  onClick={() => {
    setFormData(initialForm);
    setSelectedStudentIds([]);
    setClassSubjects([]);
    setClassStudents([]);
  }}
  className="px-6 py-3 rounded-xl border border-slate-200 text-slate-600 font-semibold hover:bg-slate-50 transition"
>
  Reset Form
</button>
            </div>

            {!selectedExam && (
              <p className="text-sm text-amber-600 mt-3 flex items-center gap-2">
                <AlertCircle size={16} />
                Please select an examination before adding a routine.
              </p>
            )}
          </form>
        </div>

        {/* Routine List */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-5 sm:px-6 py-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="bg-blue-50 text-blue-600 p-3 rounded-xl">
                <ClipboardList size={22} />
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-800">
                  Examination Schedule
                </h2>
                <p className="text-sm text-slate-500">
                  All scheduled subjects and examination details.
                </p>
              </div>
            </div>

            <div className="bg-blue-50 text-blue-700 px-4 py-2 rounded-full text-sm font-bold">
              {totalRoutines} {totalRoutines === 1 ? "Routine" : "Routines"}
            </div>
          </div>

          {!selectedExam ? (
            <div className="py-16 text-center px-4">
              <div className="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center mx-auto mb-4 text-slate-400">
                <CalendarDays size={30} />
              </div>
              <h3 className="text-lg font-bold text-slate-700">
                No Examination Selected
              </h3>
              <p className="text-sm text-slate-500 mt-2">
                Select an examination above to view its routine.
              </p>
            </div>
          ) : loading ? (
            <div className="py-16 text-center">
              <span className="loading loading-spinner loading-lg text-indigo-600" />
              <p className="text-slate-500 mt-3 text-sm">
                Loading examination schedule...
              </p>
            </div>
          ) : routine.length === 0 ? (
            <div className="py-16 text-center px-4">
              <div className="w-16 h-16 rounded-2xl bg-amber-50 flex items-center justify-center mx-auto mb-4 text-amber-500">
                <CalendarCheck size={30} />
              </div>
              <h3 className="text-lg font-bold text-slate-700">
                No Routine Available
              </h3>
              <p className="text-sm text-slate-500 mt-2">
                There are no schedules for this examination yet.
              </p>
            </div>
          ) : (
            <>
              {/* Desktop Table */}
              <div className="hidden lg:block overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider">
                      <th className="px-6 py-4">#</th>
                      <th className="px-6 py-4">Subject</th>
                      <th className="px-6 py-4">Date</th>
                      <th className="px-6 py-4">Time</th>
                      <th className="px-6 py-4">Room</th>
                      <th className="px-6 py-4">Invigilator</th>
                      <th className="px-6 py-4 text-center">Action</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {routine.map((item, index) => (
                      <tr
                        key={item._id}
                        className="hover:bg-indigo-50/40 transition"
                      >
                        <td className="px-6 py-5 text-slate-400 font-semibold">
                          {String(index + 1).padStart(2, "0")}
                        </td>

                        <td className="px-6 py-5">
                          <div className="flex items-center gap-3">
                            <div className="bg-indigo-50 text-indigo-600 p-2.5 rounded-lg">
                              <BookOpen size={18} />
                            </div>
                            <span className="font-bold text-slate-800">
                              {item.subject}
                            </span>
                          </div>
                        </td>

                        <td className="px-6 py-5 text-slate-600 font-medium whitespace-nowrap">
                          {formatDate(item.examDate)}
                        </td>

                        <td className="px-6 py-5">
                          <span className="inline-flex items-center gap-2 bg-blue-50 text-blue-700 px-3 py-1.5 rounded-lg text-sm font-semibold whitespace-nowrap">
                            <Clock size={15} />
                            {item.startTime} - {item.endTime}
                          </span>
                        </td>

                        <td className="px-6 py-5 text-slate-600">
                          {item.room || "—"}
                        </td>

                        <td className="px-6 py-5 text-slate-600">
                          {item.invigilator || "—"}
                        </td>

                        <td className="px-6 py-5 text-center">
                          <button
                            onClick={() => deleteRoutine(item._id)}
                            disabled={deletingId === item._id}
                            className="inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 transition disabled:opacity-50"
                          >
                            <Trash2 size={16} />
                            {deletingId === item._id ? "Deleting..." : "Delete"}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile and Tablet Cards */}
              <div className="lg:hidden p-4 sm:p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                {routine.map((item, index) => (
                  <div
                    key={item._id}
                    className="border border-slate-200 rounded-2xl p-5 hover:border-indigo-200 hover:shadow-md transition"
                  >
                    <div className="flex items-start justify-between gap-3 mb-5">
                      <div className="flex items-center gap-3">
                        <div className="bg-indigo-50 text-indigo-600 p-3 rounded-xl">
                          <BookOpen size={21} />
                        </div>
                        <div>
                          <p className="text-xs text-slate-400 font-semibold">
                            SUBJECT {String(index + 1).padStart(2, "0")}
                          </p>
                          <h3 className="font-bold text-slate-800">
                            {item.subject}
                          </h3>
                        </div>
                      </div>

                      <span className="text-xs bg-emerald-50 text-emerald-700 px-2.5 py-1 rounded-full font-semibold">
                        Scheduled
                      </span>
                    </div>

                    <div className="space-y-3 text-sm">
                      <div className="flex items-center gap-3 text-slate-600">
                        <CalendarDays size={17} className="text-indigo-500" />
                        <span>{formatDate(item.examDate)}</span>
                      </div>

                      <div className="flex items-center gap-3 text-slate-600">
                        <Clock size={17} className="text-indigo-500" />
                        <span>
                          {item.startTime} - {item.endTime}
                        </span>
                      </div>

                      <div className="flex items-center gap-3 text-slate-600">
                        <MapPin size={17} className="text-indigo-500" />
                        <span>{item.room || "Room not assigned"}</span>
                      </div>

                      <div className="flex items-center gap-3 text-slate-600">
                        <User size={17} className="text-indigo-500" />
                        <span>
                          {item.invigilator || "Not assigned"}
                        </span>
                      </div>
                    </div>

                    <div className="border-t border-slate-100 mt-5 pt-4">
                      <button
                        onClick={() => deleteRoutine(item._id)}
                        disabled={deletingId === item._id}
                        className="w-full flex items-center justify-center gap-2 rounded-xl bg-red-50 text-red-600 hover:bg-red-100 py-2.5 font-semibold text-sm transition disabled:opacity-50"
                      >
                        <Trash2 size={16} />
                        {deletingId === item._id ? "Deleting..." : "Delete Routine"}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="text-center text-xs text-slate-400 pb-3">
          Exam Routine Management • Academic Dashboard
        </div>
      </div>
    </div>
  );
}
