import AcademicCrud from "../../../components/academics/AcademicCrud";

const config = {
  resource: "classes",
  title: "Classes",
  singular: "Class",
  description: "Create and manage academic classes, class teachers and session capacity.",
  columns: [
    { key: "name", label: "Class Name" },
    { key: "code", label: "Code" },
    { key: "academic_session", label: "Academic Session" },
    { key: "capacity", label: "Capacity" },
    { key: "class_teacher_name", label: "Class Teacher" },
    { key: "is_active", label: "Status" }
  ],
  fields: [
    { name: "name", label: "Class Name", type: "text", required: true },
    { name: "code", label: "Class Code", type: "text", required: true },
    { name: "academic_session", label: "Academic Session", type: "text", required: true },
    { name: "capacity", label: "Student Capacity", type: "number", required: true },
    { name: "class_teacher", label: "Class Teacher", type: "select", required: false, optionsResource: "teachers", optionLabel: (item) => item.full_name || item.name || item.username || `#${item.id}` },
    { name: "is_active", label: "Active", type: "checkbox", required: false }
  ],
  defaults: {"is_active": true, "capacity": 40},
};

export default function Classes() {
  return <AcademicCrud config={config} />;
}
