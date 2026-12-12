import AcademicCrud from "../../../components/academics/AcademicCrud";

const config = {
  resource: "subjects",
  title: "Subjects",
  singular: "Subject",
  description: "Maintain subject codes, subject types and marks configuration.",
  columns: [
    { key: "name", label: "Subject" },
    { key: "code", label: "Subject Code" },
    { key: "subject_type", label: "Type" },
    { key: "max_marks", label: "Maximum Marks" },
    { key: "passing_marks", label: "Passing Marks" },
    { key: "is_active", label: "Status" }
  ],
  fields: [
    { name: "name", label: "Subject Name", type: "text", required: true },
    { name: "code", label: "Subject Code", type: "text", required: true },
    { name: "subject_type", label: "Subject Type", type: "select", required: true, options: [{"value": "theory", "label": "Theory"}, {"value": "practical", "label": "Practical"}, {"value": "both", "label": "Theory + Practical"}] },
    { name: "max_marks", label: "Maximum Marks", type: "number", required: true },
    { name: "passing_marks", label: "Passing Marks", type: "number", required: true },
    { name: "is_active", label: "Active", type: "checkbox", required: false }
  ],
  defaults: {"is_active": true, "subject_type": "theory", "max_marks": 100, "passing_marks": 33},
};

export default function Subjects() {
  return <AcademicCrud config={config} />;
}
