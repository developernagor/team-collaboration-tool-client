
import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import {
  GraduationCap,
  CalendarDays,
  Clock,
  MapPin,
  BookOpen,
  Users,
  AlertCircle,
  Search,
  CalendarCheck,
  CalendarClock,
  CheckCircle2,
  ArrowRight,
  User,
  ClipboardList,
  Sparkles,
  Filter,
  RefreshCw,
} from "lucide-react";
import useStudent from "../hooks/useStudent";

const SERVER = "https://team-collaboration-tool-server.vercel.app";

const formatDate = (date) => {
  if (!date) return "Date not set";

  const [year, month, day] = date.split("-").map(Number);

  if (!year || !month || !day) return date;

  return new Date(year, month - 1, day).toLocaleDateString("en-GB", {
    weekday: "short",
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
};

const getExamDate = (date) => {
  if (!date) return null;

  const [year, month, day] = date.split("-").map(Number);

  if (!year || !month || !day) return null;

  return new Date(year, month - 1, day);
};

const isUpcoming = (date) => {
  const examDate = getExamDate(date);
  if (!examDate) return false;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return examDate >= today;
};

const getDaysRemaining = (date) => {
  const examDate = getExamDate(date);
  if (!examDate) return null;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return Math.ceil((examDate - today) / (1000 * 60 * 60 * 24));
};

export default function MyExams() {
  const { student } = useStudent();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [activeFilter, setActiveFilter] = useState("all");

  const loadMyExams = async (isRefresh = false) => {
    if (!student?._id) return;

    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const res = await axios.get(
        `${SERVER}/my-exams/${student._id}`
      );

      setData(res.data);
    } catch (err) {
      console.error("My Exams Error:", err.response?.data || err);

      setError(
        err.response?.data?.message ||
          "Failed to load your examinations"
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    if (!student) return;

    if (!student._id) {
      setError("Student ID not found");
      setLoading(false);
      return;
    }

    loadMyExams();
  }, [student?._id]);

  const exams = data?.exams || [];

  // Flatten all exam routines
  const allRoutines = useMemo(() => {
    return exams.flatMap((exam) =>
      (exam.routines || []).map((routine) => ({
        ...routine,
        examName: exam.examName,
        examYear: exam.year,
        examId: exam._id,
      }))
    );
  }, [exams]);

  const upcomingRoutines = allRoutines.filter((routine) =>
    isUpcoming(routine.examDate)
  );

  const completedRoutines = allRoutines.filter(
    (routine) =>
      routine.examDate && !isUpcoming(routine.examDate)
  );

  // Next upcoming examination
  const nextExam = [...upcomingRoutines]
    .sort((a, b) => {
      const dateA = getExamDate(a.examDate);
      const dateB = getExamDate(b.examDate);

      return dateA - dateB;
    })[0];

  // Search and filter
  const filteredExams = useMemo(() => {
    return exams
      .map((exam) => {
        const routines = (exam.routines || []).filter((routine) => {
          const matchesSearch = [
            exam.examName,
            routine.subject,
            routine.room,
            routine.invigilator,
          ]
            .filter(Boolean)
            .some((value) =>
              String(value)
                .toLowerCase()
                .includes(searchTerm.toLowerCase())
            );

          const upcoming = isUpcoming(routine.examDate);

          const matchesFilter =
            activeFilter === "all" ||
            (activeFilter === "upcoming" && upcoming) ||
            (activeFilter === "completed" &&
              routine.examDate &&
              !upcoming);

          return matchesSearch && matchesFilter;
        });

        return { ...exam, routines };
      })
      .filter(
        (exam) =>
          exam.routines.length > 0 ||
          (searchTerm &&
            exam.examName
              ?.toLowerCase()
              .includes(searchTerm.toLowerCase()))
      );
  }, [exams, searchTerm, activeFilter]);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-base-200/50">
        <span className="loading loading-spinner loading-lg text-primary" />
        <p className="text-base-content/60 font-medium">
          Loading your examination dashboard...
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center p-5 bg-base-200/50">
        <div className="max-w-md w-full bg-base-100 rounded-3xl shadow-xl border p-8 text-center">
          <div className="w-16 h-16 rounded-2xl bg-error/10 text-error flex items-center justify-center mx-auto">
            <AlertCircle size={32} />
          </div>

          <h2 className="text-xl font-bold mt-5">
            Unable to Load Examinations
          </h2>

          <p className="text-base-content/60 mt-2">
            {error}
          </p>

          <button
            onClick={() => loadMyExams()}
            className="btn btn-primary mt-6"
          >
            <RefreshCw size={17} />
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-base-200/50 p-3 sm:p-5 lg:p-8">
      <div className="max-w-7xl mx-auto space-y-7">

        {/* Header */}
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-800 via-blue-700 to-cyan-600 text-white shadow-xl">
          <div className="absolute -right-16 -top-20 w-72 h-72 rounded-full bg-white/10" />
          <div className="absolute right-48 -bottom-32 w-72 h-72 rounded-full bg-white/10" />

          <div className="relative z-10 p-6 sm:p-9 lg:p-11">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-7">

              <div>
                <div className="inline-flex items-center gap-2 bg-white/15 border border-white/20 rounded-full px-4 py-2 text-sm font-semibold mb-5">
                  <GraduationCap size={18} />
                  STUDENT PORTAL
                </div>

                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold">
                  My Examinations
                </h1>

                <p className="text-blue-100 mt-3 max-w-xl">
                  Stay prepared, follow your examination schedule,
                  and keep track of every upcoming exam.
                </p>

                <div className="flex flex-wrap gap-3 mt-6">
                  <div className="flex items-center gap-2 bg-white/15 rounded-xl px-4 py-3">
                    <User size={18} />
                    <span className="font-semibold">
                      {data?.student?.studentName ||
                        student?.studentName ||
                        student?.name ||
                        "Student"}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 bg-white/15 rounded-xl px-4 py-3">
                    <BookOpen size={18} />
                    <span className="font-semibold">
                      Class {data?.student?.className || student?.className}
                    </span>
                  </div>
                </div>
              </div>

              <div className="bg-white/15 backdrop-blur-md border border-white/20 rounded-3xl p-6 min-w-[220px]">
                <div className="flex items-center gap-2 text-blue-100">
                  <CalendarCheck size={20} />
                  <span className="text-sm font-semibold">
                    Next Examination
                  </span>
                </div>

                {nextExam ? (
                  <>
                    <h2 className="text-2xl font-extrabold mt-4">
                      {nextExam.subject}
                    </h2>

                    <p className="text-blue-100 text-sm mt-1">
                      {nextExam.examName}
                    </p>

                    <div className="mt-5 pt-4 border-t border-white/20">
                      <p className="font-bold text-lg">
                        {formatDate(nextExam.examDate)}
                      </p>

                      <p className="text-blue-100 text-sm mt-1">
                        {getDaysRemaining(nextExam.examDate) === 0
                          ? "Exam is today!"
                          : `${getDaysRemaining(nextExam.examDate)} days remaining`}
                      </p>
                    </div>
                  </>
                ) : (
                  <p className="mt-5 text-blue-100 text-sm">
                    No upcoming examination scheduled.
                  </p>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Student Information */}
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-base-100 border rounded-2xl p-5 shadow-sm">
            <p className="text-sm text-base-content/60 font-medium">
              Student Name
            </p>
            <h3 className="text-lg font-bold mt-2">
              {data?.student?.studentName ||
                student?.studentName ||
                student?.name ||
                "N/A"}
            </h3>
          </div>

          <div className="bg-base-100 border rounded-2xl p-5 shadow-sm">
            <p className="text-sm text-base-content/60 font-medium">
              Student Roll
            </p>
            <h3 className="text-lg font-bold mt-2">
              {student?.studentRoll || student?.roll || "N/A"}
            </h3>
          </div>

          <div className="bg-base-100 border rounded-2xl p-5 shadow-sm">
            <p className="text-sm text-base-content/60 font-medium">
              Academic Class
            </p>
            <h3 className="text-lg font-bold mt-2">
              Class {data?.student?.className || student?.className || "N/A"}
            </h3>
          </div>
        </section>

        {/* Statistics */}
        <section className="grid grid-cols-2 xl:grid-cols-4 gap-4">

          <div className="bg-base-100 rounded-2xl border p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div className="bg-indigo-500/10 text-indigo-600 p-3 rounded-xl">
                <ClipboardList size={23} />
              </div>
              <span className="text-xs font-semibold text-base-content/40">
                TOTAL
              </span>
            </div>
            <h2 className="text-3xl font-extrabold mt-4">
              {exams.length}
            </h2>
            <p className="text-sm text-base-content/60 mt-1">
              Examinations
            </p>
          </div>

          <div className="bg-base-100 rounded-2xl border p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div className="bg-blue-500/10 text-blue-600 p-3 rounded-xl">
                <BookOpen size={23} />
              </div>
              <span className="text-xs font-semibold text-base-content/40">
                SCHEDULE
              </span>
            </div>
            <h2 className="text-3xl font-extrabold mt-4">
              {allRoutines.length}
            </h2>
            <p className="text-sm text-base-content/60 mt-1">
              Scheduled Subjects
            </p>
          </div>

          <div className="bg-base-100 rounded-2xl border p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div className="bg-emerald-500/10 text-emerald-600 p-3 rounded-xl">
                <CalendarClock size={23} />
              </div>
              <span className="text-xs font-semibold text-base-content/40">
                UPCOMING
              </span>
            </div>
            <h2 className="text-3xl font-extrabold mt-4">
              {upcomingRoutines.length}
            </h2>
            <p className="text-sm text-base-content/60 mt-1">
              Upcoming Exams
            </p>
          </div>

          <div className="bg-base-100 rounded-2xl border p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div className="bg-orange-500/10 text-orange-600 p-3 rounded-xl">
                <CheckCircle2 size={23} />
              </div>
              <span className="text-xs font-semibold text-base-content/40">
                FINISHED
              </span>
            </div>
            <h2 className="text-3xl font-extrabold mt-4">
              {completedRoutines.length}
            </h2>
            <p className="text-sm text-base-content/60 mt-1">
              Completed Exams
            </p>
          </div>
        </section>

        {/* Next Examination Highlight */}
        {nextExam && (
          <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-emerald-600 to-teal-500 text-white p-6 sm:p-8 shadow-lg">
            <div className="absolute right-0 top-0 opacity-10">
              <CalendarDays size={180} />
            </div>

            <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
              <div>
                <div className="flex items-center gap-2 text-emerald-100 text-sm font-bold uppercase tracking-wider">
                  <Sparkles size={18} />
                  Your Next Exam
                </div>

                <h2 className="text-2xl sm:text-3xl font-extrabold mt-3">
                  {nextExam.subject}
                </h2>

                <p className="text-emerald-100 mt-1">
                  {nextExam.examName}
                </p>
              </div>

              <div className="flex flex-wrap gap-3">
                <div className="bg-white/15 rounded-xl px-5 py-4">
                  <p className="text-xs text-emerald-100">
                    DATE
                  </p>
                  <p className="font-bold mt-1">
                    {formatDate(nextExam.examDate)}
                  </p>
                </div>

                <div className="bg-white/15 rounded-xl px-5 py-4">
                  <p className="text-xs text-emerald-100">
                    TIME
                  </p>
                  <p className="font-bold mt-1">
                    {nextExam.startTime} - {nextExam.endTime}
                  </p>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Examination Schedule */}
        <section className="space-y-5">

          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h2 className="text-2xl font-extrabold">
                Examination Schedule
              </h2>
              <p className="text-sm text-base-content/60 mt-1">
                Your assigned examination routines and details.
              </p>
            </div>

            <button
              onClick={() => loadMyExams(true)}
              disabled={refreshing}
              className="btn btn-outline btn-sm"
            >
              <RefreshCw
                size={16}
                className={refreshing ? "animate-spin" : ""}
              />
              {refreshing ? "Refreshing..." : "Refresh"}
            </button>
          </div>

          {/* Search and Filter */}
          <div className="bg-base-100 border rounded-2xl p-4 flex flex-col md:flex-row gap-3">
            <div className="relative flex-1">
              <Search
                size={19}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-base-content/40"
              />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search exam or subject..."
                className="input input-bordered w-full pl-11"
              />
            </div>

            <div className="flex items-center gap-2">
              <Filter size={18} className="text-base-content/50" />
              <select
                value={activeFilter}
                onChange={(e) => setActiveFilter(e.target.value)}
                className="select select-bordered w-full sm:w-48"
              >
                <option value="all">All Examinations</option>
                <option value="upcoming">Upcoming Exams</option>
                <option value="completed">Completed Exams</option>
              </select>
            </div>
          </div>

          {/* Empty State */}
          {filteredExams.length === 0 ? (
            <div className="bg-base-100 rounded-3xl border p-10 sm:p-16 text-center">
              <div className="w-20 h-20 bg-primary/10 text-primary rounded-3xl flex items-center justify-center mx-auto">
                <CalendarDays size={38} />
              </div>

              <h3 className="text-xl font-bold mt-5">
                {exams.length === 0
                  ? "No Examinations Assigned"
                  : "No Matching Examinations"}
              </h3>

              <p className="text-base-content/60 mt-2 max-w-md mx-auto">
                {exams.length === 0
                  ? "Your assigned examination schedules will appear here when they are available."
                  : "Try changing your search or examination filter."}
              </p>

              {(searchTerm || activeFilter !== "all") && (
                <button
                  onClick={() => {
                    setSearchTerm("");
                    setActiveFilter("all");
                  }}
                  className="btn btn-primary btn-sm mt-5"
                >
                  Clear Filters
                </button>
              )}
            </div>
          ) : (
            <div className="grid lg:grid-cols-2 gap-5">

              {filteredExams.map((exam) => (
                <div
                  key={exam._id}
                  className="bg-base-100 border rounded-3xl shadow-sm overflow-hidden hover:shadow-lg transition duration-300"
                >

                  {/* Exam Header */}
                  <div className="bg-gradient-to-r from-indigo-600/10 to-blue-500/10 p-5 sm:p-6 border-b">
                    <div className="flex justify-between items-start gap-3">
                      <div>
                        <div className="flex items-center gap-2 text-primary text-xs font-bold uppercase tracking-wider">
                          <GraduationCap size={16} />
                          Academic Examination
                        </div>

                        <h3 className="text-xl font-extrabold mt-2">
                          {exam.examName}
                        </h3>

                        <p className="text-sm text-base-content/60 mt-1">
                          Academic Year: {exam.year || "N/A"}
                        </p>
                      </div>

                      <span className="badge badge-primary badge-outline whitespace-nowrap">
                        {exam.examScope || "Examination"}
                      </span>
                    </div>
                  </div>

                  {/* Routine Details */}
                  <div className="p-5 sm:p-6">
                    <div className="flex items-center justify-between mb-4">
                      <h4 className="font-bold flex items-center gap-2">
                        <BookOpen size={18} className="text-primary" />
                        Exam Subjects
                      </h4>

                      <span className="badge badge-neutral badge-outline">
                        {exam.routines.length} Subjects
                      </span>
                    </div>

                    <div className="space-y-3">
                      {exam.routines
                        .sort((a, b) => {
                          const dateA = getExamDate(a.examDate);
                          const dateB = getExamDate(b.examDate);

                          if (!dateA) return 1;
                          if (!dateB) return -1;

                          return dateA - dateB;
                        })
                        .map((routine) => {
                          const upcoming = isUpcoming(routine.examDate);
                          const days = getDaysRemaining(routine.examDate);

                          return (
                            <div
                              key={routine._id}
                              className="border rounded-2xl p-4 hover:border-primary/40 transition"
                            >
                              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                                <div>
                                  <h5 className="font-bold text-lg">
                                    {routine.subject}
                                  </h5>

                                  <p className="text-xs text-base-content/50 mt-1">
                                    {exam.examName}
                                  </p>
                                </div>

                                <span
                                  className={`badge ${
                                    upcoming
                                      ? "badge-success"
                                      : "badge-ghost"
                                  }`}
                                >
                                  {upcoming ? "Upcoming" : "Completed"}
                                </span>
                              </div>

                              <div className="grid sm:grid-cols-2 gap-3 mt-5">
                                <div className="flex items-start gap-3 bg-base-200/60 rounded-xl p-3">
                                  <CalendarDays
                                    size={18}
                                    className="text-primary mt-0.5 shrink-0"
                                  />
                                  <div>
                                    <p className="text-xs text-base-content/50">
                                      Examination Date
                                    </p>
                                    <p className="text-sm font-semibold mt-1">
                                      {formatDate(routine.examDate)}
                                    </p>
                                  </div>
                                </div>

                                <div className="flex items-start gap-3 bg-base-200/60 rounded-xl p-3">
                                  <Clock
                                    size={18}
                                    className="text-primary mt-0.5 shrink-0"
                                  />
                                  <div>
                                    <p className="text-xs text-base-content/50">
                                      Examination Time
                                    </p>
                                    <p className="text-sm font-semibold mt-1">
                                      {routine.startTime || "N/A"} -{" "}
                                      {routine.endTime || "N/A"}
                                    </p>
                                  </div>
                                </div>

                                <div className="flex items-start gap-3 bg-base-200/60 rounded-xl p-3">
                                  <MapPin
                                    size={18}
                                    className="text-primary mt-0.5 shrink-0"
                                  />
                                  <div>
                                    <p className="text-xs text-base-content/50">
                                      Examination Room
                                    </p>
                                    <p className="text-sm font-semibold mt-1">
                                      {routine.room || "Not assigned"}
                                    </p>
                                  </div>
                                </div>

                                <div className="flex items-start gap-3 bg-base-200/60 rounded-xl p-3">
                                  <User
                                    size={18}
                                    className="text-primary mt-0.5 shrink-0"
                                  />
                                  <div>
                                    <p className="text-xs text-base-content/50">
                                      Invigilator
                                    </p>
                                    <p className="text-sm font-semibold mt-1">
                                      {routine.invigilator || "Not assigned"}
                                    </p>
                                  </div>
                                </div>
                              </div>

                              {upcoming && days !== null && (
                                <div className="mt-4 flex items-center gap-2 text-sm font-semibold text-success">
                                  <CalendarClock size={17} />
                                  {days === 0
                                    ? "Your examination is today!"
                                    : `${days} days remaining`}
                                </div>
                              )}
                            </div>
                          );
                        })}
                    </div>
                  </div>
                </div>
              ))}

            </div>
          )}
        </section>

        {/* Footer */}
        <footer className="text-center py-5 border-t border-base-300">
          <div className="flex items-center justify-center gap-2 text-base-content/50 text-sm">
            <GraduationCap size={18} />
            <span>
              Mehedi Educare • Student Examination Portal
            </span>
          </div>

          <p className="text-xs text-base-content/40 mt-2">
            Stay prepared. Stay focused. Achieve your goals.
          </p>
        </footer>

      </div>
    </div>
  );
}
