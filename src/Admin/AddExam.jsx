
import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";

const SERVER = "https://team-collaboration-tool-server.vercel.app";

const classOptions = [
  "1", "2", "3", "4", "5",
  "6", "7", "8", "9", "10",
];

const subjectOptions = [
  "Bangla",
  "English",
  "Mathematics",
  "Higher Mathematics",
  "General Science",
  "Physics",
  "Chemistry",
  "Biology",
  "ICT",
  "Religion",
  "Accounting",
  "Finance",
  "Business Entrepreneurship",
  "Economics",
  "Geography",
  "History",
];

const examTypes = [
  "Weekly Test",
  "Monthly Test",
  "Class Test",
  "Model Test",
  "Half Yearly",
  "Annual",
  "Final",
];

const calculatePassMarks = (totalMarks) => {
  return Number((Number(totalMarks) * 0.33).toFixed(2));
};

const tabs = [
  { id: "basic", label: "Basic Info", icon: "📋" },
  { id: "schedule", label: "Schedule", icon: "📅" },
  { id: "classes", label: "Classes", icon: "🎓" },
  { id: "marks", label: "Marks & Grading", icon: "📊" },
  { id: "other", label: "Other Details", icon: "📝" },
];

const generateExamCode = () => {
  const year = new Date().getFullYear();
  const random = Math.floor(1000 + Math.random() * 9000);

  return `EX-${year}-${random}`;
};

const defaultGradeScale = [
  { min: 80, max: 100, grade: "A+", gpa: 5.00 },
  { min: 70, max: 79, grade: "A", gpa: 4.00 },
  { min: 60, max: 69, grade: "A-", gpa: 3.50 },
  { min: 50, max: 59, grade: "B", gpa: 3.00 },
  { min: 40, max: 49, grade: "C", gpa: 2.00 },
  { min: 33, max: 39, grade: "D", gpa: 1.00 },
  { min: 0, max: 32, grade: "F", gpa: 0.00 },
];



const createInitialForm = () => ({
  examName: "",
  examCode: generateExamCode(),
  examType: "Monthly Test",
  year: new Date().getFullYear(),
  examScope: "Full Exam",
  subject: "",
  startDate: "",
  endDate: "",
  resultPublishDate: "",
  classes: [],
classConfigurations: [],
totalMarks: 100,
passMarks: 33,
  gradingSystem: "GPA + Grade",

  // New grading configuration
  gradeScale: defaultGradeScale.map(item => ({ ...item })),

  status: "Draft",
  description: "",
  instructions: "",
});

const statusStyles = {
  Draft: "bg-amber-100 text-amber-700 border-amber-200",
  Published: "bg-emerald-100 text-emerald-700 border-emerald-200",
  Completed: "bg-blue-100 text-blue-700 border-blue-200",
  Archived: "bg-gray-100 text-gray-600 border-gray-200",
};

