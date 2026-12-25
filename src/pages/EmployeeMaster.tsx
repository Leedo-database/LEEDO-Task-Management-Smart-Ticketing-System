import React, { useState } from "react";
import { Employee, Role, EmploymentStatus, ProvisioningStatus } from "../types";
import { storage } from "../services/storage";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import {
  Users,
  Search,
  Plus,
  Download,
  Upload,
  MapPin,
  Edit,
  X,
  AlertCircle,
  Trash2,
  CheckCircle2,
  UserPlus,
} from "lucide-react";

interface EmployeeMasterProps {
  onOpenImport: () => void;
}

export const EmployeeMaster: React.FC<EmployeeMasterProps> = ({ onOpenImport }) => {
  const { currentUser, canManageEmployees } = useAuth();
  const { language } = useLanguage();
  const employees = storage.getEmployees();
  const settings = storage.getSettings();

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDept, setSelectedDept] = useState("All");
  const [selectedLoc, setSelectedLoc] = useState("All");
  const [selectedStatus, setSelectedStatus] = useState("All");

  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editFormData, setEditFormData] = useState<Partial<Employee>>({});

  // Add Employee Modal State
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newEmployeeData, setNewEmployeeData] = useState<Partial<Employee>>({
    eid: "",
    name: "",
    designation: "",
    department: "Program & Operation",
    location: "Head Office",
    mobile: "",
    officialEmail: "",
    alternateEmail: "",
    role: "employee",
    supervisorEid: "1013",
    employmentStatus: "Active",
    joiningDate: new Date().toISOString().split("T")[0],
    provisioningStatus: "Active",
  });

  // Delete Confirmation State
  const [employeeToDelete, setEmployeeToDelete] = useState<Employee | null>(null);
  const [actionSuccessMsg, setActionSuccessMsg] = useState<string | null>(null);
  const [actionErrorMsg, setActionErrorMsg] = useState<string | null>(null);

  // Suggest next numerical EID
  const getNextSuggestedEid = (): string => {
    const numericEids = employees
      .map((e) => parseInt(e.eid, 10))
      .filter((n) => !isNaN(n));
    return numericEids.length > 0 ? (Math.max(...numericEids) + 1).toString() : "1070";
  };

  const handleOpenAddModal = () => {
    setActionErrorMsg(null);
    setNewEmployeeData({
      eid: getNextSuggestedEid(),
      name: "",
      designation: "",
      department: "Program & Operation",
      location: "Head Office",
      mobile: "",
      officialEmail: "",
      alternateEmail: "",
      role: "employee",
      supervisorEid: "1013",
      employmentStatus: "Active",
      joiningDate: new Date().toISOString().split("T")[0],
      provisioningStatus: "Active",
    });
    setIsAddModalOpen(true);
  };

  const handleCreateEmployee = (e: React.FormEvent) => {
    e.preventDefault();
    setActionErrorMsg(null);

    const eid = newEmployeeData.eid?.trim();
    const name = newEmployeeData.name?.trim();
    const mobile = newEmployeeData.mobile?.trim();

    if (!eid || !name || !mobile) {
      setActionErrorMsg(
        language === "bn"
          ? "অনুগ্রহ করে EID, নাম এবং মোবাইল নম্বর সঠিকভাবে পূরণ করুন।"
          : "Please provide valid EID, Full Name, and Mobile number."
      );
      return;
    }

    if (employees.some((emp) => emp.eid === eid)) {
      setActionErrorMsg(
        language === "bn"
          ? `EID "${eid}" ইতোমধ্যে ডাটাবেসে বিদ্যমান। অনুগ্রহ করে অন্য EID ব্যবহার করুন।`
          : `EID "${eid}" already exists in the master database. Please use a unique EID.`
      );
      return;
    }

    const created: Employee = {
      eid,
      name,
      designation: newEmployeeData.designation?.trim() || "Staff",
      department: newEmployeeData.department || "Program & Operation",
      location: newEmployeeData.location || "Head Office",
      mobile,
      officialEmail: newEmployeeData.officialEmail?.trim() || undefined,
      alternateEmail: newEmployeeData.alternateEmail?.trim() || undefined,
      role: (newEmployeeData.role as Role) || "employee",
      supervisorEid: newEmployeeData.supervisorEid?.trim() || undefined,
      employmentStatus: (newEmployeeData.employmentStatus as EmploymentStatus) || "Active",
      joiningDate: newEmployeeData.joiningDate || new Date().toISOString().split("T")[0],
      provisioningStatus: (newEmployeeData.provisioningStatus as ProvisioningStatus) || "Active",
      mustChangePassword: true,
      dataVerificationStatus: "Verified",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    storage.saveEmployee(created, currentUser?.eid || "1002");
    setIsAddModalOpen(false);
    setActionSuccessMsg(
      language === "bn"
        ? `নতুন কর্মী "${created.name}" (EID: ${created.eid}) সফলভাবে যুক্ত করা হয়েছে ও ক্লাউডে সেভ হয়েছে।`
        : `New employee "${created.name}" (EID: ${created.eid}) added successfully and synced to Firebase Cloud.`
    );
    setTimeout(() => setActionSuccessMsg(null), 5000);
  };

  const handleOpenEdit = (emp: Employee) => {
    setSelectedEmployee(emp);
    setEditFormData(emp);
    setIsEditing(true);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEmployee || !editFormData.name) return;

    const updated: Employee = {
      ...selectedEmployee,
      ...editFormData,
      name: editFormData.name || selectedEmployee.name,
      designation: editFormData.designation || selectedEmployee.designation,
      department: editFormData.department || selectedEmployee.department,
      location: editFormData.location || selectedEmployee.location,
      mobile: editFormData.mobile || selectedEmployee.mobile,
      role: (editFormData.role as Role) || selectedEmployee.role,
      supervisorEid: editFormData.supervisorEid || selectedEmployee.supervisorEid,
      employmentStatus: (editFormData.employmentStatus as EmploymentStatus) || selectedEmployee.employmentStatus,
      provisioningStatus: (editFormData.provisioningStatus as ProvisioningStatus) || selectedEmployee.provisioningStatus,
      updatedAt: new Date().toISOString(),
    };

    storage.saveEmployee(updated, currentUser?.eid || "1002");
    setSelectedEmployee(updated);
    setIsEditing(false);
    setActionSuccessMsg(
      language === "bn"
        ? `কর্মী "${updated.name}" (EID: ${updated.eid}) এর তথ্য সফলভাবে আপডেট হয়েছে।`
        : `Employee details for "${updated.name}" updated successfully.`
    );
    setTimeout(() => setActionSuccessMsg(null), 5000);
  };

  const handleConfirmDelete = (emp: Employee) => {
    if (currentUser?.eid === emp.eid) {
      setActionErrorMsg(
        language === "bn"
          ? "নিরাপত্তাজনিত কারণে আপনি নিজের সক্রিয় অ্যাকাউন্ট মুছতে পারবেন না।"
          : "You cannot delete your own active logged-in account."
      );
      return;
    }

    const success = storage.deleteEmployee(emp.eid, currentUser?.eid || "1002");
    if (success) {
      if (selectedEmployee?.eid === emp.eid) {
        setSelectedEmployee(null);
        setIsEditing(false);
      }
      setEmployeeToDelete(null);
      setActionSuccessMsg(
        language === "bn"
          ? `কর্মী "${emp.name}" (EID: ${emp.eid}) এর রেকর্ড LEEDO ডাটাবেস ও ক্লাউড থেকে স্থায়ীভাবে মুছে ফেলা হয়েছে।`
          : `Employee record for "${emp.name}" (EID: ${emp.eid}) deleted permanently from database and Firebase Cloud.`
      );
      setTimeout(() => setActionSuccessMsg(null), 5000);
    }
  };

  const filtered = employees.filter((e) => {
    if (selectedDept !== "All" && e.department !== selectedDept) return false;
    if (selectedLoc !== "All" && e.location !== selectedLoc) return false;
    if (selectedStatus !== "All" && e.employmentStatus !== selectedStatus) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchName = e.name.toLowerCase().includes(q);
      const matchEid = e.eid.includes(q);
      const matchDesig = e.designation.toLowerCase().includes(q);
      const matchMobile = e.mobile.includes(q);
      if (!matchName && !matchEid && !matchDesig && !matchMobile) return false;
    }
    return true;
  });

  const handleExportCSV = () => {
    const headers = [
      "EID",
      "Employee Name",
      "Designation",
      "Department",
      "Location",
      "Mobile",
      "Official Mail",
      "Supervisor EID",
      "Role",
      "Employment Status",
      "Account Provisioning",
      "Verification Status",
    ];

    const rows = filtered.map((e) => [
      e.eid,
      `"${e.name.replace(/"/g, '""')}"`,
      `"${e.designation.replace(/"/g, '""')}"`,
      `"${e.department}"`,
      `"${e.location}"`,
      `"${e.mobile}"`,
      `"${e.officialEmail || ""}"`,
      `"${e.supervisorEid || ""}"`,
      e.role,
      e.employmentStatus,
      e.provisioningStatus,
      e.dataVerificationStatus,
    ]);

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `LEEDO_Employee_Master_${new Date().toISOString().split("T")[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-5">
      {/* Toast Feedback */}
      {actionSuccessMsg && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl flex items-center justify-between text-xs animate-in fade-in">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span className="font-semibold">{actionSuccessMsg}</span>
          </div>
          <button onClick={() => setActionSuccessMsg(null)} className="text-emerald-700 hover:text-emerald-900 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {actionErrorMsg && (
        <div className="p-4 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl flex items-center justify-between text-xs animate-in fade-in">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span className="font-semibold">{actionErrorMsg}</span>
          </div>
          <button onClick={() => setActionErrorMsg(null)} className="text-rose-700 hover:text-rose-900 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">
            {language === "bn" ? "কর্মী মাস্টার ডাটাবেস" : "Employee Master Database"}
          </h1>
          <p className="text-xs text-slate-500">
            {language === "bn"
              ? `LEEDO-এর সকল শেল্টার, স্কুল ও আউটরিচ হাবে কর্মরত মোট ${employees.length} জন নিবন্ধিত কর্মী`
              : `${employees.length} registered personnel across LEEDO shelters, schools, and field outreach hubs`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={handleExportCSV}
            className="px-3 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold rounded-lg transition-colors flex items-center gap-1.5 shadow-2xs cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>

          {canManageEmployees && (
            <>
              <button
                onClick={onOpenImport}
                className="px-3 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold rounded-lg transition-colors flex items-center gap-1.5 shadow-2xs cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>{language === "bn" ? "ইম্পোর্ট (CSV)" : "Import CSV"}</span>
              </button>
              <button
                onClick={handleOpenAddModal}
                className="px-3.5 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-semibold rounded-lg transition-colors flex items-center gap-1.5 shadow-xs cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>{language === "bn" ? "নতুন কর্মী যুক্ত করুন" : "Add Employee"}</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-col md:flex-row items-center gap-3">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={
              language === "bn"
                ? "কর্মী আইডি (EID), নাম, পদবী অথবা মোবাইল নম্বর দিয়ে খুঁজুন..."
                : "Search by Employee ID, name, designation, or phone number..."
            }
            className="w-full pl-9 pr-4 py-2 border border-slate-300 rounded-lg text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-red-500 font-mono"
          />
        </div>

        <div className="w-full md:w-52">
          <select
            value={selectedDept}
            onChange={(e) => setSelectedDept(e.target.value)}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs bg-white text-slate-800"
          >
            <option value="All">{language === "bn" ? "সকল বিভাগ" : "All Departments"}</option>
            {settings.departments.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </div>

        <div className="w-full md:w-48">
          <select
            value={selectedLoc}
            onChange={(e) => setSelectedLoc(e.target.value)}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs bg-white text-slate-800"
          >
            <option value="All">{language === "bn" ? "সকল অবস্থান" : "All Locations"}</option>
            {settings.locations.map((loc) => (
              <option key={loc} value={loc}>
                {loc}
              </option>
            ))}
          </select>
        </div>

        <div className="w-full md:w-40">
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs bg-white text-slate-800"
          >
            <option value="All">{language === "bn" ? "সকল অবস্থা" : "All Statuses"}</option>
            <option value="Active">Active</option>
            <option value="Pending Verification">Pending Verification</option>
            <option value="Inactive">Inactive</option>
            <option value="Archived">Archived</option>
          </select>
        </div>
      </div>

      {/* Employees Table */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-600">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-700 font-semibold uppercase tracking-wider font-mono text-[10px]">
              <tr>
                <th className="py-3 px-4">EID</th>
                <th className="py-3 px-4">{language === "bn" ? "কর্মীর নাম" : "Employee Name"}</th>
                <th className="py-3 px-4">{language === "bn" ? "পদবী" : "Designation"}</th>
                <th className="py-3 px-4">{language === "bn" ? "বিভাগ" : "Department"}</th>
                <th className="py-3 px-4">{language === "bn" ? "অবস্থান" : "Location"}</th>
                <th className="py-3 px-4">{language === "bn" ? "মোবাইল" : "Mobile"}</th>
                <th className="py-3 px-4">{language === "bn" ? "রোল" : "Role"}</th>
                <th className="py-3 px-4">{language === "bn" ? "অবস্থা" : "Status"}</th>
                <th className="py-3 px-4 text-right">{language === "bn" ? "অ্যাকশন" : "Action"}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((emp) => (
                <tr
                  key={emp.eid}
                  className="hover:bg-slate-50 transition-colors cursor-pointer"
                  onClick={() => {
                    setSelectedEmployee(emp);
                    setIsEditing(false);
                  }}
                >
                  <td className="py-3 px-4 font-mono font-bold text-slate-900 whitespace-nowrap">
                    {emp.eid}
                  </td>
                  <td className="py-3 px-4 font-semibold text-slate-900 whitespace-nowrap">
                    {emp.name}
                  </td>
                  <td className="py-3 px-4 text-slate-700 whitespace-nowrap">{emp.designation}</td>
                  <td className="py-3 px-4 whitespace-nowrap">{emp.department}</td>
                  <td className="py-3 px-4 whitespace-nowrap">
                    <span className="flex items-center gap-1 text-slate-700">
                      <MapPin className="w-3.5 h-3.5 text-slate-400" />
                      <span>{emp.location}</span>
                    </span>
                  </td>
                  <td className="py-3 px-4 font-mono text-slate-700 whitespace-nowrap">{emp.mobile}</td>
                  <td className="py-3 px-4 whitespace-nowrap">
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-100 text-slate-800 font-medium">
                      {emp.role.toUpperCase()}
                    </span>
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap">
                    <span
                      className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                        emp.employmentStatus === "Active"
                          ? "bg-emerald-100 text-emerald-800"
                          : emp.employmentStatus === "Pending Verification"
                          ? "bg-amber-100 text-amber-800"
                          : "bg-slate-100 text-slate-700"
                      }`}
                    >
                      {emp.employmentStatus}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                    <button
                      onClick={() => {
                        setSelectedEmployee(emp);
                        setIsEditing(false);
                      }}
                      className="px-2.5 py-1 text-xs text-slate-700 hover:bg-slate-100 rounded-md font-medium cursor-pointer"
                    >
                      {language === "bn" ? "প্রোফাইল" : "Profile"}
                    </button>
                    {canManageEmployees && (
                      <>
                        <button
                          onClick={() => handleOpenEdit(emp)}
                          className="ml-1 px-2.5 py-1 text-xs text-blue-600 hover:bg-blue-50 rounded-md font-medium cursor-pointer"
                        >
                          {language === "bn" ? "এডিট" : "Edit"}
                        </button>
                        <button
                          onClick={() => setEmployeeToDelete(emp)}
                          disabled={currentUser?.eid === emp.eid}
                          className={`ml-1 px-2 py-1 text-xs rounded-md font-medium inline-flex items-center gap-1 cursor-pointer transition-colors ${
                            currentUser?.eid === emp.eid
                              ? "text-slate-300 cursor-not-allowed"
                              : "text-red-600 hover:bg-red-50 hover:text-red-700"
                          }`}
                          title={language === "bn" ? "কর্মী ডিলিট করুন" : "Delete employee"}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>{language === "bn" ? "মুছুন" : "Delete"}</span>
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add New Employee Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-xl w-full p-6 animate-in fade-in zoom-in-95 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-red-100 text-red-600 flex items-center justify-center">
                  <UserPlus className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    {language === "bn" ? "নতুন কর্মী যুক্ত করুন (HR অ্যাডমিন)" : "Add New Employee (HR Master)"}
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    {language === "bn"
                      ? "রেকর্ডটি সরাসরি LEEDO ডাটাবেস এবং Firebase Cloud-এ সংরক্ষিত হবে।"
                      : "Record will be saved directly to the database and Firebase Cloud."}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateEmployee} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Employee ID (EID) <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={newEmployeeData.eid || ""}
                    onChange={(e) => setNewEmployeeData({ ...newEmployeeData, eid: e.target.value })}
                    placeholder="e.g. 1070"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono font-bold"
                    required
                  />
                  <span className="text-[10px] text-slate-400">
                    {language === "bn" ? "প্রস্তাবিত পরবর্তী আইডি:" : "Suggested next EID:"}{" "}
                    {getNextSuggestedEid()}
                  </span>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    {language === "bn" ? "পুরো নাম" : "Full Name"} <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={newEmployeeData.name || ""}
                    onChange={(e) => setNewEmployeeData({ ...newEmployeeData, name: e.target.value })}
                    placeholder="e.g. Md. Ashraful Islam"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    {language === "bn" ? "পদবী" : "Designation"} <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={newEmployeeData.designation || ""}
                    onChange={(e) =>
                      setNewEmployeeData({ ...newEmployeeData, designation: e.target.value })
                    }
                    placeholder="e.g. Street Educator / Social Mobilizer"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                    required
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    {language === "bn" ? "মোবাইল নম্বর" : "Mobile Phone"} <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={newEmployeeData.mobile || ""}
                    onChange={(e) => setNewEmployeeData({ ...newEmployeeData, mobile: e.target.value })}
                    placeholder="017XX-XXXXXX"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    {language === "bn" ? "বিভাগ" : "Department"}
                  </label>
                  <select
                    value={newEmployeeData.department || "Program & Operation"}
                    onChange={(e) =>
                      setNewEmployeeData({ ...newEmployeeData, department: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white"
                  >
                    {settings.departments.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    {language === "bn" ? "কর্মস্থল / অবস্থান" : "Job Location"}
                  </label>
                  <select
                    value={newEmployeeData.location || "Head Office"}
                    onChange={(e) =>
                      setNewEmployeeData({ ...newEmployeeData, location: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white"
                  >
                    {settings.locations.map((loc) => (
                      <option key={loc} value={loc}>
                        {loc}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    {language === "bn" ? "অফিসিয়াল ইমেইল" : "Official Email"}
                  </label>
                  <input
                    type="email"
                    value={newEmployeeData.officialEmail || ""}
                    onChange={(e) =>
                      setNewEmployeeData({ ...newEmployeeData, officialEmail: e.target.value })
                    }
                    placeholder="name@leedobd.org"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    {language === "bn" ? "বিকল্প ইমেইল (Gmail)" : "Alternate Email"}
                  </label>
                  <input
                    type="email"
                    value={newEmployeeData.alternateEmail || ""}
                    onChange={(e) =>
                      setNewEmployeeData({ ...newEmployeeData, alternateEmail: e.target.value })
                    }
                    placeholder="name.leedo@gmail.com"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    {language === "bn" ? "সিস্টেম রোল" : "Assigned Role"}
                  </label>
                  <select
                    value={newEmployeeData.role || "employee"}
                    onChange={(e) =>
                      setNewEmployeeData({ ...newEmployeeData, role: e.target.value as Role })
                    }
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white uppercase font-mono"
                  >
                    <option value="employee">Employee</option>
                    <option value="supervisor">Supervisor</option>
                    <option value="team_leader">Team Leader</option>
                    <option value="hr_admin">HR Admin</option>
                    <option value="management">Management</option>
                    <option value="auditor">Auditor</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    {language === "bn" ? "সুপারভাইজার EID" : "Supervisor EID"}
                  </label>
                  <input
                    type="text"
                    value={newEmployeeData.supervisorEid || ""}
                    onChange={(e) =>
                      setNewEmployeeData({ ...newEmployeeData, supervisorEid: e.target.value })
                    }
                    placeholder="e.g. 1013, 1002, 1057"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono"
                  />
                </div>
              </div>

              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-600 text-[11px]">
                <p className="font-semibold text-slate-800">
                  {language === "bn" ? "পাসওয়ার্ড ও অ্যাক্সেস পলিসি:" : "Initial Password Policy:"}
                </p>
                <p className="mt-0.5">
                  {language === "bn"
                    ? "নতুন যুক্ত হওয়া কর্মীর প্রাথমিক লগইন পাসওয়ার্ড তাদের EID হবে। পরবর্তীতে কর্মী নিজে পাসওয়ার্ড পরিবর্তন করে নিতে পারবেন।"
                    : "The new personnel's initial login password will equal their EID. They can change it at any time."}
                </p>
              </div>

              <div className="flex justify-end gap-2.5 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 border border-slate-300 rounded-lg font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  {language === "bn" ? "বাতিল" : "Cancel"}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-semibold shadow-xs cursor-pointer"
                >
                  {language === "bn" ? "কর্মী সংরক্ষণ করুন" : "Save Employee"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {employeeToDelete && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-md w-full p-6 animate-in fade-in zoom-in-95">
            <div className="flex items-center gap-3 text-red-600 mb-3">
              <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center shrink-0">
                <Trash2 className="w-5 h-5 text-red-600" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  {language === "bn" ? "কর্মী অপসারণ নিশ্চিতকরণ" : "Confirm Employee Deletion"}
                </h3>
                <p className="text-xs text-slate-500 font-mono">
                  EID: {employeeToDelete.eid} · {employeeToDelete.designation}
                </p>
              </div>
            </div>

            <p className="text-xs text-slate-600 mb-4 leading-relaxed">
              {language === "bn"
                ? `আপনি কি নিশ্চিত যে কর্মী "${employeeToDelete.name}" (EID: ${employeeToDelete.eid}) এর রেকর্ড মুছে ফেলতে চান? চাকরি ছাড়া বা সংস্থা ত্যাগের কারণে এটি LEEDO মাস্টার ডাটাবেস ও Firebase Cloud থেকে স্থায়ীভাবে অপসারিত হবে।`
                : `Are you sure you want to permanently delete "${employeeToDelete.name}" (EID: ${employeeToDelete.eid})? This record will be permanently deleted from the LEEDO Master Database and Firebase Cloud storage.`}
            </p>

            {currentUser?.eid === employeeToDelete.eid ? (
              <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg text-amber-800 text-xs mb-4">
                {language === "bn"
                  ? "নিরাপত্তাজনিত কারণে আপনি নিজের সক্রিয় অ্যাকাউন্ট মুছতে পারবেন না।"
                  : "You cannot delete your own active logged-in account."}
              </div>
            ) : (
              <div className="flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setEmployeeToDelete(null)}
                  className="px-4 py-2 border border-slate-300 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  {language === "bn" ? "বাতিল" : "Cancel"}
                </button>
                <button
                  type="button"
                  onClick={() => handleConfirmDelete(employeeToDelete)}
                  className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg text-xs font-semibold shadow-xs cursor-pointer"
                >
                  {language === "bn" ? "হ্যাঁ, মুছে ফেলুন" : "Yes, Delete Employee"}
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Employee Profile / Edit Modal */}
      {selectedEmployee && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-xl w-full p-6 animate-in fade-in zoom-in-95 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-800">
                  EID: {selectedEmployee.eid}
                </span>
                <h3 className="text-base font-bold text-slate-900">
                  {isEditing ? (language === "bn" ? "কর্মী তথ্য সম্পাদনা" : "Edit Personnel Record") : selectedEmployee.name}
                </h3>
              </div>
              <button
                onClick={() => {
                  setSelectedEmployee(null);
                  setIsEditing(false);
                }}
                className="text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {isEditing ? (
              <form onSubmit={handleSaveEdit} className="space-y-4 text-xs">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Full Name</label>
                  <input
                    type="text"
                    value={editFormData.name || ""}
                    onChange={(e) => setEditFormData({ ...editFormData, name: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Designation</label>
                    <input
                      type="text"
                      value={editFormData.designation || ""}
                      onChange={(e) =>
                        setEditFormData({ ...editFormData, designation: e.target.value })
                      }
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Mobile</label>
                    <input
                      type="text"
                      value={editFormData.mobile || ""}
                      onChange={(e) => setEditFormData({ ...editFormData, mobile: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Department</label>
                    <select
                      value={editFormData.department || ""}
                      onChange={(e) =>
                        setEditFormData({ ...editFormData, department: e.target.value })
                      }
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white"
                    >
                      {settings.departments.map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Location</label>
                    <select
                      value={editFormData.location || ""}
                      onChange={(e) =>
                        setEditFormData({ ...editFormData, location: e.target.value })
                      }
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white"
                    >
                      {settings.locations.map((loc) => (
                        <option key={loc} value={loc}>
                          {loc}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Assigned Role</label>
                    <select
                      value={editFormData.role || "employee"}
                      onChange={(e) =>
                        setEditFormData({ ...editFormData, role: e.target.value as Role })
                      }
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white uppercase font-mono"
                    >
                      <option value="management">Management</option>
                      <option value="hr_admin">HR Admin</option>
                      <option value="supervisor">Supervisor</option>
                      <option value="team_leader">Team Leader</option>
                      <option value="employee">Employee</option>
                      <option value="auditor">Auditor</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Supervisor EID</label>
                    <input
                      type="text"
                      value={editFormData.supervisorEid || ""}
                      onChange={(e) =>
                        setEditFormData({ ...editFormData, supervisorEid: e.target.value })
                      }
                      placeholder="e.g. 1013, 1002"
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Employment Status</label>
                    <select
                      value={editFormData.employmentStatus || "Active"}
                      onChange={(e) =>
                        setEditFormData({
                          ...editFormData,
                          employmentStatus: e.target.value as EmploymentStatus,
                        })
                      }
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white"
                    >
                      <option value="Active">Active</option>
                      <option value="Pending Verification">Pending Verification</option>
                      <option value="Inactive">Inactive</option>
                      <option value="Archived">Archived</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Account Access</label>
                    <select
                      value={editFormData.provisioningStatus || "Active"}
                      onChange={(e) =>
                        setEditFormData({
                          ...editFormData,
                          provisioningStatus: e.target.value as ProvisioningStatus,
                        })
                      }
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white"
                    >
                      <option value="Active">Active</option>
                      <option value="Not Provisioned">Not Provisioned</option>
                      <option value="Deactivated">Deactivated</option>
                    </select>
                  </div>
                </div>

                <div className="flex justify-end gap-2.5 pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setIsEditing(false)}
                    className="px-4 py-2 border border-slate-300 rounded-lg font-medium text-slate-700 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-semibold cursor-pointer"
                  >
                    Save Changes
                  </button>
                </div>
              </form>
            ) : (
              <div className="space-y-4 text-xs">
                <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 grid grid-cols-2 gap-3">
                  <div>
                    <span className="text-slate-400 block mb-0.5">Designation:</span>
                    <strong className="text-slate-900">{selectedEmployee.designation}</strong>
                  </div>
                  <div>
                    <span className="text-slate-400 block mb-0.5">Department:</span>
                    <strong className="text-slate-900">{selectedEmployee.department}</strong>
                  </div>
                  <div>
                    <span className="text-slate-400 block mb-0.5">Location:</span>
                    <strong className="text-slate-900">{selectedEmployee.location}</strong>
                  </div>
                  <div>
                    <span className="text-slate-400 block mb-0.5">Contact Phone:</span>
                    <strong className="text-slate-900 font-mono">{selectedEmployee.mobile}</strong>
                  </div>
                  <div>
                    <span className="text-slate-400 block mb-0.5">Role Permission:</span>
                    <strong className="text-slate-900 uppercase font-mono">{selectedEmployee.role}</strong>
                  </div>
                  <div>
                    <span className="text-slate-400 block mb-0.5">Supervisor:</span>
                    <strong className="text-slate-900 font-mono">
                      {selectedEmployee.supervisorEid ? `EID ${selectedEmployee.supervisorEid}` : "Management"}
                    </strong>
                  </div>
                </div>

                <div>
                  <h4 className="font-bold text-slate-800 mb-1">Official Communications</h4>
                  <div className="space-y-1 text-slate-600">
                    <div>
                      Official Mail: <strong className="font-mono text-slate-800">{selectedEmployee.officialEmail || "None recorded"}</strong>
                    </div>
                    {selectedEmployee.alternateEmail && (
                      <div>
                        Alternate Mail: <span className="font-mono">{selectedEmployee.alternateEmail}</span>
                      </div>
                    )}
                    {selectedEmployee.organizationalEmail && (
                      <div>
                        Organizational O365: <span className="font-mono">{selectedEmployee.organizationalEmail}</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-amber-900 flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold">Security & Password Policy</p>
                    <p className="text-[11px] mt-0.5">
                      First-login password equals Employee ID ({selectedEmployee.eid}).
                      {selectedEmployee.mustChangePassword ? " Pending user password update." : " Password verified and secured."}
                    </p>
                  </div>
                </div>

                <div className="flex justify-between items-center pt-3 border-t border-slate-100">
                  <div className="flex items-center gap-2">
                    {canManageEmployees && (
                      <>
                        <button
                          onClick={() => handleOpenEdit(selectedEmployee)}
                          className="px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold flex items-center gap-1.5 cursor-pointer"
                        >
                          <Edit className="w-3.5 h-3.5" />
                          <span>{language === "bn" ? "সম্পাদনা করুন" : "Edit Details"}</span>
                        </button>
                        <button
                          onClick={() => setEmployeeToDelete(selectedEmployee)}
                          disabled={currentUser?.eid === selectedEmployee.eid}
                          className="px-3.5 py-2 bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200 rounded-lg font-semibold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>{language === "bn" ? "কর্মী অপসারণ" : "Delete Employee"}</span>
                        </button>
                      </>
                    )}
                  </div>
                  <button
                    onClick={() => setSelectedEmployee(null)}
                    className="px-4 py-2 border border-slate-300 rounded-lg text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    Close
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
