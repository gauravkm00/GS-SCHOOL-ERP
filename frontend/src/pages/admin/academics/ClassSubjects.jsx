import AcademicCrud from "../../../components/academics/AcademicCrud";

const config = {
  resource: "classSubjects",
  title: "Class Subjects",
  singular: "Class Subject Mapping",
  description: "Assign subjects to a class and section combination.",
  columns: [
    { key: "class_name", label: "Class" },
    { key: "section_name", label: "Section" },
    { key: "subject_name", label: "Subject" },
    { key: "is_active", label: "Status" }
  ],
  fields: [
    { name: "class_id", label: "Class", type: "select", required: true, optionsResource: "classes" },
    { name: "section_id", label: "Section", type: "select", required: true, optionsResource: "sections" },
    { name: "subject_id", label: "Subject", type: "select", required: true, optionsResource: "subjects" },
    { name: "is_active", label: "Active", type: "checkbox", required: false }
  ],
  defaults: {"is_active": true},
};

export default function ClassSubjects() {
  return <AcademicCrud config={config} />;
}
