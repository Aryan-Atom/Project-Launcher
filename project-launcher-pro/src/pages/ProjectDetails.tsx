import { useParams } from "react-router-dom";

export default function ProjectDetails() {
  const { id } = useParams<{ id: string }>();

  return (
    <div className="p-8">
      <h1 className="text-2xl font-semibold text-white">Project Details</h1>
      <p className="mt-2 text-sm text-white/60">Project ID: {id}</p>
    </div>
  );
}
