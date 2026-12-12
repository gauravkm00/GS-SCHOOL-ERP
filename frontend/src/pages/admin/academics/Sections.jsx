import AcademicCrud from "../../../components/academics/AcademicCrud";

const config = {
  resource: "sections",
  title: "Sections",
  singular: "Section",
  description: "Map sections to classes and assign section teachers and capacity.",
  columns: [
    { key: "name", label: "Section" },
    { key: "class_name", label: "Class" },
    { key: "capacity", label: "Capacity" },
    { key: "class_teacher_name", label: "Class Teacher" },
    { key: "is_active", label: "Status" }
  ],
  fields: [
    { name: "name", label: "Section Name", type: "text", required: true },
    { name: "class_id", label: "Class", type: "select", required: true, optionsResource: "classes" },
    { name: "capacity", label: "Section Capacity", type: "number", required: true },
    { name: "class_teacher", label: "Class Teacher", type: "select", required: false, optionsResource: "teachers", optionLabel: (item) => item.full_name || item.name || item.username || `#${item.id}` },
    { name: "is_active", label: "Active", type: "checkbox", required: false }
  ],
  defaults: {"is_active": true, "capacity": 40},
};

export default function Sections() {
  return <AcademicCrud config={config} />;
}