export default function AddExam() {
  const [loading, setLoading] = useState(false);
  const [exams, setExams] = useState([]);
  const [editingId, setEditingId] = useState(null);

  const [activeTab, setActiveTab] = useState("basic");

  const [formData, setFormData] = useState(createInitialForm);
  const [search, setSearch] = useState("");
  const [yearFilter, setYearFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  // Fetch exams
  useEffect(() => {
    fetchExams();
  }, []);

  const fetchExams = async () => {
    try {
      const res = await axios.get(`${SERVER}/exams`);
      setExams(res.data);
      console.log(exam)
    } catch (err) {
      console.error(err);
      toast.error("Failed to load examinations");
    }
  };

  // Dashboard statistics
  const stats = useMemo(() => ({
    total: exams.length,
    published: exams.filter(e => e.status === "Published").length,
    draft: exams.filter(e => e.status === "Draft").length,
    completed: exams.filter(e => e.status === "Completed").length,
  }), [exams]);

  // Available years
  const availableYears = useMemo(() => {
    return [
      ...new Set(
        exams.map(exam => String(exam.year)).filter(Boolean)
      ),
    ].sort((a, b) => Number(b) - Number(a));
  }, [exams]);

  // Search and filters
  const filteredExams = useMemo(() => {
    const keyword = search.toLowerCase().trim();

    return exams.filter(exam => {
      const matchesSearch =
        exam.examName?.toLowerCase().includes(keyword) ||
        exam.examCode?.toLowerCase().includes(keyword) ||
        exam.examType?.toLowerCase().includes(keyword) ||
        exam.classes?.some(cls => cls.toLowerCase().includes(keyword));

      const matchesYear =
        yearFilter === "all" ||
        String(exam.year) === yearFilter;

      const matchesStatus =
        statusFilter === "all" ||
        exam.status === statusFilter;

      return matchesSearch && matchesYear && matchesStatus;
    });
  }, [exams, search, yearFilter, statusFilter]);

  // Handle form changes
 const handleChange = (e) => {
  const { name, value } = e.target;

  setFormData(prev => {
    const updated = {
      ...prev,
      [name]: ["year", "totalMarks", "passMarks"].includes(name)
        ? Number(value)
        : value,
    };

    if (name === "totalMarks") {
      updated.passMarks = calculatePassMarks(value);
    }

    return updated;
  });
};

  const updateGradeScale = (index, field, value) => {
  setFormData(prev => ({
    ...prev,
    gradeScale: prev.gradeScale.map((item, i) =>
      i === index
        ? {
            ...item,
            [field]: ["min", "max", "gpa"].includes(field)
              ? Number(value)
              : value,
          }
        : item
    ),
  }));
};

 // Class selection and configuration
const toggleClass = (cls) => {
  setFormData((prev) => {
    const isSelected = prev.classes.includes(cls);

    return {
      ...prev,
      classes: isSelected
        ? prev.classes.filter((c) => c !== cls)
        : [...prev.classes, cls],

      classConfigurations: isSelected
        ? prev.classConfigurations.filter(
            (item) => item.className !== cls
          )
        : [
            ...prev.classConfigurations,
            {
              className: cls,
              subjects: [],
            },
          ],
    };
  });
};

const selectAllClasses = () => {
  setFormData((prev) => ({
    ...prev,
    classes: [...classOptions],
    classConfigurations: classOptions.map((cls) => {
      const existing = prev.classConfigurations.find(
        (item) => item.className === cls
      );

      return existing || {
        className: cls,
        subjects: [],
      };
    }),
  }));
};

const clearClasses = () => {
  setFormData((prev) => ({
    ...prev,
    classes: [],
    classConfigurations: [],
  }));
};

// Add a subject to a class
const addSubject = (className) => {
  setFormData((prev) => ({
    ...prev,
    classConfigurations: prev.classConfigurations.map((item) =>
      item.className === className
        ? {
            ...item,
            subjects: [
              ...item.subjects,
              {
                subjectName: "",
                totalMarks: 100,
                passMarks: 33,
              },
            ],
          }
        : item
    ),
  }));
};

// Update subject information
const updateClassSubject = (
  className,
  subjectIndex,
  field,
  value
) => {
  setFormData((prev) => ({
    ...prev,
    classConfigurations: prev.classConfigurations.map((item) =>
      item.className === className
        ? {
            ...item,
            subjects: item.subjects.map((subject, index) =>
              index === subjectIndex
                ? {
                    ...subject,
                    [field]:
                      field === "totalMarks" || field === "passMarks"
                        ? Number(value)
                        : value,

                    ...(field === "totalMarks"
                      ? {
                          passMarks: calculatePassMarks(value),
                        }
                      : {}),
                  }
                : subject
            ),
          }
        : item
    ),
  }));
};

// Remove a subject
const removeSubject = (className, subjectIndex) => {
  setFormData((prev) => ({
    ...prev,
    classConfigurations: prev.classConfigurations.map((item) =>
      item.className === className
        ? {
            ...item,
            subjects: item.subjects.filter(
              (_, index) => index !== subjectIndex
            ),
          }
        : item
    ),
  }));
};



  // Reset form
  const resetForm = () => {
    setFormData(createInitialForm());
    setEditingId(null);
    setActiveTab("basic");
  };

  // Validation
  const validateForm = () => {
    if (!formData.examName.trim()) {
      setActiveTab("basic");
      toast.error("Exam Name is required");
      return false;
    }

    if (!formData.examCode.trim()) {
      setActiveTab("basic");
      toast.error("Exam Code is required");
      return false;
    }

    if (
      formData.examScope === "Subject Exam" &&
      !formData.subject
    ) {
      setActiveTab("basic");
      toast.error("Please select a subject");
      return false;
    }

    if (!formData.year || formData.year < 2000) {
      setActiveTab("basic");
      toast.error("Please enter a valid exam year");
      return false;
    }

    if (!formData.startDate) {
      setActiveTab("schedule");
      toast.error("Select Start Date");
      return false;
    }

    if (!formData.endDate) {
      setActiveTab("schedule");
      toast.error("Select End Date");
      return false;
    }

    if (new Date(formData.endDate) < new Date(formData.startDate)) {
      setActiveTab("schedule");
      toast.error("End Date cannot be before Start Date");
      return false;
    }

    if (
      formData.resultPublishDate &&
      new Date(formData.resultPublishDate) < new Date(formData.endDate)
    ) {
      setActiveTab("schedule");
      toast.error("Result publication date should not be before exam end date");
      return false;
    }

    if (formData.classes.length === 0) {
      setActiveTab("classes");
      toast.error("Select at least one class");
      return false;
    }

    // Validate classwise subjects and marks
if (
  formData.classConfigurations.length !== formData.classes.length
) {
  setActiveTab("classes");
  toast.error("Please configure all selected classes");
  return false;
}

for (const classConfig of formData.classConfigurations) {

  if (!classConfig.subjects || classConfig.subjects.length === 0) {
    setActiveTab("classes");
    toast.error(
      `Add at least one subject for Class ${classConfig.className}`
    );
    return false;
  }

  for (const subject of classConfig.subjects) {

    if (!subject.subjectName) {
      setActiveTab("classes");
      toast.error(
        `Select a subject for Class ${classConfig.className}`
      );
      return false;
    }

    if (
  !Number.isFinite(subject.totalMarks) ||
  subject.totalMarks <= 0 ||
  !Number.isFinite(subject.passMarks) ||
  subject.passMarks !== calculatePassMarks(subject.totalMarks)
) {
      setActiveTab("classes");
      toast.error(
        `Invalid marks for ${subject.subjectName} in Class ${classConfig.className}`
      );
      return false;
    }
  }
}

    
if (formData.gradingSystem !== "Percentage") {
  const scale = formData.gradeScale;

  if (!scale || scale.length === 0) {
    setActiveTab("marks");
    toast.error("Please configure the grading scale");
    return false;
  }

  for (const item of scale) {
    if (
      item.min < 0 ||
      item.max > 100 ||
      item.min > item.max ||
      item.gpa < 0 ||
      item.gpa > 5 ||
      !item.grade.trim()
    ) {
      setActiveTab("marks");
      toast.error("Please check your grading configuration");
      return false;
    }
  }

  const sortedScale = [...scale].sort((a, b) => a.min - b.min);

  for (let i = 1; i < sortedScale.length; i++) {
    if (sortedScale[i].min !== sortedScale[i - 1].max + 1) {
      setActiveTab("marks");
      toast.error("Grade ranges must be continuous without gaps or overlaps");
      return false;
    }
  }

  if (
    sortedScale[0].min !== 0 ||
    sortedScale[sortedScale.length - 1].max !== 100
  ) {
    setActiveTab("marks");
    toast.error("Grade ranges must cover 0 to 100");
    return false;
  }
}
    return true;
  };

  // Add or update exam
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    try {
      setLoading(true);
      const examData = {
  ...formData,
  classConfigurations: formData.classConfigurations,
};

      if (editingId) {
        await axios.put(
  `${SERVER}/exams/${editingId}`,
  examData
);

        toast.success("Exam Updated Successfully");
      } else {
        await axios.post(
  `${SERVER}/exams`,
  examData
);

        toast.success("Exam Added Successfully");
      }

      resetForm();
      await fetchExams();

    } catch (err) {
      console.error(err);
      toast.error(
        err.response?.data?.message || "Failed to save exam"
      );
    } finally {
      setLoading(false);
    }
  };

  // Edit exam
  const handleEdit = (exam) => {
    setEditingId(exam._id);

    setFormData({
      examName: exam.examName || "",
      examCode: exam.examCode || "",
      examType: exam.examType || "Monthly Test",
      year: exam.year || new Date().getFullYear(),
      examScope: exam.examScope || "Full Exam",
      subject: exam.subject || "",
      startDate: exam.startDate || "",
      endDate: exam.endDate || "",
      resultPublishDate: exam.resultPublishDate || "",
      classes: exam.classes || [],
      classConfigurations: exam.classConfigurations || [],
      totalMarks: exam.totalMarks ?? 100,
      passMarks: exam.passMarks ?? 33,
      gradingSystem: exam.gradingSystem || "GPA + Grade",
      gradeScale: exam.gradeScale?.length
  ? exam.gradeScale
  : defaultGradeScale.map(item => ({ ...item })),
      status: exam.status || "Draft",
      description: exam.description || "",
      instructions: exam.instructions || "",
    });

    setActiveTab("basic");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };


  // Delete exam
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this exam?")) {
      return;
    }

    try {
      await axios.delete(`${SERVER}/exams/${id}`);

      toast.success("Exam Deleted Successfully");
      await fetchExams();

      if (editingId === id) resetForm();

    } catch (err) {
      console.error(err);
      toast.error("Delete failed");
    }
  };

  // Update status
  const updateStatus = async (id, status) => {
    try {
      await axios.patch(
        `${SERVER}/exams/${id}/status`,
        { status }
      );

      toast.success("Status Updated");
      await fetchExams();

    } catch (err) {
      console.error(err);
      toast.error("Failed to update status");
    }
  };

  const currentTabIndex = tabs.findIndex(
    tab => tab.id === activeTab
  );

  const nextTab = () => {
    if (currentTabIndex < tabs.length - 1) {
      setActiveTab(tabs[currentTabIndex + 1].id);
    }
  };

  const previousTab = () => {
    if (currentTabIndex > 0) {
      setActiveTab(tabs[currentTabIndex - 1].id);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 py-6 px-3 md:px-6">

      <div className="max-w-7xl mx-auto space-y-8">

        {/* ================= HEADER ================= */}

        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-700 via-blue-700 to-cyan-600 p-6 md:p-10 text-white shadow-xl">

          <div className="absolute -right-16 -top-20 h-72 w-72 rounded-full bg-white/10 blur-2xl" />
          <div className="absolute -bottom-24 right-1/3 h-60 w-60 rounded-full bg-cyan-300/10 blur-2xl" />

          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">

            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-2 text-sm mb-4">
                🎓 Academic Administration
              </div>

              <h1 className="text-3xl md:text-4xl font-extrabold">
                Exam Management
              </h1>

              <p className="mt-3 text-blue-100 max-w-xl">
                Create examinations, manage schedules, configure
                marks and organize your academic activities.
              </p>
            </div>

            <div className="rounded-2xl bg-white/15 backdrop-blur-md p-5 min-w-44">
              <p className="text-sm text-blue-100">
                Current Academic Year
              </p>

              <p className="text-4xl font-bold mt-1">
                {new Date().getFullYear()}
              </p>

              <p className="text-xs text-blue-100 mt-2">
                Examination Management System
              </p>
            </div>

          </div>
        </div>

        {/* ================= STATISTICS ================= */}

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">

          {[
            {
              title: "Total Exams",
              value: stats.total,
              icon: "📚",
              color: "from-indigo-500 to-blue-600",
            },
            {
              title: "Published",
              value: stats.published,
              icon: "🌐",
              color: "from-emerald-500 to-green-600",
            },
            {
              title: "Draft Exams",
              value: stats.draft,
              icon: "📝",
              color: "from-amber-500 to-orange-500",
            },
            {
              title: "Completed",
              value: stats.completed,
              icon: "🏆",
              color: "from-purple-500 to-violet-600",
            },
          ].map((item) => (
            <div
              key={item.title}
              className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 hover:shadow-lg transition-all"
            >
              <div className="flex items-center justify-between">

                <div>
                  <p className="text-sm text-slate-500 font-medium">
                    {item.title}
                  </p>

                  <h2 className="text-3xl font-extrabold text-slate-800 mt-2">
                    {item.value}
                  </h2>
                </div>

                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${item.color} flex items-center justify-center text-2xl shadow-lg`}>
                  {item.icon}
                </div>

              </div>
            </div>
          ))}

        </div>

        {/* ================= EXAM FORM ================= */}

        <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">

          <div className="p-6 md:p-8 border-b border-slate-100">

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">

              <div>
                <div className="flex items-center gap-2">
                  <span className="text-2xl">📝</span>

                  <h2 className="text-2xl font-bold text-slate-800">
                    {editingId ? "Edit Examination" : "Create New Examination"}
                  </h2>
                </div>

                <p className="text-sm text-slate-500 mt-2">
                  Complete the following steps to configure your exam.
                </p>
              </div>

              {editingId && (
                <span className="badge badge-warning badge-lg">
                  Editing Mode
                </span>
              )}

            </div>

            {/* Progress */}

            <div className="mt-7">
              <div className="flex justify-between text-xs text-slate-500 mb-2">
                <span>Step {currentTabIndex + 1} of {tabs.length}</span>
                <span>{Math.round(((currentTabIndex + 1) / tabs.length) * 100)}% Completed</span>
              </div>

              <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-indigo-600 to-cyan-500 rounded-full transition-all duration-300"
                  style={{
                    width: `${((currentTabIndex + 1) / tabs.length) * 100}%`,
                  }}
                />
              </div>
            </div>

          </div>

          {/* Tabs */}

          <div className="border-b border-slate-100 px-4 md:px-8 pt-4 overflow-x-auto">

            <div className="flex gap-2 min-w-max">

              {tabs.map((tab, index) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-4 py-3 rounded-t-xl text-sm font-semibold transition-all border-b-2 ${
                    activeTab === tab.id
                      ? "text-indigo-700 border-indigo-600 bg-indigo-50"
                      : "text-slate-500 border-transparent hover:bg-slate-50"
                  }`}
                >
                  <span>{tab.icon}</span>
                  <span>{tab.label}</span>
                </button>
              ))}

            </div>
          </div>

          {/* Form Content */}

          <form onSubmit={handleSubmit}>

            <div className="p-5 md:p-8 min-h-[360px]">

              {/* TAB 1: BASIC INFORMATION */}

              {activeTab === "basic" && (

                <div className="space-y-6">

                  <div>
                    <h3 className="text-xl font-bold text-slate-800">
                      Basic Information
                    </h3>
                    <p className="text-sm text-slate-500 mt-1">
                      Enter the basic details of your examination.
                    </p>
                  </div>

                  <div className="grid md:grid-cols-2 gap-5">

                    <div>
                      <label className="label font-semibold">
                        Exam Name *
                      </label>

                      <input
                        type="text"
                        name="examName"
                        placeholder="e.g. Annual Examination 2026"
                        className="input input-bordered w-full focus:outline-indigo-500"
                        value={formData.examName}
                        onChange={handleChange}
                      />
                    </div>

                    <div>
                      <label className="label font-semibold">
                        Exam Code *
                      </label>

                      <input
                        type="text"
                        name="examCode"
                        className="input input-bordered w-full font-mono"
                        value={formData.examCode}
                        onChange={handleChange}
                      />
                    </div>

                    <div>
                      <label className="label font-semibold">
                        Exam Type
                      </label>

                      <select
                        name="examType"
                        className="select select-bordered w-full"
                        value={formData.examType}
                        onChange={handleChange}
                      >
                        {examTypes.map(type => (
                          <option key={type}>{type}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="label font-semibold">
                        Academic Year
                      </label>

                      <input
                        type="number"
                        name="year"
                        className="input input-bordered w-full"
                        value={formData.year}
                        onChange={handleChange}
                      />
                    </div>

                    <div>
                      <label className="label font-semibold">
                        Exam Scope
                      </label>

                      <select
                        name="examScope"
                        className="select select-bordered w-full"
                        value={formData.examScope}
                        onChange={handleChange}
                      >
                        <option>Full Exam</option>
                        <option>Subject Exam</option>
                      </select>
                    </div>

                    {formData.examScope === "Subject Exam" && (
                      <div>
                        <label className="label font-semibold">
                          Select Subject *
                        </label>

                        <select
                          name="subject"
                          className="select select-bordered w-full"
                          value={formData.subject}
                          onChange={handleChange}
                        >
                          <option value="">Select Subject</option>

                          {subjectOptions.map(subject => (
                            <option key={subject}>{subject}</option>
                          ))}
                        </select>
                      </div>
                    )}

                  </div>

                  <div className="rounded-xl bg-blue-50 border border-blue-100 p-4 text-sm text-blue-800">
                    💡 <strong>Tip:</strong> Use a unique exam code for
                    every examination to make exam identification easier.
                  </div>

                </div>
              )}

              {/* TAB 2: SCHEDULE */}

              {activeTab === "schedule" && (

                <div className="space-y-6">

                  <div>
                    <h3 className="text-xl font-bold text-slate-800">
                      Exam Schedule
                    </h3>
                    <p className="text-sm text-slate-500 mt-1">
                      Set the examination dates and result publication date.
                    </p>
                  </div>

                  <div className="grid md:grid-cols-3 gap-5">

                    <div className="rounded-2xl bg-indigo-50 p-5 border border-indigo-100">
                      <div className="text-3xl mb-3">🚀</div>

                      <label className="label font-semibold">
                        Start Date *
                      </label>

                      <input
                        type="date"
                        name="startDate"
                        className="input input-bordered w-full bg-white"
                        value={formData.startDate}
                        onChange={handleChange}
                      />
                    </div>

                    <div className="rounded-2xl bg-orange-50 p-5 border border-orange-100">
                      <div className="text-3xl mb-3">🏁</div>

                      <label className="label font-semibold">
                        End Date *
                      </label>

                      <input
                        type="date"
                        name="endDate"
                        className="input input-bordered w-full bg-white"
                        value={formData.endDate}
                        onChange={handleChange}
                      />
                    </div>

                    <div className="rounded-2xl bg-emerald-50 p-5 border border-emerald-100">
                      <div className="text-3xl mb-3">🎉</div>

                      <label className="label font-semibold">
                        Result Publish Date
                      </label>

                      <input
                        type="date"
                        name="resultPublishDate"
                        className="input input-bordered w-full bg-white"
                        value={formData.resultPublishDate}
                        onChange={handleChange}
                      />
                    </div>

                  </div>

                  <div className="rounded-xl bg-slate-50 p-5 border border-slate-200">
                    <h4 className="font-bold text-slate-700 mb-3">
                      📅 Schedule Summary
                    </h4>

                    <div className="grid sm:grid-cols-3 gap-4 text-sm">

                      <div>
                        <p className="text-slate-500">Start Date</p>
                        <p className="font-semibold text-slate-800">
                          {formData.startDate || "Not selected"}
                        </p>
                      </div>

                      <div>
                        <p className="text-slate-500">End Date</p>
                        <p className="font-semibold text-slate-800">
                          {formData.endDate || "Not selected"}
                        </p>
                      </div>

                      <div>
                        <p className="text-slate-500">Result Date</p>
                        <p className="font-semibold text-slate-800">
                          {formData.resultPublishDate || "Not selected"}
                        </p>
                      </div>

                    </div>
                  </div>

                </div>
              )}

              {/* TAB 3: CLASSES */}

              {activeTab === "classes" && (
  <div className="space-y-6">

    <div>
      <h3 className="text-xl font-bold text-slate-800">
        Class & Subject Configuration
      </h3>
      <p className="text-sm text-slate-500 mt-1">
        Select classes and configure different subjects and marks for each class.
      </p>
    </div>

    {/* Class selection */}
    <div className="rounded-2xl border border-slate-200 p-5">

      <div className="flex flex-wrap justify-between items-center gap-3 mb-4">
        <h4 className="font-bold text-slate-700">
          Select Classes
        </h4>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={selectAllClasses}
            className="btn btn-sm btn-primary"
          >
            Select All
          </button>

          <button
            type="button"
            onClick={clearClasses}
            className="btn btn-sm btn-outline"
          >
            Clear All
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {classOptions.map((cls) => (
          <label
            key={cls}
            className={`flex items-center gap-2 p-3 rounded-xl border cursor-pointer transition ${
              formData.classes.includes(cls)
                ? "bg-indigo-50 border-indigo-500 text-indigo-700"
                : "bg-white border-slate-200 hover:border-indigo-300"
            }`}
          >
            <input
              type="checkbox"
              className="checkbox checkbox-primary checkbox-sm"
              checked={formData.classes.includes(cls)}
              onChange={() => toggleClass(cls)}
            />

            <span className="font-semibold">
              Class {cls}
            </span>
          </label>
        ))}
      </div>

      <p className="text-sm text-slate-500 mt-4">
        Selected classes: {formData.classes.length}
      </p>
    </div>

    {/* Subject and marks configuration */}
    {formData.classConfigurations.map((classConfig) => (
      <div
        key={classConfig.className}
        className="rounded-2xl border border-indigo-100 bg-white shadow-sm overflow-hidden"
      >

        <div className="flex flex-wrap justify-between items-center gap-3 bg-indigo-50 p-5">
          <div>
            <h4 className="text-lg font-bold text-indigo-800">
              Class {classConfig.className}
            </h4>

            <p className="text-sm text-indigo-600">
              {classConfig.subjects.length} subject(s) added
            </p>
          </div>

          <button
            type="button"
            onClick={() => addSubject(classConfig.className)}
            className="btn btn-primary btn-sm"
          >
            + Add Subject
          </button>
        </div>

        <div className="p-5 space-y-4">

          {classConfig.subjects.length === 0 && (
            <div className="text-center py-8 rounded-xl bg-slate-50 border border-dashed border-slate-300">
              <p className="text-slate-500">
                No subjects added for Class {classConfig.className}.
              </p>

              <button
                type="button"
                onClick={() => addSubject(classConfig.className)}
                className="btn btn-outline btn-primary btn-sm mt-3"
              >
                Add First Subject
              </button>
            </div>
          )}

          {classConfig.subjects.map((subject, index) => (
            <div
              key={index}
              className="grid grid-cols-1 md:grid-cols-4 gap-4 p-4 rounded-xl bg-slate-50 border border-slate-200"
            >

              {/* Subject */}
              <div>
                <label className="label font-semibold">
                  Subject
                </label>

                <select
                  className="select select-bordered w-full bg-white"
                  value={subject.subjectName}
                  onChange={(e) =>
                    updateClassSubject(
                      classConfig.className,
                      index,
                      "subjectName",
                      e.target.value
                    )
                  }
                >
                  <option value="">Select Subject</option>

                  {subjectOptions.map((subjectName) => (
                    <option
                      key={subjectName}
                      value={subjectName}
                    >
                      {subjectName}
                    </option>
                  ))}
                </select>
              </div>

              {/* Total marks */}
              <div>
                <label className="label font-semibold">
                  Total Marks
                </label>

                <input
                  type="number"
                  min="1"
                  className="input input-bordered w-full bg-white"
                  value={subject.totalMarks}
                  onChange={(e) =>
                    updateClassSubject(
                      classConfig.className,
                      index,
                      "totalMarks",
                      e.target.value
                    )
                  }
                />
              </div>

              {/* Pass marks */}
              <div>
                <label className="label font-semibold">
                  Pass Marks
                </label>

                <input
  type="number"
  className="input input-bordered w-full bg-slate-100"
  value={subject.passMarks}
  readOnly
/>
              </div>

              {/* Remove */}
              <div className="flex items-end">
                <button
                  type="button"
                  onClick={() =>
                    removeSubject(classConfig.className, index)
                  }
                  className="btn btn-error btn-outline w-full"
                >
                  Remove
                </button>
              </div>

            </div>
          ))}

        </div>
      </div>
    ))}

    {formData.classes.length === 0 && (
      <div className="rounded-xl bg-amber-50 border border-amber-200 p-4 text-amber-800">
        Please select at least one class to configure subjects.
      </div>
    )}

  </div>
)}

              {/* TAB 4: MARKS AND GRADING */}


              

              {/* GPA GRADING SCALE */}

{activeTab === "marks" &&
  formData.gradingSystem !== "Percentage" && (
  <div className="space-y-4">

    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div>
        <h3 className="text-lg font-bold text-slate-800">
          GPA & Grade Configuration
        </h3>

        <p className="text-sm text-slate-500">
          Customize grade ranges and GPA points.
        </p>
      </div>

      <button
        type="button"
        onClick={() =>
          setFormData(prev => ({
            ...prev,
            gradeScale: defaultGradeScale.map(item => ({ ...item })),
          }))
        }
        className="btn btn-outline btn-sm"
      >
        Reset Default
      </button>
    </div>

    <div className="overflow-x-auto rounded-2xl border border-slate-200">

      <table className="table w-full">

        <thead className="bg-slate-100">
          <tr>
            <th>Minimum (%)</th>
            <th>Maximum (%)</th>
            <th>Letter Grade</th>
            <th>GPA Point</th>
          </tr>
        </thead>

        <tbody>
          {formData.gradeScale.map((item, index) => (
            <tr key={index}>

              <td>
                <input
                  type="number"
                  min="0"
                  max="100"
                  className="input input-bordered input-sm w-24"
                  value={item.min}
                  onChange={e =>
                    updateGradeScale(index, "min", e.target.value)
                  }
                />
              </td>

              <td>
                <input
                  type="number"
                  min="0"
                  max="100"
                  className="input input-bordered input-sm w-24"
                  value={item.max}
                  onChange={e =>
                    updateGradeScale(index, "max", e.target.value)
                  }
                />
              </td>

              <td>
                <input
                  type="text"
                  className="input input-bordered input-sm w-24"
                  value={item.grade}
                  onChange={e =>
                    updateGradeScale(index, "grade", e.target.value)
                  }
                />
              </td>

              <td>
                <input
                  type="number"
                  min="0"
                  max="5"
                  step="0.01"
                  className="input input-bordered input-sm w-24"
                  value={item.gpa}
                  onChange={e =>
                    updateGradeScale(index, "gpa", e.target.value)
                  }
                />
              </td>

            </tr>
          ))}
        </tbody>

      </table>
    </div>

    <div className="rounded-xl bg-blue-50 border border-blue-100 p-4 text-sm text-blue-800">
      <strong>Note:</strong> Grade ranges use percentages, so they
      can work with subjects having different total marks.
    </div>

  </div>
)}

              {/* TAB 5: OTHER DETAILS */}

              {activeTab === "other" && (

                <div className="space-y-6">

                  <div>
                    <h3 className="text-xl font-bold text-slate-800">
                      Additional Information
                    </h3>

                    <p className="text-sm text-slate-500 mt-1">
                      Add exam descriptions and important instructions.
                    </p>
                  </div>

                  <div>
                    <label className="label font-semibold">
                      Exam Description
                    </label>

                    <textarea
                      rows="5"
                      name="description"
                      className="textarea textarea-bordered w-full"
                      placeholder="Write exam description..."
                      value={formData.description}
                      onChange={handleChange}
                    />
                  </div>

                  <div>
                    <label className="label font-semibold">
                      Exam Instructions
                    </label>

                    <textarea
                      rows="5"
                      name="instructions"
                      className="textarea textarea-bordered w-full"
                      placeholder="Write important instructions for students..."
                      value={formData.instructions}
                      onChange={handleChange}
                    />
                  </div>

                  {/* Exam Preview */}

                  <div className="rounded-2xl border border-indigo-100 bg-indigo-50 p-5">

                    <h4 className="font-bold text-indigo-900 mb-4">
                      📋 Examination Summary
                    </h4>

                    <div className="grid sm:grid-cols-2 gap-4 text-sm">

                      <div>
                        <p className="text-slate-500">Exam Name</p>
                        <p className="font-bold text-slate-800">
                          {formData.examName || "Not entered"}
                        </p>
                      </div>

                      <div>
                        <p className="text-slate-500">Exam Code</p>
                        <p className="font-bold text-slate-800">
                          {formData.examCode || "Not entered"}
                        </p>
                      </div>

                      <div>
                        <p className="text-slate-500">Exam Type</p>
                        <p className="font-bold text-slate-800">
                          {formData.examType}
                        </p>
                      </div>

                      <div>
                        <p className="text-slate-500">Academic Year</p>
                        <p className="font-bold text-slate-800">
                          {formData.year}
                        </p>
                      </div>

                      <div>
                        <p className="text-slate-500">Classes</p>
                        <p className="font-bold text-slate-800">
                          {formData.classes.length
                            ? formData.classes.map(c => `Class ${c}`).join(", ")
                            : "Not selected"}
                        </p>
                      </div>

                      <div>
                        <p className="text-slate-500">Status</p>
                        <span className={`badge border mt-1 ${statusStyles[formData.status]}`}>
                          {formData.status}
                        </span>
                      </div>

                    </div>

                  </div>

                </div>
              )}

            </div>

            {/* Form Footer */}

            <div className="border-t border-slate-100 bg-slate-50 p-5 md:px-8 flex flex-col sm:flex-row justify-between gap-3">

              <div className="flex gap-2">

                {currentTabIndex > 0 && (
                  <button
                    type="button"
                    onClick={previousTab}
                    className="btn btn-outline"
                  >
                    ← Previous
                  </button>
                )}

                <button
                  type="button"
                  onClick={resetForm}
                  className="btn btn-ghost text-slate-500"
                >
                  ↻ Reset
                </button>

              </div>

              {currentTabIndex < tabs.length - 1 ? (
                <button
                  type="button"
                  onClick={nextTab}
                  className="btn border-0 bg-gradient-to-r from-indigo-600 to-blue-600 text-white hover:from-indigo-700 hover:to-blue-700 px-8"
                >
                  Next Step →
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={loading}
                  className="btn border-0 bg-gradient-to-r from-emerald-500 to-green-600 text-white hover:from-emerald-600 hover:to-green-700 px-8"
                >
                  {loading
                    ? "Saving..."
                    : editingId
                    ? "✓ Update Examination"
                    : "✓ Save Examination"}
                </button>
              )}

            </div>

          </form>

        </div>

        {/* ================= EXAM LIST ================= */}

        <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">

          <div className="p-6 md:p-8 border-b border-slate-100">

            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">

              <div>
                <h2 className="text-2xl font-bold text-slate-800">
                  📚 All Examinations
                </h2>

                <p className="text-sm text-slate-500 mt-1">
                  View and manage all your examinations.
                </p>
              </div>

              <div className="badge badge-primary badge-lg">
                {filteredExams.length} Exams Found
              </div>

            </div>

            {/* Search and filters */}

            <div className="grid md:grid-cols-3 gap-3 mt-6">

              <label className="input input-bordered flex items-center gap-2 md:col-span-1">
                🔍
                <input
                  type="text"
                  placeholder="Search exam name, code..."
                  className="grow"
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                />
              </label>

              <select
                className="select select-bordered w-full"
                value={yearFilter}
                onChange={e => setYearFilter(e.target.value)}
              >
                <option value="all">All Academic Years</option>

                {availableYears.map(year => (
                  <option key={year} value={year}>
                    {year}
                  </option>
                ))}
              </select>

              <select
                className="select select-bordered w-full"
                value={statusFilter}
                onChange={e => setStatusFilter(e.target.value)}
              >
                <option value="all">All Statuses</option>
                <option>Draft</option>
                <option>Published</option>
                <option>Completed</option>
                <option>Archived</option>
              </select>

            </div>

          </div>

          {/* Desktop Table */}

          <div className="hidden lg:block overflow-x-auto">

            <table className="table w-full">

              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  <th>#</th>
                  <th>Examination</th>
                  <th>Exam Type</th>
                  <th>Scope</th>
                  <th>Classes</th>
                  <th>Schedule</th>
                  <th>Marks</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>

                {filteredExams.map((exam, index) => (

                  <tr key={exam._id} className="hover:bg-slate-50">

                    <td className="font-semibold">
                      {index + 1}
                    </td>

                    <td>
                      <p className="font-bold text-slate-800">
                        {exam.examName}
                      </p>

                      <p className="text-xs text-slate-400 font-mono mt-1">
                        {exam.examCode}
                      </p>

                      <span className="text-xs text-indigo-600 font-semibold">
                        Academic Year: {exam.year}
                      </span>
                    </td>

                    <td>
                      <span className="badge badge-outline">
                        {exam.examType}
                      </span>
                    </td>

                    <td>
                      {exam.examScope === "Subject Exam"
                        ? exam.subject
                        : "All Subjects"}
                    </td>

                    <td>
                      <div className="flex flex-wrap gap-1 max-w-36">
                        {exam.classes?.map(cls => (
                          <span
                            key={cls}
                            className="badge badge-ghost badge-sm"
                          >
                            {cls}
                          </span>
                        ))}
                      </div>
                    </td>

                    <td>
                      <p className="text-xs">
                        <strong>Start:</strong> {exam.startDate || "N/A"}
                      </p>

                      <p className="text-xs mt-1">
                        <strong>End:</strong> {exam.endDate || "N/A"}
                      </p>

                      <p className="text-xs text-slate-400 mt-1">
                        Result: {exam.resultPublishDate || "N/A"}
                      </p>
                    </td>

                    <td>
  <div className="space-y-2">
    {exam.classConfigurations?.length > 0 ? (
      exam.classConfigurations.map((config) => (
        <div key={config.className}>
          <p className="font-semibold text-slate-700 text-xs">
            Class {config.className}
          </p>

          <p className="text-xs text-slate-500">
            {config.subjects?.length || 0} Subjects
          </p>
        </div>
      ))
    ) : (
      <p className="text-xs text-slate-500">
        {exam.passMarks} / {exam.totalMarks}
      </p>
    )}

    <p className="text-xs text-slate-400">
      {exam.gradingSystem}
    </p>
  </div>
</td>

                    <td>
                      <select
                        className="select select-bordered select-sm w-32"
                        value={exam.status || "Draft"}
                        onChange={e =>
                          updateStatus(exam._id, e.target.value)
                        }
                      >
                        <option>Draft</option>
                        <option>Published</option>
                        <option>Completed</option>
                        <option>Archived</option>
                      </select>
                    </td>

                    <td>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => handleEdit(exam)}
                          className="btn btn-sm btn-warning"
                          title="Edit exam"
                        >
                          ✏️
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDelete(exam._id)}
                          className="btn btn-sm btn-error text-white"
                          title="Delete exam"
                        >
                          🗑️
                        </button>
                      </div>
                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          </div>

          {/* Mobile and Tablet Cards */}

          <div className="grid md:grid-cols-2 gap-4 p-4 lg:hidden">

            {filteredExams.map(exam => (

              <div
                key={exam._id}
                className="rounded-2xl border border-slate-200 p-5 hover:shadow-lg transition-all"
              >

                <div className="flex justify-between items-start gap-3">

                  <div>
                    <h3 className="font-bold text-lg text-slate-800">
                      {exam.examName}
                    </h3>

                    <p className="text-xs text-slate-500 mt-1">
                      {exam.examCode}
                    </p>
                  </div>

                  <span className={`badge border ${statusStyles[exam.status] || statusStyles.Draft}`}>
                    {exam.status || "Draft"}
                  </span>

                </div>

                <div className="grid grid-cols-2 gap-3 mt-5 text-sm">

                  <div>
                    <p className="text-slate-400 text-xs">Academic Year</p>
                    <p className="font-semibold">{exam.year}</p>
                  </div>

                  <div>
                    <p className="text-slate-400 text-xs">Exam Type</p>
                    <p className="font-semibold">{exam.examType}</p>
                  </div>

                  <div>
                    <p className="text-slate-400 text-xs">Exam Scope</p>
                    <p className="font-semibold">
                      {exam.examScope === "Subject Exam"
                        ? exam.subject
                        : "Full Exam"}
                    </p>
                  </div>

                  <div>
                    <p className="text-slate-400 text-xs">Marks</p>
                    <p className="font-semibold">
                      {exam.passMarks} / {exam.totalMarks}
                    </p>
                  </div>

                </div>

                <div className="mt-4 rounded-xl bg-slate-50 p-3 text-sm">

                  <p>
                    <strong>Start:</strong> {exam.startDate || "N/A"}
                  </p>

                  <p className="mt-1">
                    <strong>End:</strong> {exam.endDate || "N/A"}
                  </p>

                  <p className="mt-1">
                    <strong>Result:</strong> {exam.resultPublishDate || "N/A"}
                  </p>

                  <p className="mt-2">
                    <strong>Classes:</strong>{" "}
                    {exam.classes?.map(c => `Class ${c}`).join(", ") || "N/A"}
                  </p>

                </div>

                <div className="mt-4">

                  <label className="label text-xs font-semibold">
                    Update Status
                  </label>

                  <select
                    className="select select-bordered select-sm w-full"
                    value={exam.status || "Draft"}
                    onChange={e =>
                      updateStatus(exam._id, e.target.value)
                    }
                  >
                    <option>Draft</option>
                    <option>Published</option>
                    <option>Completed</option>
                    <option>Archived</option>
                  </select>

                </div>

                <div className="flex gap-2 mt-4">

                  <button
                    type="button"
                    onClick={() => handleEdit(exam)}
                    className="btn btn-warning btn-sm flex-1"
                  >
                    ✏️ Edit
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDelete(exam._id)}
                    className="btn btn-error btn-sm text-white flex-1"
                  >
                    🗑️ Delete
                  </button>

                </div>

              </div>

            ))}

          </div>

          {/* Empty State */}

          {filteredExams.length === 0 && (

            <div className="text-center py-16 px-4">

              <div className="text-6xl mb-4">
                📭
              </div>

              <h3 className="text-xl font-bold text-slate-700">
                No Examinations Found
              </h3>

              <p className="text-sm text-slate-500 mt-2">
                Try changing your search keyword or filters.
              </p>

              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setYearFilter("all");
                  setStatusFilter("all");
                }}
                className="btn btn-primary btn-sm mt-5"
              >
                Clear Filters
              </button>

            </div>

          )}

          {/* Footer */}

          <div className="border-t border-slate-100 p-5 flex flex-col sm:flex-row justify-between gap-2 text-sm text-slate-500">

            <p>
              Showing {filteredExams.length} of {exams.length} examinations
            </p>

            <p>
              Academic Examination Management
            </p>

          </div>

        </div>

      </div>
    </div>
  );
}
