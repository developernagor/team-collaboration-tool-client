import { useEffect, useState } from "react";
import axios from "axios";

function AdminDashboard() {
  const [stats, setStats] = useState({
    totalStudents: 0,
    totalPayments: 0,
    totalCollection: 0,
    monthlyCollection: 0,
  });
  const [examSheetTotal, setExamSheetTotal] = useState({
  examFee: 0,
  sheetFee: 0,
  total: 0,
});
  useEffect(() => {
  axios
    .get(
      "https://team-collaboration-tool-server.vercel.app/exam-sheet-fee-total"
    )
    .then((res) => {
      setExamSheetTotal(res.data);
    })
    .catch(console.error);
}, []);


const currentYear = new Date().getFullYear();

const [selectedYear, setSelectedYear] = useState(currentYear);

const [financialStats, setFinancialStats] = useState({
  year: currentYear,
  totalPayments: 0,
  totalCollection: 0,
  examFee: 0,
  sheetFee: 0,
  grandTotal: 0,
});

const [financialLoading, setFinancialLoading] = useState(false);


useEffect(() => {
  setFinancialLoading(true);

  axios
    .get(
      `https://team-collaboration-tool-server.vercel.app/financial-overview/${selectedYear}`
    )
    .then((res) => {
      setFinancialStats(res.data);
    })
    .catch((error) => {
      console.error("Financial overview error:", error);
    })
    .finally(() => {
      setFinancialLoading(false);
    });

}, [selectedYear]);



const [yearlyStats, setYearlyStats] = useState([]);

useEffect(() => {
  axios
    .get(
      "https://team-collaboration-tool-server.vercel.app/yearly-dashboard-stats"
    )
    .then((res) => {
      setYearlyStats(res.data);
    })
    .catch(console.error);
}, []);

const [recentStudents, setRecentStudents] =
  useState([]);

  useEffect(() => {
  axios
    .get(
      "https://team-collaboration-tool-server.vercel.app/recent-students"
    )
    .then((res) => setRecentStudents(res.data))
    .catch(console.error);
}, []);

const [dueStudents, setDueStudents] = useState([]);

useEffect(() => {
  axios
    .get("https://team-collaboration-tool-server.vercel.app/due-payments")
    .then((res) => setDueStudents(res.data))
    .catch(console.error);
}, []);

const [upcomingStudents, setUpcomingStudents] = useState([]);
useEffect(() => {
  axios
    .get("https://team-collaboration-tool-server.vercel.app/students")
    .then((res) => {
      const today = new Date();

      const upcoming = res.data.filter((student) => student.status !== "inactive")
        .map((student) => {
          const dueDate = new Date(
            today.getFullYear(),
            today.getMonth(),
            Number(student.salaryDate)
          );

          // If this month's due date has already passed,
          // move it to next month
          if (dueDate < today) {
            dueDate.setMonth(dueDate.getMonth() + 1);
          }

          const diffDays = Math.ceil(
            (dueDate - today) / (1000 * 60 * 60 * 24)
          );

          return {
            ...student,
            dueDate,
            diffDays,
          };
        })
        .sort((a, b) => a.diffDays - b.diffDays);

      setUpcomingStudents(upcoming);
    });
}, []);

const [topStudents, setTopStudents] =
  useState([]);

  useEffect(() => {
  axios
    .get(
      "https://team-collaboration-tool-server.vercel.app/top-paying-students"
    )
    .then((res) => {
      setTopStudents(res.data);
    })
    .catch(console.error);
}, []);


const [loading, setLoading] = useState(true);

useEffect(() => {
  axios
    .get("https://team-collaboration-tool-server.vercel.app/dashboard-stats")
    .then((res) => {
      setStats(res.data);
      setLoading(false);
    })
    .catch((err) => {
      console.log(err);
      setLoading(false);
    });
}, []);

useEffect(() => {
  axios
    .get("https://team-collaboration-tool-server.vercel.app/top-paying-students")
    .then((res) => {
      // console.log(res.data); // <-- Check this
      setTopStudents(res.data);
    })
    .catch(console.error);
}, []);


    const [recentPayments, setRecentPayments] = useState([]);

  useEffect(() => {
  axios
    .get("https://team-collaboration-tool-server.vercel.app/recent-payments")
    .then((res) => {
      setRecentPayments(res.data);
    })
    .catch((err) => console.log(err));
}, []);

if (loading) {
  return (
    <div className="flex justify-center items-center h-screen">
      <span className="loading loading-spinner loading-lg"></span>
    </div>
  );
}


  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <h1 className="text-3xl font-bold mb-6">
        Mehedi Educare Admin Dashboard
      </h1>

      <div className="mt-10">
  <h2 className="text-2xl font-bold mb-4">
    Recent Students
  </h2>

  <div className="overflow-x-auto bg-white rounded-xl shadow">
    <table className="table">
      <thead>
  <tr>
    <th>Rank</th>
    <th>Name</th>
    <th>Class</th>
    <th>Phone</th>
    <th>Admission Date</th>
  </tr>
</thead>

<tbody>
  {recentStudents.map((student, index) => (
    <tr key={student._id}>
      <td>#{index + 1}</td>
      <td>{student.studentName}</td>
      <td>{student.className}</td>
      <td>{student.phone}</td>
      <td>{student.admissionDate}</td>
    </tr>
  ))}
</tbody>
    </table>
  </div>

  <div className="mt-10">
  <h2 className="text-2xl font-bold mb-4">
    Top Paying Students
  </h2>

  <div className="overflow-x-auto bg-white rounded-xl shadow">
    <table className="table">
      <thead>
        <tr>
          <th>Rank</th>
          <th>Student Name</th>
           <th>Class</th>
          <th>Total Paid</th>
        </tr>
      </thead>

      <tbody>
  {topStudents.map((student, index) => (
    <tr key={index}>
      <td>#{index + 1}</td>

      <td>{student.studentName}</td>

      <td>{student.className}</td>

      <td className="text-green-600 font-bold">
  ৳ {Number(student.totalPaid || 0).toLocaleString()}
</td>
    </tr>
  ))}
</tbody>
    </table>
  </div>


</div>



</div>



      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        
        <div className="bg-blue-500 text-white rounded-xl p-6 shadow">
          <h3 className="text-lg">Total Students</h3>
          <p className="text-4xl font-bold mt-2">
            {stats.totalStudents}
          </p>
        </div>

        <div className="bg-green-500 text-white rounded-xl p-6 shadow">
          <h3 className="text-lg">Total Payments</h3>
          <p className="text-4xl font-bold mt-2">
            {stats.totalPayments}
          </p>
        </div>

        </div>


{/* Financial Overview */}

<div className="mt-8">

  <div className="flex flex-col md:flex-row justify-between items-center mb-5 gap-4">

    <h2 className="text-2xl font-bold">
      Financial Overview
    </h2>

    <div className="flex items-center gap-3">
      <label className="font-semibold">
        Select Year:
      </label>

      <select
        className="select select-bordered select-primary"
        value={selectedYear}
        onChange={(e) =>
          setSelectedYear(Number(e.target.value))
        }
      >
        {Array.from(
          { length: currentYear - 2020 + 1 },
          (_, index) => currentYear - index
        ).map((year) => (
          <option key={year} value={year}>
            {year}
          </option>
        ))}
      </select>
    </div>

  </div>

  {financialLoading ? (
    <div className="flex justify-center p-10">
      <span className="loading loading-spinner loading-lg"></span>
    </div>
  ) : (

    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">

      {/* Payment Collection */}
      <div className="bg-green-500 text-white p-6 rounded-xl shadow">
        <h3 className="text-lg font-medium">
          Payment Collection ({selectedYear})
        </h3>

        <p className="text-3xl font-bold mt-3">
          ৳ {Number(
            financialStats.totalCollection
          ).toLocaleString()}
        </p>

        <p className="text-sm mt-2">
          {financialStats.totalPayments} Payments
        </p>
      </div>

      {/* Exam Fee */}
      <div className="bg-blue-500 text-white p-6 rounded-xl shadow">
        <h3 className="text-lg font-medium">
          Exam Fees ({selectedYear})
        </h3>

        <p className="text-3xl font-bold mt-3">
          ৳ {Number(
            financialStats.examFee
          ).toLocaleString()}
        </p>
      </div>

      {/* Sheet Fee */}
      <div className="bg-purple-500 text-white p-6 rounded-xl shadow">
        <h3 className="text-lg font-medium">
          Sheet Fees ({selectedYear})
        </h3>

        <p className="text-3xl font-bold mt-3">
          ৳ {Number(
            financialStats.sheetFee
          ).toLocaleString()}
        </p>
      </div>

      {/* Grand Total */}
      <div className="bg-orange-500 text-white p-6 rounded-xl shadow">
        <h3 className="text-lg font-medium">
          Total Collection ({selectedYear})
        </h3>

        <p className="text-3xl font-bold mt-3">
          ৳ {Number(
            financialStats.grandTotal
          ).toLocaleString()}
        </p>

        <p className="text-sm mt-2">
          All collections combined
        </p>
      </div>

    </div>

  )}

</div>



{/* Yearly Dashboard Overview */}

<div className="mt-10">

  <h2 className="text-2xl font-bold mb-5">
    Yearly Dashboard Overview
  </h2>

  <div className="overflow-x-auto bg-white rounded-xl shadow">

    <table className="table">

      <thead className="bg-gray-100">
        <tr>
          <th>Year</th>
          <th>Total Students</th>
          <th>Total Payments</th>
          <th>Total Collection</th>
        </tr>
      </thead>

      <tbody>

        {yearlyStats.map((item) => (

          <tr key={item.year}>

            <td className="font-bold">
              {item.year}
            </td>

            <td className="text-blue-600 font-bold">
              {item.totalStudents}
            </td>

            <td className="text-purple-600 font-bold">
              {item.totalPayments}
            </td>

            <td className="text-green-600 font-bold">
              ৳ {Number(item.totalCollection).toLocaleString()}
            </td>

          </tr>

        ))}

        {yearlyStats.length === 0 && (
          <tr>
            <td colSpan="4" className="text-center">
              No yearly data available
            </td>
          </tr>
        )}

      </tbody>

    </table>

  </div>

</div>


{/* Recent Payments */}

<div className="mt-8">
  <div className="flex justify-between items-center mb-4">
    <h2 className="text-2xl font-bold">
      Recent Payments
    </h2>

    <button className="btn btn-primary btn-sm">
      View All
    </button>
  </div>

  <div className="overflow-x-auto bg-white rounded-xl shadow">
    <table className="table">
      <thead className="bg-gray-100">
        <tr>
          <th>#</th>
          <th>Student Name</th>
          <th>Student ID</th>
          <th>Amount</th>
          <th>Month</th>
          <th>Date</th>
          <th>Receipt</th>
        </tr>
      </thead>

      <tbody>
        {recentPayments.map((payment, index) => (
          <tr key={payment._id}>
            <td>{index + 1}</td>

            <td>{payment.studentName}</td>

            <td>{payment.studentId}</td>

            <td className="font-semibold text-green-600">
              ৳ {Number(payment.amount).toLocaleString()}
            </td>

            <td>{payment.month}</td>

            <td>
  {new Date(
    payment.paidDate || payment.createdAt
  ).toLocaleDateString()}
</td>

            <td>
              <button className="btn btn-xs btn-outline btn-primary">
                Receipt
              </button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
</div>

 {/* Due Payments  */}
<div className="mt-8">
  <h2 className="text-2xl font-bold mb-4">
    Payment Due Students
  </h2>

  <div className="bg-red-100 text-red-700 px-5 py-3 rounded-xl font-bold">
  Total Due: ৳{" "}
  {dueStudents
    .reduce(
      (total, student) =>
        total +
        Number(student.totalDueAmount || 0),
      0
    )
    .toLocaleString()}
</div>
</div>

  <div className="overflow-x-auto bg-white rounded-xl shadow">
    <table className="table">
      <thead>
        <tr>
          <th>#</th>
          <th>Name</th>
          <th>Class</th>
          <th>Phone</th>
          <th>Due Date</th>
          <th>Monthly Fee</th>
          <th>Due Months</th>
          <th>Total Due Amount</th>
          
        </tr>
      </thead>

      <tbody>
  {dueStudents.map((student, index) => (
    <tr key={student._id}>
      <td>{index + 1}</td>

      <td>{student.studentName}</td>

      <td>{student.className}</td>

      <td>{student.guardianPhone}</td>

      <td>{student.salaryDate}</td>

      <td className="text-red-600 font-bold">
        ৳{" "}
        {Number(
          student.monthlySalary || 0
        ).toLocaleString()}
      </td>

      <td>
  <span className="badge badge-error">
    {student.dueMonths} Month
    {student.dueMonths > 1 ? "s" : ""}
  </span>
</td>

      <td className="text-red-700 font-bold">
        ৳{" "}
        {Number(
          student.totalDueAmount || 0
        ).toLocaleString()}
      </td>
      
    </tr>
  ))}
</tbody>
    </table>
  </div>


{/* Upcoming Payments */}
<div className="card bg-base-100 shadow-xl mt-8">
  <div className="card-body">
    <h2 className="card-title">
      Upcoming Payment Dates
    </h2>

    <div className="overflow-x-auto">
      <table className="table">
        <thead>
          <tr>
            <th>Student</th>
            <th>Phone</th>
            <th>Monthly Fee</th>
            <th>Due Date</th>
            <th>Remaining</th>
          </tr>
        </thead>

        <tbody>
          {upcomingStudents.slice(0, 10).map((student) => (
            <tr key={student._id}>
              <td>{student.studentName}</td>
              <td>{student.guardianPhone}</td>
              <td>৳ {student.monthlySalary}</td>

              <td>
                {student.dueDate.toLocaleDateString()}
              </td>

              <td>
                <span
                  className={`badge ${
                    student.diffDays <= 3
                      ? "badge-error"
                      : student.diffDays <= 7
                      ? "badge-warning"
                      : "badge-success"
                  }`}
                >
                  {student.diffDays} days
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
</div>




    </div>
  );
}

export default AdminDashboard;